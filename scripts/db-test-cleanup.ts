import { readFileSync, writeFileSync } from "node:fs";
import mongoose from "mongoose";
import { loadProjectEnvFiles } from "../tests/load-project-env";
import { applicationDatabaseName } from "../src/lib/test-database-registry";
import { buildCleanupManifest, executeApprovedManifest, type CleanupManifest } from "../src/lib/test-database-cleanup";

loadProjectEnvFiles();

function parseArgs() {
  const dryRun = process.argv.includes("--dry-run");
  const manifestPath = process.argv.find((arg) => arg.startsWith("--manifest="))?.split("=")[1];
  const execute = process.argv.includes("--execute");
  const outPath = process.argv.find((arg) => arg.startsWith("--out="))?.split("=")[1];
  return { dryRun, manifestPath, execute, outPath };
}

async function main() {
  const { dryRun, manifestPath, execute, outPath } = parseArgs();
  if (!dryRun && !execute) {
    console.error("Usage: pnpm db:test-cleanup --dry-run [--out=manifest.json]");
    console.error("       pnpm db:test-cleanup --execute --manifest=approved.json");
    process.exit(1);
  }

  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    console.error("MONGODB_URI is not configured.");
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15_000 });

  try {
    const manifest = await buildCleanupManifest(mongoose.connection, applicationDatabaseName());

    if (dryRun) {
      const json = JSON.stringify(manifest, null, 2);
      if (outPath) writeFileSync(outPath, json, "utf8");
      console.log(json);
      console.error(`\nDry run only. ${manifest.candidates.length} database(s), ${manifest.recoverableCollectionCount} collection(s) recoverable.`);
      console.error("Owner approval required before --execute.");
      return;
    }

    if (!manifestPath) {
      console.error("--execute requires --manifest=path/to/approved.json");
      process.exit(1);
    }

    const approved = JSON.parse(readFileSync(manifestPath, "utf8")) as CleanupManifest;
    await executeApprovedManifest(mongoose.connection, manifest, approved);
    console.log("Approved legacy collections dropped. Re-run pnpm db:test-audit to verify.");
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});