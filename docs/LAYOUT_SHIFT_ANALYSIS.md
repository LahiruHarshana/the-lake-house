# Layout shift analysis — Phase 07A

## Measurement method

Lighthouse CLI 13.x, local `next start`, homepage `/`, three runs per preset, median reported in `PERFORMANCE_BEFORE_AFTER.md`.

## Confirmed contributors

| Source | Outside hero? | Impact | Action |
|--------|---------------|--------|--------|
| Suspense header fallback (72px + white bar vs 80px transparent) | Yes | Medium | Replaced with `HeaderNavPlaceholder` (`h-20`, transparent) |
| Streaming room rail (`Loading rooms…` → full carousel) | Yes | High | Home data fetched in parallel; rail renders with full height on first paint |
| Streaming reviews section | Yes | Medium | Inlined into `HomePage` after parallel fetch |
| GSAP `Reveal` hiding above-fold nodes on init | Yes | Low–medium | Only hide when below viewport threshold at GSAP init |
| Remote editorial images slow/failing (Next optimizer timeout) | Yes | Medium (LCP/CLS when images error) | Welcome image no longer `priority`; min-heights retained |
| Cinematic hero `.track` (220svh) + sticky stage + scroll-driven story/video | **Protected** | **High (~0.26+ remaining)** | Documented in `HERO_OPTIMISATION_PROPOSAL.md` |
| Lighthouse scroll simulation through sticky hero | **Protected** | High (lab metric) | Owner approval required for hero changes |

## Result

Mobile CLS median improved **1.0 → 0.36**. Desktop **1.0 → 0.26**. Target ≤ 0.1 not met; remaining shift correlates with protected scroll-cinematic hero architecture.