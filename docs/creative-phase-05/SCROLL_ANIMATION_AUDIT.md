# Scroll & animation audit

Manual + existing Playwright creative-01/02 coverage on production build.

## Homepage cinematic hero

- Native scroll drives `video.currentTime` (unchanged CP01).
- Chapter rail visible on desktop; mobile overlap guards in `creative-01-qa.spec.ts`.
- Hero-to-welcome handoff preserved; welcome `lineReveal` uses viewport settle (`data-line-reveal-settled`).
- No Lenis; no duplicate ScrollTrigger loops added.

## Inner pages

- CP04 editorial reveals (`CreativeReveal`) remain viewport-aware.
- Page transitions: opacity-only ~220ms (`public-transition.tsx`).
- Reduced motion: GSAP utilities bail when `prefers-reduced-motion`.

## Gallery / rooms

- Room discovery keyboard arrows (desktop); mobile horizontal cards scroll natively.
- Gallery lightbox: Escape, arrows, **touch swipe** (Phase 05).