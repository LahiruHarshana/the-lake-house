"use client";

import { useRef } from "react";
import { propertyProfile } from "@/content/property";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import {
  EditorialHeading,
  MediaBadge,
  PrimaryButton,
  PublicContainer,
  SecondaryButton,
} from "@/components/public/openbrief";
import { cinematicPhotos } from "../shared/media-plan";
import { useReducedMotion } from "../motion/use-reduced-motion";
import { useScopedGsap } from "../motion/use-scoped-gsap";
import styles from "./invitation.module.css";

export function InvitationSection({ home = defaultHomeSections }: { home?: HomeSectionsContent }) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const photo = cinematicPhotos.invite;

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const image = root.querySelector<HTMLElement>("[data-invite-image]");
      if (!image) return;
      gsap.fromTo(
        image,
        { scale: 1.07 },
        {
          scale: 1,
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
      className={styles.invitation}
      data-journey-section="invitation"
      aria-labelledby="invite-heading"
    >
      <PublicContainer>
        <div className={styles.panel}>
          <div className={styles.mediaWrap} data-invite-image="">
            <PropertyImage
              photo={photo}
              sizes="100vw"
              className="object-cover"
            />
          </div>
          <div className={styles.shade} />

          <div className={styles.content}>
            <MediaBadge>Enquiry-first · Manual confirmation</MediaBadge>
            <EditorialHeading
              as="h2"
              id="invite-heading"
              size="h1"
              text={home.invite.heading}
              className="mt-6 max-w-[14ch] text-white"
            />
            <p className={styles.body}>{home.invite.body}</p>
            <div className={styles.actions}>
              <PrimaryButton href="/booking" variant="lime">
                Enquire About Dates
              </PrimaryButton>
              <SecondaryButton href={`mailto:${propertyProfile.email}`} variant="glass">
                {propertyProfile.email}
              </SecondaryButton>
            </div>
          </div>
        </div>
      </PublicContainer>
    </section>
  );
}
