import "server-only";
import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import mongoose from "mongoose";
import { isDatabaseConfigured } from "@/config/env";
import { homeSections as fallbackHomeSections } from "@/content/public-pages";
import { connectToDatabase } from "@/server/db/mongoose";
import { MediaAssetModel } from "@/server/models";
import { getPublishedPageBySlug } from "@/server/services/page-cms-service";
import { mergeHeroCmsContent, type HeroCmsData } from "@/lib/hero-cms";
import type { CmsSectionInput } from "@/features/cms/sections";
import { logger } from "@/lib/logger";

export const PUBLIC_CONTENT_TAG = "public-content";

export function revalidatePublicContent(slug?: string) {
  revalidateTag(PUBLIC_CONTENT_TAG, "max");
  if (!slug || slug === "home") revalidatePath("/");
  if (slug === "home" || !slug) return;
  revalidatePath(`/${slug}`);
}

type Cta = { label: string; href: string };
export type ResolvedMediaRef = { url: string; alt: string; caption?: string };

export type HomeSectionsContent = {
  welcome: { eyebrow: string; heading: string; emphasis?: string; lead: string; cta: Cta; media?: ResolvedMediaRef };
  stay: { eyebrow: string; heading: string; emphasis?: string; cta: Cta };
  showcase: { heading: string; body: string; media?: ResolvedMediaRef };
  story: { eyebrow: string; heading: string; emphasis?: string; body: string; cta: Cta };
  experiences: { eyebrow: string; heading: string; emphasis?: string; cta: Cta };
  dining: { eyebrow: string; heading: string; emphasis?: string; body: string; cta: Cta };
  amenities: { eyebrow: string; heading: string; emphasis?: string };
  gallery: { eyebrow: string; heading: string; emphasis?: string; cta: Cta };
  location: { eyebrow: string; heading: string; emphasis?: string; media?: ResolvedMediaRef };
  invite: { heading: string; body: string; primary: Cta; secondary: Cta };
};

export async function resolveMediaAssetsMap(mediaIds: Array<string | undefined | null>) {
  const validIds = [...new Set(mediaIds.filter((id): id is string => Boolean(id && mongoose.Types.ObjectId.isValid(id))))];
  const map = new Map<string, ResolvedMediaRef>();
  if (validIds.length === 0 || !isDatabaseConfigured()) return map;
  await connectToDatabase();
  const assets = await MediaAssetModel.find({ _id: { $in: validIds } })
    .select("secureUrl alt caption")
    .lean();
  for (const asset of assets) {
    map.set(String(asset._id), {
      url: asset.secureUrl,
      alt: asset.alt || "",
      caption: asset.caption || undefined,
    });
  }
  return map;
}

export const getHeroCmsContent = cache(async (): Promise<HeroCmsData> => {
  if (!isDatabaseConfigured()) {
    return mergeHeroCmsContent(null, null);
  }
  try {
    await connectToDatabase();
    const page = await getPublishedPageBySlug("home");
    if (!page) return mergeHeroCmsContent(null, null);
    const heroSection = (page.sections as CmsSectionInput[]).find(
      (section) => section.key === "hero" && section.visible !== false,
    );
    if (!heroSection) return mergeHeroCmsContent(null, null);
    const mediaMap = await resolveMediaAssetsMap([heroSection.mediaId]);
    const posterMedia = heroSection.mediaId ? mediaMap.get(heroSection.mediaId) : undefined;
    return mergeHeroCmsContent(heroSection, posterMedia ?? null);
  } catch (error) {
    unstable_rethrow(error);
    logger.warn("Hero CMS content fell back to local config.", {
      message: error instanceof Error ? error.message : "unknown",
    });
    return mergeHeroCmsContent(null, null);
  }
});

export const getHomeSectionsContent = cache(async (): Promise<{ sections: HomeSectionsContent; origin: "database" | "fallback" }> => {
  if (!isDatabaseConfigured()) {
    return { sections: fallbackHomeSections, origin: "fallback" };
  }
  try {
    await connectToDatabase();
    const page = await getPublishedPageBySlug("home");
    if (!page) return { sections: fallbackHomeSections, origin: "fallback" };
    const mediaMap = await resolveMediaAssetsMap(
      (page.sections as CmsSectionInput[]).map((section) => section.mediaId),
    );
    const mapped = mapHomeSections(page.sections as CmsSectionInput[], mediaMap);
    return { sections: mapped, origin: "database" };
  } catch (error) {
    unstable_rethrow(error);
    logger.warn("Home CMS content fell back to local copy.", {
      message: error instanceof Error ? error.message : "unknown",
    });
    return { sections: fallbackHomeSections, origin: "fallback" };
  }
});

