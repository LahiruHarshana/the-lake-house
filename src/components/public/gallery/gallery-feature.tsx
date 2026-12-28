"use client";

import { useRef } from "react";
import type { PropertyPhotograph } from "@/content/property";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { useScopedGsap } from "@/components/public/home/cinematic-sections/motion/use-scoped-gsap";
import { usePublicReducedMotion } from "@/components/public/openbrief";
import type { GalleryPhotoItem } from "./gallery-opening";
import styles from "./gallery.module.css";

export function GalleryFeature({
  photo,
  onOpen,
}: {
  photo: GalleryPhotoItem;
  onOpen: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = usePublicReducedMotion();

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const btn = root.querySelector<HTMLElement>("[data-gal-feat-btn]");
      const inner = root.querySelector<HTMLElement>("[data-gal-feat-inner]");
      if (!btn || !inner) return;

      gsap.fromTo(
        btn,
        { clipPath: "inset(8% 0% 8% 0% round 28px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 28px)",
          duration: 1.05,
          ease: "power3.out",
          scrollTrigger: { trigger: root, start: "top 82%", once: true },
        },
      );

      gsap.fromTo(
        inner,
        { scale: 1.07, yPercent: -2 },
        {
          scale: 1,
          yPercent: 2,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    },
    [photo.src],
  );

  return (
    <div ref={rootRef} className={styles.featureBreak}>
      <button
        type="button"
        data-gal-feat-btn=""
        className={styles.featureBtn}
        onClick={onOpen}
        aria-label={`Open photograph: ${photo.caption}`}
      >
        <div className={styles.featureInner} data-gal-feat-inner="">
          <PropertyImage
            photo={photo as PropertyPhotograph}
            sizes="100vw"
            className="object-cover"
            loading="lazy"
          />
        </div>
        <span className={styles.openingPill}>
          <span className={styles.limeDot} aria-hidden="true" />
          <span>{photo.caption}</span>
        </span>
      </button>
    </div>
  );
}
