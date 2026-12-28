import { CMS_STATIC_PAGES } from "../src/config/cms-static-pages";
import { cinematicHero, type HeroStage } from "../src/components/public/home/cinematic-hero/hero.config";
import { homeSections } from "../src/content/public-pages";
import { propertyProfile } from "../src/content/property";
import { isDatabaseConfigured } from "../src/config/env";
import { connectToDatabase } from "../src/server/db/mongoose";
import type { CmsSectionInput } from "../src/features/cms/sections";
import { PageModel } from "../src/server/models";
import { ensurePageRecord } from "../src/server/services/page-cms-service";
import { getSiteSettings, updateSiteSettings } from "../src/server/services/settings-service";

const confirm = process.argv.includes("--confirm");
const dryRun = !confirm || process.argv.includes("--dry-run");

function homeDraftSections(): CmsSectionInput[] {
  const heroStage = cinematicHero.stages[0];
  const entries: CmsSectionInput[] = [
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
    { key: "welcome", type: "INTRODUCTION", visible: true, ...pickWelcome() },
    { key: "stay", type: "FEATURED_ROOMS", visible: true, ...pickStay() },
    { key: "showcase", type: "MEDIA_SHOWCASE", visible: true, ...pickShowcase() },
    { key: "story", type: "ABOUT_PREVIEW", visible: true, ...pickStory() },
    { key: "experiences", type: "EXPERIENCE_GRID", visible: true, ...pickExperiences() },
    { key: "dining", type: "DINING_PREVIEW", visible: true, ...pickDining() },
    { key: "amenities", type: "AMENITIES", visible: true, ...pickAmenities() },
    { key: "gallery", type: "GALLERY", visible: true, ...pickGallery() },
    { key: "location", type: "LOCATION", visible: true, ...pickLocation() },
    { key: "invite", type: "BOOKING_CTA", visible: true, ...pickInvite() },
  ];
  return entries;
}

function pickWelcome() {
  return {
    eyebrow: homeSections.welcome.eyebrow,
    heading: homeSections.welcome.heading,
    description: homeSections.welcome.lead,
    primaryCta: homeSections.welcome.cta,
  };
}
function pickStay() {
  return { eyebrow: homeSections.stay.eyebrow, heading: homeSections.stay.heading, primaryCta: homeSections.stay.cta };
}
function pickShowcase() {
  return { heading: homeSections.showcase.heading, description: homeSections.showcase.body };
}
function pickStory() {
  return {
    eyebrow: homeSections.story.eyebrow,
    heading: homeSections.story.heading,
    description: homeSections.story.body,
    primaryCta: homeSections.story.cta,
  };
}
function pickExperiences() {
  return {
    eyebrow: homeSections.experiences.eyebrow,
    heading: homeSections.experiences.heading,
    primaryCta: homeSections.experiences.cta,
  };
}
function pickDining() {
  return {
    eyebrow: homeSections.dining.eyebrow,
    heading: homeSections.dining.heading,
    description: homeSections.dining.body,
    primaryCta: homeSections.dining.cta,
  };
}
function pickAmenities() {
  return { eyebrow: homeSections.amenities.eyebrow, heading: homeSections.amenities.heading };
}
function pickGallery() {
  return {
    eyebrow: homeSections.gallery.eyebrow,
    heading: homeSections.gallery.heading,
    primaryCta: homeSections.gallery.cta,
  };
}
function pickLocation() {
  return { eyebrow: homeSections.location.eyebrow, heading: homeSections.location.heading };
}
function pickInvite() {
  return {
    heading: homeSections.invite.heading,
    description: homeSections.invite.body,
    primaryCta: homeSections.invite.primary,
    secondaryCta: homeSections.invite.secondary,
  };
}

async function main() {
  if (!isDatabaseConfigured()) {
    console.error("MONGODB_URI is not configured.");
    process.exit(1);
  }
  await connectToDatabase();
  const draftSections = homeDraftSections() as CmsSectionInput[];
  console.log(`Prepared ${draftSections.length} homepage sections from verified local copy.`);
  for (const definition of CMS_STATIC_PAGES) {
    const existing = await PageModel.findOne({ slug: definition.slug });
    if (existing) console.log(`Static page /${definition.slug}: exists (skip).`);
    else console.log(`Static page /${definition.slug}: would create ${definition.draftSections.length} draft sections.`);
  }
  if (dryRun) {
    console.log(JSON.stringify(draftSections, null, 2));
    return;
  }
  if (!confirm) {
    console.error("Re-run with --confirm to write records. Use --dry-run to preview.");
    process.exit(1);
  }
  const page = await ensurePageRecord({
    title: "Home",
    slug: "home",
    draftSections,
    seoTitle: propertyProfile.name,
    seoDescription: propertyProfile.positioning,
  });
  for (const definition of CMS_STATIC_PAGES) {
    const existing = await PageModel.findOne({ slug: definition.slug });
    if (existing) {
      console.log(`Skipping ${definition.slug} — record already exists (id ${existing._id}).`);
      continue;
    }
    await ensurePageRecord({
      title: definition.title,
      slug: definition.slug,
      draftSections: definition.draftSections,
      seoTitle: definition.seoTitle,
      seoDescription: definition.seoDescription,
    });
    console.log(`CMS page created in draft: /${definition.slug}`);
  }
  const settings = await getSiteSettings();
  if (!settings.contactEmail) {
    await updateSiteSettings({
      contactEmail: propertyProfile.email,
      phones: propertyProfile.phones.map((phone) => phone.display),
      address: `${propertyProfile.address.streetAddress}, ${propertyProfile.address.locality}, ${propertyProfile.address.region}`,
      mapsUrl: propertyProfile.mapHref,
      bookingExplanation: "A booking request is reviewed by the villa team and does not confirm a reservation until you hear back.",
    });
  }
  console.log(`Home CMS page ready: ${page.id} (${page.slug})`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});