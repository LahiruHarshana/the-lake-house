# Phase 04 QA report

**Date:** 2026-12-21 (final authentication & E2E closure)

## Automated checks (final run)

| Command | Result |
| --- | --- |
| `pnpm lint` | **Pass** (0 errors, 0 warnings) |
| `pnpm typecheck` | **Pass** |
| `pnpm test` | **33 passed** (7 files) |
| `pnpm test:integration` | **9 passed** — isolated `lhk_test_booking_*` on existing `MONGODB_URI`; no writes to `lake_house_koggala` |
| `env -u NODE_ENV pnpm build` | **Pass** |
| `pnpm test:e2e` | **30 passed**, **0 failed**, **0 skipped** |
| `pnpm integrations:verify` | MongoDB / auth / Cloudinary / SMTP **configured**; application DB **connected**; admin login probe documents password-policy compliance |

## E2E authentication (isolated)

- Playwright provisions `lhk_e2e_<run_id>` via `scripts/run-e2e-dev-server.mjs` (same `MONGODB_URI`, never the business database).
- Credentials: optional `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD` (12+ characters); otherwise auto-generated per run in gitignored `tests/e2e/.runtime-env`.
- `INITIAL_ADMIN_PASSWORD` in `.env` is **not** used for E2E and is **not** reset automatically.
- Email: `LHK_E2E_MOCK_EMAIL=true` during E2E (no guest SMTP).

### Authenticated workflows exercised

- Staff login (desktop + mobile)
- Room management UI
- CMS page publish (API)
- Manual booking creation, confirmation, overlapping confirmation **409**
- Payment recording, check-in, check-out, housekeeping unit update
- Enquiry conversion
- Booking wizard + release readiness UI

## Application administrator password migration

| Topic | Detail |
| --- | --- |
| Login rule | Zod + `pnpm admin:init` require **12+ character** passwords |
| Legacy accounts | Passwords already stored with a shorter secret **remain hashed** but **cannot sign in via the UI** until updated |
| Safe update | `RESET_ADMIN_PASSWORD=true` and a compliant `INITIAL_ADMIN_PASSWORD`, then `pnpm admin:init` against **`MONGODB_DB_NAME` (business DB)** — owner-initiated only |
| E2E admin | Separate user in `lhk_e2e_*` only; does not change the property super admin |

## Integration test evidence (`BOOKING_INTEGRATION_TESTS_VERIFIED`)

Reviewed on **2026-12-21** after `pnpm test:integration` (9/9) on current code:

- Isolated database prefix `lhk_test_booking_*`
- Transactional confirm / rollback paths
- Unique room-night inventory (no duplicate allocation after concurrent confirms)
- No fixture contamination of `lake_house_koggala` post-run

Set `BOOKING_INTEGRATION_TESTS_VERIFIED=true` in hosting env when adopting this evidence for release checklists (not enabled in repo `.env` by default).

## Preserved constraints

- `BOOKING_ENGINE_ENABLED=false` (default)
- Cinematic hero unchanged
- Business MongoDB data not destructively modified by automated suites

## Manual / owner verification still required

- Owner-approved rate plans and six physical rooms in **production** database
- Live SMTP delivery to real mailboxes (not exercised in CI/E2E)
- Cloudinary upload smoke on staging
- Production booking activation approval