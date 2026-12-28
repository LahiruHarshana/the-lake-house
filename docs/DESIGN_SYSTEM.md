# Design system

The seven reference screenshots on the desktop, taken 16 December 2026 at 20:38–20:39, are a Balearic villa template. They supplied layout only: a floating pill navigation, a white editorial hero that falls into a full-bleed photograph, frosted highlight cards, a two-column introduction, staggered cards, a cinematic band, three experience cards, and a spacious footer.

None of that template’s name, statistics, villa names, reviews, or contact details are used.

## Public tokens

| Token | Value | Use |
| --- | --- | --- |
| Ivory | `#FAF9F6` | Page background |
| White | `#FFFFFF` | Cards and nav |
| Forest | `#182E27` | Wordmark, primary button, active nav |
| Deep forest | `#10241D` | Dark bands |
| Sand | `#A59A86` | Eyebrows |
| Charcoal | `#151515` | Text |
| Muted | `#6C716C` | Secondary text |
| Line | `#E5E4DF` | Borders |

Tokens live in `src/app/globals.css` and are exposed to Tailwind v4 through `@theme`.

## Type

- Manrope for headings
- DM Sans for body
- Cormorant Garamond italic for the single editorial accent in the hero

Display size uses `clamp`. The desktop frame is 1440px. Touch targets are at least 44px.

## Admin tokens

`.admin` and `.admin.dark` redefine the same semantic names for the desk. The public site does not follow the operating-system dark scheme.

## Motion

Lenis runs on fine pointers when the user has not asked for reduced motion. GSAP ScrollTrigger reveals the welcome statement and is destroyed on unmount. Carousels use native scroll-snap. There is no second animation library doing the same job: Motion is installed for later component transitions and is not used to duplicate scroll reveals.

## Reference screenshots

1. White hero, floating nav, book action, photograph fading in from the bottom.
2. Four frosted statistics over the photograph. The new site uses verified labels instead of those numbers.
3. Small “Welcome” label and a large statement, then a staggered card rail.
4. Full-width rounded media band and an about statement.
5. Three editorial cards.
6. Review layout. Hidden until a real approved review exists.
7. Newsletter over a photograph and a four-column footer. Newsletter stays off.
