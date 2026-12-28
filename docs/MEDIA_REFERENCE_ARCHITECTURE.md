# Media Reference Architecture

## Source of truth

`src/server/services/media-reference-service.ts` maintains `usageReferences` on each `MediaAsset` document.

Reference keys include room covers/galleries/videos, gallery items, experience covers, dining covers, and CMS-related assignments (extended as content modules publish).

## Update triggers

- Room type create/update → `syncRoomTypeMediaReferences`
- Experience cover change → add/remove `experience:cover:{id}`
- Gallery item create/publish → gallery item refs
- Dining cover (when assigned)

## Safe deletion

1. `assertMediaDeletable` — throws if `usageReferences` non-empty (draft and published).
2. `deleteMediaAsset` — removes Cloudinary asset only after Mongo guard passes.
3. Deletion in progress should use asset state flags if extended (recoverable workflow).

## Reconciliation

Orphaned or stale refs:

```bash
pnpm media:reconcile --dry-run   # describes intent only
```

Live reconcile (administrator, `media.write`):

```http
POST /api/v1/admin/media/reconcile
```

Recompute expected refs from room types, gallery items, experiences, and dining — update `usageReferences` counts. **Does not** auto-delete Cloudinary orphans.

## Client rules

- Never trust client-provided Cloudinary URLs for registration; use signed upload + server verification (`media-asset-service`).
- Removing a media assignment from a room does **not** delete the Cloudinary asset.

## Operational guidance

After bulk imports or manual DB edits, run reconcile once and review assets with `usageCount > 0` before deletion campaigns.