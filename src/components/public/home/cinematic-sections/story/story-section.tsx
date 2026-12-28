"use client";

import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import {
  EditorialHeading,
  PrimaryButton,
  PublicContainer,
  ScrollWordReveal,
  SectionLabel,
} from "@/components/public/openbrief";
import styles from "./story.module.css";

export function StorySection({ home = defaultHomeSections }: { home?: HomeSectionsContent }) {
  return (
    <section
      className={styles.story}
      data-journey-section="story"
      aria-labelledby="story-heading"
    >
      <PublicContainer>
        <div className={styles.divider} />
        <div className={styles.grid}>
          <div className={styles.leftCol}>
            <SectionLabel number="02" dot className="text-[var(--lh-text-muted)]">
              {home.story.eyebrow}
            </SectionLabel>
            <EditorialHeading
              as="h2"
              id="story-heading"
              size="h3"
              text={home.story.heading}
              accent={home.story.emphasis}
              className="mt-4 text-[var(--lh-text)]"
            />
            <div className="mt-7">
              <PrimaryButton href="/about" variant="outline">
                Read the Villa Story
              </PrimaryButton>
            </div>
          </div>

          <div className={styles.rightCol}>
            <ScrollWordReveal
              text={home.story.body}
              tone="dark"
              className={styles.revealText}
            />
          </div>
        </div>
      </PublicContainer>
    </section>
  );
}
