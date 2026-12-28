# PPR / streaming root cause (Phase 06A)

## Symptom

Mobile Lighthouse reports **CLS ≈ 0.3633049817739976** on `/`, `/rooms`, and `/gallery` on most (not all) runs. Some runs score **0**.

## Identified shift node

Lighthouse `layout-shifts` audit attributes the score to **`footer.UZADCG_footer`** moving to **`top: 1580px`** (mobile `/rooms` trace). Same numeric value across routes implicates a **shared footer displacement** when `main` height plateaus late relative to first paint.

## Timeline comparison

| Stage | `/rooms` mobile (typical) |
| --- | --- |
| Initial server HTML | PPR shell + streamed slot (`$?` / hidden stream containers); footer follows `main` in `PublicLayout` |
| `loading.tsx` | `RoomsPageBootstrapFallback` + plateau style (`RouteMainPlateauStyle`) |
| Streamed page | `RoomsIntro` + `RoomDiscovery` inside `data-rooms-stable-shell` |
| Playwright navigation CLS | Often **0** — footer already at **1580** when observed |
| Lighthouse (throttled) | Often **0.363** — footer shift counted before plateau applies |

## Secondary issues fixed in 06A

1. **Duplicate interactive DOM** — Homepage Suspense fallback rendered real journey sections (`#welcome` twice). Fixed with skeleton fallback without section ids.
2. **Duplicate “Other accommodation”** — `/rooms/[slug]` stacked `loading.tsx` + `Suspense` fallback. Fixed by async page only (no route `loading.tsx` on slug).
3. **Gallery** — Nested intro Suspense removed; `loading.tsx` uses `GalleryLoadingShell` matching intro/grid geometry.

## Why plateau CSS did not fully close CLS

- `main#content` min-height rules in **nested layouts** often arrive in the **same streamed chunk** as page content, not guaranteed on the first paint Lighthouse measures.
- Inline `<style>` in `loading.tsx` / segment layout helps but **`loading` unmount** can remove the tag before inner shell min-height is guaranteed on all run timings.
- Route-scoped CSS imports (`rooms-route-plateau.css`, etc.) added for earlier head linkage; **5-run mobile battery after import did not complete** in this session (server/npm interstitial). Re-verify after deploy.

## Constraints (unchanged)

- `cacheComponents: true` — no global `force-dynamic`.
- Footer stays in normal document flow (no “CLS hacks” hiding footer).
- No disabling streaming globally.