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
import { listApprovedReviews, listPublicRooms } from "@/server/services/content-service";
import { HomeBelowHeroShell } from "@/components/public/creative-05/home-below-hero-shell";
import { ReviewsSkeleton } from "@/components/public/section-skeletons";
import { getHomeSectionsContent } from "@/server/services/public-content-service";
import { isDatabaseConfigured } from "@/config/env";
import { listPublicAmenitiesState } from "@/server/services/amenity-service";
import { getPublishedDiningState } from "@/server/services/dining-admin-service";
import { listPublishedExperiencesState } from "@/server/services/experience-admin-service";
import { listPublicGalleryPhotographsState } from "@/server/services/gallery-admin-service";
import { onPropertyExperiences } from "@/content/property";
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

  const propertyPublished = experienceState.items.filter(
    (item) => item.providedByProperty !== false && item.image,
  );
  const experiences: HomeExperience[] =
    experienceState.totalCount > 0
      ? propertyPublished.map((item) => ({
          title: item.title,
          text: item.text,
          href: item.externalUrl || "/experiences",
          image: item.image!,
        }))
      : onPropertyExperiences.map((item) => ({
          title: item.title,
          text: item.text,
          href: "/experiences",
          image: item.image,
        }));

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
      {reviews.length > 0 ? <HomeReviewsSection reviews={reviews} /> : <ReviewsSkeleton />}
      <HomeGalleryPreviewSection
        home={home}
        photographs={galleryState.totalCount > 0 ? galleryState.items : undefined}
      />
      <HomeLocationSection home={home} />
    </HomeBelowHeroShell>
  );
}

type ReviewRow = Awaited<ReturnType<typeof listApprovedReviews>>[number];

function HomeReviewsSection({ reviews }: { reviews: ReviewRow[] }) {
  return (
    <section className="public-section bg-[var(--lh-background)] py-16 text-[var(--lh-text)] md:py-24">
      <div className="mx-auto max-w-[var(--lh-max-w)] px-[var(--lh-gutter)]">
        <p className="text-[0.75rem] font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
          Guest notes
        </p>
        <h2 className="mt-3 text-[clamp(2.125rem,1.4rem+2.4vw,3.5rem)] font-medium leading-[1.04] tracking-[-0.04em]">
          From the <em className="font-[family-name:var(--font-public-serif)] font-normal italic">house.</em>
        </h2>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="rounded-[var(--lh-radius-card)] bg-[var(--lh-surface-soft)] p-6 md:p-8"
            >
              <p className="text-[1.05rem] leading-[1.6] text-[var(--lh-text)]">{review.body}</p>
              <p className="mt-5 border-t border-[var(--lh-border)] pt-4 text-sm text-[var(--lh-text-muted)]">
                {review.guestName} · {review.source}
                {review.publishedOn ? ` · ${review.publishedOn}` : ""}
                {review.rating ? ` · ${review.rating}/5` : ""}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
