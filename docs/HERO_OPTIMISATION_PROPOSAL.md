# Cinematic hero optimisation proposal (owner approval)

**Scope:** `src/components/public/home/cinematic-hero/**` — not modified in Phase 07A.

## Observed issue

Homepage CLS medians after non-hero fixes remain **0.36 (mobile)** and **0.26 (desktop)**. LCP on mobile remains **~4s** (poster/video); desktop LCP **~0.7–0.8s** (poster).

## Likely causes (inside protected files)

1. **`.track { height: 220svh }`** (`cinematic-hero.module.css`) — long scroll track with sticky `100dvh` stage; Lighthouse scroll during load attributes shift to this section.
2. **Video readiness** — `.video` opacity 0 → `data-ready="true"` opacity 1 with poster fade (`HeroPoster.tsx`, `ScrollVideo.tsx`); geometry stable but paint timing affects LCP on mobile.
3. **Story panel opacity/transform updates** (`useScrollVideo.ts`) — transform-based; minor CLS, mainly perceived motion.
4. **Reduced-motion path** — switch to `.staticTrack` changes document height (`height: auto` vs `220svh`) when user prefers reduced motion (intentional; affects minority of users).

## Proposed options (if approved)

| Option | Files | Expected CLS/LCP impact | Trade-off |
|--------|-------|-------------------------|-----------|
| A. Add `contain-intrinsic-size` / explicit min-height on `.track` tuned to 220svh | `cinematic-hero.module.css` | Moderate CLS reduction in lab | Must not break scroll length |
| B. Reserve poster dimensions with explicit `aspect-ratio` on `.stage` | `cinematic-hero.module.css` | Small LCP/CLS stability | Visual unchanged if ratio matches film |
| C. Defer video element mount until `requestIdleCallback` | `ScrollVideo.tsx` | Lower mobile TBT/LCP contention | Risk to scroll-sync timing — needs QA |
| D. Server hint: `link rel=preload` for poster only | `page.tsx` (outside folder) | Faster mobile LCP | Already priority on poster image |

**Recommendation:** Start with **D** (already partially in place via `priority` poster) plus **A** after owner sign-off on scroll length behaviour.

Phase 07A implemented **D** only outside hero (lazy below-fold images; no hero asset changes).