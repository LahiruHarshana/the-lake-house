/**
 * Typed hero content for the homepage film.
 * Local public files for now. A later CMS can replace this object
 * without changing the scroll components.
 */

export type HeroCta = {
  label: string;
  href: string;
};

export type HeroChapterId = "lake" | "approach" | "garden" | "entrance" | "room" | "courtyard";

export type HeroTone = "dark" | "light";

export type HeroChapter = {
  id: HeroChapterId;
  index: string;
  name: string;
  start: number;
  end: number;
  tone: HeroTone;
};

export type HeroStage = {
  id: HeroChapterId;
  eyebrow: string;
  heading: string;
  headingLines: readonly string[];
  italicLine?: string;
  description: string;
  align: "center" | "left" | "right" | "split";
  fadeIn: readonly [number, number];
  fadeOut: readonly [number, number];
  primaryCta?: HeroCta;
  secondaryCta?: HeroCta;
};

export type CinematicHeroConfig = {
  desktopWebm: string;
  desktopMp4: string;
  mobileWebm: string;
  mobileMp4: string;
  poster: string;
  focal: { desktop: string; tablet: string; mobile: string };
  overlayOpacity: number;
  scrollEnabled: boolean;
  duration: number;
  filmTrack: { mobile: number; tablet: number; desktop: number };
  exitTrack: { mobile: number; tablet: number; desktop: number };
  chapters: readonly HeroChapter[];
  stages: readonly HeroStage[];
};

export const cinematicHero = {
  desktopWebm: "/video/lake-house-hero.webm",
  desktopMp4: "/video/lake-house-hero-fallback.mp4",
  mobileWebm: "/video/lake-house-hero-mobile.webm",
  mobileMp4: "/video/lake-house-hero-mobile.mp4",
  poster: "/images/lake-house-hero-poster.webp",
  focal: {
    desktop: "center center",
    tablet: "center center",
    mobile: "center 42%",
  },
  overlayOpacity: 0.58,
  scrollEnabled: true,
  duration: 74.833,
  filmTrack: { mobile: 220, tablet: 260, desktop: 320 },
  exitTrack: { mobile: 28, tablet: 34, desktop: 42 },
  chapters: [
    { id: "lake", index: "01", name: "The Lake", start: 0, end: 0.2, tone: "dark" },
    { id: "approach", index: "02", name: "The Approach", start: 0.2, end: 0.35, tone: "dark" },
    { id: "garden", index: "03", name: "The Garden", start: 0.35, end: 0.5, tone: "light" },
    { id: "entrance", index: "04", name: "The Entrance", start: 0.5, end: 0.65, tone: "dark" },
    { id: "room", index: "05", name: "The Interior", start: 0.65, end: 0.82, tone: "light" },
    { id: "courtyard", index: "06", name: "The Courtyard", start: 0.82, end: 1, tone: "dark" },
  ],
  stages: [
    {
      id: "lake",
      eyebrow: "Koggala Lake · Sri Lanka",
      heading: "Where nature meets stillness.",
      headingLines: ["Where nature", "meets"],
      italicLine: "stillness.",
      description: "A private villa on Koggala Lake at Habaraduwa, near Galle.",
      align: "left",
      fadeIn: [0, 0],
      fadeOut: [0.16, 0.22],
      primaryCta: { label: "Book Your Stay", href: "/booking" },
      secondaryCta: { label: "Explore The Lake House", href: "#welcome" },
    },
    {
      id: "approach",
      eyebrow: "02 / The Approach",
      heading: "A world away.",
      headingLines: ["A world away."],
      description: "",
      align: "left",
      fadeIn: [0.2, 0.25],
      fadeOut: [0.31, 0.36],
    },
    {
      id: "garden",
      eyebrow: "03 / The Garden",
      heading: "A place to slow down.",
      headingLines: ["A place to", "slow down."],
      description: "",
      align: "center",
      fadeIn: [0.35, 0.4],
      fadeOut: [0.46, 0.51],
    },
    {
      id: "entrance",
      eyebrow: "04 / The Entrance",
      heading: "Step inside.",
      headingLines: ["Step", "inside."],
      description: "",
      align: "split",
      fadeIn: [0.5, 0.54],
      fadeOut: [0.6, 0.66],
    },
    {
      id: "room",
      eyebrow: "05 / The Interior",
      heading: "Room to breathe.",
      headingLines: ["Room to breathe."],
      description: "",
      align: "left",
      fadeIn: [0.66, 0.71],
      fadeOut: [0.78, 0.83],
    },
    {
      id: "courtyard",
      eyebrow: "06 / The Courtyard",
      heading: "Welcome to The Lake House.",
      headingLines: ["Welcome to", "The Lake House."],
      description: "",
      align: "right",
      fadeIn: [0.83, 0.88],
      fadeOut: [1, 1],
      primaryCta: { label: "Discover Our Rooms", href: "/rooms" },
    },
  ],
} as const satisfies CinematicHeroConfig;

export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function chapterAt(progress: number) {
  const value = clamp01(progress);
  return cinematicHero.chapters.find((chapter) => value >= chapter.start && value < chapter.end) ?? cinematicHero.chapters[cinematicHero.chapters.length - 1]!;
}

export function stageOpacity(progress: number, fadeIn: readonly [number, number], fadeOut: readonly [number, number]) {
  const [inStart, inEnd] = fadeIn;
  const [outStart, outEnd] = fadeOut;
  const value = clamp01(progress);
  if (inStart === 0 && value <= Math.max(inEnd, 0)) return 1;
  if (value <= inStart) return 0;
  if (value < inEnd) return (value - inStart) / Math.max(inEnd - inStart, 0.0001);
  if (value <= outStart) return 1;
  if (outEnd <= outStart) return 1;
  if (value >= outEnd) return 0;
  return 1 - (value - outStart) / (outEnd - outStart);
}

export function readHeroMetrics(section: HTMLElement) {
  const rect = section.getBoundingClientRect();
  const viewport = window.innerHeight;
  const width = window.innerWidth;
  const filmSvh = width >= 1024 ? cinematicHero.filmTrack.desktop : width >= 768 ? cinematicHero.filmTrack.tablet : cinematicHero.filmTrack.mobile;
  const exitSvh = width >= 1024 ? cinematicHero.exitTrack.desktop : width >= 768 ? cinematicHero.exitTrack.tablet : cinematicHero.exitTrack.mobile;
  const unit = section.offsetHeight / Math.max(filmSvh + exitSvh, 1);
  const filmPx = filmSvh * unit;
  const exitPx = Math.max(exitSvh * unit, 1);
  const videoDistance = Math.max(filmPx - viewport, 1);
  const scrolled = -rect.top;
  const videoProgress = clamp01(scrolled / videoDistance);
  const exitProgress = clamp01((scrolled - videoDistance) / exitPx);
  return { videoProgress, exitProgress, videoDistance, exitPx, filmPx };
}
