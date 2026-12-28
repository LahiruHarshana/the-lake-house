"use client";

import { amenities as fallbackAmenities } from "@/content/property";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { PublicAmenityItem } from "@/server/services/amenity-service";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import {
  EditorialAccordion,
  EditorialHeading,
  PublicContainer,
  SectionLabel,
} from "@/components/public/openbrief";
import styles from "./amenities.module.css";

export function AmenitiesSection({
  home = defaultHomeSections,
  amenitiesList,
}: {
  home?: HomeSectionsContent;
  amenitiesList?: readonly PublicAmenityItem[];
}) {
  const source =
    amenitiesList !== undefined
      ? amenitiesList.map((item) => ({ id: item.id, title: item.name, description: item.detail }))
      : fallbackAmenities.map((item, index) => ({
          id: `amenity-${index}`,
          title: item.name,
          description: item.detail,
        }));

  if (source.length === 0) return null;

  return (
    <section
      id="amenities"
      className={styles.amenities}
      data-journey-section="amenities"
      aria-labelledby="amenities-heading"
    >
      <PublicContainer>
        <div className={styles.header}>
          <div>
            <SectionLabel number="06" dot className="text-[var(--lh-text-muted)]">
              {home.amenities.eyebrow}
            </SectionLabel>
            <EditorialHeading
              as="h2"
              id="amenities-heading"
              size="h2"
              text={home.amenities.heading}
              className="mt-4 max-w-[14ch] text-[var(--lh-text)]"
            />
          </div>
          <p className={styles.lead}>
            Thoughtful spaces and everyday essentials across the house, pool, and lakeside grounds.
          </p>
        </div>

        <EditorialAccordion items={source} defaultOpenIndex={0} className="mt-10" />
      </PublicContainer>
    </section>
  );
}
