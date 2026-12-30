import type { Metadata } from "next";
import Link from "next/link";
import { BookingRequestFlow } from "@/components/public/booking-request-flow";
import { EnquiryForm } from "@/components/public/enquiry-form";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import {
  EditorialHeading,
  ImageMaskReveal,
  PublicContainer,
  SectionLabel,
} from "@/components/public/openbrief";
import styles from "@/components/public/creative-04/creative-public.module.css";
import { isPublicBookingEngineActive } from "@/config/booking";
import { localPhotographs, policies } from "@/content/property";
import { createPublicMetadata } from "@/lib/public-metadata";
import { resolvePublicPage, sectionByKey } from "@/server/services/public-page-service";

export const metadata: Metadata = createPublicMetadata({
  title: "Book your stay",
  description: "Request dates at The Lake House Koggala. A request does not reserve a room until the villa confirms it.",
  path: "/booking",
});

export default async function BookingPage() {
  const [bookingEngineActive, pageResolution] = await Promise.all([
    isPublicBookingEngineActive(),
    resolvePublicPage("booking"),
  ]);
  const hero = pageResolution.kind === "published" ? sectionByKey(pageResolution.sections, "hero") : null;
  const title = hero?.heading ?? "Request the dates. The villa confirms them.";
  const eyebrow = hero?.eyebrow ?? "Booking";
  const description = hero?.description ?? `${policies.bookingMode} ${policies.arrival}`;

  return (
    <div className="bg-[var(--lh-background)] pt-[calc(env(safe-area-inset-top,0px)+104px)] pb-16 text-[var(--lh-ink)] md:pb-24">
      <PublicContainer>
        <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:items-start lg:gap-16">
          {/* Left: Editorial Intro, Stay Rules, & Villa Photography */}
          <div>
            <SectionLabel dot className="text-[var(--lh-text-muted)]">
              {eyebrow}
            </SectionLabel>
            <EditorialHeading as="h1" size="h1" text={title} className="mt-4" />
            <p className="mt-6 max-w-md text-base leading-relaxed text-[var(--lh-text-muted)] md:text-lg">
              {description}
            </p>

            <div className="mt-8 rounded-[var(--lh-radius-card)] bg-[var(--lh-surface-soft)] p-6 text-sm leading-7">
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
                Before you send
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-[var(--lh-text-muted)]">
                <li>This {bookingEngineActive ? "request" : "form"} does not reserve a room or take payment.</li>
                <li>
                  {bookingEngineActive
                    ? "Quoted totals use approved administrator rates and remain subject to confirmation."
                    : "Nightly rates are not published on the official site, so none are quoted here."}
                </li>
                <li>The property confirms availability, total cost, and payment steps separately.</li>
              </ul>
              <div className="mt-5 flex flex-wrap gap-4 border-t border-[var(--lh-border)] pt-4 text-xs">
                <Link href="/contact" className="font-medium text-[var(--lh-ink)] underline underline-offset-4">
                  Contact the villa
                </Link>
                <Link href="/cancellation-policy" className="font-medium text-[var(--lh-ink)] underline underline-offset-4">
                  Cancellation policy
                </Link>
              </div>
            </div>

            <ImageMaskReveal className="relative mt-6 aspect-[16/10] w-full" radius="24px">
              <PropertyImage
                photo={localPhotographs.courtyard}
                sizes="(min-width: 1024px) 42vw, 100vw"
                className="object-cover"
                loading="lazy"
              />
            </ImageMaskReveal>
          </div>

          {/* Right: Enquiry / Booking Form Panel */}
          <div className={`${styles.formPanel} min-w-0 rounded-[var(--lh-radius-media)] bg-[var(--lh-surface)] p-6 shadow-sm ring-1 ring-[var(--lh-border)] md:p-10`}>
            <SectionLabel number="01" dot className="text-[var(--lh-text-muted)]">
              {bookingEngineActive ? "Availability" : "Stay Request"}
            </SectionLabel>
            <h2 className="mt-3 text-2xl font-medium tracking-[-0.03em] md:text-3xl">
              {bookingEngineActive ? "Check dates" : "Request this stay"}
            </h2>
            <div className="mt-6">
              {bookingEngineActive ? <BookingRequestFlow /> : <EnquiryForm type="BOOKING_REQUEST" />}
            </div>
          </div>
        </div>
      </PublicContainer>
    </div>
  );
}
