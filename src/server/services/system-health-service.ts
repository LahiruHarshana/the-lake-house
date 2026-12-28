import "server-only";

import { verifyPassword } from "@/server/auth/password";
import { getServerEnv, isAuthConfigured, isCloudinaryConfigured, isDatabaseConfigured, isEmailConfigured } from "@/config/env";
import { connectToDatabase, databaseHealth } from "@/server/db/mongoose";
import { UserModel } from "@/server/models";
import { assessBookingReadiness } from "@/server/services/booking-readiness-service";
import { getStoredIntegrationVerifications } from "@/server/services/integration-verification-service";

export async function getSystemHealthDiagnostics() {
  const readiness = await assessBookingReadiness();
  const database = await databaseHealth();
  const env = getServerEnv();

  let adminLoginProbe: {
    configured: boolean;
    verified: boolean;
    reason?: string;
  } = { configured: false, verified: false };

  if (isAuthConfigured()) {
    const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.INITIAL_ADMIN_PASSWORD?.trim();
    adminLoginProbe.configured = Boolean(email && password);
    if (password && password.length < 12) {
      adminLoginProbe = {
        configured: true,
        verified: false,
        reason: "INITIAL_ADMIN_PASSWORD is shorter than 12 characters (UI login blocked until owner reset).",
      };
    } else if (email && password && database.status === "connected") {
      try {
        await connectToDatabase();
        const user = await UserModel.findOne({ email, disabled: { $ne: true } }).select("+passwordHash");
        if (!user?.passwordHash) {
          adminLoginProbe = { configured: true, verified: false, reason: "No active administrator found for INITIAL_ADMIN_EMAIL." };
        } else {
          const ok = await verifyPassword(user.passwordHash, password);
          adminLoginProbe = { configured: true, verified: ok, reason: ok ? undefined : "INITIAL_ADMIN_PASSWORD does not match stored hash." };
        }
      } catch {
        adminLoginProbe = { configured: true, verified: false, reason: "Administrator probe failed." };
      }
    }
  }

  const verifications = await getStoredIntegrationVerifications();

  return {
    mongodb: {
      configured: isDatabaseConfigured(),
      connected: database.status === "connected",
      databaseName: env.MONGODB_DB_NAME,
    },
    cloudinary: {
      configured: isCloudinaryConfigured(),
      connected: isCloudinaryConfigured(),
      verified: verifications.cloudinary.status === "verified",
      failed: verifications.cloudinary.status === "failed",
      lastVerifiedAt: verifications.cloudinary.verifiedAt,
      message: verifications.cloudinary.message,
      liveUploadVerified: verifications.cloudinary.status === "verified",
    },
    smtp: {
      configured: isEmailConfigured(),
      connected: isEmailConfigured(),
      verified: verifications.smtp.status === "verified",
      failed: verifications.smtp.status === "failed",
      lastVerifiedAt: verifications.smtp.verifiedAt,
      message: verifications.smtp.message,
      liveDeliveryVerified: verifications.smtp.status === "verified",
    },
    authentication: adminLoginProbe,
    booking: readiness,
    deployment: {
      nodeEnv: process.env.NODE_ENV ?? "development",
      siteIndexingEnabled: env.SITE_INDEXING_ENABLED === "true",
      bookingEngineEnabled: env.BOOKING_ENGINE_ENABLED === "true",
      bookingIntegrationTestsVerified: process.env.BOOKING_INTEGRATION_TESTS_VERIFIED === "true",
      e2eEmailMockActive: process.env.NODE_ENV !== "production" && process.env.LHK_E2E_MOCK_EMAIL === "true",
    },
  };
}