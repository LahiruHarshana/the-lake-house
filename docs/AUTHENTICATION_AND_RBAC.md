# Authentication and access

Auth.js was not used. Its credentials provider does not persist database sessions cleanly, and this desk needs a revocable server session. The replacement is documented here and implemented in `src/server/auth` and `src/server/services/auth-service.ts`.

```mermaid
sequenceDiagram
  participant Browser
  participant API
  participant DB
  Browser->>API: POST /api/auth/login
  API->>API: Same-origin and rate limit
  API->>DB: Load user, verify Argon2id
  API->>DB: Store SHA-256 of token plus AUTH_SECRET
  API-->>Browser: HTTP-only SameSite=Lax cookie
  Browser->>API: Request /admin
  API->>DB: Hash cookie, load unexpired session and active user
  API-->>Browser: Desk or redirect to /admin/login
```

## Session

- Cookie name: `lhk_session`
- Value: 32 random bytes, base64url
- Stored value: SHA-256 of `token.AUTH_SECRET`
- Lifetime: 12 hours, and a MongoDB TTL index on `expiresAt`
- Flags: `HttpOnly`, `SameSite=Lax`, `Secure` in production
- Logout sets `revokedAt`

Eight failed passwords lock the account for 15 minutes. Eight attempts from one address are also rejected for 15 minutes in process memory. More than one server instance needs a shared limiter before that address limit is global. Account lockout is already in the database.

There is no public registration. `pnpm admin:init` creates the first `SUPER_ADMIN` from environment variables and does nothing if that email already exists, unless `RESET_ADMIN_PASSWORD=true`.

## Roles

| Permission | Super admin | Property manager | Reservation staff | Content editor | Viewer |
| --- | --- | --- | --- | --- | --- |
| Dashboard read | Yes | Yes | Yes | Yes | Yes |
| Rooms write | Yes | Yes | No | No | No |
| Bookings write | Yes | Yes | Yes | No | No |
| Rates write | Yes | Yes | No | No | No |
| Media and content write | Yes | Media read | No | Yes | No |
| Users and audit | Yes | No | No | No | Audit read for viewers is denied; viewers can read operational records |

The exact matrix is `src/server/permissions/matrix.ts`. Route handlers call `requirePermission`. Hiding a nav item is not the control.

MFA fields exist on the user (`mfaEnabled`) and are unused until a second factor is chosen. Password reset email is not sent in this phase because SMTP is not connected.
