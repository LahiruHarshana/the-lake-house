import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import {
  EditorialHeading,
  ImageMaskReveal,
  MediaBadge,
  PrimaryButton,
  PublicContainer,
  ScrollWordReveal,
  SectionLabel,
  SoftParallax,
} from "@/components/public/openbrief";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { isDatabaseConfigured } from "@/config/env";
import { homeSections } from "@/content/public-pages";
import { localPhotographs, onPropertyExperiences, policies } from "@/content/property";
import { createPublicMetadata } from "@/lib/public-metadata";
import { getPublishedDiningState } from "@/server/services/dining-admin-service";
import { resolvePublicPage, sectionByKey } from "@/server/services/public-page-service";

const diningExperience = onPropertyExperiences.find((item) => item.title === "Supper at ingredient cost");

export const metadata: Metadata = createPublicMetadata({
  title: "Dining",
  description: "Dining at The Lake House Koggala is arranged with the chef and charged at ingredient cost.",
  path: "/dining",
});

export default async function DiningPage() {
  await connection();
  const [pageResolution, diningState] = await Promise.all([
    resolvePublicPage("dining-intro"),
    isDatabaseConfigured()
      ? getPublishedDiningState().catch(() => ({ totalCount: 0, dining: null }))
      : Promise.resolve({ totalCount: 0, dining: null }),
  ]);

  if (diningState.totalCount > 0 && !diningState.dining) {
    return (
      <div className="bg-[var(--lh-background)] pt-[calc(env(safe-area-inset-top,0px)+108px)] pb-20 text-[var(--lh-ink)]">
        <PublicContainer>
          <div className="mx-auto max-w-2xl rounded-[var(--lh-radius-media)] bg-[var(--lh-surface-soft)] p-8 text-center md:p-12">
            <SectionLabel dot className="text-[var(--lh-text-muted)]">
              Dining
            </SectionLabel>
            <EditorialHeading as="h1" size="h2" text="Dining information is currently unpublished." className="mt-4" />
            <p className="mt-4 text-base text-[var(--lh-text-muted)]">
              Please contact the villa team directly for dining enquiries during your stay.
            </p>
            <div className="mt-8 flex justify-center">
              <PrimaryButton href="/contact" variant="dark">
                Contact the Villa
              </PrimaryButton>
            </div>
          </div>
        </PublicContainer>
      </div>
    );
  }

  const managed = diningState.dining;
  const hero = pageResolution.kind === "published" ? sectionByKey(pageResolution.sections, "hero") : null;
  const heroTitle = managed?.title || hero?.heading || homeSections.dining.heading;
  const heroEyebrow = hero?.eyebrow ?? "Dining";
  const heroBody = managed?.summary || managed?.description || hero?.description || `${homeSections.dining.body} ${policies.food}`;
  const storyBody = managed?.description || homeSections.dining.body;
  const ctaLabel = managed?.enquiryCtaLabel || "Dining Enquiry";
  const ctaHref = managed?.enquiryCtaHref || "/contact";
  const heroPhoto = managed?.coverImage
    ? { src: managed.coverImage.src, alt: managed.coverImage.alt, caption: managed.coverImage.caption, category: "Villa" as const }
    : localPhotographs.poolLake;

  const culinaryPoints =
    managed && (managed.services.length > 0 || managed.mealInformation)
      ? [
          ...(managed.mealInformation
            ? [{ num: "01", title: "Kitchen & meals", detail: managed.mealInformation }]
            : []),
          ...managed.services.map((service, idx) => ({
            num: String(idx + (managed.mealInformation ? 2 : 1)).padStart(2, "0"),
            title: service,
            detail: "Arranged directly with the villa team.",
          })),
        ]
      : [
          { num: "01", title: "Ingredient-cost kitchen", detail: policies.food },
          {
            num: "02",
            title: "Morning arrangement with the chef",
            detail: diningExperience?.text ?? "Guests tell the chef each morning. Meals use fresh local produce.",
          },
          {
            num: "03",
            title: "Open lake-facing dining room",
            detail: "Open sitting and dining spaces look directly onto Koggala Lake and the garden.",
          },
        ];

  return (
    <div className="bg-[var(--lh-background)] text-[var(--lh-ink)]">
      <header className="pt-[calc(env(safe-area-inset-top,0px)+92px)] pb-10 lg:pt-[calc(env(safe-area-inset-top,0px)+104px)]">
        <PublicContainer>
          <div className="relative flex min-h-[clamp(26rem,62svh,42rem)] items-end overflow-hidden rounded-[var(--lh-radius-media)] bg-[var(--lh-forest-dark)]">
            <SoftParallax distance={18} className="absolute inset-[-4%]">
              <PropertyImage
                photo={heroPhoto}
                sizes="100vw"
                className="object-cover"
                priority
                loading="eager"
              />
            </SoftParallax>
            <div
              className="pointer-events-none absolute inset-0 z-[1]"
              style={{
                background:
                  "linear-gradient(to top, rgba(11,17,14,0.86) 0%, rgba(15,30,23,0.48) 55%, rgba(15,30,23,0.22) 100%)",
              }}
            />
            <div className="relative z-[2] grid w-full gap-6 p-6 md:p-12 lg:grid-cols-[7fr_5fr] lg:items-end lg:p-16">
              <div>
                <nav
                  aria-label="Breadcrumb"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[rgba(15,30,23,0.6)] px-4 py-1.5 text-xs font-medium uppercase tracking-[0.06em] text-white/85 backdrop-blur-md"
                >
                  <Link href="/" className="hover:text-[var(--lh-lime)]">
                    Home
                  </Link>
                  <span aria-hidden="true">/</span>
                  <span aria-current="page">{heroEyebrow}</span>
                </nav>
                <EditorialHeading
                  as="h1"
                  size="h1"
                  text={heroTitle}
                  className="mt-5 max-w-[14ch] text-white"
                />
              </div>
              <p className="max-w-md whitespace-pre-line text-base leading-relaxed text-[rgba(255,255,255,0.85)] md:text-lg">
                {heroBody}
              </p>
            </div>
          </div>
        </PublicContainer>
      </header>

      <section className="py-12 md:py-20">
        <PublicContainer>
          <div className="border-t border-[var(--lh-border)] pt-10 md:pt-14">
            <div className="grid gap-8 lg:grid-cols-[3.5fr_8.5fr] lg:items-start">
              <SectionLabel number="01" dot className="text-[var(--lh-text-muted)]">
                Philosophy
              </SectionLabel>
              <ScrollWordReveal
                text={storyBody}
                tone="dark"
                className="max-w-4xl text-[clamp(1.5rem,1.2rem+1.4vw,2.65rem)] leading-[1.18] tracking-[-0.03em]"
              />
            </div>
          </div>
        </PublicContainer>
      </section>

      <section className="py-8 md:py-14">
        <PublicContainer>
          <div
            className="rounded-[var(--lh-radius-media)] border border-[#9FC3B2] p-6 text-[#022E24] md:p-12 lg:p-16"
            style={{
              background:
                "linear-gradient(135deg, #E7F1EC 0%, rgba(159, 195, 178, 0.42) 100%)",
            }}
          >
            <div className="grid gap-10 lg:grid-cols-[5.5fr_6.5fr] lg:items-center">
              <ImageMaskReveal className="relative aspect-[4/3] w-full" radius="24px">
                <PropertyImage
                  photo={localPhotographs.villaPool}
                  sizes="(min-width: 1024px) 45vw, 100vw"
                  className="object-cover"
                  loading="lazy"
                />
                <div className="absolute bottom-4 left-4 z-10">
                  <MediaBadge>Lake-facing pavilion</MediaBadge>
                </div>
              </ImageMaskReveal>

              <div>
                <SectionLabel number="02" dot className="text-[#1F4D3A]">
                  Culinary Details
                </SectionLabel>
                <EditorialHeading
                  as="h2"
                  size="h2"
                  text="Fresh local produce, cooked to order."
                  className="mt-4 text-[#022E24]"
                />
                <div className="mt-8">
                  {culinaryPoints.map((pt) => (
                    <div
                      key={pt.num}
                      className="border-t border-[#9FC3B2] py-5 last:border-b"
                    >
                      <p className="flex items-center gap-2 text-xs font-medium tracking-[0.08em] text-[var(--lh-lime)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--lh-lime)]" aria-hidden="true" />
                        <span>{pt.num}</span>
                      </p>
                      <h3 className="mt-2 text-xl font-medium tracking-[-0.02em] text-white">{pt.title}</h3>
                      <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[rgba(255,255,255,0.78)]">{pt.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </PublicContainer>
      </section>

      <section className="py-12 md:py-16">
        <PublicContainer>
          <div className="flex flex-col items-start justify-between gap-6 rounded-[var(--lh-radius-card)] bg-[var(--lh-surface-soft)] p-6 md:flex-row md:items-center md:p-10">
            <p className="max-w-xl text-base leading-relaxed text-[var(--lh-text-muted)]">
              There is no published menu or fixed dining package. Send a note if you would like to discuss meals during your stay.
            </p>
            <PrimaryButton href={ctaHref} variant="dark">
              {ctaLabel}
            </PrimaryButton>
          </div>
        </PublicContainer>
      </section>
    </div>
  );
}
