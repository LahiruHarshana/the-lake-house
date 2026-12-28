# Final regression results (Phase 06A)

## Automated

| Suite | Result |
| --- | --- |
| `pnpm lint` | Pass (3 warnings) |
| `pnpm typecheck` | Pass |
| `pnpm test` | **45/45** |
| `playwright.creative-qa.config.ts` | **81 passed, 17 skipped, 0 failed** |

## Creative coverage (preserved assertions)

- Hero video scroll sync, welcome reveal, header contrast, journey sections (`creative-01-qa`)
- Room discovery, slug resolution, related links, enquiry CTA (`creative-03-rooms`)
- Public CMS pages, gallery filter/lightbox, FAQ accordion, hero regression (`creative-04-public`)
- Mobile navigation CLS budget, desktop hero chapters (`creative-05-stability`)

No assertions were weakened or removed in this phase.

## Visual / streaming evidence

Screenshots (shell → stream → settled), desktop + mobile:

`docs/phase-06a/screenshots/{home,rooms,gallery}-{shell,stream,settled}-{desktop-1440,mobile-393}.png`

Metrics: `docs/phase-06a/streaming-capture-metrics.json`

- Settled states: **`aria-busy` cleared**, single gallery **tablist** where applicable.
- Homepage: no duplicate `#welcome` in settled state after skeleton fallback change.

## Phase completion

**Phase 06A is not marked complete** — mobile CLS/LCP/performance targets in `MOBILE_PERFORMANCE_RESULTS.md` remain unmet despite green regression tests.