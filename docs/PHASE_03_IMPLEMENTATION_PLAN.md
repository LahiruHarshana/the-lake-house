# Phase 03 implementation plan

## Goals

Transform the administration foundation into a property CMS: accommodation, media, website content, enquiries, settings, SMTP notifications, and audit logging — without modifying the protected cinematic hero or replacing custom authentication.

## Execution order (completed in this pass)

1. Schema and permission extensions (room types, inventory, amenities, pages, gallery models, enquiries, email notifications, site settings).
2. Zod feature schemas and application services.
3. Versioned admin API routes with RBAC and audit hooks.
4. Admin shell navigation groups and operational pages.
5. Cloudinary signed upload + server-side asset verification.
6. Homepage CMS integration with verified local fallback.
7. SMTP notification pipeline (persist enquiry first, queue notifications).
8. Idempotent content migration script (`pnpm content:migrate`).
9. Unit tests and production build verification.

## Protected scope

- `src/components/public/home/cinematic-hero/**` — no changes.
- No global Lenis / scroll hijacking.
- `SITE_INDEXING_ENABLED` remains deployment-controlled (not CMS-editable).

## Follow-up (remaining UI depth)

- Full gallery, experiences, dining table editors wired to dedicated admin APIs.
- Navigation document editor for `Navigation` collection.
- Multi-tab room form (amenities, media picker, pricing, SEO).
- Physical room create/edit UI.
- Email notification retry admin action and delivery log screen.
- Live MongoDB / Cloudinary / SMTP verification on owner credentials.