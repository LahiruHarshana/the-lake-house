import "server-only";

import { randomBytes } from "node:crypto";
import { assertBookingTransition } from "@/lib/booking-state-machine";
import { createBookingReference } from "@/lib/booking-reference";
import { hashPublicBookingToken, verifyPublicBookingToken } from "@/lib/booking-token";
import type { SupportedCurrency } from "@/lib/money";
import { eachStayNight, propertyDateStamp } from "@/lib/stay-dates";
import { InventoryConflictError, withMongoTransaction } from "@/server/db/with-transaction";
import { connectToDatabase } from "@/server/db/mongoose";
import {
  BookingModel,
  BookingRevisionModel,
  BookingRoomModel,
  BookingStatusHistoryModel,
  GuestModel,
  RoomModel,
} from "@/server/models/hospitality";
import { EnquiryModel } from "@/server/models";
import { queueBookingNotifications } from "@/server/services/booking-email-service";
import { getBookingSettings } from "@/server/services/booking-settings-service";
import { buildQuotation } from "@/server/services/pricing-service";
import { releaseRoomNights, reserveRoomNights } from "@/server/services/room-night-inventory-service";
import { searchAvailability } from "@/server/services/availability-service";
import type { publicBookingRequestSchema } from "@/features/booking/schema";
import type { z } from "zod";

type PublicBookingInput = z.infer<typeof publicBookingRequestSchema>;

function createPublicAccessToken() {
  return randomBytes(24).toString("base64url");
}

async function upsertGuest(input: { guestName: string; guestEmail: string; guestPhone: string; guestCountry: string }) {
  const [firstName, ...rest] = input.guestName.trim().split(/\s+/);
  const lastName = rest.join(" ") || firstName;
  const existing = await GuestModel.findOne({ email: input.guestEmail.toLowerCase() });
  if (existing) {
    existing.phone = input.guestPhone || existing.phone;
    existing.country = input.guestCountry || existing.country;
    await existing.save();
    return existing;
  }
  return GuestModel.create({
    firstName,
    lastName,
    email: input.guestEmail.toLowerCase(),
    phone: input.guestPhone,
    country: input.guestCountry,
  });
}

async function recordStatus(
  bookingId: string,
  fromStatus: string | null,
  toStatus: string,
  actorId?: string,
  note = "",
  session?: import("mongoose").ClientSession,
) {
  await BookingStatusHistoryModel.create(
    [
      {
        bookingId,
        fromStatus,
        toStatus,
        actorId: actorId ?? null,
        note,
      },
    ],
    session ? { session } : undefined,
  );
}

async function recordRevision(booking: InstanceType<typeof BookingModel>, actorId: string, reason: string) {
  const revision = booking.revision ?? 1;
  await BookingRevisionModel.create({
    bookingId: booking._id,
    revision,
    snapshot: booking.toObject(),
    actorId,
    reason,
  });
  booking.revision = revision + 1;
  await booking.save();
}

