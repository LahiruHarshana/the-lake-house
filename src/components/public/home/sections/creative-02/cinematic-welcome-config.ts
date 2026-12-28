export const floatingFrame = {
  imageY: { mobile: 40, desktop: 72 },
  textY: { mobile: 16, desktop: 24 },
  imageScale: 1.05,
  frameInset: { mobile: "inset(0% 0% 0% 0%)", desktopStart: "inset(0% 7% 0% 7%)", desktopEnd: "inset(0% 0% 0% 0%)" },
} as const;

export function splitWelcomeHeading(heading: string) {
  const words = heading.trim().split(/\s+/).filter(Boolean);
  if (words.length < 4) return [heading.trim()];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

export function welcomeIsDesktop(width: number) {
  return width >= 1024;
}
