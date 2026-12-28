import type { Metadata } from "next";
import { Suspense } from "react";
import { CreativeFaq } from "@/components/public/creative-04/creative-faq";
import { CreativeIntro } from "@/components/public/creative-04/creative-intro";
import { EditorialHeading, PrimaryButton, PublicContainer, SectionLabel } from "@/components/public/openbrief";
import { policies } from "@/content/property";
import { createPublicMetadata } from "@/lib/public-metadata";
import { resolvePublicPage, sectionByKey } from "@/server/services/public-page-service";

const defaultQuestions: [string, string][] = [
  [
    "Can I book a single room?",
    "The villa says guests may rent the entire estate or individual rooms. This website sends a request. It does not confirm a room by itself.",
  ],
  ["When can we arrive?", policies.arrival],
  ["How is food charged?", policies.food],
  ["How is a reservation confirmed?", policies.deposit],
];

export const metadata: Metadata = createPublicMetadata({
  title: "FAQ",
  description: "Frequently asked questions based on the official Lake House website.",
  path: "/faq",
});

function FaqLayout({
  eyebrow = "FAQ",
  heading = "What the villa actually offers.",
  emphasis,
  description = "Clear answers drawn directly from the official Lake House Koggala guidelines and policies.",
  ctaLabel = "Ask the Villa",
  ctaHref = "/contact",
  items,
}: {
  eyebrow?: string;
  heading?: string;
  emphasis?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  items: [string, string][];
}) {
  return (
    <div className="bg-[var(--lh-background)] pt-[calc(env(safe-area-inset-top,0px)+104px)] pb-16 text-[var(--lh-ink)] md:pb-24">
      <PublicContainer>
        <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:items-start lg:gap-16">
          <div className="lg:sticky lg:top-[104px]">
            <SectionLabel dot className="text-[var(--lh-text-muted)]">
              {eyebrow}
            </SectionLabel>
            <EditorialHeading
              as="h1"
              size="h1"
              text={heading}
              accent={emphasis}
              className="mt-4"
            />
            <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--lh-text-muted)]">
              {description}
            </p>
            <div className="mt-8">
              <PrimaryButton href={ctaHref} variant="dark">
                {ctaLabel}
              </PrimaryButton>
            </div>
          </div>

          <div>
            {items.length > 0 ? (
              <CreativeFaq items={items} />
            ) : (
              <p className="rounded-2xl border border-[var(--lh-border)] bg-white p-8 text-base text-[var(--lh-text-muted)]">
                No frequently asked questions are currently published.
              </p>
            )}
          </div>
        </div>
      </PublicContainer>
    </div>
  );
}

async function FaqCmsContent() {
  const resolution = await resolvePublicPage("faq");

  if (resolution.kind === "unpublished") {
    return (
      <CreativeIntro
        eyebrow="Notice"
        title="This page is not currently published."
        description={<p>Please contact the villa team if you need assistance.</p>}
        solo
      />
    );
  }

  if (resolution.kind === "published") {
    const hero = sectionByKey(resolution.sections, "hero");
    const faqSection =
      sectionByKey(resolution.sections, "faq") ??
      sectionByKey(resolution.sections, "questions");

    const managedItems: [string, string][] = (faqSection?.items ?? [])
      .filter((item) => item.visible !== false && item.title && item.description)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((item) => [item.title!, item.description!]);

    return (
      <FaqLayout
        eyebrow={hero?.eyebrow ?? "FAQ"}
        heading={hero?.heading ?? "What the villa actually offers."}
        emphasis={hero?.emphasis}
        description={
          hero?.description ??
          "Clear answers drawn directly from the official Lake House Koggala guidelines and policies."
        }
        ctaLabel={hero?.primaryCta?.label ?? "Ask the Villa"}
        ctaHref={hero?.primaryCta?.href ?? "/contact"}
        items={faqSection ? managedItems : defaultQuestions}
      />
    );
  }

  return <FaqLayout items={defaultQuestions} />;
}

export default function FaqPage() {
  return (
    <Suspense fallback={<FaqLayout items={defaultQuestions} />}>
      <FaqCmsContent />
    </Suspense>
  );
}
