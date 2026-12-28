"use client";

import { useRef } from "react";
import { localPhotographs, policies } from "@/content/property";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { useScopedGsap } from "@/components/public/home/cinematic-sections/motion/use-scoped-gsap";
import { EditorialHeading, MediaBadge, PrimaryButton, SecondaryButton } from "@/components/public/openbrief";
import { useAboutReducedMotion } from "./about-motion";
import styles from "./about.module.css";

export function AboutInvitation() {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useAboutReducedMotion();
  const photo = localPhotographs.poolLake;

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const media = root.querySelector<HTMLElement>("[data-invite-media]");
      const content = root.querySelector<HTMLElement>("[data-invite-content]");
      if (media) {
        gsap.fromTo(
          media,
          { yPercent: -4, scale: 1.06 },
          {
            yPercent: 4,
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      }
      if (content) {
        gsap.fromTo(
          content,
          { y: 24, autoAlpha: 0.5 },
          {
            y: 0,
            autoAlpha: 1,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top 82%", end: "top 40%", scrub: true },
          },
        );
      }
    },
    [],
  );

  return (
    <section ref={rootRef} className={styles.inviteSection} aria-labelledby="about-invite-heading">
      <div className={styles.shell}>
        <div className={styles.invitePanel}>
          <div className={styles.inviteMedia} data-invite-media="">
            <PropertyImage
              photo={photo}
              sizes="100vw"
              className="object-cover"
              loading="lazy"
            />
          </div>
          <div className={styles.inviteShade} />

          <div className={styles.inviteContent} data-invite-content="">
            <MediaBadge>Enquiry-first · Manual confirmation</MediaBadge>
            <EditorialHeading
              as="h2"
              id="about-invite-heading"
              size="h1"
              text="Plan your stay."
              className="mt-6 text-white"
            />
            <p className="mx-auto mt-4 max-w-[34rem] text-base leading-relaxed text-[rgba(255,255,255,0.84)]">
              {policies.bookingMode}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <PrimaryButton href="/booking" variant="lime">
                Enquire About Dates
              </PrimaryButton>
              <SecondaryButton href="/rooms" variant="glass">
                Explore Rooms
              </SecondaryButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
