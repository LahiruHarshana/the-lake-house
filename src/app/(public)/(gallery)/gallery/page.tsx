import type { Metadata } from "next";
import { connection } from "next/server";
import { CinematicGallery } from "@/components/public/gallery/cinematic-gallery";
import { propertyPhotographs } from "@/content/property";
import { isDatabaseConfigured } from "@/config/env";
import { createPublicMetadata } from "@/lib/public-metadata";
import { listPublicGalleryPhotographsState } from "@/server/services/gallery-admin-service";
import { resolvePublicPage, sectionByKey } from "@/server/services/public-page-service";

const introFallback = {
  eyebrow: "A closer look",
  title: "Discover The Lake House.",
  description:
    "Photographs of the villa, gardens, infinity pool, and Koggala Lake — curated from the property archive.",
};

export const metadata: Metadata = createPublicMetadata({
  title: "Gallery",
  description: "Photographs published by The Lake House Koggala.",
  path: "/gallery",
});

export default async function GalleryPage() {
  await connection();
  const [galleryState, pageResolution] = await Promise.all([
    isDatabaseConfigured()
      ? listPublicGalleryPhotographsState().catch(() => ({ totalCount: 0, items: [] }))
      : Promise.resolve({ totalCount: 0, items: [] }),
    resolvePublicPage("gallery-intro"),
  ]);

  const hero = pageResolution.kind === "published" ? sectionByKey(pageResolution.sections, "hero") : null;
  const photographs = galleryState.totalCount > 0 ? galleryState.items : propertyPhotographs;

  return (
    <CinematicGallery
      eyebrow={hero?.eyebrow ?? introFallback.eyebrow}
      title={hero?.heading ?? introFallback.title}
      description={hero?.description ?? introFallback.description}
      photographs={photographs}
    />
  );
}
