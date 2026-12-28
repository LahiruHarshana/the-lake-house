import type { Metadata } from "next";
import Link from "next/link";
import { EnquiryForm } from "@/components/public/enquiry-form";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import {
  EditorialHeading,
  GlassPanel,
  PrimaryButton,
  PublicContainer,
  SectionLabel,
  SoftParallax,
} from "@/components/public/openbrief";
import styles from "@/components/public/creative-04/creative-public.module.css";
import { localPhotographs } from "@/content/property";
import { createPublicMetadata } from "@/lib/public-metadata";
import { resolvePublicPage, sectionByKey } from "@/server/services/public-page-service";
import { getPublicSiteSettings } from "@/server/services/settings-service";

export const metadata: Metadata = createPublicMetadata({
  title: "Contact",
  description: "Contact The Lake House Koggala by phone, email, or enquiry form.",
  path: "/contact",
});

export default async function ContactPage() {
  const [pageResolution, settings] = await Promise.all([
    resolvePublicPage("contact"),
    getPublicSiteSettings(),
  ]);
  const hero = pageResolution.kind === "published" ? sectionByKey(pageResolution.sections, "hero") : null;
  const title = hero?.heading ?? "We are here to help you plan.";
  const eyebrow = hero?.eyebrow ?? "Contact";
  const description =
    hero?.description ??
    `${settings.address}. Submitting the form saves an enquiry when the database is configured. You can also call or email directly.`;

  return (
    <div className="bg-[var(--lh-background)] text-[var(--lh-ink)]">
      {/* Section A: Two-Column Editorial Contact & Form */}
      <section className="pt-[calc(env(safe-area-inset-top,0px)+104px)] pb-14 md:pb-20">
        <PublicContainer>
          <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:items-start lg:gap-16">
            <div>
              <SectionLabel dot className="text-[var(--lh-text-muted)]">
                {eyebrow}
              </SectionLabel>
              <EditorialHeading as="h1" size="h1" text={title} className="mt-4" />
              <p className="mt-6 max-w-md text-base leading-relaxed text-[var(--lh-text-muted)] md:text-lg">
                {description}
              </p>

              <div className="mt-10 space-y-6 border-t border-[var(--lh-border)] pt-8">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
                    Email
                  </p>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="mt-1 inline-block text-lg font-medium text-[var(--lh-ink)] hover:opacity-75"
                  >
                    {settings.contactEmail}
                  </a>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {settings.phones.map((phone) => (
                    <div key={phone.href}>
                      <p className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
                        {phone.label}
                      </p>
                      <a
                        href={phone.href}
                        className="mt-1 inline-block text-base font-medium text-[var(--lh-ink)] hover:opacity-75"
                      >
                        {phone.display}
                      </a>
                    </div>
                  ))}
                </div>

                {settings.socialLinks.length > 0 ? (
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
                      Social
                    </p>
                    <div className="mt-2 flex flex-wrap gap-3">
                      {settings.socialLinks.map((item) => (
                        <a
                          key={item.href}
                          href={item.href}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full border border-[var(--lh-border)] px-4 py-1.5 text-sm font-medium text-[var(--lh-ink)] transition hover:bg-[var(--lh-surface-soft)]"
                        >
                          {item.label}
                        </a>
                      ))}
                    </div>
                  </div>
                ) : null}

                <p className="text-sm text-[var(--lh-text-muted)]">
                  For dates and room preferences, use the{" "}
                  <Link href="/booking" className="font-medium text-[var(--lh-ink)] underline underline-offset-4">
                    booking request
                  </Link>{" "}
                  form.
                </p>
              </div>
            </div>

            <div className={`${styles.formPanel} rounded-[var(--lh-radius-media)] bg-[var(--lh-surface)] p-6 shadow-sm ring-1 ring-[var(--lh-border)] md:p-10`}>
              <SectionLabel number="01" dot className="text-[var(--lh-text-muted)]">
                Send a message
              </SectionLabel>
              <div className="mt-6">
                <EnquiryForm type="GENERAL" />
              </div>
            </div>
          </div>
        </PublicContainer>
      </section>

      {/* Section B: Expansive Location Photography & Glass Panel */}
      <section className="pb-16 md:pb-24">
        <PublicContainer>
          <div className="relative flex min-h-[clamp(22rem,46vw,34rem)] items-end overflow-hidden rounded-[var(--lh-radius-media)] bg-[var(--lh-forest-dark)]">
            <SoftParallax distance={18} className="absolute inset-[-4%]">
              <PropertyImage
                photo={localPhotographs.entrance}
                sizes="100vw"
                className="object-cover"
                loading="lazy"
              />
            </SoftParallax>
            <div
              className="pointer-events-none absolute inset-0 z-[1]"
              style={{
                background:
                  "linear-gradient(to top, rgba(11,17,14,0.78) 0%, rgba(15,30,23,0.28) 60%, transparent 100%)",
              }}
            />
            <div className="relative z-[2] w-full p-6 md:p-10">
              <GlassPanel className="max-w-md p-6 md:p-8">
                <SectionLabel dot className="text-[rgba(255,255,255,0.78)]">
                  Address
                </SectionLabel>
                <p className="mt-3 text-base leading-relaxed text-white/90">
                  {settings.address}
                </p>
                <div className="mt-5">
                  <PrimaryButton href={settings.mapsUrl} variant="lime">
                    Get Directions
                  </PrimaryButton>
                </div>
              </GlassPanel>
            </div>
          </div>
        </PublicContainer>
      </section>
    </div>
  );
}
