# the-lake-house

Public website and staff desk for **The Lake House Koggala** on Koggala Lake, Habaraduwa. One Next.js application. Phase 01 is the foundation: the guest shell, the homepage, MongoDB models, Cloudinary signing, and staff sign-in.

Property facts come from the current site at [thelakehousekoggala.com](https://thelakehousekoggala.com/). Where that site is silent or contradicts itself, the new site leaves the claim out. See `docs/CONTENT_VERIFICATION.md`.

## Scripts

```bash
pnpm install
cp .env.example .env.local
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm admin:init
```

The site renders without `MONGODB_URI`. Sign-in, stored enquiries, and live counts need the database and `AUTH_SECRET`. Signed uploads need the three Cloudinary variables. Details are in `docs/ENVIRONMENT_SETUP.md`.

## Layout

- `src/app/(public)` guest pages
- `src/app/admin` staff desk
- `src/app/api` HTTP routes
- `src/server` database, models, services, sessions
- `src/content/property.ts` verified copy used until the CMS is edited
- `docs` architecture, audit, and the Phase 01 report

## Phase status

Room editing, availability locking, payments, and email are not live. A booking form stores a request when the database is configured. It does not reserve a room. Disabled admin items name the phase that will build them.
