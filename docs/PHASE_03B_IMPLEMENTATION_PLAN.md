# Phase 03B — Implementation Plan

## Objective

Complete Phase 03 administration modules, remove placeholder screens, verify integrations, and prepare Phase 04 booking foundations without modifying the cinematic hero or starting the booking engine.

## Gap checklist (minimum scope)

| # | Module | Planned work | Priority |
|---|--------|--------------|----------|
| 1 | Room editor (7 tabs) | Wire `room-type-editor.tsx` to room APIs; amenities, media picker, pricing, SEO, publishing | P1 |
| 2 | Room listing | Thumbnails, filters, publish actions via existing list API | P1 |
| 3 | Physical room CRUD | `physical-room-panel.tsx` + inventory APIs | P1 |
| 4 | Amenities | `amenity-admin-panel.tsx` + usage counts | P1 |
| 5 | MongoDB verification | `pnpm integrations:verify`, isolated read/write when credentials available | P1 |
| 6 | Media library | Upload, metadata, usage, safe delete | P2 |
| 7 | Media reference tracking | `media-reference-service.ts`, reconcile API | P2 |
| 8 | Cloudinary live verify | Signed upload + test asset lifecycle (owner credentials) | P2 |
| 9 | Gallery CRUD | Categories, items, publish, public gallery | P2 |
| 10 | Experiences CRUD | Admin panel + public `/experiences` when published | P2 |
| 11 | Dining CRUD | `ensureDefaultDining` + panel | P2 |
| 12 | Website CMS | Extend page model beyond home (about, policies, etc.) | P3 |
| 13 | Navigation editor | DB-backed header; Suspense boundary in public layout | P3 |
| 14 | Email delivery logs | `/admin/email/notifications` | P3 |
| 15 | Email retry | Claim-based retry API + panel action | P3 |
| 16 | SMTP live verify | Transport + test recipient (approved) | P3 |
| 17 | QA | lint, typecheck, test, build, e2e | P4 |

## Execution order (as mandated)

1. Room editor → 2. Physical inventory → 3. Amenities → 4. MongoDB verify → 5–7. Media → 8. Cloudinary → 9–11. Gallery / experiences / dining → 12–13. CMS / navigation → 14–15. Email → 16. QA.

## Protection rules (non-negotiable)

- No edits under `src/components/public/home/cinematic-hero/**`
- No global Lenis / scroll hijacking
- `SITE_INDEXING_ENABLED` remains deployment-controlled
- Custom auth and RBAC preserved
- Local public content is fallback only when DB is unconfigured or unavailable — not when content is deliberately unpublished

## Verification commands

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e          # requires: pnpm exec playwright install chromium
pnpm build
pnpm integrations:verify
pnpm content:migrate --dry-run
pnpm media:reconcile --dry-run
```

Live reconcile (authenticated): `POST /api/v1/admin/media/reconcile`

## Documentation deliverables

See `docs/PHASE_03B_COMPLETION_REPORT.md` for file-level changes and acceptance status.