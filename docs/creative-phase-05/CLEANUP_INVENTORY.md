# Cleanup inventory (do not delete yet)

| Asset | Status |
| --- | --- |
| `src/components/public/page-hero.tsx` | Likely unused post CP04 — verify imports |
| `src/components/public/rooms/creative-03/rooms-page-fallback.tsx` | Replaced by bootstrap fallback for Suspense; keep for reference |
| Legacy gallery grid (if present outside `gallery-creative`) | Grep before removal |

No files removed in Phase 05; delete only after dependency grep + green tests.