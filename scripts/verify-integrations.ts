import mongoose from "mongoose";
import { loadProjectEnvFiles } from "../tests/load-project-env";
import {
  getServerEnv,
  isAuthConfigured,
  isCloudinaryConfigured,
  isDatabaseConfigured,
  isEmailConfigured,
} from "../src/config/env";
import { verifyPassword } from "../src/server/auth/password";
import { UserModel } from "../src/server/models";

loadProjectEnvFiles();

async function pingDatabase() {
  if (!isDatabaseConfigured()) {
    return { configured: false as const, connected: false as const };
  }
  const env = getServerEnv();
  const uri = env.MONGODB_URI;
  if (!uri) return { configured: false as const, connected: false as const };
  const applicationDbName = process.env.LHK_APPLICATION_DB_NAME?.trim() || env.MONGODB_DB_NAME;
  try {
    await mongoose.connect(uri, {
      dbName: applicationDbName,
      serverSelectionTimeoutMS: 8000,
    });
    await mongoose.connection.db?.admin().ping();
    const dbName = mongoose.connection.db?.databaseName ?? applicationDbName;
    await mongoose.disconnect();
    return { configured: true as const, connected: true as const, dbName };
  } catch (error) {
    await mongoose.disconnect().catch(() => undefined);
    return {
      configured: true as const,
      connected: false as const,
      message: error instanceof Error ? error.message : "unknown",
    };
  }
}

async function probeApplicationAdminLogin() {
  if (!isAuthConfigured()) {
    return { configured: false as const, verified: false as const };
  }
  const email = process.env.INITIAL_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.INITIAL_ADMIN_PASSWORD?.trim();
  if (!email || !password) {
    return { configured: false as const, verified: false as const };
  }
  if (password.length < 12) {
    return {
      configured: true as const,
      verified: false as const,
      reason: "password_policy",
      message:
        "INITIAL_ADMIN_PASSWORD is shorter than 12 characters. Existing accounts keep their hash, but the sign-in form rejects shorter passwords until RESET_ADMIN_PASSWORD=true with a compliant password via pnpm admin:init.",
    };
  }
  const env = getServerEnv();
  try {
    const applicationDbName = process.env.LHK_APPLICATION_DB_NAME?.trim() || env.MONGODB_DB_NAME;
    await mongoose.connect(env.MONGODB_URI!, { dbName: applicationDbName, serverSelectionTimeoutMS: 8000 });
    const user = await UserModel.findOne({ email, disabled: { $ne: true } });
    if (!user?.passwordHash) {
      await mongoose.disconnect();
      return { configured: true as const, verified: false as const, reason: "user_missing" as const };
    }
    const valid = await verifyPassword(user.passwordHash, password);
    await mongoose.disconnect();
    return {
      configured: true as const,
      verified: valid,
      reason: valid ? undefined : ("invalid_credentials" as const),
    };
  } catch (error) {
    await mongoose.disconnect().catch(() => undefined);
    return {
      configured: true as const,
      verified: false as const,
      reason: "error" as const,
      message: error instanceof Error ? error.message : "unknown",
    };
  }
}

async function main() {
  console.log("Integration configuration (no secrets printed):");
  console.log(`  mongodb configured: ${isDatabaseConfigured()}`);
  console.log(`  authentication configured: ${isAuthConfigured()}`);
  console.log(`  cloudinary configured: ${isCloudinaryConfigured()}`);
  console.log(`  smtp configured: ${isEmailConfigured()}`);

  const database = await pingDatabase();
  console.log(`  mongodb connected (application db): ${database.connected}`);
  if ("dbName" in database && database.dbName) {
    console.log(`  application database name: ${database.dbName}`);
  }
  if ("message" in database && database.message) {
    console.log(`  mongodb error: ${database.message}`);
  }

  const auth = await probeApplicationAdminLogin();
  console.log(`  application admin login probe configured: ${auth.configured}`);
  if (auth.configured) {
    console.log(`  application admin login verified: ${auth.verified}`);
    if ("reason" in auth && auth.reason === "password_policy" && auth.message) {
      console.log(`  application admin note: ${auth.message}`);
    }
    if ("reason" in auth && auth.reason === "invalid_credentials") {
      console.log("  application admin note: credentials did not match the stored hash.");
    }
  }

  console.log("  cloudinary upload: not exercised in this script (configuration only).");
  console.log("  smtp delivery: not exercised in this script (configuration only; E2E uses LHK_E2E_MOCK_EMAIL).");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});