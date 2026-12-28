"use client";

import { useRef } from "react";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import {
  EditorialHeading,
  MediaBadge,
  PrimaryButton,
  PublicContainer,
  ScrollWordReveal,
  SectionLabel,
} from "@/components/public/openbrief";
import type { PublishedDiningContent } from "@/server/services/dining-admin-service";
import { cinematicPhotos } from "../shared/media-plan";
import { useReducedMotion } from "../motion/use-reduced-motion";
import { useScopedGsap } from "../motion/use-scoped-gsap";
import styles from "./dining.module.css";

export function DiningSection({
  home = defaultHomeSections,
  dining,
}: {
  home?: HomeSectionsContent;
  dining?: PublishedDiningContent | null;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const photo = dining?.coverImage
    ? { src: dining.coverImage.src, alt: dining.coverImage.alt, caption: dining.coverImage.caption, category: "Villa" as const }
    : cinematicPhotos.dining;
  const heading = dining?.title || home.dining.heading;
  const body = dining?.description || home.dining.body;
  const ctaLabel = dining?.enquiryCtaLabel || "Explore Dining";
  const ctaHref = dining?.enquiryCtaHref || "/dining";

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const mask = root.querySelector<HTMLElement>("[data-dining-mask]");
      const image = root.querySelector<HTMLElement>("[data-dining-image]");
      if (!mask || !image) return;

      gsap.set(mask, { clipPath: "inset(0% 100% 0% 0%)" });
      gsap.set(image, { scale: 1.06 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top 80%",
          end: "top 28%",
          scrub: 0.5,
        },
      });

      tl.to(mask, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7 }, 0);
      tl.to(image, { scale: 1, duration: 0.9 }, 0);
    },
    [],
  );

  return (
    <section
      ref={rootRef}
      className={styles.dining}
      data-journey-section="dining"
      aria-labelledby="dining-heading"
    >
      <PublicContainer>
        <div className={styles.forestCard}>
          <div className={styles.grid}>
            <div className={styles.mediaCol}>
              <div className={styles.mediaMask} data-dining-mask="">
                <div className={styles.mediaInner} data-dining-image="">
                  <PropertyImage
                    photo={photo}
                    sizes="(min-width: 1024px) 46vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className={styles.mediaBadgeWrap}>
                  <MediaBadge>Poolside &amp; Lakefront</MediaBadge>
                </div>
              </div>
            </div>

            <div className={styles.copyCol}>
              <SectionLabel number="05" dot className="text-[rgba(255,255,255,0.72)]">
                {home.dining.eyebrow}
              </SectionLabel>
              <EditorialHeading
                as="h2"
                id="dining-heading"
                size="h2"
                text={heading}
                className="mt-4 text-white"
              />
              <div className={styles.divider} />
              <ScrollWordReveal
                text={body}
                tone="light"
                className={styles.bodyReveal}
              />
              <div className={styles.actions}>
                <PrimaryButton href={ctaHref} variant="lime">
                  {ctaLabel}
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      </PublicContainer>
    </section>
  );
}
