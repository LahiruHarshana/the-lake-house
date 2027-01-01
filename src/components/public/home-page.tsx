import { connection } from "next/server";
import {
  HomeAmenitiesSection,
  HomeDiningSection,
  HomeExperiencesSection,
  HomeGalleryPreviewSection,
  HomeHighlightsSection,
  HomeLocationSection,
  HomeShowcaseSection,
  HomeStaySection,
  HomeStorySection,
  HomeWelcomeSection,
} from "@/components/public/home/sections/home-sections";
import { HomeReviewsSection } from "@/components/public/home/cinematic-sections";
import { listApprovedReviews, listPublicRooms } from "@/server/services/content-service";
import { HomeBelowHeroShell } from "@/components/public/creative-05/home-below-hero-shell";
import { getHomeSectionsContent } from "@/server/services/public-content-service";
import { isDatabaseConfigured } from "@/config/env";
import { listPublicAmenitiesState } from "@/server/services/amenity-service";
import { getPublishedDiningState } from "@/server/services/dining-admin-service";
import { listPublishedExperiencesState } from "@/server/services/experience-admin-service";
import { listPublicGalleryPhotographsState } from "@/server/services/gallery-admin-service";
import { localPhotographs, nearbyNotes, onPropertyExperiences } from "@/content/property";
import { partitionPublishedExperiences } from "@/lib/experiences";
import type { HomeExperience } from "@/components/public/home/cinematic-sections";

export async function HomePageBelowHero() {
  await connection();
  const dbReady = isDatabaseConfigured();

  const [
    { sections: home },
    roomsResult,
    reviews,
    experienceState,
    galleryState,
    diningState,
    amenityState,
  ] = await Promise.all([
    getHomeSectionsContent(),
    listPublicRooms(),
    listApprovedReviews(),
    dbReady
      ? listPublishedExperiencesState().catch(() => ({ totalCount: 0, items: [] }))
      : Promise.resolve({ totalCount: 0, items: [] }),
    dbReady
      ? listPublicGalleryPhotographsState().catch(() => ({ totalCount: 0, items: [] }))
      : Promise.resolve({ totalCount: 0, items: [] }),
    dbReady
      ? getPublishedDiningState().catch(() => ({ totalCount: 0, dining: null }))
      : Promise.resolve({ totalCount: 0, dining: null }),
    dbReady
      ? listPublicAmenitiesState().catch(() => ({ totalCount: 0, items: [] }))
      : Promise.resolve({ totalCount: 0, items: [] }),
  ]);

  const { propertyOperated: propertyPublished, nearbyAttractions: nearbyPublished } =
    partitionPublishedExperiences(experienceState.items);
  const experiences: HomeExperience[] =
    propertyPublished.length > 0
      ? propertyPublished.map((item, idx) => ({
          title: item.title,
          text: item.text || item.summary || "",
          href: item.externalUrl || "/experiences",
          image: item.image ?? onPropertyExperiences[idx % onPropertyExperiences.length]?.image ?? localPhotographs.lakeBoat,
        }))
      : onPropertyExperiences.map((item) => ({
          title: item.title,
          text: item.text,
          href: "/experiences",
          image: item.image,
        }));
  const resolvedNearbyNotes =
    nearbyPublished.length > 0
      ? nearbyPublished.map((item) => item.title)
      : nearbyNotes;

  const showDining = diningState.totalCount === 0 || Boolean(diningState.dining);

  return (
    <HomeBelowHeroShell>
      <HomeWelcomeSection home={home} />
      <HomeHighlightsSection />
      <HomeStaySection home={home} rooms={roomsResult.rooms} roomsOrigin={roomsResult.origin} />
      <HomeShowcaseSection home={home} />
      <HomeStorySection home={home} />
      <HomeExperiencesSection home={home} experiences={experiences} />
      {showDining ? <HomeDiningSection home={home} dining={diningState.dining} /> : null}
      <HomeAmenitiesSection
        home={home}
        amenitiesList={amenityState.totalCount > 0 ? amenityState.items : undefined}
      />
      {reviews.length > 0 ? <HomeReviewsSection reviews={reviews} /> : null}
      <HomeGalleryPreviewSection
        home={home}
        photographs={galleryState.totalCount > 0 ? galleryState.items : undefined}
      />
      <HomeLocationSection home={home} nearbyNotes={resolvedNearbyNotes} />
    </HomeBelowHeroShell>
  );
}
