"use client";

import { useRef } from "react";
import type { PropertyPhotograph } from "@/content/property";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { useScopedGsap } from "@/components/public/home/cinematic-sections/motion/use-scoped-gsap";
import { usePublicReducedMotion } from "@/components/public/openbrief";
import styles from "./gallery.module.css";

export type GalleryPhotoItem = PropertyPhotograph | { src: string; alt: string; caption: string; category?: string };

export function GalleryOpening({
  photo,
  onOpen,
}: {
  photo: GalleryPhotoItem;
  onOpen: () => void;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = usePublicReducedMotion();

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const mm = gsap.matchMedia();
      const frame = root.querySelector<HTMLElement>("[data-gal-open-frame]");
      const inner = root.querySelector<HTMLElement>("[data-gal-open-inner]");
      if (!frame || !inner) return;

      mm.add("(min-width: 768px)", () => {
        gsap.set(frame, { clipPath: "inset(0% 14% 0% 14% round 32px)" });
        gsap.set(inner, { scale: 1.1 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root, start: "top 85%", end: "center 45%", scrub: true },
        });
        tl.to(frame, { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1 }, 0);
        tl.to(inner, { scale: 1, duration: 1 }, 0);
      });

      mm.add("(max-width: 767px)", () => {
        gsap.set(frame, { clipPath: "inset(0% 5% 0% 5% round 20px)" });
        gsap.set(inner, { scale: 1.05 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root, start: "top 88%", end: "center 50%", scrub: true },
        });
        tl.to(frame, { clipPath: "inset(0% 0% 0% 0% round 16px)", duration: 1 }, 0);
        tl.to(inner, { scale: 1, duration: 1 }, 0);
      });
    },
    [photo.src],
  );

  return (
    <section ref={rootRef} className={styles.openingSection} aria-label="Featured opening photograph">
      <div className={styles.shell}>
        <button
          type="button"
          data-gal-open-frame=""
          className={styles.openingBtn}
          onClick={onOpen}
          aria-label={`Open photograph: ${photo.caption}`}
        >
          <div className={styles.openingInner} data-gal-open-inner="">
            <PropertyImage
              photo={photo as PropertyPhotograph}
              sizes="100vw"
              className="object-cover"
              priority
              loading="eager"
            />
          </div>
          <span className={styles.openingPill}>
            <span className={styles.limeDot} aria-hidden="true" />
            <span>{photo.caption}</span>
          </span>
        </button>
      </div>
    </section>
  );
}
