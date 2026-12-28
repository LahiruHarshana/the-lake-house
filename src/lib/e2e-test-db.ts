/** E2E Playwright database isolation — same MongoDB URI, reusable test database. */

import { IntegrationTestGuardError, applicationDatabaseName } from "@/lib/integration-test-db";
import {
  REUSABLE_E2E_TEST_DB,
  generateTestRunId,
  isAllowedTestDatabaseName,
} from "@/lib/test-database-registry";

export type E2eDatabaseConfig = {
  uri: string;
  dbName: string;
  applicationDbName: string;
  runId: string;
};

/** @deprecated Per-run E2E databases are no longer created. */
export function generateE2eDatabaseName(runId?: string) {
  return `lhk_e2e_${generateTestRunId(runId)}`;
}

export function assertSafeE2eDatabaseName(dbName: string, applicationDbName = applicationDatabaseName()) {
  const normalized = dbName.trim();
  if (!isAllowedTestDatabaseName(normalized) || normalized !== REUSABLE_E2E_TEST_DB) {
    throw new IntegrationTestGuardError(
      `E2E tests must use reusable database "${REUSABLE_E2E_TEST_DB}" (got "${normalized}").`,
    );
  }
  if (normalized === applicationDbName.trim()) {
    throw new IntegrationTestGuardError(`Refusing to use the application database "${applicationDbName}" for E2E.`);
  }
}

export function resolveE2eDatabase(env: NodeJS.ProcessEnv = process.env): E2eDatabaseConfig {
  const uri = env.MONGODB_URI?.trim();
  if (!uri) {
    throw new IntegrationTestGuardError("MONGODB_URI is required for E2E provisioning.");
  }
  const applicationDbName = applicationDatabaseName(env);
  const dbName = env.LHK_E2E_DB_NAME?.trim() || REUSABLE_E2E_TEST_DB;
  assertSafeE2eDatabaseName(dbName, applicationDbName);
  const runId = env.LHK_E2E_RUN_ID?.trim() || env.LHK_TEST_RUN_ID?.trim() || generateTestRunId();
  return { uri, dbName, applicationDbName, runId };
}