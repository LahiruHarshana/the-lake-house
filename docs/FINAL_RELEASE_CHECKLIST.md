# Final release checklist

Owner signs each gate independently.

## Pre-release (all gates)

- [ ] Git revision tagged or recorded
- [ ] Atlas snapshot taken
- [ ] `pnpm db:indexes-review` output archived
- [ ] `env -u NODE_ENV pnpm build` passes on CI or build host
- [ ] `NEXT_PUBLIC_SITE_URL` + `APP_URL` = `https://thelakehousekoggala.com/`
- [ ] HTTPS certificate active
- [ ] Administrator password ≥ 12 characters (migrated via `admin:init` if needed)
- [ ] System Health: Cloudinary live upload **verified**
- [ ] System Health: SMTP live delivery **verified** (approved recipient)
- [ ] Cinematic hero unchanged (visual sign-off)

## Gate A — Public website

- [ ] Preview smoke: `/`, `/rooms`, `/contact`, `/gallery`
- [ ] Admin login and dashboard
- [ ] Enquiry-only booking acceptable if engine off
- [ ] Rollback plan documented (`PRODUCTION_ROLLBACK_GUIDE.md`)

## Gate B — Indexing

- [ ] Content and metadata owner-approved
- [ ] `SITE_INDEXING_ENABLED=true`
- [ ] `robots.txt` allows crawl; sitemap populated
- [ ] GSC verification and sitemap submit (`GOOGLE_SEARCH_CONSOLE_GUIDE.md`)
- [ ] Private routes excluded (`/booking/request`, admin, API)

## Gate C — Booking engine

- [ ] Six physical rooms, rates, policies verified in admin
- [ ] `BOOKING_INTEGRATION_TESTS_VERIFIED=true`
- [ ] Integration + E2E suites green on release branch
- [ ] `BOOKING_ENGINE_ENABLED=true` **and** admin booking settings engine operational
- [ ] Live email delivery verified
- [ ] Explicit owner sign-off