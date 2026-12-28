import type { ComponentProps } from "react";
import { CreativeIntroFallback } from "@/components/public/creative-05/creative-intro-fallback";
import { GalleryGridFallback } from "@/components/public/creative-05/gallery-grid-fallback";
import styles from "@/components/public/creative-04/creative-public.module.css";
import { propertyPhotographs } from "@/content/property";

const introFallback = {
  eyebrow: "A closer look",
  title: "Discover The Lake House.",
  description:
    "These images are served from the official website until they are copied into Cloudinary with owner-approved alternative text.",
};

/** Route loading UI — mirrors gallery intro + grid geometry (non-interactive grid). */
export function GalleryLoadingShell() {
  return (
    <div data-gallery-page="" aria-busy="true" aria-label="Loading gallery">
      <CreativeIntroFallback
        eyebrow={introFallback.eyebrow}
        title={introFallback.title}
        description={<p>{introFallback.description}</p>}
        image={propertyPhotographs[0]}
      />
      <div className={`${styles.section} ${styles.page}`} data-gallery-stable-shell="">
        <GalleryGridFallback />
      </div>
    </div>
  );
}