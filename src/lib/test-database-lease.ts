import type { mongo } from "mongoose";

type Db = mongo.Db;
import { IntegrationTestGuardError } from "@/lib/integration-test-db";
import {
  DEFAULT_LEASE_HEARTBEAT_MS,
  DEFAULT_LEASE_TTL_MS,
  TEST_SUITE_LEASE_COLLECTION,
  type TestSuiteKind,
  ALLOWED_TEST_DATABASES,
  applicationDatabaseName,
  isAllowedTestDatabaseName,
} from "@/lib/test-database-registry";
import { assertAllowedTestDatabaseConnected } from "@/lib/test-database-lease-guards";

export { assertAllowedTestDatabaseConnected } from "@/lib/test-database-lease-guards";

export type SuiteLeaseDocument = {
  _id: TestSuiteKind;
  ownerId: string;
  runId: string;
  acquiredAt: Date;
  expiresAt: Date;
  heartbeatAt: Date;
};

export class TestSuiteLeaseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TestSuiteLeaseError";
  }
}

function leases(db: Db) {
  return db.collection<SuiteLeaseDocument>(TEST_SUITE_LEASE_COLLECTION);
}

export async function acquireTestSuiteLease(
  db: Db,
  suite: TestSuiteKind,
  options?: { ownerId?: string; runId?: string; ttlMs?: number },
): Promise<{ ownerId: string; runId: string }> {
  const ownerId = options?.ownerId ?? generateOwnerId();
  const runId = options?.runId ?? ownerId;
  const ttlMs = options?.ttlMs ?? DEFAULT_LEASE_TTL_MS;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ttlMs);

  for (let attempt = 0; attempt < 5; attempt++) {
    const current = await leases(db).findOne({ _id: suite });
    if (current && current.expiresAt > now && current.ownerId !== ownerId) {
      throw new TestSuiteLeaseError(
        `Test suite "${suite}" is locked by another run (expires ${current.expiresAt.toISOString()}).`,
      );
    }

    const updated = await leases(db).findOneAndUpdate(
      {
        _id: suite,
        $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $lte: now } }, { ownerId }],
      },
      {
        $set: { ownerId, runId, acquiredAt: now, expiresAt, heartbeatAt: now },
      },
      { upsert: true, returnDocument: "after" },
    );

    if (updated?.ownerId === ownerId) {
      return { ownerId, runId };
    }
  }

  throw new TestSuiteLeaseError(`Could not acquire lease for test suite "${suite}".`);
}

export async function renewTestSuiteLease(db: Db, suite: TestSuiteKind, ownerId: string, ttlMs = DEFAULT_LEASE_TTL_MS) {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ttlMs);
  const result = await leases(db).findOneAndUpdate(
    { _id: suite, ownerId, expiresAt: { $gt: now } },
    { $set: { heartbeatAt: now, expiresAt } },
    { returnDocument: "after" },
  );
  if (!result) {
    throw new TestSuiteLeaseError(`Lease heartbeat failed for suite "${suite}" — ownership lost.`);
  }
}

export async function releaseTestSuiteLease(db: Db, suite: TestSuiteKind, ownerId: string) {
  const result = await leases(db).deleteOne({ _id: suite, ownerId });
  if (result.deletedCount !== 1) {
    throw new TestSuiteLeaseError(`Lease release failed for suite "${suite}" (owner mismatch or already released).`);
  }
}

export async function readSuiteLease(db: Db, suite: TestSuiteKind) {
  return leases(db).findOne({ _id: suite });
}

export async function cleanupTestFixtures(
  db: Db,
  expectedDbName: string,
  applicationDbName = applicationDatabaseName(),
) {
  assertAllowedTestDatabaseConnected(expectedDbName, db.databaseName, applicationDbName);
  const names = await db.listCollections().toArray();
  for (const meta of names) {
    if (meta.name.startsWith("system.")) continue;
    if (meta.name === TEST_SUITE_LEASE_COLLECTION) continue;
    await db.collection(meta.name).deleteMany({});
  }
}

export function generateOwnerId() {
  return `run_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function leaseHeartbeatIntervalMs() {
  return DEFAULT_LEASE_HEARTBEAT_MS;
}

export function assertLeaseOwnerMatches(envOwner: string | undefined, ownerId: string) {
  if (!envOwner) return;
  if (envOwner !== ownerId) {
    throw new IntegrationTestGuardError("Test lease owner in environment does not match active lease.");
  }
}

export function validateExpectedTestDatabase(dbName: string, applicationDbName = applicationDatabaseName()) {
  if (!isAllowedTestDatabaseName(dbName)) {
    throw new IntegrationTestGuardError(
      `Database "${dbName}" is not an approved reusable test database (${ALLOWED_TEST_DATABASES.join(", ")}).`,
    );
  }
  if (dbName === applicationDbName) {
    throw new IntegrationTestGuardError(`Refusing to use application database "${applicationDbName}" for tests.`);
  }
}