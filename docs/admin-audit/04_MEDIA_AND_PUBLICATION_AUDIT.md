# Admin Phase 01 — Media & Publication Audit

## 1. Cloudinary Media Upload & Deletion Workflow (`VERIFIED IN SOURCE`)

1. **Signed Upload (`POST /api/v1/admin/media/sign`):** Requires `media.write` permission. `createSignedUpload(folder)` (`src/server/services/media-service.ts:29-48`) validates allowed folders (`MEDIA_FOLDERS`), restricts formats (`mp4,webm` for videos; `jpg,jpeg,png,webp,avif` for images), and signs upload params with `CLOUDINARY_API_SECRET`.
2. **Asset Registration (`POST /api/v1/admin/media`):** `media-asset-service.ts` verifies the uploaded asset server-side against Cloudinary and creates a `MediaAssetModel` document (`publicId`, `secureUrl`, `width`, `height`, `alt`, `caption`, `usageReferences`).
3. **Deletion Protection (`DELETE /api/v1/admin/media/[id]`):** `assertMediaCanBeDeleted(publicId)` (`src/server/services/media-service.ts:50-58`) blocks deletion if `asset.usageReferences.length > 0`.
4. **Reconciliation (`POST /api/v1/admin/media/reconcile`):** Rebuilds `usageReferences` across CMS models (`media-reference-service.ts`).

---

## 2. Media Consumer Breakdown

| Consumer | Media Source | Status | Finding |
|---|---|---|---|
| `/gallery` (`CinematicGallery`) | `listPublicGalleryPhotographs()` (`MediaAsset.secureUrl` + `GalleryItem.alt`/`MediaAsset.alt`) | `VERIFIED IN SOURCE` | Correctly reads `MediaAsset.alt`. Falls back to `propertyPhotographs` if 0 published items. |
| `/rooms`, `/rooms/[slug]` | `resolvePublishedRoomMedia()` → `MediaAssetModel` | `PARTIAL` | **Bug:** Reads `row.altText` (`public-room-media.ts:14,18`) instead of `MediaAsset.alt`. Unassigned rooms use `moodPool` atmosphere photos cleanly. |
| `/experiences`, Home Experiences | `listPublishedExperiences()` → `Experience.coverImageId` | `PARTIAL` | **Bug:** Reads `cover.altText` (`experience-admin-service.ts:71,83`) instead of `MediaAsset.alt`. |
| Homepage Hero (`CinematicHero`) | Local static WebM/MP4/WebP (`public/video/`, `public/images/`) | `INTENTIONALLY CODE-CONTROLLED` | Scroll-driven video preserved as required. |
| Homepage Sections, `/about`, `/dining`, `/contact`, Footer | Local static WebPs (`public/images/local/*.webp` via `localPhotographs` & `media-plan.ts`) | `HARDCODED` | Redesigned sections do not read CMS `MediaAsset` assignments. |
| `/admin/dining` | `DiningModel.coverImageId` | `DISCONNECTED` | Stored in DB, never rendered on `/dining` or `/`. |

---

## 3. Draft & Publish Lifecycle Audit

| Module | Draft Isolation | Publish Action | Unpublish / Empty Fallback Risk |
|---|---|---|---|
| Pages (`PageModel`) | `draftSections` vs `publishedSections` | `POST /api/v1/admin/pages/[id]/publish` | `resolvePublicPage` returns `kind: "unpublished"` cleanly when `publicationStatus !== "PUBLISHED"`. |
| Rooms (`RoomTypeModel`) | `draftSnapshot` vs `publishedSnapshot` | `POST /api/v1/admin/rooms/[id]/status` | **Risk:** `listPublicRooms()` (`content-service.ts:24`) falls back to static `officialRooms` when `total > 0 && published === 0`. |
| Gallery (`GalleryItemModel`) | `publicationStatus: "DRAFT" \| "PUBLISHED"` | `PATCH /api/v1/admin/gallery/items/[id]` | Falls back to `propertyPhotographs` when 0 published items exist. |
| Experiences (`ExperienceModel`) | `publicationStatus: "DRAFT" \| "PUBLISHED"` | `PATCH /api/v1/admin/experiences/[id]` | Falls back to `onPropertyExperiences` when 0 published items exist. |
| Dining (`DiningModel`) | `publicationStatus: "DRAFT" \| "PUBLISHED"` | `PATCH /api/v1/admin/dining/[id]` | Disconnected from public frontend. |

---

## 4. Cache & Revalidation Audit

- `next.config.ts` enables `cacheComponents: true` and `partialPrefetching: true`.
- Public dynamic routes (`/`, `/rooms`, `/rooms/[slug]`, `/gallery`, `/booking/request`) call `await connection()` for request-time rendering.
- `revalidatePublicContent(slug)` (`src/server/services/public-content-service.ts:13-18`) calls `revalidateTag(PUBLIC_CONTENT_TAG, "max")` and `revalidatePath(...)`.
- **Gap 1:** `updateSiteSettings` (`settings-service.ts`) does not call `revalidatePublicContent()`.
- **Gap 2:** `revalidatePublicContent("dining")` / `revalidatePublicContent("experiences")` only revalidate `/${slug}`, not `/` where `HomeDiningSection` and `HomeExperiencesSection` also render.
