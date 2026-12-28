import type { Metadata } from "next";
import { ExperiencesView } from "@/components/public/experiences/experiences-view";
import { isDatabaseConfigured } from "@/config/env";
import { nearbyNotes, onPropertyExperiences } from "@/content/property";
import { createPublicMetadata } from "@/lib/public-metadata";
import { listPublishedExperiencesState } from "@/server/services/experience-admin-service";
import { resolvePublicPage, sectionByKey } from "@/server/services/public-page-service";

export const metadata: Metadata = createPublicMetadata({
  title: "Experiences",
  description: "On-property experiences and nearby sights around Koggala and southern Sri Lanka.",
  path: "/experiences",
});

export default async function ExperiencesPage() {
  const [experienceState, pageResolution] = await Promise.all([
    isDatabaseConfigured()
      ? listPublishedExperiencesState().catch(() => ({ totalCount: 0, items: [] }))
      : Promise.resolve({ totalCount: 0, items: [] }),
    resolvePublicPage("experiences-intro"),
  ]);

  const hero = pageResolution.kind === "published" ? sectionByKey(pageResolution.sections, "hero") : null;
  const propertyPublished = experienceState.items.filter((item) => item.providedByProperty !== false && item.image);
  const experiences =
    experienceState.totalCount > 0
      ? propertyPublished.map((item) => ({
          title: item.title,
          text: item.text,
          image: item.image!,
        }))
      : onPropertyExperiences;

  return (
    <ExperiencesView
      eyebrow={hero?.eyebrow ?? "Beyond your stay"}
      title={hero?.heading ?? "Discover more, at your own pace."}
      description={
        hero?.description ??
        "Only experiences described by the villa are presented as part of a stay. Nearby sights are not operated by the property."
      }
      experiences={experiences}
      nearbyNotes={nearbyNotes}
    />
  );
}
