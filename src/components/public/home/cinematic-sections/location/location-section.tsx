"use client";

import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { nearbyNotes, propertyProfile } from "@/content/property";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import {
  EditorialHeading,
  GlassPanel,
  MediaBadge,
  PublicContainer,
  SectionLabel,
} from "@/components/public/openbrief";
import { cinematicPhotos } from "../shared/media-plan";
import { useReducedMotion } from "../motion/use-reduced-motion";
import { useScopedGsap } from "../motion/use-scoped-gsap";
import styles from "./location.module.css";

export function LocationSection({ home = defaultHomeSections }: { home?: HomeSectionsContent }) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const photo = home.location.media
    ? {
        ...cinematicPhotos.location,
        src: home.location.media.url,
        alt: home.location.media.alt || cinematicPhotos.location.alt,
      }
    : cinematicPhotos.location;

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const image = root.querySelector<HTMLElement>("[data-location-image]");
      if (!image) return;

      gsap.fromTo(
        image,
        { xPercent: -3, scale: 1.06 },
        {
          xPercent: 3,
          scale: 1.02,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.65 },
        },
      );
    },
    [],
  );

  return (
    <section
      ref={rootRef}
      className={styles.location}
      data-journey-section="location"
      aria-labelledby="location-heading"
    >
      <PublicContainer>
        <div className={styles.panel}>
          <div className={styles.mediaWrap} data-location-image="">
            <PropertyImage
              photo={photo}
              sizes="100vw"
              className="object-cover"
            />
          </div>
          <div className={styles.shade} />

          <div className={styles.contentGrid}>
            <div className={styles.left}>
              <MediaBadge>Location · {propertyProfile.address.region}</MediaBadge>
              <EditorialHeading
                as="h2"
                id="location-heading"
                size="h2"
                text={home.location.heading}
                className="mt-5 max-w-[14ch] text-white"
              />
              <div className={styles.nearbyRow}>
                {nearbyNotes.map((note) => (
                  <span key={note} className={styles.nearbyChip}>
                    {note}
                  </span>
                ))}
              </div>
            </div>

            <GlassPanel className={styles.card}>
              <SectionLabel dot className="text-[rgba(255,255,255,0.78)]">
                Address
              </SectionLabel>
              <p className={styles.address}>
                {propertyProfile.address.streetAddress}
                <br />
                {propertyProfile.address.locality}, {propertyProfile.address.region}
                <br />
                {propertyProfile.address.country}
              </p>
              <div className={styles.cardDivider} />
              <a
                href={propertyProfile.mapHref}
                target="_blank"
                rel="noreferrer"
                className={styles.mapLink}
              >
                <span>Get Directions</span>
                <span className={styles.mapArrow} aria-hidden="true">
                  <ArrowUpRight size={16} />
                </span>
              </a>
            </GlassPanel>
          </div>
        </div>
      </PublicContainer>
    </section>
  );
}
