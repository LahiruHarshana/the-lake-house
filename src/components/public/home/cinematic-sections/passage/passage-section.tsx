"use client";

import { useRef } from "react";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { EditorialHeading, MediaBadge, PublicContainer, ScrollWordReveal } from "@/components/public/openbrief";
import { cinematicPhotos } from "../shared/media-plan";
import { useReducedMotion } from "../motion/use-reduced-motion";
import { useScopedGsap } from "../motion/use-scoped-gsap";
import styles from "./passage.module.css";

export function PassageSection({ home = defaultHomeSections }: { home?: HomeSectionsContent }) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const photo = home.showcase.media
    ? {
        ...cinematicPhotos.passage,
        src: home.showcase.media.url,
        alt: home.showcase.media.alt || cinematicPhotos.passage.alt,
      }
    : cinematicPhotos.passage;

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const mask = root.querySelector<HTMLElement>("[data-passage-mask]");
      const image = root.querySelector<HTMLElement>("[data-passage-image]");
      if (!mask || !image) return;

      gsap.set(mask, { clipPath: "inset(0% 8% 0% 8% round 32px)" });
      gsap.set(image, { scale: 1.06 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top 84%",
          end: "bottom 24%",
          scrub: 0.55,
        },
      });

      tl.to(mask, { clipPath: "inset(0% 0% 0% 0% round 32px)", duration: 0.45 }, 0);
      tl.to(image, { scale: 1, duration: 1 }, 0);
    },
    [],
  );

  return (
    <section
      ref={rootRef}
      className={styles.passage}
      data-journey-section="passage"
      aria-label="Property photography passage"
    >
      <PublicContainer>
        <div className={styles.frame} data-passage-mask="">
          <div className={styles.mediaInner} data-passage-image="">
            <PropertyImage
              photo={photo}
              sizes="100vw"
              className="object-cover"
            />
          </div>
          <div className={styles.shade} />
          <div className={styles.content}>
            <MediaBadge>The House</MediaBadge>
            <EditorialHeading
              as="h2"
              size="h2"
              text={home.showcase.heading}
              className="mt-5 max-w-[16ch] text-white"
            />
            <ScrollWordReveal
              text={home.showcase.body}
              tone="light"
              className={styles.bodyReveal}
            />
          </div>
        </div>
      </PublicContainer>
    </section>
  );
}
