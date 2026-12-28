# Playwright flake analysis (Phase 06A)

**Config:** `playwright.creative-qa.config.ts`, `CREATIVE_QA_BASE_URL=http://127.0.0.1:3002`, Chrome channel.

## Latest full suite

| Result | Count |
| --- | ---: |
| Passed | 81 |
| Skipped | 17 |
| Failed | 0 |

Commands: `pnpm test` (Vitest **45/45**), creative config as above.

## Skip inventory (17)

All skips are **intentional project filtering**, not disabled product coverage.

| Count | Spec | Reason |
| ---: | --- | --- |
| 12 | `creative-01-qa.spec.ts` — mobile overlap guard | `test.skip` when `project.name !== "mobile"` — twelve matrix cases (4 widths × 3 progress values) run only on **mobile** project to avoid duplicate desktop runs and parallel overlap flakes |
| 4 | `creative-05-stability.spec.ts` — layout shift budget | Mobile CLS tests skip on **desktop** project |
| 1 | `creative-05-stability.spec.ts` — hero chapters | Desktop-only chapter rail skips on **mobile** project |

**Note:** Phase 05 documentation referenced **5** skips (stability + overlap subset). The creative suite now has **98** total tests across **desktop** and **mobile** projects; **17** skips are expected when both projects execute.

## Fixes affecting stability

- Homepage below-hero fallback → skeleton without `#welcome` / journey ids (removes strict-mode duplicate locator failures).
- `/rooms/[slug]` → single async page (no duplicate “Other accommodation” heading).
- Mobile overlap guard: `mode: "serial"` within describe block.
- Optional `CREATIVE_QA_WORKERS` env for contention experiments (default unchanged).

## Not run

Atlas / Mongo provisioning E2E (`admin-phase03-closure`, `phase04-admin-workflows`) — still gated on `MONGODB_URI` / `loadE2eRuntime()` (outside creative suite).