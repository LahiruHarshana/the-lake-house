import type { Connection } from "mongoose";
import {
  REUSABLE_E2E_TEST_DB,
  REUSABLE_INTEGRATION_TEST_DB,
  TEST_SUITE_LEASE_COLLECTION,
  applicationDatabaseName,
  isLegacyE2eDatabase,
  isLegacyGeneratedTestDatabase,
  isLegacyIntegrationDatabase,
  isProtectedDatabaseName,
  suiteForDatabase,
} from "@/lib/test-database-registry";
import { readSuiteLease } from "@/lib/test-database-lease";

export type DatabaseInventoryRow = {
  name: string;
  collectionCount: number;
  classification: "application" | "reusable_test" | "legacy_test" | "unknown" | "excluded";
  legacyKind?: "integration" | "e2e";
};

export type CleanupCandidate = {
  database: string;
  collections: string[];
  collectionCount: number;
  reason: string;
  inactive: boolean;
};

export type CleanupManifest = {
  generatedAt: string;
  applicationDatabase: string;
  reusableTestDatabases: string[];
  inventory: DatabaseInventoryRow[];
  candidates: CleanupCandidate[];
  excluded: Array<{ database: string; reason: string }>;
  recoverableCollectionCount: number;
};

export function classifyDatabase(name: string, applicationDb: string): DatabaseInventoryRow["classification"] {
  if (name === applicationDb) return "application";
  if (name === REUSABLE_INTEGRATION_TEST_DB || name === REUSABLE_E2E_TEST_DB) return "reusable_test";
  if (isLegacyGeneratedTestDatabase(name)) return "legacy_test";
  if (isProtectedDatabaseName(name, applicationDb)) return "excluded";
  return "unknown";
}

export async function inventoryCluster(connection: Connection, applicationDb = applicationDatabaseName()) {
  const admin = connection.getClient().db().admin();
  const listing = await admin.listDatabases();
  const rows: DatabaseInventoryRow[] = [];

  for (const entry of listing.databases) {
    const name = entry.name;
    if (name === "admin" || name === "local" || name === "config") {
      rows.push({ name, collectionCount: 0, classification: "excluded" });
      continue;
    }
    const db = connection.getClient().db(name);
    const collections = await db.listCollections().toArray();
    const classification = classifyDatabase(name, applicationDb);
    rows.push({
      name,
      collectionCount: collections.length,
      classification,
      legacyKind: isLegacyIntegrationDatabase(name) ? "integration" : isLegacyE2eDatabase(name) ? "e2e" : undefined,
    });
  }

  return rows;
}

const FIXTURE_COLLECTION_HINTS = new Set([
  "bookings",
  "bookingrooms",
  "roomnightinventories",
  "rooms",
  "roomtypes",
  "rateplans",
  "users",
  "enquiries",
  "pages",
  "bookingsettings",
]);

export async function isLegacyDatabaseInactive(client: Connection, dbName: string) {
  const db = client.getClient().db(dbName);
  const suite = suiteForDatabase(dbName);
  if (suite) {
    const lease = await readSuiteLease(db, suite);
    if (lease && lease.expiresAt > new Date()) return false;
  }
  return true;
}

export async function buildCleanupManifest(connection: Connection, applicationDb = applicationDatabaseName()) {
  const inventory = await inventoryCluster(connection, applicationDb);
  const candidates: CleanupCandidate[] = [];
  const excluded: CleanupManifest["excluded"] = [];

  for (const row of inventory) {
    if (row.classification === "application" || row.classification === "reusable_test") {
      excluded.push({ database: row.name, reason: `protected_${row.classification}` });
      continue;
    }
    if (row.classification === "unknown" || row.classification === "excluded") {
      excluded.push({ database: row.name, reason: row.classification === "unknown" ? "unknown_database" : "system_or_excluded" });
      continue;
    }
    if (row.classification !== "legacy_test") continue;

    const inactive = await isLegacyDatabaseInactive(connection, row.name);
    if (!inactive) {
      excluded.push({ database: row.name, reason: "active_lease_or_recent_run" });
      continue;
    }

    const db = connection.getClient().db(row.name);
    const collections = (await db.listCollections().toArray())
      .map((entry: { name: string }) => entry.name)
      .filter((name: string) => !name.startsWith("system."));

    const hasFixtureEvidence = collections.some((name) => FIXTURE_COLLECTION_HINTS.has(name.toLowerCase()));
    const onlyEmpty = collections.length === 0;

    if (!hasFixtureEvidence && !onlyEmpty && collections.length > 0) {
      excluded.push({ database: row.name, reason: "non_test_schema_evidence" });
      continue;
    }

    candidates.push({
      database: row.name,
      collections,
      collectionCount: collections.length,
      reason: row.legacyKind === "e2e" ? "legacy_e2e_run_database" : "legacy_integration_run_database",
      inactive: true,
    });
  }

  const recoverableCollectionCount = candidates.reduce((sum, row) => sum + row.collectionCount, 0);

  return {
    generatedAt: new Date().toISOString(),
    applicationDatabase: applicationDb,
    reusableTestDatabases: [REUSABLE_INTEGRATION_TEST_DB, REUSABLE_E2E_TEST_DB],
    inventory,
    candidates,
    excluded,
    recoverableCollectionCount,
  } satisfies CleanupManifest;
}

export async function executeApprovedManifest(connection: Connection, manifest: CleanupManifest, approved: CleanupManifest) {
  if (manifest.generatedAt !== approved.generatedAt) {
    throw new Error("Manifest generatedAt does not match the approved file.");
  }
  const approvedKeys = new Set(approved.candidates.map((c) => `${c.database}::${c.collections.join(",")}`));
  for (const candidate of manifest.candidates) {
    const key = `${candidate.database}::${candidate.collections.join(",")}`;
    if (!approvedKeys.has(key)) {
      throw new Error(`Candidate ${candidate.database} is not present in the approved manifest.`);
    }
    if (isProtectedDatabaseName(candidate.database, manifest.applicationDatabase)) {
      throw new Error(`Refusing to clean protected database ${candidate.database}`);
    }
    const inactive = await isLegacyDatabaseInactive(connection, candidate.database);
    if (!inactive) throw new Error(`Database ${candidate.database} is no longer inactive.`);

    const db = connection.getClient().db(candidate.database);
    for (const collection of candidate.collections) {
      if (collection === TEST_SUITE_LEASE_COLLECTION) continue;
      await db.collection(collection).drop();
    }
  }
}

export function totalCollectionCount(inventory: DatabaseInventoryRow[]) {
  return inventory.reduce((sum, row) => sum + row.collectionCount, 0);
}