export async function createPublicBookingRequest(input: PublicBookingInput) {
  await connectToDatabase();
  const settings = await getBookingSettings();
  if (settings.confirmationMode !== "MANUAL") {
    throw new Error("Automatic confirmation is not enabled.");
  }

  if (input.idempotencyKey) {
    const existing = await BookingModel.findOne({ idempotencyKey: input.idempotencyKey }).lean();
    if (existing) {
      return {
        reference: existing.reference,
        publicAccessToken: null,
        status: existing.status,
        totalMinor: existing.totalMinor,
        currency: existing.currency,
      };
    }
  }

  const roomCount = input.rooms.reduce((sum, line) => sum + line.quantity, 0);
  await searchAvailability({
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    adults: input.adults,
    children: input.children,
    roomCount,
  });

  const quote = await buildQuotation({
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    currency: settings.currency,
    rooms: input.rooms,
  });
  if (quote.version !== input.quotationVersion || quote.totalMinor !== input.totalMinor) {
    throw new Error("The quoted price changed. Please review availability again.");
  }

  const nights = eachStayNight(input.checkIn, input.checkOut);
  const guest = await upsertGuest(input);
  const reference = createBookingReference();
  const rawPublicAccessToken = createPublicAccessToken();
  const publicAccessTokenHash = hashPublicBookingToken(rawPublicAccessToken);

  const booking = await BookingModel.create({
    reference,
    publicAccessTokenHash,
    idempotencyKey: input.idempotencyKey,
    status: "PENDING",
    paymentStatus: "UNPAID",
    source: "ONLINE_REQUEST",
    guestId: guest._id,
    guestName: input.guestName,
    guestEmail: input.guestEmail.toLowerCase(),
    guestPhone: input.guestPhone,
    guestCountry: input.guestCountry,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    nights: nights.length,
    adults: input.adults,
    children: input.children,
    roomCount,
    rateSnapshot: quote,
    quotationVersion: quote.version,
    subtotalMinor: quote.accommodationSubtotalMinor,
    discountMinor: quote.discountMinor,
    taxMinor: quote.taxMinor,
    totalMinor: quote.totalMinor,
    currency: quote.currency,
    specialRequests: input.specialRequests,
  });

  for (const line of quote.lines) {
    for (let index = 0; index < line.quantity; index += 1) {
      await BookingRoomModel.create({
        bookingId: booking._id,
        roomTypeId: line.roomTypeId,
        adults: Math.ceil(input.adults / roomCount),
        children: Math.floor(input.children / roomCount),
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        nightlyRates: line.nights,
        subtotalMinor: line.subtotalMinor / line.quantity,
        allocationStatus: "REQUESTED",
      });
    }
  }

  await recordStatus(String(booking._id), null, "PENDING");

  const mailCtx = {
    id: String(booking._id),
    reference: booking.reference,
    guestName: booking.guestName,
    guestEmail: booking.guestEmail,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    adults: booking.adults,
    children: booking.children,
    totalMinor: booking.totalMinor,
    currency: booking.currency as SupportedCurrency,
    checkInTime: settings.checkInTime,
    checkOutTime: settings.checkOutTime,
  };
  await queueBookingNotifications("reservation_request_guest", mailCtx);
  await queueBookingNotifications("reservation_request_staff", mailCtx);

  return {
    reference: booking.reference,
    publicAccessToken: rawPublicAccessToken,
    status: booking.status,
    totalMinor: booking.totalMinor,
    currency: booking.currency,
  };
}

export async function getPublicBookingByToken(reference: string, token: string) {
  await connectToDatabase();
  const booking = await BookingModel.findOne({ reference }).lean();
  if (!booking) return null;
  if (!verifyPublicBookingToken(token, booking.publicAccessTokenHash, booking.publicAccessToken)) {
    return null;
  }
  const rooms = await BookingRoomModel.find({ bookingId: booking._id }).lean();
  return {
    reference: booking.reference,
    status: booking.status,
    guestName: booking.guestName,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    adults: booking.adults,
    children: booking.children,
    totalMinor: booking.totalMinor,
    currency: booking.currency,
    paymentStatus: booking.paymentStatus,
    rooms: rooms.map((room) => ({ roomTypeId: String(room.roomTypeId), subtotalMinor: room.subtotalMinor })),
  };
}

