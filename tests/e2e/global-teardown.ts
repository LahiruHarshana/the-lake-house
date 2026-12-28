import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { resolveE2eDatabase } from "@/lib/e2e-test-db";
import { releaseTestSuiteLease } from "@/lib/test-database-lease";
import { loadProjectEnvFiles } from "../load-project-env";

const RUNTIME_ENV_PATH = path.join(process.cwd(), "tests/e2e/.runtime-env");

function readRuntimeEnv(): Record<string, string> {
  if (!existsSync(RUNTIME_ENV_PATH)) return {};
  const values: Record<string, string> = {};
  for (const line of readFileSync(RUNTIME_ENV_PATH, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    values[trimmed.slice(0, index)] = trimmed.slice(index + 1);
  }
  return values;
}

export default async function globalTeardown() {
  loadProjectEnvFiles();
  const runtime = readRuntimeEnv();
  const ownerId = runtime.LHK_E2E_LEASE_OWNER?.trim();
  if (!ownerId) return;

  const config = resolveE2eDatabase({
    ...process.env,
    MONGODB_DB_NAME: runtime.MONGODB_DB_NAME ?? process.env.MONGODB_DB_NAME,
    LHK_E2E_DB_NAME: runtime.LHK_E2E_DB_NAME ?? process.env.LHK_E2E_DB_NAME,
  });

  await mongoose.connect(config.uri, { dbName: config.dbName, serverSelectionTimeoutMS: 10_000 });
  const db = mongoose.connection.db;
  if (db) {
    try {
      await releaseTestSuiteLease(db, "e2e", ownerId);
    } catch {
      /* ignore teardown release failures */
    }
  }
  await mongoose.disconnect();
}