function mapHomeSections(
  sections: CmsSectionInput[],
  mediaMap: Map<string, ResolvedMediaRef>,
): HomeSectionsContent {
  const byKey = new Map(
    sections
      .filter((section) => section.visible !== false)
      .map((section) => [section.key, section]),
  );
  const pick = (key: keyof HomeSectionsContent) => byKey.get(key);
  const mediaOf = (section?: CmsSectionInput) =>
    section?.mediaId ? mediaMap.get(section.mediaId) : undefined;

  return {
    welcome: mergeWelcome(pick("welcome"), mediaOf(pick("welcome"))),
    stay: mergeStay(pick("stay")),
    showcase: mergeShowcase(pick("showcase"), mediaOf(pick("showcase"))),
    story: mergeStory(pick("story")),
    experiences: mergeExperiences(pick("experiences")),
    dining: mergeDining(pick("dining")),
    amenities: mergeAmenities(pick("amenities")),
    gallery: mergeGallery(pick("gallery")),
    location: mergeLocation(pick("location"), mediaOf(pick("location"))),
    invite: mergeInvite(pick("invite")),
  };
}

function mergeWelcome(section?: CmsSectionInput, media?: ResolvedMediaRef) {
  const base = fallbackHomeSections.welcome;
  return {
    eyebrow: section?.eyebrow ?? base.eyebrow,
    heading: section?.heading ?? base.heading,
    emphasis: section?.emphasis,
    lead: section?.description ?? base.lead,
    cta: {
      label: section?.primaryCta?.label ?? base.cta.label,
      href: section?.primaryCta?.href ?? base.cta.href,
    },
    media,
  };
}

function mergeStay(section?: CmsSectionInput) {
  const base = fallbackHomeSections.stay;
  return {
    eyebrow: section?.eyebrow ?? base.eyebrow,
    heading: section?.heading ?? base.heading,
    emphasis: section?.emphasis,
    cta: {
      label: section?.primaryCta?.label ?? base.cta.label,
      href: section?.primaryCta?.href ?? base.cta.href,
    },
  };
}

function mergeShowcase(section?: CmsSectionInput & { body?: string }, media?: ResolvedMediaRef) {
  const base = fallbackHomeSections.showcase;
  return {
    heading: section?.heading ?? base.heading,
    body: section?.description ?? section?.body ?? base.body,
    media,
  };
}

function mergeStory(section?: CmsSectionInput) {
  const base = fallbackHomeSections.story;
  return {
    eyebrow: section?.eyebrow ?? base.eyebrow,
    heading: section?.heading ?? base.heading,
    emphasis: section?.emphasis,
    body: section?.description ?? base.body,
    cta: {
      label: section?.primaryCta?.label ?? base.cta.label,
      href: section?.primaryCta?.href ?? base.cta.href,
    },
  };
}

function mergeExperiences(section?: CmsSectionInput) {
  const base = fallbackHomeSections.experiences;
  return {
    eyebrow: section?.eyebrow ?? base.eyebrow,
    heading: section?.heading ?? base.heading,
    emphasis: section?.emphasis,
    cta: {
      label: section?.primaryCta?.label ?? base.cta.label,
      href: section?.primaryCta?.href ?? base.cta.href,
    },
  };
}

function mergeDining(section?: CmsSectionInput) {
  const base = fallbackHomeSections.dining;
  return {
    eyebrow: section?.eyebrow ?? base.eyebrow,
    heading: section?.heading ?? base.heading,
    emphasis: section?.emphasis,
    body: section?.description ?? base.body,
    cta: {
      label: section?.primaryCta?.label ?? base.cta.label,
      href: section?.primaryCta?.href ?? base.cta.href,
    },
  };
}

function mergeAmenities(section?: CmsSectionInput) {
  const base = fallbackHomeSections.amenities;
  return {
    eyebrow: section?.eyebrow ?? base.eyebrow,
    heading: section?.heading ?? base.heading,
    emphasis: section?.emphasis,
  };
}

function mergeGallery(section?: CmsSectionInput) {
  const base = fallbackHomeSections.gallery;
  return {
    eyebrow: section?.eyebrow ?? base.eyebrow,
    heading: section?.heading ?? base.heading,
    emphasis: section?.emphasis,
    cta: {
      label: section?.primaryCta?.label ?? base.cta.label,
      href: section?.primaryCta?.href ?? base.cta.href,
    },
  };
}

function mergeLocation(section?: CmsSectionInput, media?: ResolvedMediaRef) {
  const base = fallbackHomeSections.location;
  return {
    eyebrow: section?.eyebrow ?? base.eyebrow,
    heading: section?.heading ?? base.heading,
    emphasis: section?.emphasis,
    media,
  };
}

function mergeInvite(section?: CmsSectionInput) {
  const base = fallbackHomeSections.invite;
  return {
    heading: section?.heading ?? base.heading,
    body: section?.description ?? base.body,
    primary: {
      label: section?.primaryCta?.label ?? base.primary.label,
      href: section?.primaryCta?.href ?? base.primary.href,
    },
    secondary: {
      label: section?.secondaryCta?.label ?? base.secondary.label,
      href: section?.secondaryCta?.href ?? base.secondary.href,
    },
  };
}
