# Layout-shift trace — `/gallery` mobile

**Tool:** `scripts/cls-investigation-trace.mjs`  
**Host:** `http://127.0.0.1:3002` (pre-fix build `ts0zN5p0zZ3jcJVfrOjL0`)  
**Emulation:** 393×852, mobile UA, cache disabled  
**Throttle:** Lighthouse-like Slow 4G (`latency 562.5 ms`, download ~1.47 Mbps) + 4× CPU  
**Playwright CLS is diagnostic only and is not a Lighthouse score.**

## Reproduction

Five throttled runs on the pre-fix server all scored **CLS 1.000**:

| Run | CLS | First paint (ms) | Largest shift (ms) | Shifted node |
| ---: | ---: | ---: | ---: | --- |
| 1 | 1.0000 | 2136 | 2308 | `footer.UZADCG_footer` |
| 2 | 1.0001 | 2136 | 2140 | `footer.UZADCG_footer` |
| 3 | 1.0001 | 2132 | 2136 | `footer.UZADCG_footer` |
| 4 | 1.0000 | 2136 | 2306 | `footer.UZADCG_footer` |
| 5 | 1.0000 | 2124 | 2307 | `footer.UZADCG_footer` |

## Geometry timeline (representative run)

From `traces/gallery-before-run1.json` / later geometry recapture on the same 3002 build:

| t (ms) | Event | main | footer Y | scrollHeight |
| ---: | --- | --- | ---: | ---: |
| 564 | First HTML response | absent | — | — |
| 648 | Parsed shell, CSS not applied | absent | 156 | 999 |
| 1548 | Global CSS applied; header `position:fixed` | absent | **0** | 1271 |
| 2123 | `$RC("B:3","S:3")` queued | still hidden | 0 | 1271 |
| **2136** | **First paint / FCP** | still hidden (`div[hidden] main`) | **0** | 1271 |
| **2300** | Hidden slot revealed; gallery `main` in flow | height **5200**, min-height 5200px | **5200** | 6449 |
| **2307** | Layout shift | — | 5200 | 6449 |

Chrome trace `LayoutShift`:

- `score`: 1
- `had_recent_input`: false
- `old_rect`: `[0, 0, 393, 852]`
- `new_rect`: `[0, 0, 0, 0]`
- `overall_max_distance`: **5200**
- `impacted_nodes[0].node_id`: 53

## Affected node and ancestors

Largest shift source:

- **Element:** `footer.UZADCG_footer`
- **Ancestors:** `div.public-creative` → `body.min-h-full.antialiased` → `html`

The footer is the node Lighthouse/Chrome names because it occupied the first viewport and then left it. The **insertion responsible for the geometry change** is the PPR reveal of `<main id="content" data-lhk-route="gallery">`, which was absent from the first painted tree.

## First HTML (pre-fix)

Visible first-byte structure:

1. Fixed header fallback
2. `(public)/loading.tsx`: `<p class="sr-only">Loading page</p>` inside `PublicTransition` (`opacity: 0.001`)
3. `<footer class="UZADCG_footer">` **in normal flow, immediately after the empty fallback**
4. Later: `<div hidden id="S:3"><main id="content" data-lhk-route="gallery">…`

`main` existed in the document, but only inside a hidden streamed slot. `sr-only` is `position:absolute`, so the fallback contributed **no in-flow height**. The footer therefore painted at `y = 0`.

## Screenshots

- Early (footer fills the viewport): `screenshots/gallery-before-early-footer.png`
- Settled gallery: `screenshots/gallery-before-settled.png`

## What this rules out

- CSS arriving after first paint is **not** the CLS=1 trigger on these runs. By first paint the footer was fully styled and the header was already `fixed`.
- Route `main` min-height `5200px` **did** apply when `main` entered the flow (`mainMin: 5200px` at 2300 ms). The plateau cannot help if `main` is not in the first painted tree.
- Hydration mismatch was not required: the shift is the `$RC` / `$RV` reveal of the postponed main, delayed by Next.js until ~2300 ms (`setTimeout(…, 2300)` in the streamed HTML).
