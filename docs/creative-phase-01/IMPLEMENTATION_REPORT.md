# Creative Phase 01 — Implementation report

Homepage cinematic hero, luxury navigation, and the first welcome transition for The Lake House Koggala.

## Files modified

- `src/app/globals.css` — scoped `.public-creative` tokens
- `src/app/(public)/layout.tsx` — public creative wrapper
- `src/components/public/site-header.tsx`
- `src/components/public/site-header.module.css`
- `src/components/public/home/sections/home-sections.tsx` — first welcome transition only
- `src/components/public/home/cinematic-hero/CinematicHero.tsx`
- `src/components/public/home/cinematic-hero/HeroStoryContent.tsx`
- `src/components/public/home/cinematic-hero/HeroScrollIndicator.tsx`
- `src/components/public/home/cinematic-hero/hero.config.ts`
- `src/components/public/home/cinematic-hero/useScrollVideo.ts`
- `src/components/public/home/cinematic-hero/cinematic-hero.module.css`
- `src/components/public/home/cinematic-hero/HeroDecor.tsx` (new)
- `tests/unit/hero-progress.test.ts`
- `scripts/capture-creative-phase-01.mjs` (new)

Original video files were not changed. Checksums remain those recorded in `BASELINE_CHECKSUMS.md`.

## Hero scenes

| Scene | Progress | Heading |
| --- | --- | --- |
| 01 The Lake | 0–20% | Where nature / *meets stillness.* |
| 02 The Approach | 20–35% | A world away. |
| 03 The Garden | 35–50% | A place to slow down. |
| 04 The Entrance | 50–65% | Step inside. |
| 05 The Interior | 65–82% | Room to breathe. |
| 06 The Courtyard | 82–100% | Welcome to The Lake House. |

## Scroll architecture

Native window scroll plus the existing sticky `100dvh` stage. One progress read drives video seeking, the paused GSAP timeline, chapter chrome, and the bounded exit range. Lenis remains installed and unused: native seeking already locked desktop `currentTime` to progress, and a second interpolation clock was not retained.

Video mapping still uses the original film track (220 / 260 / 320svh). Extra exit distance (28 / 34 / 42svh) begins only after the film reaches its last frame.

## Desktop and mobile

Desktop uses left-weighted editorial type, a vertical chapter index, and scene-aware header contrast. Mobile uses the existing mobile WebM, a compact Book CTA, a full-screen forest menu, and a horizontal progress line. 320px showed no horizontal overflow.

## Video synchronisation

Production capture at `http://127.0.0.1:3002`, after seek settle:

- Desktop: delta `0.000s` at every 5% sample from 0–100, except a 0.000001s remainder at 95% and 100%.
- Mobile: maximum delta `0.036s`.
- Video stayed paused. `autoplay` was false. `video.play()` is not used.

## Performance

See `PERFORMANCE_COMPARISON.md`. No material regression against the Phase 07A medians. Mobile LCP improved from 3972ms to 1053ms. CLS remains above 0.1 because of the protected sticky cinematic track.

## Remaining visual limitations

- Garden and entrance frames still have mixed foliage contrast; header ivory-on-leaf can soften on the right edge.
- Interior frames at 60–65% are intentionally quieter, so some samples show little type.
- Courtyard type sits on the lawn and steps; a pale branch can cross the first line.
- Exit header transitions later than the ivory field; the inset frame is readable, the bar is still light.
- Sticky hero CLS remains the known lab artefact.

## Evidence

- Screenshots: `docs/creative-phase-01/screenshots/`
- Recordings: `docs/creative-phase-01/recordings/`
- Contact sheets: `docs/creative-phase-01/contact-sheets/`
- Sync samples: `docs/creative-phase-01/sync-samples.json`

## Unchanged systems

Admin, booking services, authentication, RBAC, MongoDB configuration, Cloudinary, SMTP, room pricing, and inventory were not modified. `SITE_INDEXING_ENABLED=false`. `BOOKING_ENGINE_ENABLED` remains false in `.env.example`. No database cleanup, email, deploy, or DNS change was made.
