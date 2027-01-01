"use client";

import { useRef } from "react";
import { localPhotographs, propertyProfile } from "@/content/property";
import { buildPublicSiteSettingsDto, type PublicSiteSettingsDto } from "@/lib/public-site-settings";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { useScopedGsap } from "@/components/public/home/cinematic-sections/motion/use-scoped-gsap";
import { EditorialHeading, PrimaryButton } from "@/components/public/openbrief";
import { useAboutReducedMotion } from "./about-motion";
import styles from "./about.module.css";

const defaultSettings = buildPublicSiteSettingsDto(null, null);

export function AboutLocation({
  eyebrow = "(06) The Location",
  heading = "Koggala Lake, Habaraduwa.",
  emphasis,
  description = propertyProfile.support,
  ctaLabel = "Get Directions",
  ctaHref,
  photoOverride,
  settings = defaultSettings,
}: {
  eyebrow?: string;
  heading?: string;
  emphasis?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  photoOverride?: { url: string; alt: string };
  settings?: PublicSiteSettingsDto;
} = {}) {
  const directionsHref = ctaHref || settings.mapsUrl || propertyProfile.mapHref;
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useAboutReducedMotion();
  const photo = photoOverride
    ? { ...localPhotographs.jetty, src: photoOverride.url, alt: photoOverride.alt || localPhotographs.jetty.alt }
    : localPhotographs.jetty;

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const mm = gsap.matchMedia();
      const media = root.querySelector<HTMLElement>("[data-loc-media]");
      const panel = root.querySelector<HTMLElement>("[data-loc-panel]");

      mm.add("(min-width: 1024px)", () => {
        if (media) {
          gsap.fromTo(
            media,
            { y: -16 },
            {
              y: 16,
              ease: "none",
              scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        }
        if (panel) {
          gsap.fromTo(
            panel,
            { y: 24 },
            {
              y: 0,
              ease: "none",
              scrollTrigger: { trigger: root, start: "top 85%", end: "top 40%", scrub: true },
            },
          );
        }
      });
    },
    [],
  );

  return (
    <section ref={rootRef} className={styles.locationSection} aria-labelledby="about-location-heading">
      <div className={styles.shell}>
        <div className={styles.locationGrid}>
          <div className={styles.locationMedia}>
            <div className={styles.locationMediaInner} data-loc-media="">
              <PropertyImage
                photo={photo}
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="object-cover"
                loading="lazy"
              />
            </div>
          </div>

          <div className={styles.locationPanel} data-loc-panel="">
            <div>
              <p className={styles.label}>
                <span className={styles.limeDot} aria-hidden="true" />
                <span>{eyebrow}</span>
              </p>
              <EditorialHeading
                as="h2"
                id="about-location-heading"
                size="h3"
                text={heading}
                accent={emphasis}
                className="mt-4"
              />
              <p className="mt-4 text-[0.98rem] leading-relaxed text-[var(--lh-text-muted)]">
                {description}
              </p>
            </div>

            <div className="border-t border-[var(--lh-border)] pt-5">
              <p className="whitespace-pre-line text-sm font-medium text-[var(--lh-ink)]">
                {settings.address}
              </p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-[var(--lh-text-muted)]">
                {settings.phones.map((phone) => (
                  <a key={phone.href} href={phone.href} className="hover:text-[var(--lh-ink)]">
                    {phone.display} ({phone.label})
                  </a>
                ))}
                <a href={`mailto:${settings.contactEmail}`} className="hover:text-[var(--lh-ink)]">
                  {settings.contactEmail}
                </a>
              </div>
              <div className="mt-6">
                <PrimaryButton href={directionsHref} variant="dark">
                  {ctaLabel}
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
