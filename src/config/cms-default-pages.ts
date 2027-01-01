import { CMS_STATIC_PAGES } from "@/config/cms-static-pages";
import { cinematicHero, type HeroStage } from "@/components/public/home/cinematic-hero/hero.config";
import { propertyProfile } from "@/content/property";
import { homeSections } from "@/content/public-pages";
import type { CmsSectionInput } from "@/features/cms/sections";

export function buildHomeDraftSections(): CmsSectionInput[] {
  const heroStage = cinematicHero.stages[0];
  return [
    {
      key: "hero",
      type: "INTRODUCTION",
      visible: true,
      eyebrow: heroStage?.eyebrow,
      heading: heroStage?.heading,
      emphasis: heroStage?.italicLine,
      description: heroStage?.description,
      primaryCta: heroStage?.primaryCta,
      secondaryCta: heroStage?.secondaryCta,
      items: (cinematicHero.stages as readonly HeroStage[]).map((stage, idx) => {
        const chapter = cinematicHero.chapters.find((c) => c.id === stage.id);
        return {
          id: stage.id,
          title: stage.heading,
          subtitle: chapter?.name ?? stage.eyebrow,
          description: stage.description,
          badge: chapter?.index ?? String(idx + 1).padStart(2, "0"),
          href: stage.primaryCta?.href,
          visible: true,
          sortOrder: idx,
        };
      }),
    },
    {
      key: "welcome",
      type: "INTRODUCTION",
      visible: true,
      eyebrow: homeSections.welcome.eyebrow,
      heading: homeSections.welcome.heading,
      description: homeSections.welcome.lead,
      primaryCta: homeSections.welcome.cta,
    },
    {
      key: "stay",
      type: "FEATURED_ROOMS",
      visible: true,
      eyebrow: homeSections.stay.eyebrow,
      heading: homeSections.stay.heading,
      primaryCta: homeSections.stay.cta,
    },
    {
      key: "showcase",
      type: "MEDIA_SHOWCASE",
      visible: true,
      heading: homeSections.showcase.heading,
      description: homeSections.showcase.body,
    },
    {
      key: "story",
      type: "ABOUT_PREVIEW",
      visible: true,
      eyebrow: homeSections.story.eyebrow,
      heading: homeSections.story.heading,
      description: homeSections.story.body,
      primaryCta: homeSections.story.cta,
    },
    {
      key: "experiences",
      type: "EXPERIENCE_GRID",
      visible: true,
      eyebrow: homeSections.experiences.eyebrow,
      heading: homeSections.experiences.heading,
      primaryCta: homeSections.experiences.cta,
    },
    {
      key: "dining",
      type: "DINING_PREVIEW",
      visible: true,
      eyebrow: homeSections.dining.eyebrow,
      heading: homeSections.dining.heading,
      description: homeSections.dining.body,
      primaryCta: homeSections.dining.cta,
    },
    {
      key: "amenities",
      type: "AMENITIES",
      visible: true,
      eyebrow: homeSections.amenities.eyebrow,
      heading: homeSections.amenities.heading,
    },
    {
      key: "gallery",
      type: "GALLERY",
      visible: true,
      eyebrow: homeSections.gallery.eyebrow,
      heading: homeSections.gallery.heading,
      primaryCta: homeSections.gallery.cta,
    },
    {
      key: "location",
      type: "LOCATION",
      visible: true,
      eyebrow: homeSections.location.eyebrow,
      heading: homeSections.location.heading,
    },
    {
      key: "invite",
      type: "BOOKING_CTA",
      visible: true,
      heading: homeSections.invite.heading,
      description: homeSections.invite.body,
      primaryCta: homeSections.invite.primary,
      secondaryCta: homeSections.invite.secondary,
    },
  ];
}

export function buildDefaultCmsPageDefinitions() {
  return [
    {
      title: "Home",
      slug: "home",
      seoTitle: propertyProfile.name,
      seoDescription: propertyProfile.positioning,
      draftSections: buildHomeDraftSections(),
    },
    ...CMS_STATIC_PAGES.map((definition) => ({
      title: definition.title,
      slug: definition.slug,
      seoTitle: definition.seoTitle,
      seoDescription: definition.seoDescription,
      draftSections: definition.draftSections,
    })),
  ];
}