export async function confirmBooking(input: {
  bookingId: string;
  physicalRoomIds: string[];
  actorId: string;
}) {
  await connectToDatabase();
  const booking = await BookingModel.findById(input.bookingId);
  if (!booking) throw new Error("Booking not found.");
  assertBookingTransition(booking.status, "CONFIRMED");
  if (input.physicalRoomIds.length !== booking.roomCount) {
    throw new Error(`Assign exactly ${booking.roomCount} physical room(s).`);
  }

  const rooms = await RoomModel.find({ _id: { $in: input.physicalRoomIds } });
  const bookingRooms = await BookingRoomModel.find({ bookingId: booking._id }).sort({ createdAt: 1 });
  const typeCounts = new Map<string, number>();
  for (const room of bookingRooms) {
    typeCounts.set(String(room.roomTypeId), (typeCounts.get(String(room.roomTypeId)) ?? 0) + 1);
  }
  for (const room of rooms) {
    const needed = typeCounts.get(String(room.roomTypeId)) ?? 0;
    if (needed < 1) {
      throw new Error(`Room ${room.code} does not match a requested room type.`);
    }
    typeCounts.set(String(room.roomTypeId), needed - 1);
  }
  for (const remaining of typeCounts.values()) {
    if (remaining > 0) throw new Error("Physical room assignments do not cover all requested rooms.");
  }

  const snapshotTotal = (booking.rateSnapshot as { totalMinor?: number })?.totalMinor ?? booking.totalMinor;

  await withMongoTransaction(async (session) => {
    await reserveRoomNights({
      bookingId: String(booking._id),
      roomIds: input.physicalRoomIds,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      session,
    });
    booking.status = "CONFIRMED";
    booking.confirmedAt = new Date();
    booking.confirmedBy = input.actorId as unknown as typeof booking.confirmedBy;
    booking.roomIds = input.physicalRoomIds as unknown as typeof booking.roomIds;
    booking.totalMinor = snapshotTotal;
    await booking.save({ session });
    const poolByType = new Map<string, string[]>();
    for (const room of rooms) {
      const key = String(room.roomTypeId);
      const list = poolByType.get(key) ?? [];
      list.push(String(room._id));
      poolByType.set(key, list);
    }
    for (const bookingRoom of bookingRooms) {
      const pool = poolByType.get(String(bookingRoom.roomTypeId)) ?? [];
      const nextRoomId = pool.shift();
      if (!nextRoomId) {
        throw new InventoryConflictError("Not enough physical rooms for this room type.");
      }
      poolByType.set(String(bookingRoom.roomTypeId), pool);
      bookingRoom.physicalRoomId = nextRoomId as unknown as typeof bookingRoom.physicalRoomId;
      bookingRoom.allocationStatus = "ASSIGNED";
      await bookingRoom.save({ session });
    }
    await BookingStatusHistoryModel.create(
      [{ bookingId: booking._id, fromStatus: "PENDING", toStatus: "CONFIRMED", actorId: input.actorId }],
      { session },
    );
  }).catch((error) => {
    if (error instanceof InventoryConflictError) {
      throw error;
    }
    throw error;
  });

  const settings = await getBookingSettings();
  await queueBookingNotifications("reservation_confirmed_guest", {
    id: String(booking._id),
    reference: booking.reference,
    guestName: booking.guestName,
    guestEmail: booking.guestEmail,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    adults: booking.adults,
    children: booking.children,
    totalMinor: booking.totalMinor,
    currency: booking.currency as SupportedCurrency,
    checkInTime: settings.checkInTime,
    checkOutTime: settings.checkOutTime,
  });

  return booking.toObject();
}

export async function declineBooking(input: { bookingId: string; reason: string; actorId: string }) {
  const booking = await BookingModel.findById(input.bookingId);
  if (!booking) throw new Error("Booking not found.");
  assertBookingTransition(booking.status, "DECLINED");
  const from = booking.status;
  booking.status = "DECLINED";
  booking.declineReason = input.reason;
  await booking.save();
  await recordStatus(String(booking._id), from, "DECLINED", input.actorId, input.reason);
  const settings = await getBookingSettings();
  await queueBookingNotifications("reservation_declined_guest", {
    id: String(booking._id),
    reference: booking.reference,
    guestName: booking.guestName,
    guestEmail: booking.guestEmail,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    adults: booking.adults,
    children: booking.children,
    totalMinor: booking.totalMinor,
    currency: booking.currency as SupportedCurrency,
    checkInTime: settings.checkInTime,
    checkOutTime: settings.checkOutTime,
  });
  return booking.toObject();
}

export async function cancelBooking(input: { bookingId: string; reason: string; actorId: string }) {
  const booking = await BookingModel.findById(input.bookingId);
  if (!booking) throw new Error("Booking not found.");
  assertBookingTransition(booking.status, "CANCELLED");
  const from = booking.status;
  await withMongoTransaction(async (session) => {
    if (from === "CONFIRMED" || from === "CHECKED_IN") {
      await releaseRoomNights(String(booking._id), session);
      await BookingRoomModel.updateMany(
        { bookingId: booking._id },
        { allocationStatus: "RELEASED" },
        { session },
      );
    }
    booking.status = "CANCELLED";
    booking.cancellationReason = input.reason;
    await booking.save({ session });
    await BookingStatusHistoryModel.create(
      [{ bookingId: booking._id, fromStatus: from, toStatus: "CANCELLED", actorId: input.actorId, note: input.reason }],
      { session },
    );
  });
  const settings = await getBookingSettings();
  await queueBookingNotifications("reservation_cancelled_guest", {
    id: String(booking._id),
    reference: booking.reference,
    guestName: booking.guestName,
    guestEmail: booking.guestEmail,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    adults: booking.adults,
    children: booking.children,
    totalMinor: booking.totalMinor,
    currency: booking.currency as SupportedCurrency,
    checkInTime: settings.checkInTime,
    checkOutTime: settings.checkOutTime,
  });
  return booking.toObject();
}

