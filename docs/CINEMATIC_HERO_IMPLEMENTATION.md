# Cinematic hero

Scroll-driven opening film for The Lake House Koggala homepage. The original drone file is unchanged.

## Original video

| | |
| --- | --- |
| File | `public/video/DJI_20261207111754_0155_D_stabilized.mp4` |
| Size | 1,105,340,326 bytes (1.03 GB) |
| Container | MP4 / QuickTime |
| Codec | HEVC Main 10 (`hvc1`), `yuv420p10le`, bt.709 |
| Resolution | 3840×2160, 16:9 |
| Frame rate | 59.94 fps (60000/1001) |
| Frames | 4,485 |
| Duration | 74.825 s |
| Audio | none |
| Bit rate | about 118 Mbps |

The shot is one continuous move. It opens on Koggala Lake under a bright sky, approaches the forested shore, comes into the garden and pool, passes through a bedroom and a white sitting room, and ends on the open veranda and courtyard. The upper frame is usually sky or a white ceiling, so the wordmark stays forest green. Story type sits in the lower third, over a local gradient, in ivory.

## Optimized assets

| File | Size | Codec | Frame | Other |
| --- | --- | --- | --- | --- |
| `public/video/lake-house-hero.webm` | 44,656,097 bytes (42.6 MB) | VP9 | 1920×1080, 30 fps | 74.833 s, about 4.77 Mbps |
| `public/video/lake-house-hero-fallback.mp4` | 60,286,034 bytes (57.5 MB) | H.264 | 1920×1080, 30 fps | 2,245 frames, about 6.44 Mbps, `faststart` |
| `public/video/lake-house-hero-mobile.webm` | 21,904,714 bytes (20.9 MB) | VP9 | 1280×720, 30 fps | same duration |
| `public/video/lake-house-hero-mobile.mp4` | 23,351,213 bytes (22.3 MB) | H.264 | 1280×720, 30 fps | 2,245 frames, about 2.49 Mbps, `faststart` |
| `public/images/lake-house-hero-poster.webp` | 72,836 bytes (71 KB) | WebP | 1920×1080 | opening frame, quality 82 |

The desktop WebM is about 25 times smaller than the 4K source. Audio was already absent and is not reintroduced. The 16:9 frame is preserved.

These files are larger than a normal background loop because the film is 75 seconds and needs a keyframe every 0.5 seconds so scroll seeks stay close to the requested time. Chrome on this machine accepted byte-range requests (`206 Partial Content`, `Accept-Ranges: bytes`) for both the desktop MP4 and the desktop WebM.

## Conversion commands

FFmpeg 9.1 from Homebrew. That build has no `libwebp`, so the poster is a PNG passed through `cwebp`.

The script is `scripts/encode-hero-video.sh`. Adjustments from the starting commands, after inspecting the footage:

- Scale the 4K 59.94 fps source to 1920×1080 or 1280×720 at 30 fps.
- Keyframe interval 15 frames (0.5 s) rather than 8. An interval of 8 made the H.264 file much larger without a useful seek improvement.
- VP9 uses constrained quality (`-crf` with `-b:v` as a cap) and `-cpu-used 5` so the encode finishes in reasonable time. The cap did not bind on this foliage-heavy film; the measured bit rates above are the actual result.
- H.264 desktop CRF 26 and mobile CRF 28, preset `medium`, rather than CRF 20–23. The brighter CRF targets were producing files around 100 MB before they had even finished.
- Colour tags stay bt.709.

## Component architecture

```text
src/components/public/home/cinematic-hero/
  CinematicHero.tsx
  ScrollVideo.tsx
  HeroStoryContent.tsx
  HeroScrollIndicator.tsx
  HeroPoster.tsx
  hero.config.ts
  useScrollVideo.ts
  cinematic-hero.module.css
```

`hero.config.ts` is the CMS-shaped object: three stages, CTA labels and URLs, video and poster paths, focal position, overlay strength, and a scroll on/off flag. It is local data. Nothing is read from MongoDB or Cloudinary for this film.

`CinematicHero` is the only client boundary. The poster and story copy render in the first HTML. `ScrollVideo` chooses one source: mobile or desktop, WebM when `canPlayType` accepts VP9, otherwise the H.264 file. A failed WebM falls back to MP4. `save-data` skips the video and shows the poster.

