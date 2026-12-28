# MongoDB test database audit

**Generated:** 23 December 2026 (`pnpm db:test-audit`)

## Summary

| Metric | Value |
|--------|-------|
| Accessible databases | 19 |
| Total collections (enumerated) | **500** (Atlas limit reached) |
| Application DB (`lake_house_koggala`) | 34 collections — **protected** |
| Legacy integration DBs (`lhk_test_booking_<id>`) | 7 databases, 213 collections |
| Legacy E2E DBs (`lhk_e2e_<id>`) | 8 databases, 247 collections |
| **Recoverable legacy collections (dry-run)** | **460** |
| Reusable DBs (`lhk_test_booking`, `lhk_e2e_testing`) | Not present yet (blocked until space freed) |

## Root cause

Prior test runs created a **new database per execution**, each provisioning ~33 Mongoose collections. Collections persist after `deleteMany` cleanup, so the cluster hit the **500 collection** tier limit.

## Protected (never auto-delete)

- `lake_house_koggala` (application)
- `lhk_test_booking` (reusable integration — future)
- `lhk_e2e_testing` (reusable E2E — future)
- `sample_mflix` and other unknown databases (excluded from cleanup manifest)

## Owner cleanup

1. Review `docs/legacy-cleanup-manifest.json` (from `pnpm db:test-cleanup --dry-run --out=...`).
2. After approval: `pnpm db:test-cleanup --execute --manifest=docs/legacy-cleanup-manifest.json`
3. Re-run `pnpm db:test-audit` — expect total collections well below 500.
4. Run `pnpm test:integration` and `pnpm test:e2e` twice; collection count should stay stable (reusable DBs only).