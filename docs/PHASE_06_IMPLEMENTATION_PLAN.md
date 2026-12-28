# Phase 06 — implementation plan

Production preparation only: security hardening, SEO/indexing controls, integration verification, performance measurement, deployment documentation, and full test re-verification. No booking engine activation and no cinematic hero changes.

## Workstreams

1. Baseline verification (`lint`, `typecheck`, unit/integration/e2e, `env -u NODE_ENV pnpm build`, `integrations:verify`).
2. Phase 05 refinements: permission-aware admin nav, booking email history + retry, report tables/summary cards, System Health live Cloudinary/SMTP actions.
3. Auth/API/security: E2E mock guards in production, headers review, `publicAccessToken` audit, rate-limiter documentation.
4. MongoDB: non-destructive index listing (`pnpm db:indexes-review`).
5. SEO: async sitemap with published room types, robots exclusions, private booking request `noindex`.
6. Performance & QA: Lighthouse on local production server; responsive QA delegated to prior reports plus manual checklist in `FINAL_QA_REPORT.md`.
7. Documentation and release gates A/B/C.

## Protected scope

- `src/components/public/home/cinematic-hero/**` unchanged.
- `BOOKING_ENGINE_ENABLED=false` and `SITE_INDEXING_ENABLED=false` unless owner approves.