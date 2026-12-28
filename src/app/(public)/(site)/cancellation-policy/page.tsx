import type { Metadata } from "next";
import Link from "next/link";
import { CreativeIntro } from "@/components/public/creative-04/creative-intro";
import { EditorialHeading, PublicContainer, SectionLabel } from "@/components/public/openbrief";
import { policies } from "@/content/property";
import { createPublicMetadata } from "@/lib/public-metadata";
import { resolvePublicPage, sectionByKey } from "@/server/services/public-page-service";

export const metadata: Metadata = createPublicMetadata({
  title: "Cancellation policy",
  description: "Cancellation policy for stays at The Lake House Koggala.",
  path: "/cancellation-policy",
});

export default async function CancellationPage() {
  const resolution = await resolvePublicPage("cancellation-policy");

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

  const published = resolution.kind === "published";
  const hero = published ? sectionByKey(resolution.sections, "hero") : null;
  const clausesSection = published
    ? sectionByKey(resolution.sections, "clauses") ?? sectionByKey(resolution.sections, "body")
    : null;
  const title = hero?.heading ?? "Only the published refund condition is shown.";
  const clauses = (clausesSection?.items ?? [])
    .filter((item) => item.visible !== false && (item.title || item.description))
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));

  return (
    <article className="bg-[var(--lh-background)] pt-[calc(env(safe-area-inset-top,0px)+108px)] pb-20 text-[var(--lh-ink)]">
      <PublicContainer>
        <div className="mx-auto max-w-[72ch]">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
            <Link href="/" className="hover:text-[var(--lh-ink)]">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Cancellation Policy</span>
          </nav>

          <SectionLabel dot className="text-[var(--lh-text-muted)]">
            {hero?.eyebrow ?? "Cancellation"}
          </SectionLabel>
          <EditorialHeading as="h1" size="h1" text={title} accent={hero?.emphasis} className="mt-4" />

          <div className="mt-10 space-y-6 border-t border-[var(--lh-border)] pt-8 text-[1.0625rem] leading-[1.75] text-[var(--lh-text-muted)]">
            {hero?.description ? (
              <p>{hero.description}</p>
            ) : (
              <>
                <p>{policies.deposit}</p>
                <p>Confirmed cancellation rules are agreed when a stay is confirmed.</p>
              </>
            )}
            {clauses.map((clause, idx) => (
              <section key={clause.id} className="border-t border-[var(--lh-border)] pt-6">
                {clause.title ? (
                  <h2 className="text-lg font-medium text-[var(--lh-ink)]">
                    {clause.badge || String(idx + 1).padStart(2, "0")} · {clause.title}
                  </h2>
                ) : null}
                {clause.description ? <p className="mt-2">{clause.description}</p> : null}
              </section>
            ))}
            <p className="border-t border-[var(--lh-border)] pt-6 text-sm">
              <Link href="/booking" className="font-medium text-[var(--lh-ink)] underline underline-offset-4">
                Booking enquiry
              </Link>{" "}
              ·{" "}
              <Link href="/contact" className="font-medium text-[var(--lh-ink)] underline underline-offset-4">
                Contact
              </Link>
            </p>
          </div>
        </div>
      </PublicContainer>
    </article>
  );
}
