import "server-only";

import { eachStayNight, propertyDateStamp } from "@/lib/stay-dates";
import { connectToDatabase } from "@/server/db/mongoose";
import {
  AvailabilityBlockModel,
  RoomModel,
  RoomNightInventoryModel,
  RoomTypeModel,
} from "@/server/models/hospitality";
import { getBookingSettings } from "@/server/services/booking-settings-service";
import { buildQuotation, MissingApprovedRateError } from "@/server/services/pricing-service";

const BOOKABLE_OPERATIONAL = new Set(["ACTIVE"]);

function blockCoversNight(block: { startsOn: string; endsOn: string }, night: string) {
  return night >= block.startsOn && night < block.endsOn;
}

export type AvailabilitySearchInput = {
  checkIn: string;
  checkOut: string;
  adults: number;
  children?: number;
  roomCount: number;
  roomTypeId?: string;
};

export type AvailableRoomType = {
  roomTypeId: string;
  slug: string;
  name: string;
  maxGuests: number | null;
  maxAdults: number | null;
  maxChildren: number | null;
  availableUnits: number;
  nightlyFromMinor: number | null;
  quotationTotalMinor: number | null;
  currency: string;
};

export async function searchAvailability(input: AvailabilitySearchInput) {
  await connectToDatabase();
  const settings = await getBookingSettings();
  const nights = eachStayNight(input.checkIn, input.checkOut);
  if (nights.length < settings.minimumStayNights) {
    throw new Error(`Minimum stay is ${settings.minimumStayNights} night(s).`);
  }
  if (settings.maximumStayNights && nights.length > settings.maximumStayNights) {
    throw new Error(`Maximum stay is ${settings.maximumStayNights} nights.`);
  }
  const today = propertyDateStamp();
  if (input.checkIn < today) {
    throw new Error("Check-in cannot be in the past.");
  }
  if (input.adults < 1) {
    throw new Error("At least one adult is required.");
  }
  if (input.roomCount < 1) {
    throw new Error("At least one room is required.");
  }

  const roomTypeFilter = input.roomTypeId ? { _id: input.roomTypeId } : {};
  const roomTypes = await RoomTypeModel.find({
    publicationStatus: "PUBLISHED",
    ...roomTypeFilter,
  })
    .sort({ sortOrder: 1, name: 1 })
    .lean();

  const physicalRooms = await RoomModel.find({
    archivedAt: null,
    roomTypeId: { $in: roomTypes.map((rt) => rt._id) },
  }).lean();

  const roomIds = physicalRooms.map((room) => room._id);
  const [inventoryRows, blocks] = await Promise.all([
    RoomNightInventoryModel.find({ roomId: { $in: roomIds }, night: { $in: nights } }).lean(),
    AvailabilityBlockModel.find({ roomId: { $in: roomIds } }).lean(),
  ]);

  const inventoryByRoomNight = new Set(inventoryRows.map((row) => `${String(row.roomId)}:${row.night}`));

  function roomFreeForStay(roomId: string) {
    for (const night of nights) {
      if (inventoryByRoomNight.has(`${roomId}:${night}`)) return false;
      const roomBlocks = blocks.filter((block) => String(block.roomId) === roomId);
      if (roomBlocks.some((block) => blockCoversNight(block, night))) return false;
    }
    return true;
  }

  const available: AvailableRoomType[] = [];
  for (const roomType of roomTypes) {
    const marketing = roomType.published ?? roomType;
    const maxGuests = marketing.maxGuests ?? roomType.maxGuests;
    const maxAdults = marketing.maxAdults ?? roomType.maxAdults;
    const maxChildren = marketing.maxChildren ?? roomType.maxChildren;
    const eligibleRooms = physicalRooms.filter(
      (room) =>
        String(room.roomTypeId) === String(roomType._id) &&
        BOOKABLE_OPERATIONAL.has(room.operationalStatus) &&
        roomFreeForStay(String(room._id)),
    );
    const perRoomCapacity = maxGuests ?? maxAdults ?? null;
    if (perRoomCapacity && input.adults + (input.children ?? 0) > perRoomCapacity * input.roomCount) {
      continue;
    }
    if (eligibleRooms.length < input.roomCount) {
      continue;
    }

    let nightlyFromMinor: number | null = null;
    let quotationTotalMinor: number | null = null;
    try {
      const quote = await buildQuotation({
        checkIn: input.checkIn,
        checkOut: input.checkOut,
        currency: settings.currency,
        rooms: [{ roomTypeId: String(roomType._id), quantity: input.roomCount }],
      });
      quotationTotalMinor = quote.totalMinor;
      nightlyFromMinor = Math.min(...quote.lines[0].nights.map((night) => night.amountMinor));
    } catch (error) {
      if (!(error instanceof MissingApprovedRateError)) throw error;
    }

    available.push({
      roomTypeId: String(roomType._id),
      slug: roomType.slug,
      name: marketing.name || roomType.name,
      maxGuests,
      maxAdults,
      maxChildren,
      availableUnits: eligibleRooms.length,
      nightlyFromMinor,
      quotationTotalMinor,
      currency: settings.currency,
    });
  }

  return {
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    nights: nights.length,
    adults: input.adults,
    children: input.children ?? 0,
    roomCount: input.roomCount,
    currency: settings.currency,
    roomTypes: available,
    searchedAt: new Date().toISOString(),
  };
}

export async function listAssignablePhysicalRooms(input: {
  checkIn: string;
  checkOut: string;
  roomTypeId?: string;
}) {
  await connectToDatabase();
  const nights = eachStayNight(input.checkIn, input.checkOut);
  const roomFilter: Record<string, unknown> = { archivedAt: null, operationalStatus: "ACTIVE" };
  if (input.roomTypeId) roomFilter.roomTypeId = input.roomTypeId;
  const physicalRooms = await RoomModel.find(roomFilter).sort({ sortOrder: 1, code: 1 }).lean();
  const roomIds = physicalRooms.map((room) => room._id);
  const [inventoryRows, blocks] = await Promise.all([
    RoomNightInventoryModel.find({ roomId: { $in: roomIds }, night: { $in: nights } }).lean(),
    AvailabilityBlockModel.find({ roomId: { $in: roomIds } }).lean(),
  ]);
  const inventoryByRoomNight = new Set(inventoryRows.map((row) => `${String(row.roomId)}:${row.night}`));
  function roomFreeForStay(roomId: string) {
    for (const night of nights) {
      if (inventoryByRoomNight.has(`${roomId}:${night}`)) return false;
      const roomBlocks = blocks.filter((block) => String(block.roomId) === roomId);
      if (roomBlocks.some((block) => blockCoversNight(block, night))) return false;
    }
    return true;
  }
  return physicalRooms
    .filter((room) => roomFreeForStay(String(room._id)))
    .map((room) => ({
      id: String(room._id),
      code: room.code,
      roomTypeId: String(room.roomTypeId),
      housekeepingStatus: room.housekeepingStatus,
      operationalStatus: room.operationalStatus,
    }));
}