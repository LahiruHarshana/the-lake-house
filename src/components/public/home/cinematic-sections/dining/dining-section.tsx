"use client";

import { ArrowUpRight } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { EditorialHeading, PublicContainer } from "@/components/public/openbrief";
import { splitParagraphs } from "@/lib/text";
import type { PublishedDiningContent } from "@/server/services/dining-admin-service";
import { cinematicPhotos } from "../shared/media-plan";
import {
  CinematicReveal,
  CinematicSheen,
  EASE_CINEMATIC,
  useCinematicReducedMotion,
} from "../motion/cinematic-motion";
import styles from "./dining.module.css";

const DINING_INTERVAL_MS = 4500;
const CULINARY_PILLS = ["Fresh Coastal Catch", "Garden-Picked Herbs", "Private Chef"] as const;

const KEN_BURNS_VARIANTS = [
  {
    from: { scale: 1.02, x: "-1.2%", y: "0%" },
    to: { scale: 1.09, x: "1.2%", y: "-1%" },
  },
  {
    from: { scale: 1.09, x: "1.2%", y: "-1%" },
    to: { scale: 1.02, x: "-1.2%", y: "1%" },
  },
  {
    from: { scale: 1.02, x: "0%", y: "1.2%" },
    to: { scale: 1.09, x: "-1%", y: "-1.2%" },
  },
] as const;

