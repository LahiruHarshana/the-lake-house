# Database backup and restore

**Database:** MongoDB Atlas (`MONGODB_DB_NAME`, default `lake_house_koggala`).

## Backup

1. Use Atlas **continuous backup** or **scheduled snapshots** per your cluster tier.
2. Before first production deploy or schema-sensitive release, take a **manual snapshot** and note the snapshot ID.
3. Export critical config separately: `SiteSettings`, booking settings, rate plans (optional JSON export via admin reports).

## Restore (non-destructive procedure)

1. Create a **new** database from snapshot (or restore to a new cluster/database name).
2. Point a **staging** deployment `MONGODB_URI` / db name at the restored copy.
3. Verify application health and booking counts.
4. Only promote to production URI after owner approval — **do not** overwrite production without a fresh snapshot of current production.

## Index review

`pnpm db:indexes-review` lists indexes without running `syncIndexes()`.

## Test databases

- Integration: `lhk_test_booking_*` (ephemeral).
- E2E: `lhk_e2e_*` (ephemeral).

Never point automated tests at the business database name without guards.