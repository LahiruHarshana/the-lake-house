"use client";

import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { EditorialHeading, PublicContainer } from "@/components/public/openbrief";
import { cinematicPhotos } from "../shared/media-plan";
import {
  CinematicReveal,
  CinematicSheen,
  EASE_CINEMATIC,
  useCinematicReducedMotion,
} from "../motion/cinematic-motion";

const SPOTLIGHT_INTERVAL_MS = 3200;

const valueCards = [
  {
    num: "01",
    label: "Private Lakefront",
    detail: "Direct Koggala shoreline",
    photo: cinematicPhotos.location,
  },
  {
    num: "02",
    label: "Four En-Suite Rooms",
    detail: "Garden & courtyard views",
    photo: cinematicPhotos.story[0] ?? cinematicPhotos.welcome,
  },
  {
    num: "03",
    label: "Chef-Prepared Dining",
    detail: "Fresh coastal flavours",
    photo: cinematicPhotos.dining,
  },
  {
    num: "04",
    label: "Direct Personal Service",
    detail: "Dedicated villa team",
    photo: cinematicPhotos.passage,
  },
] as const;

/**
 * "Why Stay With Us" — 4-column modern architectural cards with
 * continuous spotlight wave, Ken Burns zoom, and light-sweep auto-animation.
 */
