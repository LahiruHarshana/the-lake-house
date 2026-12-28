/** Guards for MongoDB integration tests — no server-only import. */

import {
  REUSABLE_INTEGRATION_TEST_DB,
  applicationDatabaseName as registryApplicationDatabaseName,
  generateTestRunId,
  isAllowedTestDatabaseName,
} from "@/lib/test-database-registry";

export class IntegrationTestGuardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IntegrationTestGuardError";
  }
}

export type IntegrationTestDatabaseConfig = {
  uri: string;
  dbName: string;
  applicationDbName: string;
  runId: string;
};

export function applicationDatabaseName(env: NodeJS.ProcessEnv = process.env) {
  return registryApplicationDatabaseName(env);
}

/** @deprecated Use generateTestRunId — per-run databases are no longer created. */
export function generateIntegrationTestDatabaseName(runId?: string) {
  return `${REUSABLE_INTEGRATION_TEST_DB}_${generateTestRunId(runId)}`;
}

export function assertSafeIntegrationDatabaseName(dbName: string, applicationDbName = applicationDatabaseName()) {
  const normalized = dbName.trim();
  if (!normalized) {
    throw new IntegrationTestGuardError("Integration test database name must be non-empty.");
  }
  if (!isAllowedTestDatabaseName(normalized)) {
    throw new IntegrationTestGuardError(
      `Integration tests must use reusable database "${REUSABLE_INTEGRATION_TEST_DB}" (got "${normalized}").`,
    );
  }
  if (normalized === applicationDbName.trim()) {
    throw new IntegrationTestGuardError(
      `Refusing to use the application database "${applicationDbName}" for integration tests.`,
    );
  }
}

export function resolveIntegrationTestDatabase(env: NodeJS.ProcessEnv = process.env): IntegrationTestDatabaseConfig {
  const uri = env.MONGODB_URI?.trim();
  if (!uri) {
    throw new IntegrationTestGuardError("MONGODB_URI is required. Load the existing project MongoDB configuration.");
  }
  const applicationDbName = applicationDatabaseName(env);
  const dbName = env.LHK_INTEGRATION_DB_NAME?.trim() || REUSABLE_INTEGRATION_TEST_DB;
  assertSafeIntegrationDatabaseName(dbName, applicationDbName);
  const runId = env.LHK_TEST_RUN_ID?.trim() || generateTestRunId();
  return { uri, dbName, applicationDbName, runId };
}

export function assertConnectedTestDatabase(
  expectedDbName: string,
  actualDbName: string,
  applicationDbName = applicationDatabaseName(),
) {
  assertSafeIntegrationDatabaseName(expectedDbName, applicationDbName);
  if (actualDbName === applicationDbName) {
    throw new IntegrationTestGuardError(
      `Connected to the application database "${actualDbName}". Aborting before any writes.`,
    );
  }
  if (actualDbName !== expectedDbName) {
    throw new IntegrationTestGuardError(
      `Connected database "${actualDbName}" does not match expected test database "${expectedDbName}". Aborting.`,
    );
  }
}

export function prepareIntegrationTestProcessEnv(env: NodeJS.ProcessEnv = process.env) {
  const applicationDbName = (env.MONGODB_DB_NAME || "lake_house_koggala").trim();
  env.LHK_APPLICATION_DB_NAME = applicationDbName;
  env.LHK_INTEGRATION_DB_NAME = REUSABLE_INTEGRATION_TEST_DB;
  env.LHK_TEST_RUN_ID = env.LHK_TEST_RUN_ID?.trim() || generateTestRunId();
  const config = resolveIntegrationTestDatabase(env);
  env.MONGODB_DB_NAME = config.dbName;
  env.LHK_INTEGRATION_RUN = "true";
  return config;
}

export function integrationTestConfigReady(env: NodeJS.ProcessEnv = process.env) {
  try {
    const uri = env.MONGODB_URI?.trim();
    if (!uri) {
      throw new IntegrationTestGuardError("MONGODB_URI is not configured.");
    }
    const config = resolveIntegrationTestDatabase(env);
    return { ok: true as const, config };
  } catch (error) {
    return {
      ok: false as const,
      message: error instanceof IntegrationTestGuardError ? error.message : "Integration test config invalid.",
    };
  }
}

export function integrationTestGuardStatus(env: NodeJS.ProcessEnv = process.env) {
  return integrationTestConfigReady(env);
}