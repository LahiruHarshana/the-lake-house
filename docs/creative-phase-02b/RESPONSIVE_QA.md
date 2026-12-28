# Responsive QA — Creative 02B

Widths captured after settle waits: **320, 375, 393, 430, 768, 1024, 1440**.

| Width | Story | Experiences | Gallery |
| --- | --- | --- | --- |
| 320–430 | Heading legible; no 12ch clip | Pool/jetty image visible at section entry; swipe track scroll verified via capture | Five tiles decode after settle |
| 768–1024 | Editorial stack; floats contained | Desktop order: intro → track | Mosaic 6-column grid |
| 1440 | Full heading + layered images | Horizontal track + progress | Desktop mosaic + lightbox |

Horizontal overflow: unchanged `overflow-x: clip` + experiences `overscroll-behavior-x: contain`.

Playwright: story settled visibility test added to `creative-01-qa.spec.ts`.