export function DiningSection({
  home = defaultHomeSections,
  dining,
}: {
  home?: HomeSectionsContent;
  dining?: PublishedDiningContent | null;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const reduced = useCinematicReducedMotion();
  const [slideIndex, setSlideIndex] = useState(0);

  const leadPhoto = dining?.coverImage
    ? {
        src: dining.coverImage.src,
        alt: dining.coverImage.alt,
        caption: dining.coverImage.caption || "Lakeside dining",
        category: "Pool" as const,
      }
    : cinematicPhotos.dining;

  const slides = [
    leadPhoto,
    cinematicPhotos.gallery[6] ?? cinematicPhotos.welcome,
    cinematicPhotos.location,
  ];
  const activeIndex = slideIndex % slides.length;
  const activePhoto = slides[activeIndex] ?? leadPhoto;
  const kenBurns = KEN_BURNS_VARIANTS[activeIndex % KEN_BURNS_VARIANTS.length]!;

  useEffect(() => {
    if (reduced || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, DINING_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [reduced, slides.length]);

  const { scrollYProgress } = useScroll({
    target: mediaRef,
    offset: ["start end", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 85,
    damping: 26,
    mass: 0.45,
  });
  const parallaxY = useTransform(
    smoothScroll,
    [0, 1],
    reduced ? ["0%", "0%"] : ["-4%", "4%"],
  );

  const heading = dining?.title || home.dining.heading;
  const body = dining?.description || home.dining.body;
  const paragraphs = splitParagraphs(body);
  const ctaLabel = dining?.enquiryCtaLabel || "Explore Dining";
  const ctaHref = dining?.enquiryCtaHref || "/dining";

  return (
    <section
      ref={rootRef}
      className={styles.dining}
      data-journey-section="dining"
      aria-labelledby="dining-heading"
    >
      <PublicContainer>
        <div className="mx-auto grid max-w-[1320px] overflow-hidden rounded-2xl bg-[#9FC3B2]/25 ring-1 ring-[#022E24]/10 shadow-[0_28px_70px_-20px_rgba(2,46,36,0.2)] md:rounded-[28px] lg:grid-cols-12">
          {/* Left 50%: Editorial Sage Mist Panel — Glides in from Left */}
          <CinematicReveal
            direction="left"
            reduced={reduced}
            amount={0.25}
            className="flex flex-col justify-center p-8 text-[#022E24] sm:p-12 lg:col-span-6 lg:p-14 xl:p-16"
          >
            <div className="mb-4 flex items-center gap-2.5">
              <span
                className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#4F8F75]"
                aria-hidden="true"
              />
              <span className="font-[family-name:var(--font-public-body)] text-[0.68rem] font-medium uppercase tracking-[0.22em] text-[#4F8F75]">
                Culinary &amp; Lakeside Dining
              </span>
            </div>

            <EditorialHeading
              as="h2"
              id="dining-heading"
              size="h2"
              text={heading}
              className="uppercase tracking-[0.03em] text-[#022E24]"
            />

            {paragraphs.length > 0 ? (
              <div className="mt-6 space-y-3">
                {paragraphs.map((paragraph, index) => (
                  <p
                    key={index}
                    className="whitespace-pre-line font-[family-name:var(--font-public-body)] text-base leading-[1.72] text-[#1F4D3A] md:text-[1.0625rem]"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : null}

            {/* Staggered Culinary Highlight Pills */}
            <div className="mt-6 flex flex-wrap gap-2">
              {CULINARY_PILLS.map((pill, idx) => (
                <motion.span
                  key={pill}
                  initial={reduced ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{
                    duration: 0.55,
                    delay: reduced ? 0 : 0.2 + idx * 0.08,
                    ease: EASE_CINEMATIC,
                  }}
                  className="rounded-full border border-[#4F8F75]/35 bg-[#E7F1EC]/75 px-3.5 py-1 font-[family-name:var(--font-public-body)] text-[0.68rem] font-medium uppercase tracking-[0.12em] text-[#022E24]"
                >
                  {pill}
                </motion.span>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href={ctaHref}
                className="group inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-full bg-[#022E24] px-7 py-3 font-[family-name:var(--font-public-body)] text-xs font-medium uppercase tracking-[0.14em] !text-[#E7F1EC] shadow-[0_8px_24px_rgba(2,46,36,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1F4D3A]"
              >
                <span>{ctaLabel}</span>
                <ArrowUpRight
                  size={15}
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </div>

            <p className="mt-6 text-xs italic text-[#1F4D3A]/80">
              *Menus are prepared fresh to order for in-house guests.
            </p>
          </CinematicReveal>

          {/* Right 50%: Auto-Animated Dining Showcase with Horizontal Curtain Reveal */}
          <motion.div
            ref={mediaRef}
            initial={
              reduced
                ? false
                : { opacity: 0, clipPath: "inset(0% 0% 0% 100%)", scale: 1.03 }
            }
            whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
            viewport={{ once: true, amount: 0.22 }}
            transition={{ duration: 1.05, delay: 0.1, ease: EASE_CINEMATIC }}
            className="relative min-h-[340px] w-full overflow-hidden bg-[#022E24]/10 lg:col-span-6 lg:min-h-[520px]"
            data-dining-mask=""
          >
            <motion.div
              style={{ y: parallaxY }}
              className="absolute inset-[-5%] h-[110%] w-[110%] will-change-transform"
              data-dining-image=""
            >
              <AnimatePresence mode="sync" initial={false}>
                <motion.div
                  key={`${activePhoto.src}-${activeIndex}`}
                  initial={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, filter: "blur(6px)" }
                  }
                  animate={
                    reduced
                      ? { opacity: 1 }
                      : { opacity: 1, filter: "blur(0px)" }
                  }
                  exit={
                    reduced
                      ? { opacity: 0 }
                      : { opacity: 0, filter: "blur(4px)" }
                  }
                  transition={{
                    opacity: { duration: 1.05, ease: EASE_CINEMATIC },
                    filter: { duration: 1, ease: EASE_CINEMATIC },
                  }}
                  className="absolute inset-0 h-full w-full overflow-hidden"
                >
                  <motion.div
                    initial={reduced ? false : kenBurns.from}
                    animate={reduced ? undefined : kenBurns.to}
                    transition={{
                      duration: DINING_INTERVAL_MS / 1000 + 1,
                      ease: "linear",
                    }}
                    className="relative h-full w-full will-change-transform"
                  >
                    <PropertyImage
                      photo={activePhoto}
                      sizes="(min-width: 1024px) 48vw, 100vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </motion.div>

            {/* Ambient Light Sweep */}
            <CinematicSheen triggerKey={`dining-${activeIndex}`} reduced={reduced} />

            {/* Subtle Bottom Scrim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1/3 bg-gradient-to-t from-[#022E24]/70 via-[#022E24]/20 to-transparent"
            />

            {/* Floating Glass Caption & Dots */}
            <div className="absolute inset-x-4 bottom-4 z-20 flex items-center justify-between gap-3 rounded-full border border-[#E7F1EC]/20 bg-[#022E24]/45 px-4 py-2 backdrop-blur-md sm:inset-x-6 sm:bottom-6">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={`dining-cap-${activeIndex}`}
                  initial={reduced ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -5 }}
                  transition={{ duration: 0.35, ease: EASE_CINEMATIC }}
                  className="truncate font-[family-name:var(--font-public-body)] text-[0.68rem] font-medium uppercase tracking-[0.14em] text-[#E7F1EC]"
                >
                  {activePhoto.caption || "Freshly prepared daily"}
                </motion.span>
              </AnimatePresence>

              <div className="flex shrink-0 items-center gap-1.5">
                {slides.map((slide, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={`${slide.src}-${idx}`}
                      type="button"
                      aria-label={`View dining scene ${idx + 1}`}
                      onClick={() => setSlideIndex(idx)}
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        isActive
                          ? "w-6 bg-[#E7F1EC]"
                          : "w-1.5 bg-[#E7F1EC]/40 hover:bg-[#E7F1EC]/75"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </PublicContainer>
    </section>
  );
}
