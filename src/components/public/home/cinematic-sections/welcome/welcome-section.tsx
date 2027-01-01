"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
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
import { cinematicPhotos } from "../shared/media-plan";
import {
  CinematicReveal,
  CinematicSheen,
  EASE_CINEMATIC,
  useCinematicReducedMotion,
} from "../motion/cinematic-motion";
import styles from "./welcome.module.css";

type HomeProps = { home?: HomeSectionsContent };

const AUTOPLAY_INTERVAL_MS = 4500;

// Unique Ken Burns camera choreography per slide so every frame feels alive
const KEN_BURNS_VARIANTS = [
  {
    from: { scale: 1.02, x: "-1.5%", y: "0%" },
    to: { scale: 1.1, x: "1.5%", y: "-1%" },
  },
  {
    from: { scale: 1.1, x: "1.5%", y: "-1%" },
    to: { scale: 1.02, x: "-1.5%", y: "1%" },
  },
  {
    from: { scale: 1.03, x: "0%", y: "1.5%" },
    to: { scale: 1.11, x: "-1%", y: "-1.5%" },
  },
  {
    from: { scale: 1.09, x: "-1%", y: "-1.5%" },
    to: { scale: 1.02, x: "1.5%", y: "1%" },
  },
] as const;

export function WelcomeSection({ home = defaultHomeSections }: HomeProps) {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const reduced = useCinematicReducedMotion();
  const [slideIndex, setSlideIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hudHovered, setHudHovered] = useState(false);

  const isPaused = userPaused || hudHovered;

  const leadPhoto = home.welcome.media
    ? {
        ...cinematicPhotos.welcome,
        src: home.welcome.media.url,
        alt: home.welcome.media.alt || cinematicPhotos.welcome.alt,
      }
    : cinematicPhotos.welcome;

  const slides = [
    leadPhoto,
    cinematicPhotos.passage,
    cinematicPhotos.dining,
    cinematicPhotos.location,
  ];
  const activeIndex = slideIndex % slides.length;
  const activeSlide = slides[activeIndex] ?? leadPhoto;
  const kenBurns = KEN_BURNS_VARIANTS[activeIndex % KEN_BURNS_VARIANTS.length]!;

  // Smooth continuous auto-advance
  useEffect(() => {
    if (reduced || isPaused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((i) => (i + 1) % slides.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [reduced, isPaused, slides.length]);

  // Scroll-linked subtle parallax on the showcase frame
  const { scrollYProgress } = useScroll({
    target: stageRef,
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

  const prevSlide = () => setSlideIndex((i) => (i - 1 + slides.length) % slides.length);
  const nextSlide = () => setSlideIndex((i) => (i + 1) % slides.length);

  const formattedIndex = String(activeIndex + 1).padStart(2, "0");
  const formattedTotal = String(slides.length).padStart(2, "0");

  return (
    <section
      id="welcome"
      ref={rootRef}
      className={`${styles.welcome} scroll-mt-20`}
      data-journey-section="welcome"
      aria-labelledby="welcome-heading"
    >
      <PublicContainer>
        <div className="mx-auto max-w-[1320px]">
          {/* Top Editorial Header: Side-to-Side Asymmetric 12-Column Architectural Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
            <CinematicReveal
              direction="left"
              reduced={reduced}
              amount={0.3}
              className="lg:col-span-7"
            >
              <div className="mb-4 flex items-center gap-3">
                <span
                  className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[#4F8F75]"
                  aria-hidden="true"
                />
                <span className="font-[family-name:var(--font-public-body)] text-[0.7rem] font-medium uppercase tracking-[0.22em] text-[#4F8F75]">
                  Koggala Lake &middot; Southern Sri Lanka
                </span>
                <span className={`${styles.hairline} hidden flex-1 sm:block`} aria-hidden="true" />
              </div>

              <EditorialHeading
                as="h2"
                id="welcome-heading"
                size="h2"
                text={home.welcome.heading}
                className="max-w-3xl uppercase tracking-[0.015em] text-[#022E24]"
              />
            </CinematicReveal>

            <CinematicReveal
              direction="right"
              delay={0.12}
              reduced={reduced}
              amount={0.3}
              className="flex flex-col items-start gap-5 lg:col-span-5 lg:pb-1"
            >
              <p className="font-[family-name:var(--font-public-body)] text-[0.98rem] leading-[1.7] text-[#1F4D3A] md:text-[1.0625rem]">
                {home.welcome.lead}
              </p>

              <Link
                href="/about"
                className="group inline-flex min-h-[42px] items-center gap-2.5 rounded-full border border-[#022E24]/25 bg-transparent px-5 py-2 font-[family-name:var(--font-public-body)] text-[0.7rem] font-medium uppercase tracking-[0.16em] text-[#022E24] transition-all duration-300 hover:border-[#022E24] hover:bg-[#022E24] hover:text-[#E7F1EC]"
              >
                <span>Read Our Story</span>
                <ArrowUpRight
                  size={14}
                  aria-hidden="true"
                  className="transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </CinematicReveal>
          </div>

          {/* Centerpiece Cinematic Gallery Frame with Vertical Curtain Reveal */}
          <motion.div
            ref={stageRef}
            initial={
              reduced
                ? false
                : { opacity: 0, clipPath: "inset(14% 0% 0% 0%)", y: 28, scale: 0.985 }
            }
            whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)", y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.18 }}
            transition={{ duration: 1.05, ease: EASE_CINEMATIC }}
            className="relative mt-8 overflow-hidden rounded-2xl bg-[#022E24]/10 ring-1 ring-[#022E24]/12 shadow-[0_28px_70px_-20px_rgba(2,46,36,0.22)] md:mt-11 md:rounded-[28px]"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/10] lg:aspect-[16/8.2]">
              {/* Parallax + Film-Dissolve + Per-Slide Ken Burns Camera Choreography */}
              <motion.div
                className="absolute inset-[-6%] h-[112%] w-[112%] will-change-transform"
                style={{ y: parallaxY }}
              >
                <AnimatePresence mode="sync" initial={false}>
                  <motion.div
                    key={`${activeSlide.src}-${activeIndex}`}
                    initial={
                      reduced
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            clipPath: "inset(0% 0% 0% 100%)",
                            filter: "blur(6px)",
                          }
                    }
                    animate={
                      reduced
                        ? { opacity: 1 }
                        : {
                            opacity: 1,
                            clipPath: "inset(0% 0% 0% 0%)",
                            filter: "blur(0px)",
                          }
                    }
                    exit={
                      reduced
                        ? { opacity: 0 }
                        : {
                            opacity: 0,
                            filter: "blur(4px)",
                          }
                    }
                    transition={{
                      opacity: { duration: 1.05, ease: EASE_CINEMATIC },
                      clipPath: { duration: 1.25, ease: EASE_CINEMATIC },
                      filter: { duration: 1.05, ease: EASE_CINEMATIC },
                    }}
                    className="absolute inset-0 h-full w-full overflow-hidden"
                  >
                    <motion.div
                      initial={reduced ? false : kenBurns.from}
                      animate={reduced ? undefined : kenBurns.to}
                      transition={{
                        duration: AUTOPLAY_INTERVAL_MS / 1000 + 1.4,
                        ease: "linear",
                      }}
                      className="relative h-full w-full will-change-transform"
                    >
                      <PropertyImage
                        photo={activeSlide}
                        sizes="(min-width: 1280px) 1320px, 100vw"
                        className="object-cover"
                      />
                    </motion.div>
                  </motion.div>
                </AnimatePresence>
              </motion.div>

              {/* Subtle Ambient Light Sweep on Slide Change */}
              <CinematicSheen triggerKey={activeIndex} reduced={reduced} />

              {/* Subtle Bottom Gradient Scrim for Glass HUD Contrast */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[45%] bg-gradient-to-t from-[#022E24]/75 via-[#022E24]/25 to-transparent"
              />

              {/* Floating Glassmorphic HUD Bar */}
              <div
                onMouseEnter={() => setHudHovered(true)}
                onMouseLeave={() => setHudHovered(false)}
                onFocusCapture={() => setHudHovered(true)}
                onBlurCapture={() => setHudHovered(false)}
                className="absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7F1EC]/20 bg-[#022E24]/45 px-4 py-3 backdrop-blur-md sm:inset-x-6 sm:bottom-6 sm:flex-nowrap sm:rounded-full sm:px-5 sm:py-2.5"
              >
                {/* Left: Category Badge & Animated Caption */}
                <div className="flex min-w-0 items-center gap-3">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={`cat-${activeIndex}`}
                      initial={reduced ? false : { opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                      transition={{ duration: 0.35, ease: EASE_CINEMATIC }}
                      className="shrink-0 rounded-full border border-[#E7F1EC]/25 bg-[#E7F1EC]/12 px-2.5 py-0.5 font-[family-name:var(--font-public-body)] text-[0.65rem] font-medium uppercase tracking-[0.16em] text-[#E7F1EC]"
                    >
                      {activeSlide.category}
                    </motion.span>
                  </AnimatePresence>

                  <div className="min-w-0 overflow-hidden">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.p
                        key={`caption-${activeIndex}`}
                        initial={reduced ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                        transition={{ duration: 0.42, ease: EASE_CINEMATIC }}
                        className="truncate font-[family-name:var(--font-public-body)] text-xs tracking-[0.02em] text-[#E7F1EC]/95 sm:text-sm"
                      >
                        {activeSlide.caption}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Right: Counter, Interactive Progress Pills, Play/Pause & Frosted Arrows */}
                <div className="ml-auto flex items-center gap-3 sm:gap-4">
                  <span className="hidden font-[family-name:var(--font-public-body)] text-[0.7rem] font-medium tabular-nums tracking-[0.14em] text-[#E7F1EC]/80 sm:inline">
                    {formattedIndex} / {formattedTotal}
                  </span>

                  {/* Interactive Slide Indicators */}
                  <div
                    className="flex items-center gap-1.5"
                    role="tablist"
                    aria-label="Property gallery slides"
                  >
                    {slides.map((slide, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={`${slide.src}-${idx}`}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={`View slide ${idx + 1}: ${slide.caption}`}
                          onClick={() => setSlideIndex(idx)}
                          className={`relative h-1.5 overflow-hidden rounded-full transition-all duration-500 ${
                            isActive
                              ? "w-8 bg-[#E7F1EC]/30"
                              : "w-1.5 bg-[#E7F1EC]/40 hover:bg-[#E7F1EC]/75"
                          }`}
                        >
                          {isActive && (
                            <motion.span
                              key={`progress-${activeIndex}-${isPaused}`}
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{
                                duration: isPaused || reduced ? 0.25 : AUTOPLAY_INTERVAL_MS / 1000,
                                ease: "linear",
                              }}
                              style={{ transformOrigin: "left" }}
                              className="absolute inset-0 rounded-full bg-[#E7F1EC]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Frosted Glass Controls */}
                  <div className="flex items-center gap-1.5">
                    {!reduced && (
                      <button
                        type="button"
                        onClick={() => setUserPaused((p) => !p)}
                        aria-label={userPaused ? "Resume slideshow" : "Pause slideshow"}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7F1EC]/20 bg-[#E7F1EC]/10 text-[#E7F1EC]/85 transition-all duration-300 hover:scale-105 hover:border-[#E7F1EC] hover:bg-[#E7F1EC] hover:text-[#022E24] active:scale-95"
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
                      onClick={prevSlide}
                      aria-label="Previous property photograph"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7F1EC]/25 bg-[#E7F1EC]/10 text-[#E7F1EC] transition-all duration-300 hover:scale-105 hover:border-[#E7F1EC] hover:bg-[#E7F1EC] hover:text-[#022E24] active:scale-95"
                    >
                      <ArrowLeft size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={nextSlide}
                      aria-label="Next property photograph"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7F1EC]/25 bg-[#E7F1EC]/10 text-[#E7F1EC] transition-all duration-300 hover:scale-105 hover:border-[#E7F1EC] hover:bg-[#E7F1EC] hover:text-[#022E24] active:scale-95"
                    >
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </PublicContainer>
    </section>
  );
}
