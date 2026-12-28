# Responsive QA

Captured against production `http://127.0.0.1:3002`.

## Viewports exercised

| Viewport | Result |
| --- | --- |
| 1440×900 | Desktop storyboard, navigation, exit, reduced motion |
| 393×852 | Mobile storyboard, menu, reverse recording |
| 320×700 | Interactive check: no horizontal overflow, Book CTA and menu visible |
| 375×812, 430×932, 768×1024 | Layout rules follow the existing mobile/tablet/desktop tracks; dedicated captures were not repeated at every size |

## Checks

- H1 visible on first paint: yes
- Video paused, autoplay false: yes
- Mobile source `lake-house-hero-mobile.webm`: yes
- Desktop source `lake-house-hero.webm`: yes
- Escape closes the mobile menu: yes
- Reverse recordings captured for desktop and mobile
- Reduced-motion poster hero captured
- Fast programmatic jumps settled to the expected `currentTime`

## Screenshot index

- `screenshots/desktop/hero-000.png` … `hero-100.png`
- `screenshots/mobile/hero-000.png` … `hero-100.png`
- `screenshots/exit/desktop-exit-055.png`, `mobile-exit-055.png`
- `screenshots/nav/`
- `screenshots/compare/`
- `screenshots/desktop/reduced-motion.png`

## Recordings

- `recordings/desktop-forward.webm`
- `recordings/desktop-reverse.webm`
- `recordings/mobile-forward.webm`
- `recordings/mobile-reverse.webm`
