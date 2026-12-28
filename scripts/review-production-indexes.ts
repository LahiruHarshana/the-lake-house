/**
 * Non-destructive index listing for production review. Does not call syncIndexes() or drop data.
 * Usage: pnpm tsx scripts/review-production-indexes.ts
 */
import mongoose from "mongoose";
import { loadProjectEnvFiles } from "../tests/load-project-env";
import { getServerEnv, isDatabaseConfigured } from "../src/config/env";

loadProjectEnvFiles();

async function main() {
  if (!isDatabaseConfigured()) {
    console.error("MONGODB_URI / MONGODB_DB_NAME not configured.");
    process.exit(1);
  }
  const env = getServerEnv();
  await mongoose.connect(env.MONGODB_URI!, { dbName: env.MONGODB_DB_NAME });
  const db = mongoose.connection.db;
  if (!db) throw new Error("No database handle");
  const collections = await db.listCollections().toArray();
  console.log(`Database: ${env.MONGODB_DB_NAME}`);
  for (const meta of collections.sort((a, b) => a.name.localeCompare(b.name))) {
    const indexes = await db.collection(meta.name).indexes();
    console.log(`\n${meta.name}`);
    for (const index of indexes) {
      console.log(`  - ${index.name}: ${JSON.stringify(index.key)}${index.unique ? " (unique)" : ""}`);
    }
  }
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});