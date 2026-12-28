# Booking release readiness

**Production booking remains disabled by default.**

## Required before `BOOKING_ENGINE_ENABLED=true`

1. `pnpm integrations:verify` — MongoDB **connected** on `MONGODB_DB_NAME`; auth/Cloudinary/SMTP **configured**; application super-admin login probe **verified** (12+ character password matching stored hash).
2. Six physical rooms verified in admin with correct room types and capacities (**production** database).
3. Active **owner-entered** rate plans (and optional seasonal/overrides) for every bookable published room type.
4. `pnpm test:integration` → **9/9** on isolated `lhk_test_booking_*` using existing `MONGODB_URI`. Evidence: `docs/FINAL_QA_REPORT.md` (22 Dec 2026). Set `BOOKING_INTEGRATION_TESTS_VERIFIED=true` in hosting env after owner review.
5. `pnpm test:e2e` → **30/30** authenticated workflows (isolated `lhk_e2e_*`; optional `E2E_ADMIN_*` ≥ 12 chars).
6. Owner sign-off on commercial policies not yet configured (cancellation fees, taxes, deposits, max stay).
7. Live SMTP test message and Cloudinary upload smoke on staging (not covered by `integrations:verify` alone).

## E2E vs production administrators

| | Production (`lake_house_koggala`) | E2E (`lhk_e2e_*`) |
| --- | --- | --- |
| Purpose | Owner/staff operations | Automated Playwright only |
| Credentials | `INITIAL_ADMIN_*` via `pnpm admin:init` | `E2E_ADMIN_*` or auto-generated runtime file |
| Password reset | Owner-only `RESET_ADMIN_PASSWORD=true` | Re-provisioned each E2E server start |

## After deployment flag

Enable **Admin → Booking settings → Engine operational** only after the above.

## Explicit non-goals for this release

- Online card payments
- OTA / channel manager
- Automatic booking confirmation without policy approval