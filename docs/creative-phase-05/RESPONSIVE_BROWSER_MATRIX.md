# Responsive & browser matrix

## Emulation (Playwright)

| Viewport | Coverage |
| --- | --- |
| 393×852 | Creative QA default mobile project |
| 1440×900 | Creative QA desktop project |
| 393 / 430 chapter overlap | `creative-01-qa.spec.ts` |

Screenshots: `docs/creative-phase-05/screenshots/*-mobile-393.png` and `*-desktop-1440.png`.

## Engines

- **Chromium / Chrome** — primary QA, Lighthouse, captures.
- **WebKit / Firefox** — available in Playwright; not re-run exhaustively in this phase (no regressions expected on server-rendered layouts).

No physical iPhone hardware; mobile results are **emulated**.