export async function checkInBooking(
  bookingId: string,
  actorId: string,
  options?: {
    housekeepingOverride?: boolean;
    overrideNote?: string;
    earlyArrivalConfirmed?: boolean;
    today?: string;
  },
) {
  const booking = await BookingModel.findById(bookingId);
  if (!booking) throw new Error("Booking not found.");
  assertBookingTransition(booking.status, "CHECKED_IN");
  const today = options?.today ?? propertyDateStamp();
  const isBeforeArrival = booking.checkIn > today;
  if (isBeforeArrival && !options?.earlyArrivalConfirmed) {
    throw new Error(
      `Check-in is blocked before the arrival date (${booking.checkIn}). Confirm early arrival to proceed.`,
    );
  }
  if (!booking.roomIds?.length) throw new Error("Assign rooms before check-in.");
  const rooms = await RoomModel.find({ _id: { $in: booking.roomIds } });
  const notReady = rooms.filter((room) => room.housekeepingStatus !== "CLEAN");
  if (notReady.length > 0 && !options?.housekeepingOverride) {
    throw new Error(
      `Housekeeping not ready: ${notReady.map((room) => `${room.code} (${room.housekeepingStatus})`).join(", ")}.`,
    );
  }
  for (const room of rooms) {
    if (room.operationalStatus !== "ACTIVE") {
      throw new Error(`Room ${room.code} is not operationally eligible for check-in.`);
    }
  }
  const from = booking.status;
  booking.status = "CHECKED_IN";
  booking.checkedInAt = new Date();
  const notes: string[] = [];
  if (isBeforeArrival && options?.earlyArrivalConfirmed) {
    notes.push(`Early arrival confirmed (scheduled ${booking.checkIn}, checked in ${today}).`);
  }
  if (options?.housekeepingOverride && options.overrideNote) {
    notes.push(`Check-in HK override: ${options.overrideNote}`);
  }
  if (notes.length > 0) {
    booking.internalNotes = [booking.internalNotes, ...notes].filter(Boolean).join("\n").trim();
  }
  await booking.save();
  await recordStatus(
    String(booking._id),
    from,
    "CHECKED_IN",
    actorId,
    options?.overrideNote ?? (isBeforeArrival ? `Early arrival confirmed (${today})` : ""),
  );
  return booking.toObject();
}

export async function checkOutBooking(bookingId: string, actorId: string) {
  const booking = await BookingModel.findById(bookingId);
  if (!booking) throw new Error("Booking not found.");
  assertBookingTransition(booking.status, "CHECKED_OUT");
  const from = booking.status;
  booking.status = "CHECKED_OUT";
  booking.checkedOutAt = new Date();
  await booking.save();
  if (booking.roomIds?.length) {
    await RoomModel.updateMany(
      { _id: { $in: booking.roomIds } },
      { $set: { housekeepingStatus: "DIRTY" } },
    );
    booking.internalNotes = `${booking.internalNotes}\nCheckout: rooms marked DIRTY by ${actorId} at ${booking.checkedOutAt.toISOString()}`.trim();
    await booking.save();
  }
  await recordStatus(String(booking._id), from, "CHECKED_OUT", actorId);
  return booking.toObject();
}

export async function listBookings(query: {
  status?: string;
  limit?: number;
  skip?: number;
  search?: string;
}) {
  await connectToDatabase();
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  if (query.search) {
    const term = query.search.trim();
    filter.$or = [
      { reference: new RegExp(term, "i") },
      { guestName: new RegExp(term, "i") },
      { guestEmail: new RegExp(term, "i") },
      { guestPhone: new RegExp(term, "i") },
    ];
  }
  const limit = Math.min(query.limit ?? 50, 100);
  const skip = query.skip ?? 0;
  const [items, total] = await Promise.all([
    BookingModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    BookingModel.countDocuments(filter),
  ]);
  return { items, total, limit, skip };
}

