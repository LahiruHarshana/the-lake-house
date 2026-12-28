# Creative Phase 02 — Implementation report

**Concept:** *From lake to home — a journey into stillness.*  
**Scope:** Homepage sections below the cinematic hero, luxury footer, GSAP journey animations.  
**Date:** 2026-12-24

## Preserved (unchanged)

- `src/components/public/home/cinematic-hero/**` — video assets, scroll sync, chapters, exit, Creative 01 QA
- Backend: MongoDB/CMS, booking (`BOOKING_ENGINE_ENABLED=false`), auth, admin, Cloudinary, SMTP
- `SITE_INDEXING_ENABLED=false`
- No new test databases or destructive DB operations

## New / redesigned surface

| Area | Implementation |
| --- | --- |
| Journey sections | `src/components/public/home/sections/creative-02/sections.tsx` + `creative-home.module.css` |
| GSAP helpers | `src/components/public/home/sections/creative-02/gsap.ts` — line reveal, mask, parallax; respects `prefers-reduced-motion` |
| Section exports | `src/components/public/home/sections/home-sections.tsx` re-exports Creative 02 components |
| Footer | `src/components/public/site-footer.tsx` + `site-footer.module.css` — forest editorial, oversized wordmark, SVG line draw |
| Capture | `scripts/capture-creative-phase-02.mjs` — no Atlas E2E, `domcontentloaded` |
| QA | Extended `creative-01-qa.spec.ts` with journey section smoke test |

## Section notes

1. **Welcome** — Ivory bridge from hero exit; Cormorant H2 (CMS copy unchanged); editorial facts row (no stat cards); entrance photograph with parallax (single lazy load, no second video).
2. **Stay** — Numbered tab list + panel; shared property mood imagery only, with explicit non-room-specific disclaimer; no per-room photo misassignment.
3. **Passage** — CMS showcase copy; asymmetric photography interlude.
4. **Story** — Layered editorial type + overlapping images; CMS body/CTA preserved.
5. **Experiences** — Horizontal snap track + scroll progress bar; published `onPropertyExperiences` content.
6. **Dining** — Full-bleed forest panel, mask animation, pool/drinks imagery fallback from property set.
7. **Amenities** — Keyboard-accessible accordion; CMS amenity list only.
8. **Gallery** — Asymmetric mosaic; existing lightbox dialog pattern; distinct photograph picks.
9. **Location** — Editorial copy + verified address/directions link; property vista image.
10. **Invite** — Cinematic forest CTA; parallax background; enquiry-safe CMS invite copy.
11. **Footer** — Deep forest, minimal columns, verified contact + nav links.

## Verification

| Check | Result |
| --- | --- |
| `pnpm lint` | Pass (existing script warnings only) |
| `pnpm typecheck` | Pass |
| `pnpm test` | 45/45 |
| `env -u NODE_ENV pnpm build` | Pass |
| Playwright `playwright.creative-qa.config.ts` (desktop) | **24/24** (hero QA + journey + public-phase02) |
| Lighthouse (`http://127.0.0.1:3002`, 3-run median) | See `PERFORMANCE_COMPARISON.md` |

## Deliverables

- `docs/creative-phase-02/screenshots/` — sections, scroll strips, compare/before|after
- `docs/creative-phase-02/recordings/` — desktop/mobile forward + desktop reverse
- `docs/creative-phase-02/contact-sheets/homepage-journey-storyboard.jpg`
- `LHK-CREATIVE-02-PREVIEW.zip`, `LHK-CREATIVE-02-RECORDINGS.zip`

## Not done

- Deploy, commit, or push (per brief)
- Full Atlas-backed E2E suite (unchanged limitation)