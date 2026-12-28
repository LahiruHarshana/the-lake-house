# Phase 03B — Gap Resolution

| Gap | Resolution | Status |
|-----|------------|--------|
| Placeholder admin screens (gallery, amenities, inventory, navigation, experiences, dining, media) | Server pages wired to dedicated admin panels | **Resolved** |
| Email delivery admin UI | `/admin/email/notifications` + nav entry | **Resolved** |
| Invalid JSX / TypeScript in admin panels | PascalCase subcomponents; currency select; navigation types | **Resolved** |
| Public navigation blocking prerender | `PublicHeader` async child inside `Suspense` with static fallback shell | **Resolved** |
| Media usage GET API | Import `getMediaUsageSummary` from `media-reference-service` | **Resolved** |
| Media reconcile CLI vs `server-only` | CLI dry-run only; live `POST /api/v1/admin/media/reconcile` | **Resolved** |
| Integration verify script | `scripts/verify-integrations.ts` (env flags + optional Mongo ping, no secrets logged) | **Resolved** |
| Public experiences from MongoDB | `listPublishedExperiences` with cover populate; fallback to `onPropertyExperiences` | **Resolved** |
| Public gallery from MongoDB | (Phase 03) retained with category filters | **Resolved** |
| Playwright browser missing | `pnpm exec playwright install chromium`; 12/12 e2e passed | **Resolved** |
| Full room draft vs published document split | Single room document; publish updates public record directly | **Partial** — Phase 04 may need stronger draft isolation |
| Room editor: amenity search/filter, gallery reorder/captions | Checkbox list + media picker IDs; no drag-reorder captions UI | **Partial** |
| Physical room: full edit form, housekeeping, archive UI | Create + operational status select; limited edit/archive | **Partial** |
| Amenities: reorder, archive UI | Create/toggle; API supports more than UI exposes | **Partial** |
| CMS: all listed static pages editable | Homepage CMS + pages list; migration seeds home + settings only | **Partial** |
| Public pages read all published CMS slugs | Home sections merged; other routes still primarily local bootstrap | **Partial** |
| Live MongoDB / Cloudinary / SMTP | Implemented; live verification requires owner network + credentials | **Pending owner env** |
| Admin UI screenshots | Not captured in this environment | **Pending** — see `docs/ADMIN_UI_SCREENSHOTS.md` |