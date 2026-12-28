# Hero timeline

Film duration: 74.833s. Progress is native scroll through the film track, not a clock.

```
progress = clamp(-sectionTop / filmDistance, 0, 1)
exit     = clamp((scrolled - filmDistance) / exitDistance, 0, 1)
```

Film track: 220svh mobile, 260svh tablet, 320svh desktop.  
Exit track: 28 / 34 / 42svh after the last frame.

One scroll read updates:

1. paused `video.currentTime`
2. GSAP timeline `progress`
3. chapter indicator
4. header tone
5. exit clip / ivory field

Seek safeguards unchanged: epsilon 0.045s, watchdog 220ms, coalesced seeks. No `video.play()`.

| Progress | Film time | Scene | Overlay |
| --- | --- | --- | --- |
| 0.00–0.20 | 0.00–14.97s | The Lake | H1 in the sky, wave draws, CTA fades before 20% |
| 0.20–0.35 | 14.97–26.19s | The Approach | “A world away.” lower left, 02 notation |
| 0.35–0.50 | 26.19–37.42s | The Garden | Centred lawn heading, faint botanical stroke |
| 0.50–0.65 | 37.42–48.64s | The Entrance | Split “Step” / “inside.” then visual silence |
| 0.65–0.82 | 48.64–61.36s | The Interior | “Room to breathe.” on the quiet wall |
| 0.82–1.00 | 61.36–74.83s | The Courtyard | Welcome heading and Discover Our Rooms |
| exit 0–1 | last frame held | Welcome bridge | Inset clip, ivory field, “A quieter side of Sri Lanka.” |

Reverse scroll restores the same states. Reduced motion uses the poster, a single viewport, and the remaining chapter copy in document flow.
