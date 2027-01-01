import type { Metadata } from "next";
import { connection } from "next/server";
import { ExperiencesView } from "@/components/public/experiences/experiences-view";
import { isDatabaseConfigured } from "@/config/env";
import { localPhotographs, nearbyNotes, onPropertyExperiences } from "@/content/property";
import { partitionPublishedExperiences } from "@/lib/experiences";
import { createPublicMetadata } from "@/lib/public-metadata";
import { listPublishedExperiencesState } from "@/server/services/experience-admin-service";
import { resolvePublicPage, sectionByKey } from "@/server/services/public-page-service";

export const metadata: Metadata = createPublicMetadata({
  title: "Experiences",
  description: "On-property experiences and nearby sights around Koggala and southern Sri Lanka.",
  path: "/experiences",
});

export default async function ExperiencesPage() {
  await connection();
  const [experienceState, pageResolution] = await Promise.all([
    isDatabaseConfigured()
      ? listPublishedExperiencesState().catch(() => ({ totalCount: 0, items: [] }))
      : Promise.resolve({ totalCount: 0, items: [] }),
    resolvePublicPage("experiences-intro"),
  ]);

  const hero = pageResolution.kind === "published" ? sectionByKey(pageResolution.sections, "hero") : null;
  const { propertyOperated: propertyPublished, nearbyAttractions: nearbyPublished } =
    partitionPublishedExperiences(experienceState.items);

  const experiences =
    propertyPublished.length > 0
      ? propertyPublished.map((item, idx) => ({
          title: item.title,
          text: item.text || item.summary || "",
          image: item.image ?? onPropertyExperiences[idx % onPropertyExperiences.length]?.image ?? localPhotographs.lakeBoat,
        }))
      : onPropertyExperiences;

  const resolvedNearbyNotes =
    nearbyPublished.length > 0
      ? nearbyPublished.map((item) => {
          const detail = (item.text || item.summary || "").trim();
          return detail ? `${item.title} — ${detail}` : item.title;
        })
      : nearbyNotes;

  return (
    <ExperiencesView
      eyebrow={hero?.eyebrow ?? "Beyond your stay"}
      title={hero?.heading ?? "Discover more, at your own pace."}
      description={
        hero?.description ??
        "Only experiences described by the villa are presented as part of a stay. Nearby sights are not operated by the property."
      }
      experiences={experiences}
      nearbyNotes={resolvedNearbyNotes}
    />
  );
}
