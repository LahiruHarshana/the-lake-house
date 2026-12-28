import mongoose from "mongoose";
import { loadProjectEnvFiles } from "../tests/load-project-env";
import { applicationDatabaseName } from "../src/lib/test-database-registry";
import { inventoryCluster, totalCollectionCount } from "../src/lib/test-database-cleanup";

loadProjectEnvFiles();

async function main() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.error("MONGODB_URI is not configured.");
    process.exit(1);
  }

  const applicationDb = applicationDatabaseName();

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 15_000 });
    const inventory = await inventoryCluster(mongoose.connection, applicationDb);
    const legacyIntegration = inventory.filter((row) => row.legacyKind === "integration");
    const legacyE2e = inventory.filter((row) => row.legacyKind === "e2e");
    const legacyCollections = [...legacyIntegration, ...legacyE2e].reduce((sum, row) => sum + row.collectionCount, 0);

    console.log("MongoDB test database audit (read-only)");
    console.log(`Application database (protected): ${applicationDb}`);
    console.log(`Reusable test databases: lhk_test_booking, lhk_e2e_testing`);
    console.log(`Accessible databases: ${inventory.length}`);
    console.log(`Total collections (listed databases): ${totalCollectionCount(inventory)}`);
    console.log(`Legacy integration databases: ${legacyIntegration.length} (${legacyIntegration.reduce((s, r) => s + r.collectionCount, 0)} collections)`);
    console.log(`Legacy E2E databases: ${legacyE2e.length} (${legacyE2e.reduce((s, r) => s + r.collectionCount, 0)} collections)`);
    console.log(`Estimated recoverable legacy collections: ${legacyCollections}`);
    console.log("");
    console.log("Database inventory:");
    for (const row of inventory.sort((a, b) => a.name.localeCompare(b.name))) {
      console.log(
        `  - ${row.name}: ${row.collectionCount} collections [${row.classification}${row.legacyKind ? `/${row.legacyKind}` : ""}]`,
      );
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (/not authorized|unauthorized|privilege/i.test(message)) {
      console.error("Database enumeration is restricted for this user:", message);
      process.exit(2);
    }
    throw error;
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});