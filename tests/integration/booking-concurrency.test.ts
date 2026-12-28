import mongoose from "mongoose";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  assertConnectedTestDatabase,
  integrationTestGuardStatus,
  resolveIntegrationTestDatabase,
} from "@/lib/integration-test-db";
import {
  acquireTestSuiteLease,
  cleanupTestFixtures,
  releaseTestSuiteLease,
} from "@/lib/test-database-lease";
import { eachStayNight } from "@/lib/stay-dates";
import { resetEnvCache } from "@/config/env";
import { connectToDatabase } from "@/server/db/mongoose";
import { InventoryConflictError, withMongoTransaction } from "@/server/db/with-transaction";
import { EnquiryModel } from "@/server/models/content";
import {
  BookingModel,
  RatePlanModel,
  RoomModel,
  RoomNightInventoryModel,
  RoomTypeModel,
} from "@/server/models/hospitality";
import { createAvailabilityBlock } from "@/server/services/availability-block-service";
import {
  amendBooking,
  cancelBooking,
  confirmBooking,
  convertEnquiryToBooking,
  createPublicBookingRequest,
} from "@/server/services/booking-service";

resetEnvCache();

const guard = integrationTestGuardStatus();
const RUN = guard.ok;
const ACTOR_ID = "64b0f0c2a1b2c3d4e5f60789";
let integrationLeaseOwner: string | null = null;

async function assertIsolatedConnection() {
  const config = resolveIntegrationTestDatabase();
  await connectToDatabase();
  const actualName = mongoose.connection.db?.databaseName;
  if (!actualName) throw new Error("No database name after connection.");
  assertConnectedTestDatabase(config.dbName, actualName, config.applicationDbName);
  return config;
}


