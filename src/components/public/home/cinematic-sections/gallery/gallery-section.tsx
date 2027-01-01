"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, Pause, Play, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { PropertyPhotograph } from "@/content/property";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import {
  EditorialHeading,
  PublicContainer,
  SectionLabel,
} from "@/components/public/openbrief";
import { useSmoothScroll } from "@/components/public/motion/use-smooth-scroll";
import { cinematicPhotos } from "../shared/media-plan";
import {
  CinematicReveal,
  EASE_CINEMATIC,
  useCinematicReducedMotion,
} from "../motion/cinematic-motion";
import styles from "./gallery.module.css";

type GalleryPhoto =
  | PropertyPhotograph
  | { src: string; alt: string; caption: string; category?: string };

export function GallerySection({
  home = defaultHomeSections,
  photographs,
}: {
  home?: HomeSectionsContent;
  photographs?: GalleryPhoto[];
}) {
  const photos = (
    photographs && photographs.length > 0 ? photographs : cinematicPhotos.gallery
  ).slice(0, 10);

  const rootRef = useRef<HTMLElement>(null);
  const reduced = useCinematicReducedMotion();
  const [isPaused, setIsPaused] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const titleId = useId();
  const { pause, resume } = useSmoothScroll();

  // Split photos into two balanced rows for opposite-direction infinite filmstrips
  const splitIdx = Math.ceil(photos.length / 2);
  const rowOneBase = photos.slice(0, splitIdx);
  const rowTwoBase = photos.slice(splitIdx).length > 0 ? photos.slice(splitIdx) : rowOneBase;

  // Ensure each row has enough items before duplicating for a seamless 50% loop
  const rowOneItems = rowOneBase.length < 3 ? [...rowOneBase, ...rowOneBase] : rowOneBase;
  const rowTwoItems = rowTwoBase.length < 3 ? [...rowTwoBase, ...rowTwoBase] : rowTwoBase;

  const activePhoto = activeIndex !== null ? photos[activeIndex] ?? null : null;

  useEffect(() => {
    if (activeIndex === null) return;
    pause();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight") {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
      }
      if (event.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length,
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      resume();
      window.removeEventListener("keydown", onKey);
    };
  }, [activeIndex, pause, resume, photos.length]);

  const openPhoto = (photo: GalleryPhoto) => {
    const idx = photos.findIndex((p) => p.src === photo.src);
    setActiveIndex(idx >= 0 ? idx : 0);
  };

  return (
    <section
      ref={rootRef}
      className={styles.gallery}
      data-journey-section="gallery"
      aria-labelledby="gallery-heading"
    >
      <PublicContainer>
        {/* Editorial Header — Side-to-Side Entrance */}
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-end justify-between gap-6">
          <CinematicReveal direction="left" reduced={reduced} amount={0.3}>
            <SectionLabel number="07" dot className="text-[#4F8F75]">
              {home.gallery.eyebrow}
            </SectionLabel>
            <EditorialHeading
              as="h2"
              id="gallery-heading"
              size="h2"
              text={home.gallery.heading}
              className="mt-4 max-w-[16ch] text-[#022E24]"
            />
          </CinematicReveal>

          <CinematicReveal
            direction="right"
            delay={0.1}
            reduced={reduced}
            amount={0.3}
            className="flex items-center gap-3"
          >
            {!reduced && (
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? "Resume gallery motion" : "Pause gallery motion"}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#022E24]/20 text-[#022E24] transition-colors hover:bg-[#022E24] hover:text-[#E7F1EC]"
              >
                {isPaused ? (
                  <Play size={14} aria-hidden="true" className="translate-x-[0.5px]" />
                ) : (
                  <Pause size={14} aria-hidden="true" />
                )}
              </button>
            )}

            <Link
              href="/gallery"
              className="group inline-flex min-h-[46px] items-center gap-2.5 rounded-full bg-[#022E24] px-6 py-2.5 font-[family-name:var(--font-public-body)] text-xs font-medium uppercase tracking-[0.14em] !text-[#E7F1EC] shadow-[0_8px_24px_rgba(2,46,36,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1F4D3A]"
            >
              <span>View Full Gallery</span>
              <ArrowUpRight
                size={15}
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </CinematicReveal>
        </div>
      </PublicContainer>

      {/* Dual-Track Smooth Infinite Filmstrip Marquee (or Static Grid for Reduced Motion) */}
      {reduced ? (
        <PublicContainer>
          <div className="mx-auto mt-10 grid max-w-[1320px] gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {photos.map((photo, idx) => (
              <GalleryCard
                key={`${photo.src}-${idx}`}
                photo={photo}
                aspectClass="aspect-[4/3] w-full"
                onClick={() => openPhoto(photo)}
              />
            ))}
          </div>
        </PublicContainer>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.9, ease: EASE_CINEMATIC }}
          className={`${styles.marqueeMask} mt-10 flex flex-col gap-5 sm:mt-12 sm:gap-6`}
        >
          {/* Row 1: Smooth Left-Gliding Panoramic Track */}
          <div
            className={`${styles.trackLeft} ${isPaused ? styles.trackPaused : ""} gap-4 sm:gap-5`}
          >
            {[...rowOneItems, ...rowOneItems].map((photo, idx) => (
              <GalleryCard
                key={`r1-${photo.src}-${idx}`}
                photo={photo}
                aspectClass="aspect-[16/10] w-[290px] sm:w-[390px] lg:w-[460px]"
                onClick={() => openPhoto(photo)}
              />
            ))}
          </div>

          {/* Row 2: Smooth Right-Gliding Editorial Track */}
          <div
            className={`${styles.trackRight} ${isPaused ? styles.trackPaused : ""} gap-4 sm:gap-5`}
          >
            {[...rowTwoItems, ...rowTwoItems].map((photo, idx) => (
              <GalleryCard
                key={`r2-${photo.src}-${idx}`}
                photo={photo}
                aspectClass="aspect-[4/3] w-[250px] sm:w-[320px] lg:w-[370px]"
                onClick={() => openPhoto(photo)}
              />
            ))}
          </div>
        </motion.div>
      )}

      {/* Animated Glassmorphic Lightbox */}
      <AnimatePresence>
        {activePhoto && activeIndex !== null ? (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            data-lenis-prevent=""
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE_CINEMATIC }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#022E24]/90 p-4 backdrop-blur-lg sm:p-8"
            onClick={() => setActiveIndex(null)}
          >
            <motion.div
              initial={reduced ? false : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.35, ease: EASE_CINEMATIC }}
              className="relative flex w-full max-w-5xl flex-col gap-4"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <span className="font-[family-name:var(--font-public-body)] text-xs font-medium tabular-nums tracking-[0.16em] text-[#9FC3B2]">
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(photos.length).padStart(2, "0")}
                </span>

                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  aria-label="Close photograph"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E7F1EC]/25 bg-[#E7F1EC]/10 text-[#E7F1EC] transition-colors hover:bg-[#E7F1EC] hover:text-[#022E24]"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="relative h-[65vh] w-full overflow-hidden rounded-2xl bg-[#022E24]/40 sm:h-[72vh]">
                <Image
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  fill
                  sizes="90vw"
                  className="object-contain"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <p
                  id={titleId}
                  className="font-[family-name:var(--font-public-body)] text-sm text-[#E7F1EC]/90"
                >
                  {activePhoto.caption}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((activeIndex - 1 + photos.length) % photos.length)
                    }
                    aria-label="Previous photograph"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E7F1EC]/25 bg-[#E7F1EC]/10 text-[#E7F1EC] transition-colors hover:bg-[#E7F1EC] hover:text-[#022E24]"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((activeIndex + 1) % photos.length)}
                    aria-label="Next photograph"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E7F1EC]/25 bg-[#E7F1EC]/10 text-[#E7F1EC] transition-colors hover:bg-[#E7F1EC] hover:text-[#022E24]"
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}

