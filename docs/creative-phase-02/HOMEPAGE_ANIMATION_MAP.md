# Homepage animation map (Creative 02)

Native window scroll only. GSAP + ScrollTrigger loaded on demand per section. No Lenis. All tweens cleaned on unmount.

| Section | `data-journey-section` | Entrance | Scroll-linked |
| --- | --- | --- | --- |
| Welcome | `welcome` | Line reveal on H2 + fact values | Parallax on entrance photo; mask scale on media |
| Stay | `stay` | Line reveal on section title | — |
| Passage | `passage` | — | Vertical parallax on showcase image |
| Story | `story` | Line reveal on heading | Parallax on primary float image |
| Experiences | `experiences` | Line reveal on intro | Horizontal track progress bar (scroll position, not GSAP) |
| Dining | `dining` | Line reveal + image mask | — |
| Amenities | `amenities` | — | Accordion expand/collapse (CSS/display; no height hack) |
| Gallery | `gallery` | Mosaic mask reveal | Hover scale on tiles |
| Location | `location` | Line reveal on heading | — |
| Invite | `invite` | — | Subtle background parallax |
| Footer | — | SVG stroke dash draw when footer enters | — |

**Reduced motion:** `prefers-reduced-motion: reduce` skips GSAP setup in helpers; layout and content remain fully visible.

**Hero (Phase 01):** Paused timeline + video seek — not modified in Phase 02.