export function HighlightsSection() {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useCinematicReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const currentSpotlight = hoveredIndex !== null ? hoveredIndex : activeIndex;

  // Continuous auto-spotlight wave across the 4 pillars
  useEffect(() => {
    if (reduced || hoveredIndex !== null) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % valueCards.length);
    }, SPOTLIGHT_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [reduced, hoveredIndex]);

  return (
    <section
      ref={rootRef}
      className="public-section relative overflow-hidden bg-[#E7F1EC] py-14 md:py-24"
      aria-labelledby="why-stay-heading"
    >
      <PublicContainer>
        <div className="mx-auto max-w-[1320px]">
          {/* Section Header — Smooth Top-Down Reveal */}
          <CinematicReveal
            direction="down"
            reduced={reduced}
            amount={0.35}
            className="flex flex-col items-center text-center"
          >
            <span className="mb-3 font-[family-name:var(--font-public-body)] text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[#4F8F75]">
              The Experience
            </span>
            <EditorialHeading
              as="h2"
              id="why-stay-heading"
              size="h2"
              text="Why Stay With Us"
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

          {/* 4-Column Auto-Animated Architectural Cards with Alternating Vertical Counter-Drift */}
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {valueCards.map((card, idx) => {
              const isActive = idx === currentSpotlight;
              const entersFromTop = idx % 2 === 1;

              return (
                <motion.article
                  key={card.num}
                  data-highlight-card=""
                  onMouseEnter={() => {
                    setHoveredIndex(idx);
                    setActiveIndex(idx);
                  }}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onFocusCapture={() => {
                    setHoveredIndex(idx);
                    setActiveIndex(idx);
                  }}
                  onBlurCapture={() => setHoveredIndex(null)}
                  initial={
                    reduced
                      ? false
                      : { opacity: 0, y: entersFromTop ? -36 : 36, scale: 0.96 }
                  }
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.85,
                    delay: reduced ? 0 : idx * 0.1,
                    ease: EASE_CINEMATIC,
                  }}
                  className="group relative"
                >
                  <motion.div
                    animate={
                      reduced
                        ? undefined
                        : isActive
                          ? { y: -10, scale: 1.02 }
                          : { y: 0, scale: 0.99 }
                    }
                    transition={{
                      type: "spring",
                      stiffness: 180,
                      damping: 24,
                      mass: 0.8,
                    }}
                    className={`relative flex aspect-[3/4] w-full flex-col justify-between overflow-hidden rounded-2xl bg-[#022E24]/10 transition-shadow duration-700 md:rounded-[22px] ${
                      isActive
                        ? "ring-1 ring-[#4F8F75]/65 shadow-[0_28px_60px_-16px_rgba(2,46,36,0.28)]"
                        : "ring-1 ring-[#022E24]/10 shadow-[0_14px_34px_-16px_rgba(2,46,36,0.12)]"
                    }`}
                  >
                    {/* Background Image with Continuous Smooth Ken Burns on Active Card */}
                    <motion.div
                      animate={
                        reduced
                          ? undefined
                          : isActive
                            ? { scale: 1.09 }
                            : { scale: 1 }
                      }
                      transition={{
                        duration: isActive ? SPOTLIGHT_INTERVAL_MS / 1000 + 0.6 : 0.9,
                        ease: isActive ? "linear" : EASE_CINEMATIC,
                      }}
                      className="absolute inset-0 h-full w-full will-change-transform"
                    >
                      <PropertyImage
                        photo={card.photo}
                        sizes="(min-width: 1024px) 24vw, (min-width: 640px) 48vw, 100vw"
                        className="object-cover"
                        loading="lazy"
                      />
                    </motion.div>

                    {/* Subtle Ambient Light Sweep when Card Becomes Active */}
                    {isActive && (
                      <CinematicSheen
                        triggerKey={`${card.num}-${activeIndex}`}
                        reduced={reduced}
                      />
                    )}

                    {/* Atmospheric Gradient Overlay */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-700 ${
                        isActive ? "opacity-100" : "opacity-85"
                      }`}
                      style={{
                        background:
                          "linear-gradient(180deg, rgba(2,46,36,0.18) 0%, rgba(2,46,36,0.04) 40%, rgba(2,46,36,0.82) 100%)",
                      }}
                    />

                    {/* Top Floating Number Pill */}
                    <div className="relative z-20 flex items-center justify-between p-4 sm:p-5">
                      <span
                        className={`inline-flex items-center justify-center rounded-full border px-3 py-1 font-[family-name:var(--font-public-display)] text-base font-medium tracking-[0.06em] backdrop-blur-md transition-all duration-500 ${
                          isActive
                            ? "border-[#E7F1EC]/45 bg-[#E7F1EC] text-[#022E24]"
                            : "border-[#E7F1EC]/25 bg-[#022E24]/35 text-[#E7F1EC]"
                        }`}
                      >
                        {card.num}
                      </span>

                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full transition-all duration-500 ${
                          isActive
                            ? "scale-100 bg-[#9FC3B2] shadow-[0_0_12px_rgba(159,195,178,0.9)]"
                            : "scale-75 bg-[#E7F1EC]/30"
                        }`}
                      />
                    </div>

                    {/* Bottom Editorial Label + Active Progress Bar */}
                    <div className="relative z-20 p-5 sm:p-6">
                      <p className="font-[family-name:var(--font-public-body)] text-[0.65rem] font-medium uppercase tracking-[0.18em] text-[#9FC3B2]">
                        {card.detail}
                      </p>
                      <h3 className="mt-1.5 font-[family-name:var(--font-public-display)] text-[1.4rem] font-medium leading-[1.15] tracking-[0.01em] text-[#E7F1EC]">
                        {card.label}
                      </h3>

                      {/* Animated Spotlight Progress Line */}
                      <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-[#E7F1EC]/20">
                        {isActive && (
                          <motion.div
                            key={`bar-${idx}-${hoveredIndex === null ? activeIndex : "hover"}`}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{
                              duration:
                                hoveredIndex !== null || reduced
                                  ? 0.3
                                  : SPOTLIGHT_INTERVAL_MS / 1000,
                              ease: "linear",
                            }}
                            style={{ transformOrigin: "left" }}
                            className="h-full w-full rounded-full bg-[#E7F1EC]"
                          />
                        )}
                      </div>
                    </div>
                  </motion.div>
                </motion.article>
              );
            })}
          </div>

          {/* Subtle Pillar Indicator Rail */}
          <div
            className="mt-8 flex items-center justify-center gap-2"
            aria-label="Highlight pillars"
          >
            {valueCards.map((card, idx) => {
              const isActive = idx === currentSpotlight;
              return (
                <button
                  key={card.num}
                  type="button"
                  aria-label={`Highlight ${card.num}: ${card.label}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    isActive
                      ? "w-8 bg-[#022E24]"
                      : "w-1.5 bg-[#4F8F75]/40 hover:bg-[#022E24]/60"
                  }`}
                />
              );
            })}
          </div>
        </div>
      </PublicContainer>
    </section>
  );
}
