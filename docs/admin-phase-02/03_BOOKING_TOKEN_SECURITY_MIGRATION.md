# Admin Phase 02 — Booking Token Security & Migration

## 1. Token Lifecycle
- **Previous Storage:** `BookingModel.publicAccessToken` stored as plaintext in MongoDB and queried directly (`BookingModel.findOne({ reference, publicAccessToken: token })`).
- **New Storage:** `createPublicBookingRequest` generates a 24-byte `base64url` random token, stores only its SHA-256 hex digest in `BookingModel.publicAccessTokenHash` (`src/server/models/hospitality.ts`), and returns the raw token once in the immediate creation response.
- **Lookup:** `getPublicBookingByToken(reference, token)` (`src/server/services/booking-service.ts`) queries by `reference` and verifies via `verifyPublicBookingToken()` (`src/lib/booking-token.ts`) using `crypto.timingSafeEqual`.
- **Legacy Compatibility:** If `publicAccessTokenHash` is absent on an older record, `verifyPublicBookingToken()` falls back to constant-time comparison against `publicAccessToken`. Once `publicAccessTokenHash` is present, legacy plaintext is ignored.
- **Email & Retries:** `booking-email-service.ts` embeds `reference` only (not `publicAccessToken`), so email retries remain unaffected.

## 2. Migration Script & Execution Status
- **Script:** `scripts/migrate-booking-tokens.ts`
- **Execution Status:** **NOT EXECUTED** (by Phase 02 policy, no live database mutations were run).
- **Safe Owner Usage:**
  1. Dry run (no writes): `pnpm exec tsx scripts/migrate-booking-tokens.ts`
  2. Apply migration: `pnpm exec tsx scripts/migrate-booking-tokens.ts --apply`
