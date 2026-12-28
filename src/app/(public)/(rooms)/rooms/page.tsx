import type { Metadata } from "next";
import { connection } from "next/server";
import {
  EditorialAccordion,
  EditorialHeading,
  MetricRow,
  PublicContainer,
  ScrollWordReveal,
  SectionLabel,
} from "@/components/public/openbrief";
import { RoomDiscovery } from "@/components/public/rooms/creative-03/room-discovery";
import { RoomsIntro } from "@/components/public/rooms/creative-03/rooms-intro";
import { isDatabaseConfigured } from "@/config/env";
import { amenities, propertyHighlights, propertyProfile } from "@/content/property";
import { createPublicMetadata } from "@/lib/public-metadata";
import { listPublicAmenitiesState } from "@/server/services/amenity-service";
import { listPublicRooms } from "@/server/services/content-service";
import { resolvePublicPage } from "@/server/services/public-page-service";
import styles from "@/components/public/rooms/creative-03/rooms.module.css";

export const metadata: Metadata = createPublicMetadata({
  title: "Stay",
  description: "Rooms at The Lake House Koggala, named on the official villa website.",
  path: "/rooms",
});

export default async function RoomsPage() {
  await connection();
  const [pageResolution, { rooms, origin }, amenityState] = await Promise.all([
    resolvePublicPage("rooms"),
    listPublicRooms(),
    isDatabaseConfigured()
      ? listPublicAmenitiesState().catch(() => ({ totalCount: 0, items: [] }))
      : Promise.resolve({ totalCount: 0, items: [] }),
  ]);
  const amenityItems =
    amenityState.totalCount > 0
      ? amenityState.items.slice(0, 8).map((item) => ({
          id: item.id,
          title: item.name,
          description: item.detail,
        }))
      : amenities.slice(0, 6).map((item, idx) => ({
          id: `stay-amenity-${idx}`,
          title: item.name,
          description: item.detail,
        }));

  return (
    <div className={styles.rooms} data-rooms-page="">
      <RoomsIntro pageResolution={pageResolution} />

      {/* Section B: Editorial Room Introduction */}
      <section className="py-12 md:py-20">
        <PublicContainer>
          <div className="border-t border-[var(--lh-border)] pt-10 md:pt-14">
            <div className="grid gap-8 lg:grid-cols-[3.5fr_8.5fr] lg:items-start">
              <SectionLabel number="01" dot className="text-[var(--lh-text-muted)]">
                Accommodation
              </SectionLabel>
              <div>
                <ScrollWordReveal
                  text={`${propertyProfile.positioning} Guests may enquire for the whole villa or individual en-suite bedrooms.`}
                  tone="dark"
                  className="max-w-4xl text-[clamp(1.5rem,1.2rem+1.4vw,2.5rem)] leading-[1.2] tracking-[-0.03em]"
                />
                <MetricRow items={propertyHighlights} className="mt-10" />
              </div>
            </div>
          </div>
        </PublicContainer>
      </section>

      {/* Section C: Signature Sticky Room Discovery */}
      <RoomDiscovery rooms={rooms} origin={origin} />

      {/* Section D: Shared Amenities & Stay Information */}
      <section className="py-12 md:py-20">
        <PublicContainer>
          <div className="rounded-[var(--lh-radius-media)] bg-[var(--lh-surface-soft)] p-6 md:p-12 lg:p-16">
            <div className="grid gap-8 lg:grid-cols-[5fr_7fr] lg:items-start">
              <div>
                <SectionLabel number="02" dot className="text-[var(--lh-text-muted)]">
                  Shared Spaces
                </SectionLabel>
                <EditorialHeading
                  as="h2"
                  size="h2"
                  text="Included across the house."
                  className="mt-4 max-w-[14ch]"
                />
                <p className="mt-4 max-w-md text-base leading-relaxed text-[var(--lh-text-muted)]">
                  Every stay includes access to the infinity pool, lakeside gardens, and open sitting and dining pavilions.
                </p>
              </div>
              <EditorialAccordion items={amenityItems} defaultOpenIndex={0} />
            </div>
          </div>
        </PublicContainer>
      </section>
    </div>
  );
}