describe.skipIf(!RUN)("booking inventory concurrency (MongoDB transactions)", () => {
  let roomTypeId: string;
  let roomA: string;
  let roomB: string;

  beforeAll(async () => {
    try {
      const config = await assertIsolatedConnection();
      const db = mongoose.connection.db;
      if (!db) throw new Error("No database handle after connection.");
      const lease = await acquireTestSuiteLease(db, "integration", { runId: config.runId });
      integrationLeaseOwner = lease.ownerId;
      await cleanupTestFixtures(db, config.dbName, config.applicationDbName);
    } catch (error) {
      const message = error instanceof Error ? error.message : "MongoDB connection failed.";
      throw new Error(
        `Isolated integration database is not usable with the existing MongoDB credentials. ${message}`,
      );
    }
    await RoomNightInventoryModel.syncIndexes();
    const indexes = await RoomNightInventoryModel.collection.indexes();
    const unique = indexes.some((index) => index.unique && index.key?.roomId === 1 && index.key?.night === 1);
    if (!unique) throw new Error("Unique room-night index was not created on the isolated test database.");

    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => undefined);
    } catch (error) {
      throw new Error(
        `Replica-set transactions are required for booking integration tests. ${
          error instanceof Error ? error.message : "transaction probe failed"
        }`,
      );
    } finally {
      await session.endSession();
    }

    const type = await RoomTypeModel.create({
      name: "Integration Room",
      slug: `integration-${Date.now()}`,
      publicationStatus: "PUBLISHED",
      maxGuests: 2,
    });
    roomTypeId = String(type._id);
    await RatePlanModel.create({
      name: "Base",
      roomTypeId: type._id,
      nightlyAmountMinor: 10000,
      currency: "LKR",
      active: true,
    });
    const a = await RoomModel.create({ name: "A", code: "INT-A", roomTypeId: type._id });
    const b = await RoomModel.create({ name: "B", code: "INT-B", roomTypeId: type._id });
    roomA = String(a._id);
    roomB = String(b._id);
  });

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      const db = mongoose.connection.db;
      if (db && integrationLeaseOwner) {
        try {
          await releaseTestSuiteLease(db, "integration", integrationLeaseOwner);
        } catch {
          /* lease may have expired or been replaced in a failed run */
        }
      }
      await mongoose.connection.close();
    }
  });

  it("connects only to the isolated test database", async () => {
    const config = resolveIntegrationTestDatabase();
    expect(mongoose.connection.db?.databaseName).toBe(config.dbName);
    expect(mongoose.connection.db?.databaseName).not.toBe(config.applicationDbName);
  });

  it("allows non-conflicting confirmations on different rooms", async () => {
    const checkIn = "2030-06-01";
    const checkOut = "2030-06-03";
    const req1 = await createPending(roomTypeId, checkIn, checkOut, "guest1@example.test");
    const req2 = await createPending(roomTypeId, checkIn, checkOut, "guest2@example.test");
    await confirmBooking({ bookingId: req1.id, physicalRoomIds: [roomA], actorId: ACTOR_ID });
    await confirmBooking({ bookingId: req2.id, physicalRoomIds: [roomB], actorId: ACTOR_ID });
    const inventory = await RoomNightInventoryModel.find({ night: { $in: eachStayNight(checkIn, checkOut) } });
    expect(inventory.length).toBe(4);
  });

  it("allows exactly one concurrent confirmation for the same room-nights", async () => {
    const checkIn = "2030-07-01";
    const checkOut = "2030-07-03";
    const req1 = await createPending(roomTypeId, checkIn, checkOut, "overlap1@example.test");
    const req2 = await createPending(roomTypeId, checkIn, checkOut, "overlap2@example.test");
    const results = await Promise.allSettled([
      confirmBooking({ bookingId: req1.id, physicalRoomIds: [roomA], actorId: ACTOR_ID }),
      confirmBooking({ bookingId: req2.id, physicalRoomIds: [roomA], actorId: ACTOR_ID }),
    ]);
    const fulfilled = results.filter((result) => result.status === "fulfilled");
    const rejected = results.filter((result) => result.status === "rejected");
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    const confirmed = await BookingModel.countDocuments({
      _id: { $in: [req1.id, req2.id] },
      status: "CONFIRMED",
    });
    expect(confirmed).toBe(1);
    const inventory = await RoomNightInventoryModel.find({ roomId: roomA, night: { $in: eachStayNight(checkIn, checkOut) } });
    expect(inventory).toHaveLength(2);
    const uniqueKeys = new Set(inventory.map((row) => `${String(row.roomId)}:${row.night}`));
    expect(uniqueKeys.size).toBe(2);
  });

  it("rolls back a failed transaction without leaving inventory rows", async () => {
    const night = "2030-07-20";
    await expect(
      withMongoTransaction(async (session) => {
        await RoomNightInventoryModel.create(
          [{ roomId: roomB, night, bookingId: new mongoose.Types.ObjectId(), status: "RESERVED" }],
          { session },
        );
        throw new Error("forced rollback");
      }),
    ).rejects.toThrow(/forced rollback/);
    const leftover = await RoomNightInventoryModel.countDocuments({ roomId: roomB, night });
    expect(leftover).toBe(0);
  });

  it("rejects maintenance block over reserved nights", async () => {
    const checkIn = "2030-08-10";
    const checkOut = "2030-08-12";
    const req = await createPending(roomTypeId, checkIn, checkOut, "block@example.test");
    await confirmBooking({ bookingId: req.id, physicalRoomIds: [roomB], actorId: ACTOR_ID });
    await expect(
      createAvailabilityBlock({
        roomId: roomB,
        startsOn: checkIn,
        endsOn: checkOut,
        blockType: "MAINTENANCE",
        reason: "Conflict test",
        createdBy: ACTOR_ID,
      }),
    ).rejects.toBeInstanceOf(InventoryConflictError);
  });

  it("releases inventory after cancellation", async () => {
    const checkIn = "2030-09-01";
    const checkOut = "2030-09-03";
    const req = await createPending(roomTypeId, checkIn, checkOut, "cancel@example.test");
    await confirmBooking({ bookingId: req.id, physicalRoomIds: [roomA], actorId: ACTOR_ID });
    await cancelBooking({ bookingId: req.id, reason: "Test cancel", actorId: ACTOR_ID });
    const count = await RoomNightInventoryModel.countDocuments({ bookingId: req.id });
    expect(count).toBe(0);
  });

  it("prevents duplicate enquiry conversion", async () => {
    const enquiry = await EnquiryModel.create({
      type: "BOOKING_REQUEST",
      name: "Enquiry Guest",
      email: "enquiry-convert@example.test",
      message: "Please book",
      consent: true,
      consentAt: new Date(),
      checkIn: "2030-10-01",
      checkOut: "2030-10-03",
      guests: 2,
    });
    await convertEnquiryToBooking({
      enquiryId: String(enquiry._id),
      roomTypeId,
      roomQuantity: 1,
      actorId: ACTOR_ID,
      confirm: false,
    });
    await expect(
      convertEnquiryToBooking({
        enquiryId: String(enquiry._id),
        roomTypeId,
        roomQuantity: 1,
        actorId: ACTOR_ID,
        confirm: false,
      }),
    ).rejects.toThrow(/already converted/);
  });

  it("rejects amend when conflicting dates are taken", async () => {
    const checkIn = "2030-11-01";
    const checkOut = "2030-11-03";
    const req1 = await createPending(roomTypeId, checkIn, checkOut, "amend-a@example.test");
    const req2 = await createPending(roomTypeId, "2030-11-05", "2030-11-07", "amend-b@example.test");
    await confirmBooking({ bookingId: req1.id, physicalRoomIds: [roomA], actorId: ACTOR_ID });
    await confirmBooking({ bookingId: req2.id, physicalRoomIds: [roomA], actorId: ACTOR_ID });
    await expect(
      amendBooking({
        bookingId: req2.id,
        checkIn,
        checkOut,
        actorId: ACTOR_ID,
        reason: "Move into occupied nights",
      }),
    ).rejects.toBeInstanceOf(InventoryConflictError);
  });

  it("returns the original booking for a duplicate idempotent request", async () => {
    const checkIn = "2030-12-01";
    const checkOut = "2030-12-03";
    const first = await createPending(roomTypeId, checkIn, checkOut, "dup@example.test", "dup-key-1");
    const second = await createPending(roomTypeId, checkIn, checkOut, "dup@example.test", "dup-key-1");
    expect(second.id).toBe(first.id);
    const count = await BookingModel.countDocuments({ guestEmail: "dup@example.test" });
    expect(count).toBe(1);
  });
});

async function createPending(
  roomTypeId: string,
  checkIn: string,
  checkOut: string,
  email: string,
  idempotencyKey = `${email}-${checkIn}`,
) {
  const quoteRes = await import("@/server/services/pricing-service").then((m) =>
    m.buildQuotation({
      checkIn,
      checkOut,
      currency: "LKR",
      rooms: [{ roomTypeId, quantity: 1 }],
    }),
  );
  const created = await createPublicBookingRequest({
    checkIn,
    checkOut,
    adults: 2,
    children: 0,
    rooms: [{ roomTypeId, quantity: 1 }],
    guestName: "Integration Guest",
    guestEmail: email,
    guestPhone: "+94000000000",
    guestCountry: "LK",
    specialRequests: "",
    quotationVersion: quoteRes.version,
    totalMinor: quoteRes.totalMinor,
    consent: true,
    website: "",
    idempotencyKey,
  });
  const booking = await BookingModel.findOne({ reference: created.reference });
  return { id: String(booking?._id) };
}