export async function createAdminBooking(input: {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  rooms: { roomTypeId: string; quantity: number }[];
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestCountry?: string;
  specialRequests?: string;
  source: "ADMIN" | "PHONE" | "WHATSAPP";
  confirm: boolean;
  physicalRoomIds?: string[];
  actorId: string;
}) {
  await connectToDatabase();
  const settings = await getBookingSettings();
  const quote = await buildQuotation({
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    currency: settings.currency,
    rooms: input.rooms,
  });
  const roomCount = input.rooms.reduce((sum, line) => sum + line.quantity, 0);
  const guest = await upsertGuest({
    guestName: input.guestName,
    guestEmail: input.guestEmail,
    guestPhone: input.guestPhone,
    guestCountry: input.guestCountry ?? "",
  });
  const booking = await BookingModel.create({
    reference: createBookingReference(),
    status: "PENDING",
    paymentStatus: "UNPAID",
    source: input.source,
    guestId: guest._id,
    guestName: input.guestName,
    guestEmail: input.guestEmail.toLowerCase(),
    guestPhone: input.guestPhone,
    guestCountry: input.guestCountry ?? "",
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    nights: quote.nightCount,
    adults: input.adults,
    children: input.children,
    roomCount,
    rateSnapshot: quote,
    quotationVersion: quote.version,
    subtotalMinor: quote.accommodationSubtotalMinor,
    totalMinor: quote.totalMinor,
    currency: quote.currency,
    specialRequests: input.specialRequests ?? "",
    createdBy: input.actorId,
  });
  for (const line of quote.lines) {
    for (let index = 0; index < line.quantity; index += 1) {
      await BookingRoomModel.create({
        bookingId: booking._id,
        roomTypeId: line.roomTypeId,
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        nightlyRates: line.nights,
        subtotalMinor: line.subtotalMinor / line.quantity,
      });
    }
  }
  await recordStatus(String(booking._id), null, "PENDING", input.actorId);
  if (input.confirm) {
    if (!input.physicalRoomIds?.length) throw new Error("Physical rooms are required to confirm.");
    return confirmBooking({ bookingId: String(booking._id), physicalRoomIds: input.physicalRoomIds, actorId: input.actorId });
  }
  return booking.toObject();
}

export async function amendBooking(input: {
  bookingId: string;
  checkIn?: string;
  checkOut?: string;
  adults?: number;
  children?: number;
  specialRequests?: string;
  actorId: string;
  reason: string;
}) {
  const booking = await BookingModel.findById(input.bookingId);
  if (!booking) throw new Error("Booking not found.");
  if (!["PENDING", "CONFIRMED"].includes(booking.status)) {
    throw new Error("This booking cannot be amended in its current status.");
  }
  const nextCheckIn = input.checkIn ?? booking.checkIn;
  const nextCheckOut = input.checkOut ?? booking.checkOut;
  const hadInventory = booking.status === "CONFIRMED";
  const roomIds = (booking.roomIds ?? []).map(String);
  await recordRevision(booking, input.actorId, input.reason);
  await withMongoTransaction(async (session) => {
    if (hadInventory && roomIds.length) {
      await releaseRoomNights(String(booking._id), session);
    }
    booking.checkIn = nextCheckIn;
    booking.checkOut = nextCheckOut;
    booking.nights = eachStayNight(nextCheckIn, nextCheckOut).length;
    if (input.adults !== undefined) booking.adults = input.adults;
    if (input.children !== undefined) booking.children = input.children;
    if (input.specialRequests !== undefined) booking.specialRequests = input.specialRequests;
    const quote = await buildQuotation({
      checkIn: nextCheckIn,
      checkOut: nextCheckOut,
      currency: booking.currency,
      rooms: await bookingRoomsToQuoteLines(booking._id),
    });
    booking.rateSnapshot = quote;
    booking.quotationVersion = quote.version;
    booking.subtotalMinor = quote.accommodationSubtotalMinor;
    booking.totalMinor = quote.totalMinor;
    await booking.save({ session });
    if (hadInventory && roomIds.length) {
      await reserveRoomNights({
        bookingId: String(booking._id),
        roomIds,
        checkIn: nextCheckIn,
        checkOut: nextCheckOut,
        session,
      });
    }
    await recordStatus(String(booking._id), booking.status, booking.status, input.actorId, input.reason, session);
  });
  const settings = await getBookingSettings();
  const { queueBookingNotifications } = await import("@/server/services/booking-email-service");
  await queueBookingNotifications("reservation_amended_guest", {
    id: String(booking._id),
    reference: booking.reference,
    guestName: booking.guestName,
    guestEmail: booking.guestEmail,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    adults: booking.adults,
    children: booking.children,
    totalMinor: booking.totalMinor,
    currency: booking.currency as SupportedCurrency,
    checkInTime: settings.checkInTime,
    checkOutTime: settings.checkOutTime,
  });
  return booking.toObject();
}

