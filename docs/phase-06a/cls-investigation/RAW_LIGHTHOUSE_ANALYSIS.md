# Raw Lighthouse analysis — Phase 06A.2

## Artifact

`docs/.lighthouse-runs/phase06a1-gallery-mobile.json`

Reported `/gallery` mobile samples:

| Run | Perf | CLS | LCP (ms) | TBT (ms) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 92 | 0 | 3196.764 | 2.0 |
| 2 | 60 | 1 | 4217.15 | 15.5 |
| 3 | 60 | 1 | 4212.1685 | 2.0 |
| 4 | 93 | 0 | 3121.582 | 3.0 |
| 5 | 63 | 1 | 3833.5275 | 3.0 |
| Median | 63 | 1 | 3834 | 3 |

The same 0 / 1 pattern is present on `phase06a1-home-mobile.json` and `phase06a1-rooms-mobile.json`.

## Script that produced the JSON

`scripts/lighthouse-baseline.mjs`:

- Runs `npx lighthouse … --output=json`.
- Stores **`report.audits["cumulative-layout-shift"].numericValue` with no rounding** in `samples.cls`.
- Rounds only the **median** CLS to 3 decimal places (`Math.round(median(cls) * 1000) / 1000`).
- Deletes the full Lighthouse JSON after each run, so this summary file is the preserved measurement.

Therefore:

- Sample values `0` and `1` are the genuine Lighthouse `numericValue`s.
- They are **not** a script transform of `0.363`.
- They are **not** a display rounding of a smaller score: earlier Phase 06A files stored `0.363305` unrounded when that was the real audit value.
- CLS `1` is Lighthouse’s layout-shift score for a viewport-filling shift. Chrome later confirmed `score: 1`, `overall_max_distance: 5200`.

## Interpretation

CLS `1` on the failing runs is a real layout-shift score. The intermittent `0` runs are the same page when streamed content is revealed before first paint. Performance 60 vs 92 tracks that same race: failing runs also have slower LCP (~4.2 s vs ~3.1 s).
