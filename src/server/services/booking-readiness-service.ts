import "server-only";

import mongoose from "mongoose";
import { integrationTestConfigReady } from "@/lib/integration-test-db";
import { databaseHealth, connectToDatabase } from "@/server/db/mongoose";
import { isBookingEngineDeploymentEnabled, isDatabaseConfigured, isEmailConfigured } from "@/config/env";
import {
  RatePlanModel,
  RoomModel,
  RoomNightInventoryModel,
  RoomTypeModel,
} from "@/server/models/hospitality";

export async function assessBookingReadiness() {
  const deploymentFlag = isBookingEngineDeploymentEnabled();
  const databaseConfigured = isDatabaseConfigured();
  const database = await databaseHealth();
  const smtpConfigured = isEmailConfigured();
  const integrationTestEnv = integrationTestConfigReady();
  const concurrencyTestsVerified = process.env.BOOKING_INTEGRATION_TESTS_VERIFIED === "true";

  let mongoConnected = database.status === "connected";
  let physicalRoomCount = 0;
  let publishedRoomTypes = 0;
  let roomsWithCapacity = 0;
  let activeRatePlans = 0;
  let uniqueIndexVerified = false;
  let transactionsProbe: "unknown" | "supported" | "unsupported" = "unknown";

  if (mongoConnected) {
    try {
      await connectToDatabase();
      physicalRoomCount = await RoomModel.countDocuments({ archivedAt: null });
      publishedRoomTypes = await RoomTypeModel.countDocuments({ publicationStatus: "PUBLISHED" });
      roomsWithCapacity = await RoomTypeModel.countDocuments({
        publicationStatus: "PUBLISHED",
        maxGuests: { $gt: 0 },
      });
      activeRatePlans = await RatePlanModel.countDocuments({ active: true, archivedAt: null });
      const indexes = await RoomNightInventoryModel.collection.indexes();
      uniqueIndexVerified = indexes.some((index) => index.unique && index.key?.roomId === 1 && index.key?.night === 1);
      try {
        const session = await mongoose.startSession();
        await session.withTransaction(async () => undefined);
        await session.endSession();
        transactionsProbe = "supported";
      } catch {
        transactionsProbe = "unsupported";
      }
    } catch {
      mongoConnected = false;
    }
  }

  return {
    deploymentFlagEnabled: deploymentFlag,
    databaseConfigured,
    mongoConnected,
    uniqueInventoryIndex: uniqueIndexVerified,
    transactionCapability: transactionsProbe,
    integrationTestEnvConfigured: integrationTestEnv.ok,
    integrationTestEnvMessage: integrationTestEnv.ok ? "" : integrationTestEnv.message,
    mongoConcurrencyTestsVerified: concurrencyTestsVerified,
    physicalRoomCount,
    sixRoomsConfigured: physicalRoomCount === 6,
    publishedRoomTypes,
    roomsWithCapacity,
    activeRatePlans,
    approvedRatesConfigured: activeRatePlans > 0,
    smtpConfigured,
    commercialPoliciesApproved: false,
    ownerActivationApproved: false,
    canEnableOperationalToggle:
      deploymentFlag &&
      mongoConnected &&
      physicalRoomCount >= 1 &&
      activeRatePlans > 0 &&
      uniqueIndexVerified,
  };
}