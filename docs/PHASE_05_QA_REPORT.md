# Phase 05 QA report

Run locally after pulling Phase 05:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:integration
pnpm test:e2e
env -u NODE_ENV pnpm build
pnpm integrations:verify
```

## Expected automated results (2026-12-22 implementation)

| Check | Result |
| --- | --- |
| `pnpm lint` | Pass |
| `pnpm typecheck` | Pass |
| `pnpm test` | **37 passed** (includes 4 Phase 05 unit tests) |
| `pnpm test:integration` | **9 passed** (isolated `lhk_test_booking_*`) |
| `pnpm test:e2e` | **30 passed**, 0 failed (after `pnpm exec playwright install chromium`) |
| `env -u NODE_ENV pnpm build` | Pass |
| Hero regression | No changes under `cinematic-hero/**` |

## Manual desk checks

- Super admin: create/disable staff, reset password, last-super-admin guards.
- Housekeeping: mark CLEAN/DIRTY/INSPECTING; confirm check-in still respects HK rules.
- Notifications: pending booking + failed email entries appear after refresh.
- Guest profile: communication list loads for guests with sent templates.

Screenshots: capture on owner staging after login (not generated in agent environment).