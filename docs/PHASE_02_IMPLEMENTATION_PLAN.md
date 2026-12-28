# Phase 02 implementation plan

Date: 17 December 2026.

## Scope

Complete the public website after the protected cinematic hero: homepage sections 02–12, Stay/About/Experiences/Dining/Gallery/Contact/Booking refinements, premium footer, scoped animations, SEO metadata helper, and regression tests. No hero edits. No admin CMS, inventory, or payments.

## Approach

1. Add typed page copy in `src/content/public-pages.ts`.
2. Extract reusable section primitives under `src/components/public/sections/`.
3. Split homepage content into `src/components/public/home/sections/` while keeping `CinematicHero` import unchanged.
4. Upgrade public pages with editorial layouts, verified photography, and `createPublicMetadata`.
5. Add route transitions via `(public)/template.tsx`, skipping `/` so the hero is unaffected.
6. Extend Playwright coverage and run full verification.

## Hero protection

No files under `src/components/public/home/cinematic-hero/` were modified. Global styles added only `.public-section` utilities. Header `header-over-media` behaviour is unchanged.