/** Shared names and guards for reusable MongoDB test databases. */

import { randomBytes } from "node:crypto";

export const REUSABLE_INTEGRATION_TEST_DB = "lhk_test_booking";
export const REUSABLE_E2E_TEST_DB = "lhk_e2e_testing";
export const TEST_SUITE_LEASE_COLLECTION = "_lhk_test_suite_leases";

export const DEFAULT_LEASE_TTL_MS = 45 * 60 * 1000;
export const DEFAULT_LEASE_HEARTBEAT_MS = 60 * 1000;

export const ALLOWED_TEST_DATABASES = [REUSABLE_INTEGRATION_TEST_DB, REUSABLE_E2E_TEST_DB] as const;
export type AllowedTestDatabase = (typeof ALLOWED_TEST_DATABASES)[number];

/** Per-run id prefix: historical integration databases used `lhk_test_booking_<id>`. */
const LEGACY_INTEGRATION_DB = /^lhk_test_booking_[a-z0-9]+$/i;
/** Historical E2E databases used `lhk_e2e_<id>` (excluding reusable `lhk_e2e_testing`). */
const LEGACY_E2E_DB = /^lhk_e2e_[a-z0-9]+$/i;

const FORBIDDEN_APPLICATION_NAMES = new Set(
  ["lake_house_koggala", "lake-house-koggala", "production", "prod", "staging"].map((s) => s.toLowerCase()),
);

export type TestSuiteKind = "integration" | "e2e";

export function generateTestRunId(runId?: string) {
  const safeId = (runId ?? `${Date.now().toString(36)}${randomBytes(4).toString("hex")}`).replace(
    /[^a-zA-Z0-9]/g,
    "",
  ).toLowerCase();
  if (!safeId) throw new Error("Could not generate test run id.");
  return safeId;
}

export function applicationDatabaseName(env: NodeJS.ProcessEnv = process.env) {
  return (env.LHK_APPLICATION_DB_NAME || env.MONGODB_DB_NAME || "lake_house_koggala").trim();
}

export function isAllowedTestDatabaseName(dbName: string): dbName is AllowedTestDatabase {
  return (ALLOWED_TEST_DATABASES as readonly string[]).includes(dbName.trim());
}

export function isLegacyIntegrationDatabase(dbName: string) {
  return LEGACY_INTEGRATION_DB.test(dbName.trim());
}

export function isLegacyE2eDatabase(dbName: string) {
  const normalized = dbName.trim();
  if (normalized === REUSABLE_E2E_TEST_DB) return false;
  return LEGACY_E2E_DB.test(normalized);
}

export function isLegacyGeneratedTestDatabase(dbName: string) {
  return isLegacyIntegrationDatabase(dbName) || isLegacyE2eDatabase(dbName);
}

export function isProtectedDatabaseName(dbName: string, applicationDbName = applicationDatabaseName()) {
  const normalized = dbName.trim().toLowerCase();
  if (!normalized) return true;
  if (normalized === applicationDbName.toLowerCase()) return true;
  if (FORBIDDEN_APPLICATION_NAMES.has(normalized)) return true;
  if (isAllowedTestDatabaseName(dbName)) return true;
  return false;
}

export function suiteForDatabase(dbName: string): TestSuiteKind | null {
  if (dbName === REUSABLE_INTEGRATION_TEST_DB) return "integration";
  if (dbName === REUSABLE_E2E_TEST_DB) return "e2e";
  return null;
}