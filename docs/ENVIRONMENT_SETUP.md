# Environment setup

Requirements: Node.js 24, pnpm 10, and a MongoDB Atlas cluster when you want sign-in or stored enquiries. The public site runs without those credentials.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Generate `AUTH_SECRET` with `openssl rand -base64 32`. Then:

```bash
pnpm admin:init
```

The script reads `MONGODB_URI`, `MONGODB_DB_NAME`, `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD`, and `AUTH_SECRET`. Password minimum is 12 characters. It will not write to a database name containing `prod` unless `ALLOW_PRODUCTION_ADMIN_INIT=true`. A second run does not change the password unless `RESET_ADMIN_PASSWORD=true`.

Cloudinary needs all three of `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`. Until then, `POST /api/v1/admin/media/sign` returns 503. The secret is only read on the server.

`SITE_INDEXING_ENABLED`, `BOOKING_ENGINE_ENABLED`, `BOOKING_INTEGRATION_TESTS_VERIFIED`, and `NEWSLETTER_ENABLED` default `false` until owner approval.

SMTP variables enable real mail when set; E2E uses `LHK_E2E_MOCK_EMAIL` only with `LHK_E2E_RUN=true` and never in production.

`INITIAL_ADMIN_PASSWORD` must be **12+ characters** for UI login and integration admin probe. Shorter values in `.env` do not change an existing hash until `RESET_ADMIN_PASSWORD=true` + `pnpm admin:init`.

`pnpm db:indexes-review` lists Atlas indexes without modifying them.

For production deploy details see `PRODUCTION_DEPLOYMENT_GUIDE.md`.

Do not commit `.env.local`. `.env.example` is the only env file that belongs in git.
