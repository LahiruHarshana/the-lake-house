"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { propertyHighlights, propertyProfile } from "@/content/property";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import { splitWelcomeHeading } from "./cinematic-welcome-config";
import styles from "./cinematic-welcome.module.css";
import { sectionPhotos } from "./media-plan";
import { PropertyImage } from "./property-image";
import { useCinematicWelcome } from "./use-cinematic-welcome";

type HomeProps = { home?: HomeSectionsContent };

let motionKnown = false;

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onQuery = () => onChange();
  query.addEventListener("change", onQuery);
  const frame = window.requestAnimationFrame(() => {
    motionKnown = true;
    onChange();
  });
  return () => {
    window.cancelAnimationFrame(frame);
    query.removeEventListener("change", onQuery);
  };
}

function reducedSnapshot() {
  if (!motionKnown) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function CinematicWelcomeSection({ home = defaultHomeSections }: HomeProps) {
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const reduced = useSyncExternalStore(subscribeReduced, reducedSnapshot, () => false);
  const photo = sectionPhotos.welcome;
  const lines = splitWelcomeHeading(home.welcome.heading);

  useCinematicWelcome({ root, enabled: !reduced });

  return (
    <section
      id="welcome"
      ref={setRoot}
      className={styles.welcome}
      data-journey-section="welcome"
      aria-labelledby="welcome-heading"
    >
      <div className={styles.bridge} aria-hidden />
      <div className={styles.shell}>
        <div className={styles.layout}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}>{home.welcome.eyebrow}</p>
            <h2 id="welcome-heading" className={styles.heading} data-welcome-heading="">
              <span className={styles.srOnly}>{home.welcome.heading}</span>
              <span aria-hidden="true">
                {lines.map((line) => (
                  <span key={line} className={styles.lineMask}>
                    <span className={styles.line} data-welcome-line="" data-line-reveal="">
                      {line}
                    </span>
                  </span>
                ))}
              </span>
            </h2>
            <p className={styles.lead}>{home.welcome.lead}</p>
            <p className={styles.aside}>{propertyProfile.positioning}</p>
            <Link href={home.welcome.cta.href} className={styles.cta}>
              {home.welcome.cta.label}
            </Link>
          </div>
          <div className={styles.frame} data-welcome-frame="">
            <div className={styles.media} data-welcome-media="">
              <PropertyImage
                photo={photo}
                sizes="(max-width: 1023px) 100vw, 52vw"
                className="object-cover"
                loading="eager"
              />
            </div>
          </div>
        </div>
        <div className={styles.facts} aria-label="Property highlights">
          {propertyHighlights.map((item) => (
            <article key={item.label} className={styles.fact}>
              <p className={styles.factValue}>{item.value}</p>
              <p className={styles.factLabel}>{item.label}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