async function bookingRoomsToQuoteLines(bookingId: unknown) {
  const rows = await BookingRoomModel.find({ bookingId });
  const totals = new Map<string, number>();
  for (const row of rows) {
    const key = String(row.roomTypeId);
    totals.set(key, (totals.get(key) ?? 0) + 1);
  }
  return [...totals.entries()].map(([roomTypeId, quantity]) => ({ roomTypeId, quantity }));
}

export async function reassignBookingRooms(input: {
  bookingId: string;
  physicalRoomIds: string[];
  actorId: string;
  reason: string;
}) {
  const booking = await BookingModel.findById(input.bookingId);
  if (!booking) throw new Error("Booking not found.");
  if (booking.status !== "CONFIRMED" && booking.status !== "CHECKED_IN") {
    throw new Error("Only confirmed stays can be reassigned.");
  }
  if (input.physicalRoomIds.length !== booking.roomCount) {
    throw new Error(`Assign exactly ${booking.roomCount} physical room(s).`);
  }
  const rooms = await RoomModel.find({ _id: { $in: input.physicalRoomIds } });
  await recordRevision(booking, input.actorId, input.reason);
  await withMongoTransaction(async (session) => {
    await releaseRoomNights(String(booking._id), session);
    await reserveRoomNights({
      bookingId: String(booking._id),
      roomIds: input.physicalRoomIds,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      session,
    });
    booking.roomIds = input.physicalRoomIds as unknown as typeof booking.roomIds;
    await booking.save({ session });
    const bookingRooms = await BookingRoomModel.find({ bookingId: booking._id }).session(session);
    const poolByType = new Map<string, string[]>();
    for (const room of rooms) {
      const key = String(room.roomTypeId);
      const list = poolByType.get(key) ?? [];
      list.push(String(room._id));
      poolByType.set(key, list);
    }
    for (const bookingRoom of bookingRooms) {
      const pool = poolByType.get(String(bookingRoom.roomTypeId)) ?? [];
      const nextRoomId = pool.shift();
      if (!nextRoomId) throw new InventoryConflictError();
      poolByType.set(String(bookingRoom.roomTypeId), pool);
      bookingRoom.physicalRoomId = nextRoomId as unknown as typeof bookingRoom.physicalRoomId;
      bookingRoom.allocationStatus = "ASSIGNED";
      await bookingRoom.save({ session });
    }
    await recordStatus(String(booking._id), booking.status, booking.status, input.actorId, input.reason, session);
  });
  return booking.toObject();
}

export async function markNoShow(bookingId: string, actorId: string, note: string) {
  const booking = await BookingModel.findById(bookingId);
  if (!booking) throw new Error("Booking not found.");
  assertBookingTransition(booking.status, "NO_SHOW");
  const from = booking.status;
  await withMongoTransaction(async (session) => {
    if (from === "CONFIRMED") {
      await releaseRoomNights(String(booking._id), session);
    }
    booking.status = "NO_SHOW";
    booking.internalNotes = `${booking.internalNotes}\nNo-show: ${note}`.trim();
    await booking.save({ session });
    await recordStatus(String(booking._id), from, "NO_SHOW", actorId, note, session);
  });
  return booking.toObject();
}

export async function convertEnquiryToBooking(input: {
  enquiryId: string;
  roomTypeId: string;
  roomQuantity: number;
  actorId: string;
  confirm: boolean;
  physicalRoomIds?: string[];
}) {
  await connectToDatabase();
  const enquiry = await EnquiryModel.findById(input.enquiryId);
  if (!enquiry) throw new Error("Enquiry not found.");
  if (enquiry.convertedBookingId) throw new Error("This enquiry was already converted.");
  if (!enquiry.checkIn || !enquiry.checkOut) throw new Error("Enquiry is missing stay dates.");
  const booking = await createAdminBooking({
    checkIn: enquiry.checkIn,
    checkOut: enquiry.checkOut,
    adults: enquiry.guests ?? 2,
    children: 0,
    rooms: [{ roomTypeId: input.roomTypeId, quantity: input.roomQuantity }],
    guestName: enquiry.name,
    guestEmail: enquiry.email,
    guestPhone: enquiry.phone ?? "",
    specialRequests: enquiry.message,
    source: "ADMIN",
    confirm: input.confirm,
    physicalRoomIds: input.physicalRoomIds,
    actorId: input.actorId,
  });
  enquiry.convertedBookingId = (booking as { _id: unknown })._id as typeof enquiry.convertedBookingId;
  enquiry.status = "CLOSED";
  await enquiry.save();
  return booking;
}