import { describe, expect, it } from "vitest";
import {
  IntegrationTestGuardError,
  assertConnectedTestDatabase,
  assertSafeIntegrationDatabaseName,
  resolveIntegrationTestDatabase,
  integrationTestConfigReady,
} from "@/lib/integration-test-db";
import {
  REUSABLE_E2E_TEST_DB,
  REUSABLE_INTEGRATION_TEST_DB,
  isLegacyE2eDatabase,
  isLegacyIntegrationDatabase,
  isProtectedDatabaseName,
} from "@/lib/test-database-registry";
import { assertAllowedTestDatabaseConnected } from "@/lib/test-database-lease-guards";

const env = (patch: Record<string, string>) =>
  ({ NODE_ENV: "test", MONGODB_DB_NAME: "lake_house_koggala", ...patch }) as unknown as NodeJS.ProcessEnv;

describe("integration test database guards", () => {
  it("requires the existing MONGODB_URI and uses the reusable integration database", () => {
    expect(() => resolveIntegrationTestDatabase(env({}))).toThrow(IntegrationTestGuardError);
    const config = resolveIntegrationTestDatabase(
      env({
        MONGODB_URI: "mongodb://127.0.0.1:27017",
      }),
    );
    expect(config.uri).toBe("mongodb://127.0.0.1:27017");
    expect(config.dbName).toBe(REUSABLE_INTEGRATION_TEST_DB);
    expect(config.applicationDbName).toBe("lake_house_koggala");
  });

  it("rejects application and legacy per-run database names", () => {
    expect(() => assertSafeIntegrationDatabaseName("lake_house_koggala")).toThrow(IntegrationTestGuardError);
    expect(() => assertSafeIntegrationDatabaseName(REUSABLE_INTEGRATION_TEST_DB)).not.toThrow();
    expect(() => assertSafeIntegrationDatabaseName("lhk_test_booking_abc123")).toThrow(/reusable database/);
    expect(() =>
      assertSafeIntegrationDatabaseName("lhk_test_booking_abc123", "lake_house_koggala"),
    ).toThrow();
  });

  it("aborts when the connected database is the application database", () => {
    expect(() =>
      assertConnectedTestDatabase(REUSABLE_INTEGRATION_TEST_DB, "lake_house_koggala", "lake_house_koggala"),
    ).toThrow(/application database/);
    expect(() =>
      assertAllowedTestDatabaseConnected(REUSABLE_INTEGRATION_TEST_DB, "lhk_test_booking_wrong", "lake_house_koggala"),
    ).toThrow(/does not match/);
  });

  it("readiness check uses MONGODB_URI without a second cluster", () => {
    expect(integrationTestConfigReady(env({})).ok).toBe(false);
    const ready = integrationTestConfigReady(env({ MONGODB_URI: "mongodb://127.0.0.1:27017" }));
    expect(ready.ok).toBe(true);
  });
});

describe("legacy database identification", () => {
  it("detects historical run-specific databases", () => {
    expect(isLegacyIntegrationDatabase("lhk_test_booking_ab12cd")).toBe(true);
    expect(isLegacyIntegrationDatabase(REUSABLE_INTEGRATION_TEST_DB)).toBe(false);
    expect(isLegacyE2eDatabase("lhk_e2e_ab12cd")).toBe(true);
    expect(isLegacyE2eDatabase(REUSABLE_E2E_TEST_DB)).toBe(false);
  });

  it("protects application and reusable databases from cleanup heuristics", () => {
    expect(isProtectedDatabaseName("lake_house_koggala", "lake_house_koggala")).toBe(true);
    expect(isProtectedDatabaseName(REUSABLE_INTEGRATION_TEST_DB, "lake_house_koggala")).toBe(true);
    expect(isProtectedDatabaseName("lhk_test_booking_oldrun1", "lake_house_koggala")).toBe(false);
  });
});