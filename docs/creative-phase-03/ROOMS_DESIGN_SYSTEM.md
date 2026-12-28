# Rooms design system (Creative Phase 03)

Aligned with homepage Creative 02 journey tokens.

## Colour

| Token | Hex | Usage |
| --- | --- | --- |
| Deep forest | `#10271F` | Text, borders, primary CTA (`btn-forest`) |
| Warm ivory | `#F7F4ED` | Page background |
| Natural sand | `#D8C9AD` | Gradients, placeholder panels |
| Antique gold | `#AD9163` | Eyebrows, focus rings |
| Muted | `#6C716C` | Lead copy, disclosures |

Scoped in `rooms.module.css` on `.rooms`, `.discovery`, `.detail`, and `.related`.

## Typography

- **Cormorant Garamond** — `.editorialH1`, `.detailH1`, room names, related titles
- **Manrope** — `.eyebrow`, labels
- **DM Sans** — body (inherited from layout), booking panel facts

## Patterns

### Listing intro

Editorial split: copy + nav pills (`#discover`, `/booking`, `/gallery`) and a single **property** atmosphere photograph (`propertyPhotographs[10]`) — not passed off as a room image.

### Discovery (desktop)

- Large visual panel with crossfade on slug change
- Numbered `role="tab"` list (`01`–`05`)
- `role="tabpanel"` with summary, bed/bath, facilities, line CTA
- Fallback plate when `verifiedRoomMedia === false`

### Discovery (mobile)

- Horizontal `scroll-snap` cards (`data-mobile-track`)
- One card per published room with image, copy, deep link

### Detail

- Breadcrumb, view-type eyebrow, summary lead
- Two-column grid: narrative + sticky-style booking panel
- Policies excerpt from `policies` content module
- Related grid (max 4), excluding current slug

## Motion

- `lineReveal` on discovery disclosure line (GSAP, respects reduced motion via shared helper)
- CSS opacity transition on room visual swap
- No Lenis; no hero scroll coupling

## Do not

- Generic OTA card grids
- Heavy border-radius “chips” everywhere
- Invented rates, occupancy, or room photos