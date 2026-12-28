# Production security audit — Phase 06

Review of authentication, authorization, guest lookup, headers, secrets, and test isolation. No critical exploitable bypass found in code review; operational blockers are called out below.

## Authentication

- **Hashing:** Argon2id via `src/server/auth/password.ts`.
- **Sessions:** HttpOnly cookie, `secure` when `NODE_ENV=production`, `SameSite=lax`, hashed token with `AUTH_SECRET`, expiration and revocation supported.
- **Login:** Rate limiting + MongoDB-backed lockout; deactivated accounts cannot sign in.
- **Staff / super-admin:** Last active super-admin guards in `user-admin-service.ts`.
- **Production admin:** E2E credentials and `tests/e2e/.runtime-env` do not affect production. `INITIAL_ADMIN_PASSWORD` in `.env` is for probe/init only.

**Owner action:** If `INITIAL_ADMIN_PASSWORD` is shorter than 12 characters, the login form rejects it. Migrate with `RESET_ADMIN_PASSWORD=true` and a compliant password via `pnpm admin:init` — do not commit the new password.

## Authorization

Sensitive admin and API routes use `requirePermission` / `withAdminMutation` / `withAdminRead`. UI nav hiding is additive only.

## Public booking lookup

- Token: `randomBytes(24)` base64url (`createPublicAccessToken`).
- Stored **plaintext** on `Booking.publicAccessToken` with unique sparse index; lookup by `reference` + token; API rate limited.
- **No hash-at-rest in Phase 06** to avoid invalidating existing guest links. Future migration:
  1. Add `publicAccessTokenHash` (SHA-256).
  2. Dual-read: hash incoming token, fall back to legacy plaintext field.
  3. Backfill hashes on booking updates.
  4. Stop writing plaintext; drop plaintext index after transition window.

## Headers (`next.config.ts`)

CSP (Cloudinary, fonts, GSAP/Motion), `Referrer-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Permissions-Policy`, HSTS in production.

## Secrets

Validates via `envSchema`; secrets not exposed in client bundles. Cloudinary secret server-only. System Health never prints credentials.

## Test-only behaviour

`LHK_E2E_MOCK_EMAIL` only applies when `NODE_ENV !== "production"` **and** `LHK_E2E_RUN=true`.

## Rate limiting

`src/lib/rate-limit.ts` is per-process. For multiple instances, back with Redis/KV before treating limits as global.

## Booking integrity

Integration suite (9 tests) passed against isolated DB on 22 Dec 2026 — concurrency, amendments, cancellation inventory.