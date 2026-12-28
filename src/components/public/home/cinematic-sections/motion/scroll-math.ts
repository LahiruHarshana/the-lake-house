export function horizontalTravel(trackWidth: number, viewportWidth: number) {
  return Math.max(0, trackWidth - viewportWidth);
}

export function staySnapProgress(progress: number, count: number) {
  if (count <= 1) return 0;
  const clamped = Math.min(1, Math.max(0, progress));
  const steps = count - 1;
  return Math.round(clamped * steps) / steps;
}

export function proximitySnap(progress: number, count: number, threshold = 0.085) {
  const target = staySnapProgress(progress, count);
  return Math.abs(target - progress) <= threshold ? target : progress;
}

export function splitWelcomeHeading(heading: string) {
  const words = heading.trim().split(/\s+/).filter(Boolean);
  if (words.length < 4) return [heading.trim()];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

export function splitWords(text: string) {
  return text.trim().split(/\s+/).filter(Boolean);
}

export function storyReadingBlocks(body: string) {
  const trimmed = body.trim();
  if (!trimmed) return [] as string[];
  const sentences = trimmed
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);
  if (sentences.length <= 1) return [trimmed];
  if (sentences.length === 2) return sentences;
  const size = Math.ceil(sentences.length / 3);
  const blocks: string[] = [];
  for (let index = 0; index < sentences.length; index += size) {
    blocks.push(sentences.slice(index, index + size).join(" "));
  }
  return blocks.slice(0, 3);
}

export function cinematicViewport(width: number, height: number) {
  return width >= 1024 && height >= 640;
}

export function padIndex(index: number) {
  return String(index + 1).padStart(2, "0");
}
