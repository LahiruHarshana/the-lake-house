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
import {
  EditorialHeading,
  PublicContainer,
  SectionLabel,
} from "@/components/public/openbrief";
import { cinematicPhotos } from "../shared/media-plan";
import {
  CinematicReveal,
  CinematicSheen,
  EASE_CINEMATIC,
  useCinematicReducedMotion,
} from "../motion/cinematic-motion";
import styles from "./story.module.css";

const STORY_INTERVAL_MS = 4500;

const storyFacts = [
  { value: "2010", label: "Constructed" },
  { value: "Eco-Conscious", label: "British Architecture" },
  { value: "Koggala", label: "Near Sea & Galle" },
] as const;

export function StorySection({ home = defaultHomeSections }: { home?: HomeSectionsContent }) {
  const rootRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const reduced = useCinematicReducedMotion();
  const [photoIndex, setPhotoIndex] = useState(0);

  const photos = cinematicPhotos.story;
  const activeIndex = photoIndex % photos.length;
  const activePhoto = photos[activeIndex] ?? cinematicPhotos.welcome;

  useEffect(() => {
    if (reduced || photos.length <= 1) return;
    const timer = window.setInterval(() => {
      setPhotoIndex((prev) => (prev + 1) % photos.length);
    }, STORY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [reduced, photos.length]);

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

  return (
    <section
      ref={rootRef}
      className={styles.story}
      data-journey-section="story"
      aria-labelledby="story-heading"
    >
      <PublicContainer>
        <div className="mx-auto max-w-[1320px]">
          <div className={styles.divider} />

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Left: Modern Visual Frame gliding in from Left with Smooth Auto-Fade & Parallax */}
            <motion.div
              ref={mediaRef}
              initial={
                reduced
                  ? false
                  : { opacity: 0, x: -36, clipPath: "inset(0% 18% 0% 0%)", scale: 0.98 }
              }
              whileInView={{ opacity: 1, x: 0, clipPath: "inset(0% 0% 0% 0%)", scale: 1 }}
              viewport={{ once: true, amount: 0.22 }}
              transition={{ duration: 0.95, ease: EASE_CINEMATIC }}
              className="lg:col-span-6"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#022E24]/10 ring-1 ring-[#022E24]/12 shadow-[0_24px_60px_-18px_rgba(2,46,36,0.2)] sm:aspect-[5/4] md:rounded-[26px]">
                <motion.div
                  style={{ y: parallaxY }}
                  className="absolute inset-[-5%] h-[110%] w-[110%] will-change-transform"
                >
                  <AnimatePresence mode="sync" initial={false}>
                    <motion.div
                      key={`${activePhoto.src}-${activeIndex}`}
                      initial={
                        reduced ? { opacity: 0 } : { opacity: 0, scale: 1.06 }
                      }
                      animate={
                        reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }
                      }
                      exit={
                        reduced ? { opacity: 0 } : { opacity: 0 }
                      }
                      transition={{
                        opacity: { duration: 1.05, ease: EASE_CINEMATIC },
                        scale: { duration: STORY_INTERVAL_MS / 1000 + 1, ease: "linear" },
                      }}
                      className="absolute inset-0 h-full w-full"
                    >
                      <PropertyImage
                        photo={activePhoto}
                        sizes="(min-width: 1024px) 48vw, 100vw"
                        className="object-cover"
                        loading="lazy"
                      />
                    </motion.div>
                  </AnimatePresence>
                </motion.div>

                <CinematicSheen triggerKey={`story-${activeIndex}`} reduced={reduced} />

                {/* Subtle Bottom Scrim */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#022E24]/70 via-[#022E24]/20 to-transparent"
                />

                {/* Minimal Floating Glass Caption & Dots */}
                <div className="absolute inset-x-4 bottom-4 z-10 flex items-center justify-between gap-3 rounded-full border border-[#E7F1EC]/20 bg-[#022E24]/45 px-4 py-2 backdrop-blur-md">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={`story-cap-${activeIndex}`}
                      initial={reduced ? false : { opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -5 }}
                      transition={{ duration: 0.35, ease: EASE_CINEMATIC }}
                      className="truncate font-[family-name:var(--font-public-body)] text-[0.7rem] font-medium uppercase tracking-[0.14em] text-[#E7F1EC]"
                    >
                      {activePhoto.caption}
                    </motion.span>
                  </AnimatePresence>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {photos.map((photo, idx) => {
                      const isActive = idx === activeIndex;
                      return (
                        <button
                          key={`${photo.src}-${idx}`}
                          type="button"
                          aria-label={`View story photograph ${idx + 1}: ${photo.caption}`}
                          onClick={() => setPhotoIndex(idx)}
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
              </div>
            </motion.div>

            {/* Right: Editorial Story gliding in from Right + Staggered Architectural Facts */}
            <CinematicReveal
              direction="right"
              delay={0.12}
              reduced={reduced}
              amount={0.25}
              className="flex flex-col items-start lg:col-span-6"
            >
              <SectionLabel number="02" dot className="text-[#4F8F75]">
                {home.story.eyebrow}
              </SectionLabel>

              <EditorialHeading
                as="h2"
                id="story-heading"
                size="h2"
                text={home.story.heading}
                accent={home.story.emphasis}
                className="mt-4 text-[#022E24]"
              />

              <p className="mt-6 font-[family-name:var(--font-public-body)] text-base leading-[1.75] text-[#1F4D3A] md:text-[1.125rem]">
                {home.story.body}
              </p>

              {/* Simple Architectural Highlights Row */}
              <div className="mt-8 grid w-full grid-cols-3 gap-4 border-y border-[#9FC3B2]/70 py-5">
                {storyFacts.map((fact, idx) => (
                  <motion.div
                    key={fact.label}
                    initial={reduced ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{
                      duration: 0.65,
                      delay: reduced ? 0 : 0.18 + idx * 0.1,
                      ease: EASE_CINEMATIC,
                    }}
                  >
                    <p className="font-[family-name:var(--font-public-display)] text-lg font-medium text-[#022E24] sm:text-xl">
                      {fact.value}
                    </p>
                    <p className="mt-0.5 font-[family-name:var(--font-public-body)] text-[0.68rem] uppercase tracking-[0.14em] text-[#4F8F75]">
                      {fact.label}
                    </p>
                  </motion.div>
                ))}
              </div>

              <div className="mt-8">
                <Link
                  href="/about"
                  className="group inline-flex min-h-[44px] items-center gap-2.5 rounded-full bg-[#022E24] px-6 py-2.5 font-[family-name:var(--font-public-body)] text-[0.72rem] font-medium uppercase tracking-[0.15em] !text-[#E7F1EC] shadow-[0_8px_24px_rgba(2,46,36,0.18)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#1F4D3A]"
                >
                  <span>Read the Villa Story</span>
                  <ArrowUpRight
                    size={15}
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Link>
              </div>
            </CinematicReveal>
          </div>
        </div>
      </PublicContainer>
    </section>
  );
}