Scroll behaviour uses a sticky full-viewport stage inside a tall track (320svh from 1024px, 260svh on tablet, 220svh on small screens). It does not use Lenis, and it does not call `video.play()`. `useScrollVideo` maps scroll progress to `currentTime`, waits out an in-flight seek, and seeks again if the target moved. Text opacity, the progress bar, and the scroll label are updated on the same scroll read. GSAP ScrollTrigger is not used to pin the stage, because a pin would fight native scrolling. The rest of the homepage still uses the existing GSAP reveal.

The public header is the existing one. While `#cinematic-hero` is on screen it stays transparent (`header-over-media`) instead of picking up the ivory bar. The forest wordmark stays, because the top of this film is bright. After the section leaves, the header returns to the normal scrolled style.

## Animation timeline

Duration of the source film is 74.8 seconds. Progress is the hero's scroll distance, not a clock.

| Stage | Scroll | Film, roughly | Copy |
| --- | --- | --- | --- |
| Arrival | 0–32%, fading out from 22% | Lake approach | Where nature meets stillness. |
| Discovery | 28–68% | Garden, pool, bedroom | A place to slow down. Left aligned. |
| Invitation | 64–100% | Rooms and veranda | Stay somewhere extraordinary. |

The scroll label fades out after about 5% progress. The bar at the bottom follows the same progress. Stopping the scroll leaves the video paused on the current frame. Scrolling up seeks backward.

`prefers-reduced-motion`, the "Reduce motion" control, a video error, or `save-data` replace the track with one viewport of the poster, the opening line, and the other two lines in normal document flow on ivory. "Play with scroll" turns the film back on.

## What was checked

Chrome, desktop, against `http://127.0.0.1:3000` on 17 Dec 2026:

- On load the video was paused, `autoplay` and `loop` were false, `currentTime` was 0, and `readyState` was 4. The source was the desktop WebM.
- At 1,100px of scroll, progress was 46% and `currentTime` was 34.64s. The video stayed paused. Only the discovery line was visible.
- Scrolling back to 500px moved `currentTime` to 15.75s.
- At 97% progress, `currentTime` was 72.44s and the invitation line sat on the veranda frame.
- A fast jump showed an earlier frame for a moment, then caught up. That delay is the seek, not a call to `play()`.
- The header stayed transparent through the film and the page had no horizontal overflow.
- "Reduce motion" removed the video and showed the poster plus the three lines.
- Byte-range requests returned `206`.

Chrome, emulated 393×852:

- The source was `lake-house-hero-mobile.webm`.
- `playsInline` was true and the video stayed paused.
- The hero track was 1,874px tall. No horizontal overflow.
- The header showed the wordmark and the menu button. The menu opened, including Home and Book Your Stay.

Not run in this session: Safari, Firefox, Edge, iOS Safari, and Android Chrome. No Lighthouse score was recorded.

Commands on 17 Dec 2026:

- `pnpm exec tsc --noEmit` passed.
- `pnpm exec vitest run` passed, 12 tests.
- `pnpm exec playwright test` passed, 6 tests, including the paused-video check on desktop and mobile.
- `pnpm exec next build` passed, 32 routes. The homepage is static.

## Known limitations

- The optimized files are still large for a phone connection. Only one of the four video files is requested. Seeking through the whole film still downloads most of that file.
- A very fast scroll can show a stale frame until the seek finishes.
- VP9 duration is not always reported on the stream itself; the format duration is 74.833 seconds.
- The original 1.03 GB file remains in `public/video` and should not be deployed if the host is sensitive to large static files. The page does not reference it.
- `html { scroll-behavior: smooth }` still applies to in-page links such as "Explore The Lake House". Wheel scrolling is native.

## Files created

- `public/video/lake-house-hero.webm`
- `public/video/lake-house-hero-fallback.mp4`
- `public/video/lake-house-hero-mobile.webm`
- `public/video/lake-house-hero-mobile.mp4`
- `public/images/lake-house-hero-poster.webp`
- `scripts/encode-hero-video.sh`
- `src/components/public/home/cinematic-hero/` (the components listed above)
- `tests/unit/hero-progress.test.ts`
- `docs/CINEMATIC_HERO_IMPLEMENTATION.md`

## Files modified

- `src/components/public/home-page.tsx`
- `src/components/public/site-header.tsx`
- `src/app/globals.css`
- `tests/e2e/smoke.spec.ts`
