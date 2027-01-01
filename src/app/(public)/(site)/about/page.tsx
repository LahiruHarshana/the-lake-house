import type { Metadata } from "next";
import { Suspense } from "react";
import { AboutPageView } from "@/components/public/about/about-page";
import { CreativeIntro } from "@/components/public/creative-04/creative-intro";
import { propertyProfile } from "@/content/property";
import { createPublicMetadata } from "@/lib/public-metadata";
import { resolveMediaAssetsMap } from "@/server/services/public-content-service";
import { resolvePublicPage } from "@/server/services/public-page-service";
import { getPublicSiteSettings } from "@/server/services/settings-service";

export const metadata: Metadata = createPublicMetadata({
  title: "About",
  description: propertyProfile.summary,
  path: "/about",
});

async function AboutCmsContent() {
  const [resolution, settings] = await Promise.all([resolvePublicPage("about"), getPublicSiteSettings()]);

  if (resolution.kind === "unpublished") {
    return (
      <CreativeIntro
        eyebrow="Notice"
        title="This page is not currently published."
        description={<p>Please contact the villa team if you need assistance.</p>}
        solo
      />
    );
  }

  if (resolution.kind === "published") {
    const mediaIds: Array<string | undefined> = [];
    for (const section of resolution.sections) {
      mediaIds.push(section.mediaId);
      for (const item of section.items ?? []) {
        mediaIds.push(item.mediaId);
      }
    }
    const mediaMap = await resolveMediaAssetsMap(mediaIds);
    const mediaById = Object.fromEntries(mediaMap.entries());

    return <AboutPageView sections={resolution.sections} mediaById={mediaById} settings={settings} />;
  }

  return <AboutPageView settings={settings} />;
}

export default function AboutPage() {
  return (
    <Suspense fallback={<AboutPageView />}>
      <AboutCmsContent />
    </Suspense>
  );
}
