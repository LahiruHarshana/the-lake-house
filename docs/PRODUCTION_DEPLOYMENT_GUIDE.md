# Production deployment guide

Single Next.js application (Node.js 24+, pnpm 10). Data: MongoDB Atlas (`MONGODB_URI`), Cloudinary, IONOS SMTP.

## Build and start

```bash
pnpm install --frozen-lockfile
env -u NODE_ENV pnpm build   # or ensure NODE_ENV=production on the host
pnpm start
```

Unset `NODE_ENV=development` in deployed secrets during build if present in `.env` templates.

## Required environment

Copy from `.env.example`: `MONGODB_URI`, `MONGODB_DB_NAME`, `AUTH_SECRET`, Cloudinary trio, SMTP, `APP_URL`, `NEXT_PUBLIC_SITE_URL`, flags `BOOKING_ENGINE_ENABLED`, `SITE_INDEXING_ENABLED`, `BOOKING_INTEGRATION_TESTS_VERIFIED`.

## Pre-deploy checklist

See `FINAL_RELEASE_CHECKLIST.md`. Minimum: Atlas snapshot, index review (`pnpm db:indexes-review`), preview deploy, `/api/health`, admin login, System Health live tests.

## Hosting

- **Vercel:** Standard Next.js deploy; ensure Node runtime for Mongoose; configure env in dashboard.
- **Coolify / VPS:** `pnpm build` + `pnpm start` behind reverse proxy; TLS at proxy; cookie `secure` requires HTTPS.

Email notifications must complete in the request path or a durable worker — do not rely on fire-and-forget after process exit on serverless without a queue.

## Health

`GET /api/health` — minimal public signal. Full diagnostics: **Admin → System health** (authenticated).

## Post-deploy

Smoke public routes, admin login, media sign upload, one enquiry form test on staging.

Legacy `DEPLOYMENT_GUIDE.md` remains a shorter summary; prefer this document for Phase 06.