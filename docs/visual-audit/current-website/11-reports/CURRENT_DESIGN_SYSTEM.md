# Current design system

Measured from the live production site at `http://127.0.0.1:3000` on 23 December 2026, viewport 1440×900, plus source inspection. No design changes were made.

## Colour

| Token | Value | Role |
| --- | --- | --- |
| `--ivory` | `#faf9f6` | Page background |
| `--white` | `#ffffff` | Cards, room rail, forms |
| `--forest` | `#182e27` | Primary brand, nav pill, footer, booking CTA band |
| `--forest-deep` | `#10241d` | Button hover, lightbox scrim |
| `--sand` | `#a59a86` | Eyebrows, secondary labels |
| `--charcoal` | `#151515` | Body text |
| `--muted` | `#6c716c` | Supporting copy |
| `--line` | `#e5e4df` | Hairline borders |
| `--danger` | `#8c3a32` | Form errors |
| Hero ivory | `#f8f6ef` | Hero headings and CTAs |
| Hero sand | `#c5b9a3` | Hero eyebrows |
| Hero stage | `#111713` | Hero track background |
| Media placeholder | `#eceae4` | Image cards before load |

Measured body: `color: rgb(21, 21, 21)`, `background: rgb(250, 249, 246)`.

## Typography

| Role | Family | Measured / specified |
| --- | --- | --- |
| Body | DM Sans | 16px / 24px, weight 400 |
| Headings | Manrope | weight 500, letter-spacing `-0.045em` |
| Editorial / hero | Cormorant Garamond | weight 500, often italic in `.display em` |
| Eyebrow | Manrope | 0.78rem, letter-spacing 0.16em, uppercase, sand |
| Hero eyebrow | Manrope | 0.72rem, letter-spacing 0.2em, uppercase |
| Hero heading | Cormorant Garamond | measured 84.96px / 83.26px, letter-spacing -2.55px, colour `#f8f6ef` |
| Homepage H2 | Manrope | measured 51.84px / 55.99px, letter-spacing -2.33px |
| Display token | Manrope | `clamp(3.1rem, 7vw, 6.4rem)`, line-height 0.92 |
| Headline token | Manrope | `clamp(2rem, 3.6vw, 3.35rem)`, line-height 1.08 |
| Title token | Manrope | `clamp(1.45rem, 2vw, 1.9rem)` |
| Hero body | DM Sans | `clamp(1rem, 0.92rem + 0.25vw, 1.15rem)`, line-height 1.6 |
| Buttons | DM Sans | measured 15.2px / 15.2px |

Fonts are loaded with `next/font`: DM Sans, Manrope, Cormorant Garamond 500/600.

## Layout

| Item | Value |
| --- | --- |
| Container | `max-width: 1440px`, horizontal padding 24px |
| Header | fixed, height 80px, `z-index: 40` |
| Header over hero | transparent (`.header-over-media`) |
| Header after scroll | ivory 90% + 18px blur (`.header-scrolled`) |
| Nav pill | forest, fully rounded, desktop `lg` and up |
| Section shell | `.public-section` + inner 1440 container |
| Welcome padding | measured `40px 0 16px` on `#welcome` |
| Typical section padding | `py-20` (80px) on stay, experiences, amenities, gallery, location |
| Booking invite | `py-24` |
| Editorial split | `py-20`, two columns from `lg` |
| Room cards | max-width 384px, padding 24px, radius 27.2px |
| Media cards | radius 1.6rem (`25.6px`) |
| Large image frames | radius 2rem (`32px`) |
| Buttons | pill, min-height 2.75rem, padding 11.2px 19.2px |
| Welcome photograph | measured 1424×520, ratio 2.74 |

Grid patterns in use:

- Welcome: two-column intro, then 4 highlight tiles, then a wide photograph
- Stay: horizontal snap rail
- Experiences: 12-column split, first card wider
- Amenities: two CSS columns
- Gallery preview: 6-column mosaic
- Location: two columns
- Inner pages: intro + optional photograph, then stacked content

## Buttons

| Class | Appearance |
| --- | --- |
| `.btn` | pill, 180ms transform/background/colour |
| `.btn:hover` | `translateY(-1px)` |
| `.btn-forest` | forest fill, white text; hover forest-deep |
| `.btn-line` | charcoal outline, transparent fill |
| `.btn-light` | white fill, charcoal text |
| Hero primary | ivory fill, forest text |
| Hero secondary | ivory outline, transparent fill |

## Image aspect ratios

| Surface | Treatment |
| --- | --- |
| Hero video / poster | cover, full viewport, focal centre |
| Welcome photograph | wide crop, min-height 420–520px |
| Showcase / story / dining | rounded rectangle, min-height 380–560px |
| Experience cards | min-height 280–360px |
| Gallery page tiles | `aspect-[4/5]` |
| Gallery preview mosaic | mixed min-heights 220–520px |
| Room detail | landscape photograph, not room-specific |

## Header behaviour

- Fixed for the whole public site.
- On `/`, while `#cinematic-hero` still occupies the top of the viewport, the header stays transparent.
- After the hero leaves, the ivory blurred bar appears.
- Desktop: centred forest pill with Home, About, Stay, Experiences, Dining, Gallery, Contact, plus Book Your Stay.
- Below `lg`: hamburger opens a white rounded dialog. Book Your Stay is hidden below 640px except inside the menu.
- No back-to-top control is present.

## Animation libraries and timings

| System | Where | Behaviour |
| --- | --- | --- |
| Native scroll + sticky stage | Cinematic hero | Progress maps to paused `video.currentTime`. No `video.play()`. |
| GSAP 3 + ScrollTrigger | `Reveal` | Fade/slide `autoAlpha 0, y: 24` to visible, duration 0.8s, ease `power2.out`, start `top 88%`, once |
| Motion | Public page template | Opacity 0 / y 10 to rest, 0.35s easeOut, skipped on `/` and reduced motion |
| CSS | Hero arrival | `hero-rise` 1.15s |
| CSS | Scroll indicator | `hero-line` 1.8s infinite |
| CSS | Media cards | image scale 1.035 over 700ms |
| CSS | Buttons | 180ms |
| CSS | Header | 300ms colour transition |
| ParallaxMedia | Showcase image | translate up to ±14px, scale 1.04, native scroll listener |
| Lenis | dependency present | not used by the public scroll path |
| `html { scroll-behavior: smooth }` | global | native smooth scrolling |

Hero scroll implementation:

- Track height: 220svh below 768px, 260svh from 768–1023px, 320svh from 1024px.
- Stage: `position: sticky; top: 0; height: 100dvh`.
- Progress: `clamp(-section.top / (section.height - viewport.height), 0, 1)`.
- Video seek epsilon 0.045s, watchdog 220ms.
- Story fades: arrival 0–32% (out from 22%), discovery 28–68%, invitation 64–100%.
- GSAP is not used to pin the hero.

## Measured homepage geometry at 1440×900

| Section | Top | Height |
| --- | --- | --- |
| Cinematic hero | 0 | 2880 |
| Welcome | 2880 | 1133 |
| Stay | 4013 | 969 |
| Photography / showcase | 4981 | 720 |
| Property story | 5701 | 640 |
| Experiences | 6341 | 1320 |
| Dining | 7662 | 640 |
| Amenities | 8302 | 898 |
| Gallery preview | 9199 | 1275 |
| Location | 10474 | 520 |
| Booking invite | 10994 | 536 |
| Footer | 11530 | 472 |

Hero scroll distance at this viewport: 1980px. 100% progress lands at `scrollY = 1980` and `currentTime ≈ 74.793s` of a 74.833s film.
