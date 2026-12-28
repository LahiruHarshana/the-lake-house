/**
 * Dry-run only from the CLI. Live reconciliation requires an authenticated
 * POST to /api/v1/admin/media/reconcile (see docs/MEDIA_REFERENCE_ARCHITECTURE.md).
 */

const dryRun = process.argv.includes("--dry-run");

async function main() {
  if (dryRun) {
    console.log(
      "Dry run: reconciliation recomputes usageReferences from room types, gallery items, experiences, and dining.",
    );
    console.log("Run a live reconcile via POST /api/v1/admin/media/reconcile as an authorized administrator.");
    return;
  }
  console.error("Live reconcile is not run from the CLI (server-only services). Use --dry-run or the admin API.");
  process.exit(1);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});