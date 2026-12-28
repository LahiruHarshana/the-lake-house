import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import {
  EditorialHeading,
  ImageMaskReveal,
  PrimaryButton,
  PublicContainer,
  SecondaryButton,
  SectionLabel,
} from "@/components/public/openbrief";
import { localPhotographs } from "@/content/property";
import { createPublicMetadata } from "@/lib/public-metadata";
import { isSafeHref } from "@/lib/slug";
import { listPublishedEligibleOffers } from "@/server/services/offer-admin-service";

export const metadata: Metadata = createPublicMetadata({
  title: "Offers",
  description: "Special offers at The Lake House Koggala when published.",
  path: "/offers",
});

function EmptyOffersState() {
  return (
    <div className="grid gap-8 rounded-[var(--lh-radius-media)] bg-[var(--lh-surface-soft)] p-6 md:p-12 lg:grid-cols-[52fr_48fr] lg:items-center lg:p-16">
      <div>
        <SectionLabel dot className="text-[var(--lh-text-muted)]">
          Offers
        </SectionLabel>
        <EditorialHeading
          as="h1"
          size="h1"
          text="No packages are on sale."
          className="mt-4"
        />
        <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--lh-text-muted)]">
          The current website does not publish named offers. When an administrator publishes a verified package in the CMS, it will appear here.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <PrimaryButton href="/rooms" variant="dark">
            View Accommodation
          </PrimaryButton>
          <SecondaryButton href="/booking" variant="outline">
            Enquire for Dates
          </SecondaryButton>
        </div>
      </div>

      <ImageMaskReveal className="relative aspect-[4/3] w-full" radius="24px">
        <PropertyImage
          photo={localPhotographs.villaPool}
          sizes="(min-width: 1024px) 44vw, 100vw"
          className="object-cover"
          priority
          loading="eager"
        />
      </ImageMaskReveal>
    </div>
  );
}

async function OffersListContent() {
  const offers = await listPublishedEligibleOffers();
  if (offers.length === 0) return <EmptyOffersState />;

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--lh-border)] pb-8">
        <div>
          <SectionLabel dot className="text-[var(--lh-text-muted)]">
            Offers
          </SectionLabel>
          <EditorialHeading
            as="h1"
            size="h1"
            text="Seasonal stays by the lake."
            className="mt-4"
          />
        </div>
        <p className="max-w-md text-base leading-relaxed text-[var(--lh-text-muted)]">
          Current seasonal packages published by The Lake House Koggala. All stays remain subject to direct confirmation.
        </p>
      </div>

      <div className="grid gap-8">
        {offers.map((offer, index) => (
          <article
            key={offer.id}
            className="grid gap-8 rounded-[var(--lh-radius-media)] bg-[var(--lh-surface-soft)] p-6 md:p-10 lg:grid-cols-[48fr_52fr] lg:items-center"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-[var(--lh-forest)]">
              {offer.coverImage ? (
                <Image
                  src={offer.coverImage.url}
                  alt={offer.coverImage.alt}
                  fill
                  sizes="(min-width: 1024px) 44vw, 100vw"
                  className="object-cover"
                  priority={index === 0}
                />
              ) : (
                <PropertyImage
                  photo={localPhotographs.villaPool}
                  sizes="(min-width: 1024px) 44vw, 100vw"
                  className="object-cover"
                  priority={index === 0}
                />
              )}
            </div>

            <div>
              {offer.startsOn || offer.endsOn ? (
                <p className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
                  {offer.startsOn ?? "Available now"}
                  {offer.endsOn ? ` — ${offer.endsOn}` : ""}
                </p>
              ) : null}
              <EditorialHeading as="h2" size="h2" text={offer.title} className="mt-3" />
              {offer.summary ? (
                <p className="mt-4 text-base leading-relaxed text-[var(--lh-text-muted)]">
                  {offer.summary}
                </p>
              ) : null}
              {offer.description ? (
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[var(--lh-text-muted)]">
                  {offer.description}
                </p>
              ) : null}
              {offer.terms ? (
                <p className="mt-4 border-t border-[var(--lh-border)] pt-4 text-xs leading-relaxed text-[var(--lh-text-muted)]">
                  {offer.terms}
                </p>
              ) : null}
              <div className="mt-6">
                <PrimaryButton
                  href={isSafeHref(offer.ctaHref) ? offer.ctaHref : "/booking"}
                  variant="dark"
                >
                  {offer.ctaLabel || "Enquire for Offer"}
                </PrimaryButton>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default function OffersPage() {
  return (
    <div className="bg-[var(--lh-background)] pt-[calc(env(safe-area-inset-top,0px)+104px)] pb-16 text-[var(--lh-ink)] md:pb-24">
      <PublicContainer>
        <Suspense fallback={<EmptyOffersState />}>
          <OffersListContent />
        </Suspense>
      </PublicContainer>
    </div>
  );
}
