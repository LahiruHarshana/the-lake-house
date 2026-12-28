# Creative Phase 01 — baseline recorded before hero edits

Recorded 23 December 2026, before any cinematic-hero source changes.

## Original video assets (must remain unchanged)

| File | SHA-256 |
| --- | --- |
| `public/video/DJI_20261207111754_0155_D_stabilized.mp4` | `b33fbed2e7e14fd1b1c4b5467ea400d7d0c7c056aa569416f3af5a79e8d0b6f3` |
| `public/video/lake-house-hero.webm` | `edef9523cba4d3edcf6dcc3f8445db5dd02fbcf4b274fba1f0fe265ec6e1c4f9` |
| `public/video/lake-house-hero-fallback.mp4` | `2d4d2e0845c63a7649f9870c8a26bb47c56fd52683204b7821a7901323fb0d46` |
| `public/video/lake-house-hero-mobile.webm` | `970eec8f7a23286effc11da22d26d380884bcbab535be6976f01d05326856b4c` |
| `public/video/lake-house-hero-mobile.mp4` | `118f78c464d6e20bdf349a49e2ace6d2fe7bb114d96046b845ae35430e427bc1` |
| `public/images/lake-house-hero-poster.webp` | `cbf63bc6d87bdef744c8f1b1891f55f4603f03c1de6b842fad27947c0155fb29` |

## Existing cinematic-hero source

| File | SHA-256 |
| --- | --- |
| `CinematicHero.tsx` | `dc5d095a8ca6c1292aeb643740271888c622f7fb17b2fd0fef95fd1756b50685` |
| `HeroPoster.tsx` | `8557a937a6182cb88dd1085cdd3094d5ff0d7d38e0ec7a71689b7dd203971e3e` |
| `HeroScrollIndicator.tsx` | `75cb05e3f34268388543cf714cc18fa4bb1a25bd4c416251f26c77dee0907e8d` |
| `HeroStoryContent.tsx` | `9bc502720d630655a49a864463603652cfae29794baa993c19c84bb8ac90144b` |
| `ScrollVideo.tsx` | `813f3e3df133c734b07e4838985d7ee2030bfe2dc0867f99620991355742bc21` |
| `cinematic-hero.module.css` | `a9e9ac41be103defa331570faff0b1d2435b98120b0d842614b93b05e342c89b` |
| `hero.config.ts` | `754fa1ad05644285895302236264f2d01e315d9959a57d5d851fc7a9a9d97da2` |
| `useScrollVideo.ts` | `8dfb9da60728c7099d7c3e54ae7d72ce914f0bda71b3aeada77ad4ed4a46a355` |

## Existing architecture

- Native scroll + sticky `100dvh` stage. No `video.play()`. No autoplay.
- Progress: `clamp(-sectionTop / (sectionHeight - viewportHeight), 0, 1)`.
- Track: 220svh mobile, 260svh tablet, 320svh desktop.
- Seek epsilon 0.045s, watchdog 220ms, coalesced seeks.
- Three story stages: arrival 0–32%, discovery 28–68%, invitation 64–100%.
- Header: forest nav pill, transparent over hero.
- Lenis installed, unused. GSAP used only by `Reveal`.
