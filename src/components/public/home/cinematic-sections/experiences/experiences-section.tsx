"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { onPropertyExperiences } from "@/content/property";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { EditorialHeading, PublicContainer } from "@/components/public/openbrief";
import {
  CinematicReveal,
  CinematicSheen,
  EASE_CINEMATIC,
  useCinematicReducedMotion,
} from "../motion/cinematic-motion";
import styles from "./experiences.module.css";

export type HomeExperience = {
  title: string;
  text: string;
  href?: string;
  image: { src: string; alt: string; caption?: string };
};

const AUTOPLAY_INTERVAL_MS = 4200;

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

const fallbackExperiences: HomeExperience[] = onPropertyExperiences.map((item) => ({
  title: item.title,
  text: item.text,
  href: "/experiences",
  image: item.image,
}));

export function ExperiencesSection({
  home = defaultHomeSections,
  experiences = fallbackExperiences,
}: {
  home?: HomeSectionsContent;
  experiences?: HomeExperience[];
}) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useCinematicReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  const isPaused = isHovered || userPaused;
  const items = experiences.length > 0 ? experiences : fallbackExperiences;
  const hasMultiple = items.length > 1;
  const safeIndex = activeIndex % items.length;
  const active = items[safeIndex] ?? items[0]!;
  const kenBurns = KEN_BURNS_VARIANTS[safeIndex % KEN_BURNS_VARIANTS.length]!;

  // Continuous auto-advance when multiple experiences exist
  useEffect(() => {
    if (reduced || isPaused || !hasMultiple) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [reduced, isPaused, hasMultiple, items.length]);

  const prev = () => setActiveIndex((i) => (i - 1 + items.length) % items.length);
  const next = () => setActiveIndex((i) => (i + 1) % items.length);

  return (
    <section
      ref={rootRef}
      className={styles.experiences}
      data-journey-section="experiences"
      aria-labelledby="experiences-heading"
    >
      <PublicContainer>
        <div className="mx-auto max-w-[1320px]">
          {/* Centered Editorial Header — Top-Down Reveal */}
          <CinematicReveal
            direction="down"
            reduced={reduced}
            amount={0.35}
            className="flex flex-col items-center text-center"
          >
            <span className="mb-3 font-[family-name:var(--font-public-body)] text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[#4F8F75]">
              Curated Experiences
            </span>
            <EditorialHeading
              as="h2"
              id="experiences-heading"
              size="h2"
              text={home.experiences.heading}
              className="uppercase tracking-[0.04em] text-[#022E24]"
            />
            <motion.span
              initial={reduced ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.9, delay: 0.2, ease: EASE_CINEMATIC }}
              className="mt-4 block h-px w-14 origin-center bg-[#4F8F75]"
              aria-hidden="true"
            />
          </CinematicReveal>

          {/* Main Showcase Grid */}
          <div
            data-exp-showcase=""
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onFocusCapture={() => setIsHovered(true)}
            onBlurCapture={() => setIsHovered(false)}
            className={
              hasMultiple
                ? "mt-11 grid items-stretch gap-6 lg:grid-cols-12 lg:gap-8"
                : "mt-11"
            }
          >
            {/* Left Selector Rail — Slides in from Left */}
            {hasMultiple && (
              <CinematicReveal
                direction="left"
                reduced={reduced}
                amount={0.2}
                className="flex flex-col justify-between gap-4 lg:col-span-4"
              >
                <div className="flex flex-col gap-3">
                  {items.map((item, idx) => {
                    const isActive = idx === safeIndex;
                    const num = String(idx + 1).padStart(2, "0");
                    return (
                      <button
                        key={`${item.title}-${idx}`}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-500 ${
                          isActive
                            ? "border-[#4F8F75] bg-[#022E24] text-[#E7F1EC] shadow-[0_18px_40px_-14px_rgba(2,46,36,0.28)]"
                            : "border-[#9FC3B2]/60 bg-[#E7F1EC] text-[#022E24] hover:border-[#4F8F75] hover:bg-[#9FC3B2]/20"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className={`font-[family-name:var(--font-public-display)] text-lg font-medium ${
                              isActive ? "text-[#9FC3B2]" : "text-[#4F8F75]"
                            }`}
                          >
                            {num}
                          </span>
                          <ArrowUpRight
                            size={15}
                            aria-hidden="true"
                            className={`transition-transform duration-300 ${
                              isActive
                                ? "translate-x-0.5 -translate-y-0.5 text-[#E7F1EC]"
                                : "text-[#4F8F75] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            }`}
                          />
                        </div>
                        <h3 className="mt-1.5 font-[family-name:var(--font-public-display)] text-lg font-medium uppercase tracking-[0.02em]">
                          {item.title}
                        </h3>
                        <p
                          className={`mt-1 line-clamp-2 text-xs leading-relaxed ${
                            isActive ? "text-[#E7F1EC]/80" : "text-[#1F4D3A]/80"
                          }`}
                        >
                          {item.text}
                        </p>

                        {/* Active Item Auto-Progress Bar */}
                        {isActive && (
                          <div className="mt-3 h-[2px] w-full overflow-hidden rounded-full bg-[#E7F1EC]/20">
                            <motion.div
                              key={`exp-bar-${safeIndex}-${isPaused}`}
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{
                                duration:
                                  isPaused || reduced ? 0.25 : AUTOPLAY_INTERVAL_MS / 1000,
                                ease: "linear",
                              }}
                              style={{ transformOrigin: "left" }}
                              className="h-full w-full rounded-full bg-[#9FC3B2]"
                            />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Controls Bar */}
                <div className="flex items-center justify-between pt-2">
                  <span className="font-[family-name:var(--font-public-body)] text-xs font-medium tabular-nums tracking-[0.14em] text-[#4F8F75]">
                    {String(safeIndex + 1).padStart(2, "0")} /{" "}
                    {String(items.length).padStart(2, "0")}
                  </span>
                  <div className="flex items-center gap-2">
                    {!reduced && (
                      <button
                        type="button"
                        onClick={() => setUserPaused((p) => !p)}
                        aria-label={userPaused ? "Resume experiences" : "Pause experiences"}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#4F8F75]/50 text-[#022E24] transition-colors hover:bg-[#022E24] hover:text-[#E7F1EC]"
                      >
                        {userPaused ? (
                          <Play size={13} aria-hidden="true" className="translate-x-[0.5px]" />
                        ) : (
                          <Pause size={13} aria-hidden="true" />
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={prev}
                      aria-label="Previous experience"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#4F8F75]/50 text-[#022E24] transition-colors hover:bg-[#022E24] hover:text-[#E7F1EC]"
                    >
                      <ArrowLeft size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={next}
                      aria-label="Next experience"
                      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#4F8F75]/50 text-[#022E24] transition-colors hover:bg-[#022E24] hover:text-[#E7F1EC]"
                    >
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </CinematicReveal>
            )}

            {/* Main Cinematic Photo Frame — Slides in from Right */}
            <CinematicReveal
              direction="right"
              delay={0.1}
              reduced={reduced}
              amount={0.2}
              className={
                hasMultiple
                  ? "relative overflow-hidden rounded-2xl bg-[#022E24]/10 ring-1 ring-[#022E24]/12 shadow-[0_28px_70px_-20px_rgba(2,46,36,0.24)] md:rounded-[26px] lg:col-span-8"
                  : "relative overflow-hidden rounded-2xl bg-[#022E24]/10 ring-1 ring-[#022E24]/12 shadow-[0_28px_70px_-20px_rgba(2,46,36,0.24)] md:rounded-[28px]"
              }
            >
              <div
                className={
                  hasMultiple
                    ? "relative aspect-[4/3] h-full min-h-[380px] w-full overflow-hidden sm:aspect-[16/10]"
                    : "relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/9] lg:aspect-[16/8]"
                }
              >
                {/* Living Ken Burns + Soft-Focus Dissolve */}
                <AnimatePresence mode="sync" initial={false}>
                  <motion.div
                    key={`${active.image.src}-${safeIndex}`}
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
                      animate={
                        reduced
                          ? undefined
                          : hasMultiple
                            ? kenBurns.to
                            : { scale: [1.02, 1.08, 1.02], x: ["-1%", "1%", "-1%"] }
                      }
                      transition={
                        hasMultiple
                          ? { duration: AUTOPLAY_INTERVAL_MS / 1000 + 1, ease: "linear" }
                          : { duration: 14, repeat: Infinity, ease: "easeInOut" }
                      }
                      className="relative h-full w-full will-change-transform"
                    >
                      <PropertyImage
                        photo={{
                          ...active.image,
                          caption: active.image.caption ?? "",
                          category: "Villa",
                        }}
                        sizes={hasMultiple ? "(min-width: 1024px) 62vw, 100vw" : "100vw"}
                        className="object-cover"
                        loading="lazy"
                      />
                    </motion.div>
                  </motion.div>
                </AnimatePresence>

                {/* Ambient Light Sweep */}
                <CinematicSheen
                  triggerKey={`exp-${safeIndex}`}
                  reduced={reduced}
                  repeat={!hasMultiple}
                />

                {/* Bottom Gradient Scrim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[55%] bg-gradient-to-t from-[#022E24]/90 via-[#022E24]/45 to-transparent"
                />

                {/* Top-Left Live Atmosphere Pill */}
                <div className="pointer-events-none absolute left-5 top-5 z-20 sm:left-7 sm:top-7">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#E7F1EC]/25 bg-[#022E24]/45 px-3.5 py-1.5 font-[family-name:var(--font-public-body)] text-[0.65rem] font-medium uppercase tracking-[0.18em] text-[#E7F1EC] backdrop-blur-md">
                    <span
                      className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#9FC3B2]"
                      aria-hidden="true"
                    />
                    On Koggala Lake
                  </span>
                </div>

                {/* Bottom Content Overlay */}
                <div className="absolute inset-x-0 bottom-0 z-20 flex flex-col justify-between gap-5 p-6 sm:p-8 md:flex-row md:items-end lg:p-10">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`exp-copy-${safeIndex}`}
                      initial={reduced ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.45, ease: EASE_CINEMATIC }}
                      className="max-w-xl"
                    >
                      <h3 className="font-[family-name:var(--font-public-display)] text-2xl font-medium uppercase tracking-[0.03em] text-[#E7F1EC] sm:text-3xl">
                        {active.title}
                      </h3>
                      <p className="mt-2.5 font-[family-name:var(--font-public-body)] text-sm leading-relaxed text-[#E7F1EC]/90 sm:text-base">
                        {active.text}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  <Link
                    href={active.href || "/experiences"}
                    className="group/cta inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-[#E7F1EC] px-5 py-2.5 font-[family-name:var(--font-public-body)] text-[0.7rem] font-medium uppercase tracking-[0.14em] !text-[#022E24] shadow-[0_8px_24px_rgba(2,46,36,0.28)] transition-all duration-300 hover:bg-[#9FC3B2]"
                  >
                    <span>Explore Experiences</span>
                    <ArrowUpRight
                      size={14}
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5"
                    />
                  </Link>
                </div>
              </div>
            </CinematicReveal>
          </div>
        </div>
      </PublicContainer>
    </section>
  );
}
