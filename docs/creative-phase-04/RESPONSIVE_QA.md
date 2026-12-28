# Responsive QA — Phase 04

Captures: `screenshots/after/{route}-desktop-1440.png` and `{route}-mobile-393.png` for all 12 redesigned routes.

Script: `node scripts/capture-creative-phase-04.mjs` on `http://127.0.0.1:3002`.

| Check | Status |
| --- | --- |
| Horizontal overflow on gallery mobile | Pass (tiles collapse to 2-col) |
| Contact form inputs | Pass (`formPanel` styles) |
| Experiences desktop tabs / mobile stack | Pass |
| Policy readable width | Pass (`max-width: 42rem`) |
| Booking enquiry copy | Pass (engine-off path) |

Full 320–1920 matrix not re-shot; spot checks via Playwright desktop + mobile projects.