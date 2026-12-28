"use client";

import Link from "next/link";
import { useRef } from "react";
import { localPhotographs, propertyHighlights } from "@/content/property";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { useScopedGsap } from "@/components/public/home/cinematic-sections/motion/use-scoped-gsap";
import { EditorialHeading } from "@/components/public/openbrief";
import { useAboutReducedMotion } from "./about-motion";
import styles from "./about.module.css";

export function AboutIntro({
  eyebrow,
  title,
  emphasis,
  description,
  photoOverride,
  factsOverride,
}: {
  eyebrow: string;
  title: string;
  emphasis?: string;
  description: string;
  photoOverride?: { url: string; alt: string; caption?: string };
  factsOverride?: Array<{ label: string; value: string }>;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useAboutReducedMotion();
  const photo = photoOverride
    ? {
        ...localPhotographs.entrance,
        src: photoOverride.url,
        alt: photoOverride.alt || localPhotographs.entrance.alt,
        caption: photoOverride.caption || localPhotographs.entrance.caption,
      }
    : localPhotographs.entrance;
  const facts = factsOverride && factsOverride.length > 0 ? factsOverride : propertyHighlights.slice(0, 3);

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const left = root.querySelector<HTMLElement>("[data-intro-left]");
      const photoInner = root.querySelector<HTMLElement>("[data-intro-photo]");
      const caption = root.querySelector<HTMLElement>("[data-intro-caption]");
      const divider = root.querySelector<HTMLElement>("[data-intro-divider]");
      const factNodes = root.querySelectorAll<HTMLElement>("[data-intro-fact]");

      // Restrained initial entrance (visible immediately if JS delayed)
      if (divider) {
        gsap.fromTo(divider, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power3.out" });
      }
      if (factNodes.length) {
        gsap.fromTo(
          factNodes,
          { y: 14, autoAlpha: 0.4 },
          { y: 0, autoAlpha: 1, duration: 0.75, stagger: 0.08, ease: "power3.out" },
        );
      }
      if (photoInner) {
        gsap.fromTo(photoInner, { scale: 1.045 }, { scale: 1, duration: 1.2, ease: "power3.out" });
      }

      // Opposing-depth scroll parallax on desktop
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        if (left) {
          gsap.fromTo(
            left,
            { y: 0 },
            {
              y: -28,
              ease: "none",
              scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
            },
          );
        }
        if (photoInner) {
          gsap.fromTo(
            photoInner,
            { yPercent: 0, scale: 1 },
            {
              yPercent: 2,
              scale: 1.055,
              ease: "none",
              scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
            },
          );
        }
        if (caption) {
          gsap.fromTo(
            caption,
            { y: 0 },
            {
              y: -14,
              ease: "none",
              scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
            },
          );
        }
      });
    },
    [],
  );

  return (
    <header ref={rootRef} className={styles.introSection} aria-labelledby="about-hero-heading">
      <div className={styles.shell}>
        <div className={styles.introGrid}>
          <div className={styles.introLeft} data-intro-left="">
            <div>
              <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
                <Link href="/">Home</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{eyebrow}</span>
              </nav>

              <EditorialHeading
                as="h1"
                id="about-hero-heading"
                size="h1"
                text={title}
                accent={emphasis}
                className="mt-6 text-[var(--lh-ink)]"
              />

              <p className={styles.introBody}>{description}</p>
            </div>

            <div>
              <div className={styles.introDivider} data-intro-divider="" />
              <dl className={styles.introFacts}>
                {facts.map((fact) => (
                  <div key={fact.label} className={styles.introFact} data-intro-fact="">
                    <dd className={styles.introFactValue}>{fact.value}</dd>
                    <dt className={styles.introFactLabel}>{fact.label}</dt>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className={styles.introRight}>
            <div className={styles.introPhotoInner} data-intro-photo="">
              <PropertyImage
                photo={photo}
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover"
                priority
                loading="eager"
              />
            </div>
            <div className={styles.introCaptionPill} data-intro-caption="">
              <span className={styles.limeDot} aria-hidden="true" />
              <span>{photo.caption}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
