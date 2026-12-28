"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import type { PropertyPhotograph } from "@/content/property";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import {
  EditorialHeading,
  MediaBadge,
  PrimaryButton,
  PublicContainer,
  SectionLabel,
} from "@/components/public/openbrief";
import { useSmoothScroll } from "@/components/public/motion/use-smooth-scroll";
import { cn } from "@/lib/cn";
import { cinematicPhotos } from "../shared/media-plan";
import { useReducedMotion } from "../motion/use-reduced-motion";
import { useScopedGsap } from "../motion/use-scoped-gsap";
import styles from "./gallery.module.css";

type GalleryPhoto = PropertyPhotograph | { src: string; alt: string; caption: string; category?: string };

const shapes = [
  styles.portrait,
  styles.landscape,
  styles.square,
  styles.wide,
  styles.portrait,
  styles.landscape,
  styles.square,
  styles.wide,
];

export function GallerySection({
  home = defaultHomeSections,
  photographs,
}: {
  home?: HomeSectionsContent;
  photographs?: GalleryPhoto[];
}) {
  const photos = (photographs && photographs.length > 0 ? photographs : cinematicPhotos.gallery).slice(0, 8);
  const columns = [
    photos.filter((_, i) => i % 3 === 0),
    photos.filter((_, i) => i % 3 === 1),
    photos.filter((_, i) => i % 3 === 2),
  ];
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState<GalleryPhoto | null>(null);
  const titleId = useId();
  const { pause, resume } = useSmoothScroll();

  useScopedGsap(
    rootRef,
    !reduced && !active,
    ({ gsap, root }) => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px)", () => {
        const cols = root.querySelectorAll<HTMLElement>("[data-gallery-col]");
        const ranges = [42, 20, 64];
        cols.forEach((col, index) => {
          gsap.fromTo(
            col,
            { y: ranges[index] ?? 32 },
            {
              y: -(ranges[index] ?? 32),
              ease: "none",
              scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.65 },
            },
          );
        });
        root.querySelectorAll<HTMLElement>("[data-gallery-cell]").forEach((cell) => {
          gsap.fromTo(
            cell,
            { clipPath: "inset(10% 0% 0% 0% round 24px)" },
            {
              clipPath: "inset(0% 0% 0% 0% round 24px)",
              ease: "none",
              scrollTrigger: { trigger: cell, start: "top 92%", end: "top 64%", scrub: 0.45 },
            },
          );
        });
      });
    },
    [active, photos.length],
  );

  useEffect(() => {
    if (!active) return;
    pause();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      resume();
      window.removeEventListener("keydown", onKey);
    };
  }, [active, pause, resume]);

  return (
    <section
      ref={rootRef}
      className={styles.gallery}
      data-journey-section="gallery"
      aria-labelledby="gallery-heading"
    >
      <PublicContainer>
        <div className={styles.header}>
          <div>
            <SectionLabel number="07" dot className="text-[var(--lh-text-muted)]">
              {home.gallery.eyebrow}
            </SectionLabel>
            <EditorialHeading
              as="h2"
              id="gallery-heading"
              size="h2"
              text={home.gallery.heading}
              className="mt-4 max-w-[15ch] text-[var(--lh-text)]"
            />
          </div>
          <PrimaryButton href="/gallery" variant="dark">
            View Full Gallery
          </PrimaryButton>
        </div>

        <div className={styles.grid}>
          {columns.map((column, colIndex) => (
            <div key={colIndex} className={styles.column} data-gallery-col="">
              {column.map((photo, index) => {
                const shapeClass = shapes[(colIndex + index * 3) % shapes.length] ?? styles.portrait;
                return (
                  <button
                    key={photo.src}
                    type="button"
                    data-gallery-cell=""
                    className={cn(styles.cell, shapeClass)}
                    onClick={() => setActive(photo)}
                    aria-label={`Open photograph: ${photo.caption}`}
                  >
                    <PropertyImage
                      photo={photo as PropertyPhotograph}
                      sizes="(min-width: 1024px) 30vw, 48vw"
                      className="object-cover"
                    />
                    <span className={styles.cellOverlay} />
                    <span className={styles.cellMeta}>
                      {photo.category ? <MediaBadge>{photo.category}</MediaBadge> : null}
                      <span className={styles.cellCaption}>{photo.caption}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </PublicContainer>

      {active ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          data-lenis-prevent=""
          className={styles.lightbox}
          onClick={() => setActive(null)}
        >
          <div className={styles.lightboxInner} onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className={styles.lightboxClose}
              onClick={() => setActive(null)}
              aria-label="Close photograph"
            >
              <X size={20} />
            </button>
            <div className={styles.lightboxMedia}>
              <Image
                src={active.src}
                alt={active.alt}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>
            <p id={titleId} className={styles.lightboxCaption}>
              {active.caption}
            </p>
          </div>
        </div>
      ) : null}
    </section>
  );
}
