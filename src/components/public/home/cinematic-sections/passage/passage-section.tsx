"use client";

import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import {
  EditorialHeading,
  MediaBadge,
  PublicContainer,
  ScrollWordReveal,
} from "@/components/public/openbrief";
import { cinematicPhotos } from "../shared/media-plan";
import {
  CinematicSheen,
  EASE_CINEMATIC,
  useCinematicReducedMotion,
} from "../motion/cinematic-motion";
import styles from "./passage.module.css";

const REEL_INTERVAL_MS = 4800;

const KEN_BURNS_SCENES = [
  {
    from: { scale: 1.02, x: "-1.5%", y: "0%" },
    to: { scale: 1.1, x: "1.5%", y: "-1%" },
  },
  {
    from: { scale: 1.1, x: "1.5%", y: "-1%" },
    to: { scale: 1.03, x: "-1.5%", y: "1%" },
  },
  {
    from: { scale: 1.02, x: "0%", y: "1.5%" },
    to: { scale: 1.1, x: "-1%", y: "-1.5%" },
  },
  {
    from: { scale: 1.09, x: "-1%", y: "-1.5%" },
    to: { scale: 1.02, x: "1.5%", y: "1%" },
  },
] as const;

export function PassageSection({ home = defaultHomeSections }: { home?: HomeSectionsContent }) {
  const rootRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const reduced = useCinematicReducedMotion();
  const [sceneIndex, setSceneIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hudHovered, setHudHovered] = useState(false);

  const isPaused = userPaused || hudHovered;

  const leadPhoto = home.showcase.media
    ? {
        ...cinematicPhotos.passage,
        src: home.showcase.media.url,
        alt: home.showcase.media.alt || cinematicPhotos.passage.alt,
      }
    : cinematicPhotos.passage;

  const scenes = [
    leadPhoto,
    cinematicPhotos.gallery[3] ?? cinematicPhotos.dining,
    cinematicPhotos.gallery[6] ?? cinematicPhotos.welcome,
    cinematicPhotos.gallery[5] ?? cinematicPhotos.location,
  ];
  const activeIndex = sceneIndex % scenes.length;
  const activePhoto = scenes[activeIndex] ?? leadPhoto;
  const kenBurns = KEN_BURNS_SCENES[activeIndex % KEN_BURNS_SCENES.length]!;

  // Continuous atmospheric auto-reel
  useEffect(() => {
    if (reduced || isPaused || scenes.length <= 1) return;
    const timer = window.setInterval(() => {
      setSceneIndex((prev) => (prev + 1) % scenes.length);
    }, REEL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [reduced, isPaused, scenes.length]);

  // Scroll-linked subtle vertical parallax & scale breath
  const { scrollYProgress } = useScroll({
    target: frameRef,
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
    reduced ? ["0%", "0%"] : ["-5%", "5%"],
  );
  const frameScale = useTransform(
    smoothScroll,
    [0, 0.35, 1],
    reduced ? [1, 1, 1] : [0.96, 1, 1],
  );

  const prevScene = () => setSceneIndex((i) => (i - 1 + scenes.length) % scenes.length);
  const nextScene = () => setSceneIndex((i) => (i + 1) % scenes.length);

  return (
    <section
      ref={rootRef}
      className={styles.passage}
      data-journey-section="passage"
      aria-label="Property photography passage"
    >
      <PublicContainer>
        <motion.div
          ref={frameRef}
          initial={
            reduced
              ? false
              : { opacity: 0, clipPath: "inset(10% 0% 10% 0%)" }
          }
          whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
          viewport={{ once: true, amount: 0.18 }}
          transition={{ duration: 1.05, ease: EASE_CINEMATIC }}
          style={{ scale: frameScale }}
          className={`${styles.frame} ring-1 ring-[#022E24]/15`}
          data-passage-mask=""
        >
          {/* Living Auto-Reel with Parallax + Soft-Focus Dissolve + Ken Burns */}
          <motion.div
            style={{ y: parallaxY }}
            className="absolute inset-[-6%] h-[112%] w-[112%] will-change-transform"
            data-passage-image=""
          >
            <AnimatePresence mode="sync" initial={false}>
              <motion.div
                key={`${activePhoto.src}-${activeIndex}`}
                initial={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, filter: "blur(7px)" }
                }
                animate={
                  reduced
                    ? { opacity: 1 }
                    : { opacity: 1, filter: "blur(0px)" }
                }
                exit={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, filter: "blur(5px)" }
                }
                transition={{
                  opacity: { duration: 1.25, ease: EASE_CINEMATIC },
                  filter: { duration: 1.15, ease: EASE_CINEMATIC },
                }}
                className="absolute inset-0 h-full w-full overflow-hidden"
              >
                <motion.div
                  initial={reduced ? false : kenBurns.from}
                  animate={reduced ? undefined : kenBurns.to}
                  transition={{
                    duration: REEL_INTERVAL_MS / 1000 + 1.4,
                    ease: "linear",
                  }}
                  className="relative h-full w-full will-change-transform"
                >
                  <PropertyImage
                    photo={activePhoto}
                    sizes="100vw"
                    className="object-cover"
                  />
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Subtle Ambient Light Sweep on Scene Transition */}
          <CinematicSheen triggerKey={`passage-${activeIndex}`} reduced={reduced} />

          <div className={styles.shade} />

          {/* Top Floating Atmospheric Scene Pill */}
          <div className="pointer-events-none absolute left-5 top-5 z-10 flex items-center gap-2.5 sm:left-8 sm:top-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#E7F1EC]/25 bg-[#022E24]/45 px-3.5 py-1.5 backdrop-blur-md">
              <span
                className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#9FC3B2]"
                aria-hidden="true"
              />
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={`scene-caption-${activeIndex}`}
                  initial={reduced ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, y: -5 }}
                  transition={{ duration: 0.35, ease: EASE_CINEMATIC }}
                  className="font-[family-name:var(--font-public-body)] text-[0.65rem] font-medium uppercase tracking-[0.18em] text-[#E7F1EC]"
                >
                  {activePhoto.caption}
                </motion.span>
              </AnimatePresence>
            </span>
          </div>

          {/* Bottom Editorial Content + Floating Reel Controls */}
          <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:p-10 md:flex-row md:items-end lg:p-14">
            <div className="max-w-[46rem]">
              <MediaBadge>The House</MediaBadge>
              <EditorialHeading
                as="h2"
                size="h2"
                text={home.showcase.heading}
                className="mt-5 max-w-[16ch] text-[#E7F1EC]"
              />
              <ScrollWordReveal
                text={home.showcase.body}
                tone="light"
                className={styles.bodyReveal}
              />
            </div>

            {/* Frosted Glass Reel Controls */}
            <div
              onMouseEnter={() => setHudHovered(true)}
              onMouseLeave={() => setHudHovered(false)}
              onFocusCapture={() => setHudHovered(true)}
              onBlurCapture={() => setHudHovered(false)}
              className="flex w-fit items-center gap-3 rounded-full border border-[#E7F1EC]/20 bg-[#022E24]/50 px-3.5 py-2 backdrop-blur-md"
            >
              <span className="pl-1 font-[family-name:var(--font-public-body)] text-[0.68rem] font-medium tabular-nums tracking-[0.14em] text-[#E7F1EC]/85">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(scenes.length).padStart(2, "0")}
              </span>

              <div className="flex items-center gap-1.5" role="tablist" aria-label="Atmosphere reel">
                {scenes.map((scene, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={`${scene.src}-${idx}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`View scene ${idx + 1}: ${scene.caption}`}
                      onClick={() => setSceneIndex(idx)}
                      className={`relative h-1.5 overflow-hidden rounded-full transition-all duration-500 ${
                        isActive
                          ? "w-7 bg-[#E7F1EC]/30"
                          : "w-1.5 bg-[#E7F1EC]/40 hover:bg-[#E7F1EC]/75"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          key={`passage-bar-${activeIndex}-${isPaused}`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration:
                              isPaused || reduced ? 0.25 : REEL_INTERVAL_MS / 1000,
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

              <div className="flex items-center gap-1">
                {!reduced && (
                  <button
                    type="button"
                    onClick={() => setUserPaused((p) => !p)}
                    aria-label={userPaused ? "Resume atmosphere reel" : "Pause atmosphere reel"}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E7F1EC]/20 bg-[#E7F1EC]/10 text-[#E7F1EC] transition-all duration-300 hover:bg-[#E7F1EC] hover:text-[#022E24]"
                  >
                    {userPaused ? (
                      <Play size={12} aria-hidden="true" className="translate-x-[0.5px]" />
                    ) : (
                      <Pause size={12} aria-hidden="true" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={prevScene}
                  aria-label="Previous scene"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E7F1EC]/20 bg-[#E7F1EC]/10 text-[#E7F1EC] transition-all duration-300 hover:bg-[#E7F1EC] hover:text-[#022E24]"
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={nextScene}
                  aria-label="Next scene"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E7F1EC]/20 bg-[#E7F1EC]/10 text-[#E7F1EC] transition-all duration-300 hover:bg-[#E7F1EC] hover:text-[#022E24]"
                >
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </PublicContainer>
    </section>
  );
}