function GalleryCard({
  photo,
  aspectClass,
  onClick,
}: {
  photo: GalleryPhoto;
  aspectClass: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open photograph: ${photo.caption}`}
      className={`group relative shrink-0 overflow-hidden rounded-2xl bg-[#022E24]/10 text-left ring-1 ring-[#022E24]/10 shadow-[0_18px_45px_-16px_rgba(2,46,36,0.18)] transition-shadow duration-500 hover:shadow-[0_26px_60px_-16px_rgba(2,46,36,0.28)] md:rounded-[22px] ${aspectClass}`}
    >
      <PropertyImage
        photo={photo as PropertyPhotograph}
        sizes="(min-width: 1024px) 34vw, 60vw"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        loading="lazy"
      />

      {/* Subtle Bottom Scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#022E24]/80 via-[#022E24]/20 to-transparent opacity-85 transition-opacity duration-500 group-hover:opacity-100"
      />

      {/* Top-Right Expand Pill on Hover */}
      <span
        aria-hidden="true"
        className="absolute right-3.5 top-3.5 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E7F1EC]/30 bg-[#022E24]/45 text-[#E7F1EC] opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100"
      >
        <Expand size={13} />
      </span>

      {/* Bottom Frosted Caption */}
      <div className="absolute inset-x-3.5 bottom-3.5 z-10 flex items-center justify-between gap-2">
        <div className="min-w-0">
          {photo.category ? (
            <span className="mb-1 inline-block rounded-full border border-[#E7F1EC]/25 bg-[#E7F1EC]/15 px-2.5 py-0.5 font-[family-name:var(--font-public-body)] text-[0.6rem] font-medium uppercase tracking-[0.16em] text-[#E7F1EC] backdrop-blur-sm">
              {photo.category}
            </span>
          ) : null}
          <p className="truncate font-[family-name:var(--font-public-display)] text-base font-medium text-[#E7F1EC] sm:text-lg">
            {photo.caption}
          </p>
        </div>
      </div>
    </button>
  );
}
