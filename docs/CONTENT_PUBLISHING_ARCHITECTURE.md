# Content Publishing Architecture

## Homepage CMS

- Model: `Page` with `draftSections` and `publishedSections` for slug `home`.
- Admin: `/admin/website/pages` → homepage editor.
- Public: `getHomeSectionsContent()` merges **published** sections over `src/content/public-pages.ts` when MongoDB is available.
- Hidden sections (`visible: false`) respected on public home.

## Other pages

Page records support the same draft/publish pattern via `page-cms-service`. Migration script (`pnpm content:migrate`) bootstraps **home** and site settings only. Additional slugs (about, contact, policies) should be added via migration extension or admin without overwriting administrator-edited rows (idempotent upsert rules in migrate script).

## Rooms, gallery, experiences, dining

- **Rooms:** `publicationStatus` on room types; public listing uses published filter.
- **Gallery:** category/item publish flags; public gallery prefers published Mongo items with local fallback.
- **Experiences:** `PUBLISHED` rows on `/experiences` when DB configured and covers present.
- **Dining:** singleton dining document publish.

## Preview

- Room preview: public slug link when status is `PUBLISHED`.
- CMS draft preview: authenticated admin routes; previews must not be indexed (`SITE_INDEXING_ENABLED` remains off by default).

## Cache invalidation

Publishing calls `revalidatePublicContent` / `revalidateTag` for affected segments so public HTML updates without redeploy.

## Fallback authority

| Condition | Public behaviour |
|-----------|------------------|
| DB unconfigured | Verified local content |
| DB error / timeout | Log warning; safe local fallback for nav/home where implemented |
| DB empty after migrate | Bootstrap/migration content |
| Deliberately unpublished | Must **not** show draft/archived records |