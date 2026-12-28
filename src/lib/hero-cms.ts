import type { CmsSectionInput } from "@/features/cms/sections";
import {
  cinematicHero,
  type HeroChapter,
  type HeroChapterId,
  type HeroCta,
  type HeroStage,
} from "@/components/public/home/cinematic-hero/hero.config";
import { splitHeadingEmphasis } from "@/lib/editorial-heading";
import { isSafeHref } from "@/lib/slug";

export type HeroCmsData = {
  poster: string;
  posterAlt: string;
  chapters: HeroChapter[];
  stages: HeroStage[];
};

function sanitizeCta(cta: { label?: string; href?: string } | undefined, fallback?: HeroCta): HeroCta | undefined {
  const label = cta?.label?.trim() || fallback?.label;
  const rawHref = cta?.href?.trim();
  const href = rawHref && isSafeHref(rawHref) ? rawHref : fallback?.href;
  if (!label || !href) return undefined;
  return { label, href };
}

function deriveLines(heading: string, emphasis?: string, fallbackLines?: readonly string[], fallbackItalic?: string) {
  const trimmed = heading.trim();
  if (!trimmed) {
    return {
      headingLines: [...(fallbackLines ?? [])],
      italicLine: fallbackItalic,
    };
  }
  if (emphasis && emphasis.trim()) {
    const seg = splitHeadingEmphasis(trimmed, emphasis.trim());
    if (seg.emphasis) {
      const firstLine = seg.before.trim();
      const lines = firstLine ? [firstLine] : [trimmed];
      return {
        headingLines: lines,
        italicLine: seg.after.trim() ? `${seg.emphasis} ${seg.after.trim()}` : seg.emphasis,
      };
    }
  }
  return {
    headingLines: [trimmed],
    italicLine: undefined,
  };
}

export function mergeHeroCmsContent(
  heroSection?: CmsSectionInput | null,
  posterMedia?: { url: string; alt?: string } | null,
): HeroCmsData {
  const itemsById = new Map(
    (heroSection?.items ?? [])
      .filter((item) => item.visible !== false)
      .map((item) => [item.id as HeroChapterId, item]),
  );

  const chapters: HeroChapter[] = cinematicHero.chapters.map((chapter) => {
    const override = itemsById.get(chapter.id);
    return {
      ...chapter,
      name: override?.subtitle?.trim() || chapter.name,
      index: override?.badge?.trim() || chapter.index,
    };
  });

  const stages: HeroStage[] = (cinematicHero.stages as readonly HeroStage[]).map((stage) => {
    const override = itemsById.get(stage.id);
    if (stage.id === "lake") {
      const heading = heroSection?.heading?.trim() || override?.title?.trim() || stage.heading;
      const emphasis = heroSection?.emphasis?.trim() || stage.italicLine;
      const { headingLines, italicLine } =
        heading === stage.heading && emphasis === stage.italicLine
          ? { headingLines: [...stage.headingLines], italicLine: stage.italicLine }
          : deriveLines(heading, emphasis, stage.headingLines, stage.italicLine);

      return {
        ...stage,
        eyebrow: heroSection?.eyebrow?.trim() || override?.subtitle?.trim() || stage.eyebrow,
        heading,
        headingLines,
        italicLine,
        description: heroSection?.description?.trim() ?? override?.description?.trim() ?? stage.description,
        primaryCta: sanitizeCta(heroSection?.primaryCta, stage.primaryCta),
        secondaryCta: sanitizeCta(heroSection?.secondaryCta, stage.secondaryCta),
      };
    }

    if (!override) return { ...stage, headingLines: [...stage.headingLines] };

    const heading = override.title?.trim() || stage.heading;
    const { headingLines, italicLine } =
      heading === stage.heading
        ? { headingLines: [...stage.headingLines], italicLine: stage.italicLine }
        : deriveLines(heading, undefined, stage.headingLines, stage.italicLine);

    return {
      ...stage,
      eyebrow: override.subtitle?.trim() || stage.eyebrow,
      heading,
      headingLines,
      italicLine,
      description: override.description?.trim() ?? stage.description,
      primaryCta: override.href && isSafeHref(override.href)
        ? { label: override.badge?.trim() || stage.primaryCta?.label || "Explore", href: override.href }
        : stage.primaryCta,
    };
  });

  return {
    poster: posterMedia?.url || cinematicHero.poster,
    posterAlt: heroSection?.caption?.trim() || posterMedia?.alt || "",
    chapters,
    stages,
  };
}
