# Lighthouse before / after — `/rooms`

Production server `http://127.0.0.1:3002/rooms`, `scripts/lighthouse-baseline.mjs`, **3 runs, median**.

## Creative Phase 03 baseline (pre-03B)

| Metric | Desktop | Mobile |
| --- | --- | --- |
| Performance | 76 | 75 |
| CLS | **0.741** | **0.363** |
| LCP | 941 ms | 3262 ms |

Source: `docs/creative-phase-03/PERFORMANCE_COMPARISON.md`, `creative03-rooms-*-mobile.json`.

## Creative Phase 03B (close)

| Metric | Desktop | Mobile |
| --- | --- | --- |
| Performance | **99** (samples 99, 99, 86) | **75** (samples 73, 94, 75) |
| CLS | **0** median (samples 0, 0, 0.26) | **0.363** median (samples 0.363, **0**, 0.363) |
| LCP | **867 ms** | **3267 ms** |

Raw: `docs/.lighthouse-runs/creative03b-close-desktop-desktop.json`, `creative03b-close-mobile-mobile.json`.

## Target checklist

| Target | Desktop | Mobile |
| --- | --- | --- |
| CLS ≤ 0.1 | **Met** (median 0; occasional 0.26 sample) | **Not met** (intermittent footer stream) |
| LCP ≤ 2.5s | **Met** | **Not met** |
| Performance ≥ 90 / 85 | **Met** (median 99) | **Not met** (median 75) |

## Summary

Desktop **CLS and performance goals largely achieved**. Mobile **CLS and LCP** remain constrained by **streamed dynamic HTML under PPR** and **official-site image latency**, not by missing `aspect-ratio` on room UI.