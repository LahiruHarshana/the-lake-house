# Phase 07A.1 — MongoDB test database lifecycle fix

## Root cause

Each integration/E2E run created a unique database (`lhk_test_booking_<id>`, `lhk_e2e_<id>`). Mongoose left **~33 collections per database** after tests. The Atlas cluster reached **500 collections**, blocking new collections (including new reusable DBs).

## Architecture change

| Before | After |
|--------|-------|
| New DB per run | **`lhk_test_booking`** + **`lhk_e2e_testing`** only |
| No suite locking | **`_lhk_test_suite_leases`** with atomic acquire / release / stale recovery |
| Ad-hoc cleanup | **`cleanupTestFixtures`** preserves lease collection |
| No inventory | **`pnpm db:test-audit`**, **`pnpm db:test-cleanup --dry-run`** |

## Safety guarantees

- Exact allowlist for test database names; application DB rejected before connect.
- Connected `databaseName` verified against expected reusable name.
- No `dropDatabase()`; legacy cleanup drops **named collections** only from an approved manifest.
- Leases prevent concurrent integration vs E2E vs second suite of same type.
- `LHK_TEST_RUN_ID` / `LHK_E2E_RUN_ID` distinguish runs inside the same database.

## Files changed

- `src/lib/test-database-registry.ts`, `test-database-lease.ts`, `test-database-lease-guards.ts`, `test-database-cleanup.ts`
- `src/lib/integration-test-db.ts`, `src/lib/e2e-test-db.ts`
- `tests/integration/booking-concurrency.test.ts`, `tests/e2e/provision-environment.ts`, `tests/e2e/global-teardown.ts`
- `playwright.config.ts`, `scripts/db-test-audit.ts`, `scripts/db-test-cleanup.ts`
- Unit tests: `integration-db-safety.test.ts`, `test-database-cleanup.test.ts`
- Docs: `SAFE_INTEGRATION_TEST_SETUP.md`, `MONGODB_TEST_DATABASE_AUDIT.md`, `.env.example`

## Inventory (23 Dec 2026)

- **460** legacy collections recoverable across **15** legacy databases (see `MONGODB_TEST_DATABASE_AUDIT.md`).
- Dry-run manifest: `docs/legacy-cleanup-manifest.json`

## Verification results

| Check | Result |
|-------|--------|
| `pnpm lint` | Pass |
| `pnpm typecheck` | Pass |
| `pnpm test` | **44 passed** |
| `pnpm db:test-audit` | Pass — 500 collections, 460 recoverable legacy |
| `pnpm db:test-cleanup --dry-run` | Pass — manifest written |
| `pnpm test:integration` | **Failed** — still at 500 collection cap until legacy cleanup approved |
| `pnpm test:e2e` | **Not run** (expected same cap until cleanup) |
| `env -u NODE_ENV pnpm build` | Pass |

## Remaining blockers

1. **Owner approval** to run `pnpm db:test-cleanup --execute --manifest=docs/legacy-cleanup-manifest.json` (frees ~460 collections).
2. After cleanup: re-verify integration + E2E **twice**; confirm collection total stable.
3. Complete Phase 07A screenshots (`tests/e2e/phase-07a-screenshots.spec.ts`) once E2E runs.

Cinematic hero and production booking flags unchanged.