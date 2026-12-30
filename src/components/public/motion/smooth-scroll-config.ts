import type { LenisOptions } from "lenis";

export type SmoothScrollPresetName = "SOFT" | "PREMIUM" | "RESPONSIVE";

export const SMOOTH_SCROLL_PRESETS: Record<
  SmoothScrollPresetName,
  { lerp: number; wheelMultiplier: number }
> = {
  SOFT: {
    lerp: 0.065,
    wheelMultiplier: 0.9,
  },
  PREMIUM: {
    lerp: 0.085,
    wheelMultiplier: 0.95,
  },
  RESPONSIVE: {
    lerp: 0.115,
    wheelMultiplier: 1.0,
  },
};

/**
 * Change this single constant (or adjust the values in SMOOTH_SCROLL_PRESETS)
 * to tune the site-wide public smooth scrolling feel.
 */
export const ACTIVE_SCROLL_PRESET: SmoothScrollPresetName = "PREMIUM";

const preset = SMOOTH_SCROLL_PRESETS[ACTIVE_SCROLL_PRESET];

export const smoothScrollConfig: LenisOptions = {
  lerp: preset.lerp,
  smoothWheel: true,
  wheelMultiplier: preset.wheelMultiplier,
  touchMultiplier: 1,
  syncTouch: false,
  infinite: false,
  orientation: "vertical",
  gestureOrientation: "vertical",
  autoRaf: false,
  autoResize: true,
  stopInertiaOnNavigate: true,
};

/** Offset for fixed floating pill header when scrolling to in-page anchors. */
export const HEADER_SCROLL_OFFSET = -96;
