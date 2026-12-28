"use client";

import { useRef } from "react";
import { propertyHighlights, propertyProfile } from "@/content/property";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import {
  EditorialHeading,
  MediaBadge,
  MetricRow,
  PrimaryButton,
  PublicContainer,
  SectionLabel,
} from "@/components/public/openbrief";
import { cinematicPhotos } from "../shared/media-plan";
import { useReducedMotion } from "../motion/use-reduced-motion";
import { useScopedGsap } from "../motion/use-scoped-gsap";
import styles from "./welcome.module.css";

type HomeProps = { home?: HomeSectionsContent };

export function WelcomeSection({ home = defaultHomeSections }: HomeProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const photo = home.welcome.media
    ? {
        ...cinematicPhotos.welcome,
        src: home.welcome.media.url,
        alt: home.welcome.media.alt || cinematicPhotos.welcome.alt,
      }
    : cinematicPhotos.welcome;

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (min-height: 640px)", () => {
        const copy = root.querySelector<HTMLElement>("[data-welcome-copy]");
        const mask = root.querySelector<HTMLElement>("[data-welcome-mask]");
        const image = root.querySelector<HTMLElement>("[data-welcome-image]");
        const metrics = root.querySelector<HTMLElement>("[data-welcome-metrics]");
        if (!copy || !mask || !image) return;

        gsap.set(mask, { clipPath: "inset(0% 0% 0% 100%)" });
        gsap.set(image, { scale: 1.08, xPercent: 4 });
        if (metrics) gsap.set(metrics, { y: 18, autoAlpha: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top 82%",
            end: "top 24%",
            scrub: 0.55,
          },
        });

        tl.to(mask, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.65 }, 0);
        tl.to(image, { scale: 1, xPercent: 0, duration: 0.75 }, 0);
        if (metrics) tl.to(metrics, { y: 0, autoAlpha: 1, duration: 0.35 }, 0.45);
      });

      mm.add("(max-width: 1023px)", () => {
        const mask = root.querySelector<HTMLElement>("[data-welcome-mask]");
        const image = root.querySelector<HTMLElement>("[data-welcome-image]");
        if (!mask || !image) return;

        gsap.set(mask, { clipPath: "inset(0% 0% 0% 100%)" });
        gsap.to(mask, {
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "none",
          scrollTrigger: {
            trigger: mask,
            start: "top 88%",
            end: "top 46%",
            scrub: 0.45,
          },
        });
      });
    },
    [],
  );

  return (
    <section
      id="welcome"
      ref={rootRef}
      className={styles.welcome}
      data-journey-section="welcome"
      aria-labelledby="welcome-heading"
    >
      <PublicContainer>
        <div className={styles.splitGrid}>
          {/* Left Panel: #E8EAE1 soft grey-green */}
          <div className={styles.leftPanel} data-welcome-copy="">
            <div className={styles.leftTop}>
              <SectionLabel number="01" dot className="text-[var(--lh-text-muted)]">
                Welcome
              </SectionLabel>
              <EditorialHeading
                as="h2"
                id="welcome-heading"
                size="h2"
                text={home.welcome.heading}
                accent="Sri Lanka."
                className="mt-5 text-[var(--lh-text)]"
              />
              <p className={styles.lead}>{home.welcome.lead}</p>
              <div className={styles.actions}>
                <PrimaryButton href="/about" variant="dark">
                  Read Our Story
                </PrimaryButton>
              </div>
            </div>

            <div className={styles.metricsWrap} data-welcome-metrics="">
              <MetricRow items={propertyHighlights} />
            </div>
          </div>

          {/* Right Panel: Full-height architectural courtyard photograph */}
          <div className={styles.rightPanel}>
            <div className={styles.mediaMask} data-welcome-mask="">
              <div className={styles.mediaInner} data-welcome-image="">
                <PropertyImage
                  photo={photo}
                  sizes="(min-width: 1024px) 48vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className={styles.mediaCaption}>
                <MediaBadge>{propertyProfile.address.locality} · {propertyProfile.address.region}</MediaBadge>
              </div>
            </div>
          </div>
        </div>
      </PublicContainer>
    </section>
  );
}
