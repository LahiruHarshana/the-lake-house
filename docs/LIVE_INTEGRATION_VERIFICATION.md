# Live integration verification

## CLI (configuration + DB ping)

```bash
pnpm integrations:verify
```

Prints configured/connected flags only — **does not** upload to Cloudinary or send SMTP mail.

## Admin UI (live tests)

**Admin → System health** (`settings.read`):

| Action | Permission | Behaviour |
|--------|------------|-----------|
| Run live upload verification | `settings.write` | 1×1 PNG to `lhk_health_checks/`, metadata check, delete temp asset, store timestamp in `SiteSettings.integrationHealth` |
| Verify SMTP delivery | `email.test` | Real send to address you enter (approved recipient only); rate limited |

API routes: `POST /api/v1/admin/system-health/verify/cloudinary`, `POST /api/v1/admin/system-health/verify/smtp`.

Legacy: `POST /api/v1/admin/email/test` still available.

## MongoDB

Uses application `MONGODB_DB_NAME`. Integration/E2E use isolated `lhk_test_booking_*` / `lhk_e2e_*` on same URI.

Index listing: `pnpm db:indexes-review` (non-destructive).

## Status (22 Dec 2026)

| Integration | Configured in workspace | Live verified in agent session |
|-------------|----------------------|--------------------------------|
| MongoDB | Yes | Yes (ping + integration tests) |
| Cloudinary | Yes | **Owner** — run System Health button |
| SMTP | Yes | **Owner** — run System Health with approved recipient |
| Admin login | Configured | **Failed probe** — password &lt; 12 chars in env; migrate via `admin:init` |