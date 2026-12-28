# Targeted regression — Phase 06A.2

Playwright diagnostics are **not** Lighthouse. They were used as a fast loop before the Lighthouse re-check.

Diagnostic command:

```bash
CLS_RUNS=5 AUDIT_BASE_URL=http://127.0.0.1:3003 node scripts/cls-investigation-trace.mjs /gallery
```

Throttle matches the investigation: 393×852, Slow 4G, 4× CPU, cache disabled.

## Before / after — `/gallery` throttled Playwright

| | Pre-fix (3002) | Post-fix (3003) |
| --- | --- | --- |
| Runs | 5 | 5 |
| CLS samples | 1, 1.0001, 1.0001, 1, 1 | 0, 0, 0, 0, 0 |
| First-paint footer Y | 0 | 852 |
| Settled footer Y | 5200 | 5200 |
| Shifted node | `footer.UZADCG_footer` | none |

## Cross-route throttled Playwright (post-fix, 3 runs each)

| Route | CLS samples | Settled footer Y |
| --- | --- | ---: |
| `/` | 0, 0, 0 | 12700 |
| `/rooms` | 0, 0, 0 | 1580 |
| `/about` | 0, 0, 0 | 3968 |

Same parent-shell cause; shared fix applied. No route-specific CSS copy.

## Targeted Lighthouse — `/gallery` mobile, 5 runs

Host: `http://127.0.0.1:3003`  
Artifact: `docs/.lighthouse-runs/phase06a2-gallery-mobile.json`  
Build during that battery: `2GS-rTl7bEDSEYGv1EIRe`

| Run | Perf | CLS | LCP (ms) | TBT (ms) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 93 | **0** | 3122 | 2.0 |
| 2 | 92 | **0** | 3270 | 2.5 |
| 3 | 91 | **0** | 3419 | 2.0 |
| 4 | 90 | **0** | 3503 | 8.5 |
| 5 | 93 | **0** | 3121 | 6.0 |
| Median | **92** | **0** | 3270 | 3 |

Pre-fix Lighthouse CLS samples were `0, 1, 1, 0, 1`.

## Targeted Lighthouse retest — 3003 BUILD_ID `CTn-PY1nRpurzM26ZXCAr`

3003 was restarted on BUILD_ID `CTn-PY1nRpurzM26ZXCAr` before this battery.

Host: `http://127.0.0.1:3003/gallery`  
Artifact: `docs/.lighthouse-runs/phase06a2-gallery-retest-mobile.json`  
Runs: 3

| Run | Perf | CLS | LCP (ms) | TBT (ms) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 91 | **0** | 3418 | 1.5 |
| 2 | 93 | **0** | 3126 | 8.0 |
| 3 | 92 | **0** | 3274 | 5.5 |
| Median | **92** | **0** | 3274 | 6 |

## Playwright reconfirm after required rebuild

Disk BUILD_ID after `env -u NODE_ENV pnpm build`: `Ci6ZUHkrReuYG9QGEahbo`. 3003 restarted on that build. Throttled `/gallery` diagnostic, 3 runs:

| Run | CLS | Notes |
| ---: | ---: | --- |
| 1 | 0 | footer Y 5200 |
| 2 | 0.000081 | filter button width change at 2224 ms; `dy = 0` |
| 3 | 0 | footer Y 5200 |

Playwright numbers are diagnostic only.

## Other checks

| Command | Result |
| --- | --- |
| `pnpm lint` | exit 0; 3 pre-existing warnings, 0 errors |
| `pnpm typecheck` | exit 0 |
| `pnpm test` | 45/45 passed |
| `env -u NODE_ENV pnpm build` | success, 113 static pages, BUILD_ID `Ci6ZUHkrReuYG9QGEahbo` |
| Creative Playwright (`playwright.creative-qa.config.ts`, base `http://127.0.0.1:3003`, no Atlas) | **81 passed, 17 skipped, 0 failed** |

A first Creative Playwright run failed 5 desktop homepage waits because `pnpm build` was executed while `next start` on 3003 was still serving. After restarting 3003 on the finished build, the suite passed. The suite was re-run on `CTn-PY1nRpurzM26ZXCAr` with the same 81 / 17 / 0 result.

## Remaining issues

- Phase 06A is **not** complete.
- Mobile `/gallery` LCP median is still **3274 ms** on the retest (target 2.5 s).
- First paint after the fix is a reserved empty `main` until streamed route content appears (~2.3 s under this throttle). CLS is stable; LCP is not yet at target.
- One throttled Playwright run recorded CLS **0.000081** from gallery filter-button width, not footer movement.
- SEO remains 69 because indexing is disabled (`SITE_INDEXING_ENABLED=false`).
- A 2.5-hour Lighthouse batch was not re-run.
