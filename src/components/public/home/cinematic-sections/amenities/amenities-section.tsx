"use client";

import { Minus, Pause, Play, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useState } from "react";
import { amenities as fallbackAmenities } from "@/content/property";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { PublicAmenityItem } from "@/server/services/amenity-service";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import {
  EditorialHeading,
  PublicContainer,
  SectionLabel,
} from "@/components/public/openbrief";
import {
  CinematicReveal,
  EASE_CINEMATIC,
  useCinematicReducedMotion,
} from "../motion/cinematic-motion";
import styles from "./amenities.module.css";

const AMENITY_CYCLE_MS = 4200;

export function AmenitiesSection({
  home = defaultHomeSections,
  amenitiesList,
}: {
  home?: HomeSectionsContent;
  amenitiesList?: readonly PublicAmenityItem[];
}) {
  const reduced = useCinematicReducedMotion();
  const baseId = useId();
  const [openIndex, setOpenIndex] = useState<number>(0);
  const [userPaused, setUserPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const source =
    amenitiesList !== undefined
      ? amenitiesList.map((item) => ({ id: item.id, title: item.name, description: item.detail }))
      : fallbackAmenities.map((item, index) => ({
          id: `amenity-${index}`,
          title: item.name,
          description: item.detail,
        }));

  const isPaused = userPaused || isHovered;
  const safeIndex = source.length > 0 ? openIndex % source.length : 0;

  // Calm auto-cycling highlight across amenities
  useEffect(() => {
    if (reduced || isPaused || source.length <= 1) return;
    const timer = window.setInterval(() => {
      setOpenIndex((prev) => (prev + 1) % source.length);
    }, AMENITY_CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [reduced, isPaused, source.length]);

  if (source.length === 0) return null;

  return (
    <section
      id="amenities"
      className={`${styles.amenities} overflow-x-clip`}
      data-journey-section="amenities"
      aria-labelledby="amenities-heading"
    >
      <PublicContainer>
        <div className="mx-auto max-w-[1320px]">
          {/* Side-to-Side Header Split */}
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
            <CinematicReveal
              direction="left"
              reduced={reduced}
              amount={0.3}
              className="lg:col-span-7"
            >
              <SectionLabel number="06" dot className="text-[#4F8F75]">
                {home.amenities.eyebrow}
              </SectionLabel>
              <EditorialHeading
                as="h2"
                id="amenities-heading"
                size="h2"
                text={home.amenities.heading}
                className="mt-4 max-w-[14ch] text-[#022E24]"
              />
            </CinematicReveal>

            <CinematicReveal
              direction="right"
              delay={0.1}
              reduced={reduced}
              amount={0.3}
              className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end lg:col-span-5"
            >
              <p className="max-w-md font-[family-name:var(--font-public-body)] text-base leading-[1.65] text-[#1F4D3A]">
                Thoughtful spaces and everyday essentials across the house, pool, and lakeside grounds.
              </p>

              {!reduced && source.length > 1 && (
                <button
                  type="button"
                  onClick={() => setUserPaused((p) => !p)}
                  aria-label={userPaused ? "Resume amenities tour" : "Pause amenities tour"}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#022E24]/20 text-[#022E24] transition-colors hover:bg-[#022E24] hover:text-[#E7F1EC]"
                >
                  {userPaused ? (
                    <Play size={13} aria-hidden="true" className="translate-x-[0.5px]" />
                  ) : (
                    <Pause size={13} aria-hidden="true" />
                  )}
                </button>
              )}
            </CinematicReveal>
          </div>

          {/* Modern Architectural Accordion Grid */}
          <div
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className="mt-10 grid gap-3.5 md:grid-cols-2 md:gap-4"
          >
            {source.map((item, idx) => {
              const isOpen = idx === safeIndex;
              const panelId = `${baseId}-panel-${idx}`;
              const num = String(idx + 1).padStart(2, "0");
              const fromLeft = idx % 2 === 0;

              return (
                <motion.div
                  key={item.id}
                  initial={
                    reduced
                      ? false
                      : { opacity: 0, x: fromLeft ? -24 : 24, y: 14 }
                  }
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.7,
                    delay: reduced ? 0 : Math.min(idx * 0.05, 0.35),
                    ease: EASE_CINEMATIC,
                  }}
                  className={`relative overflow-hidden rounded-2xl border transition-all duration-500 ${
                    isOpen
                      ? "border-[#4F8F75] bg-[#022E24] text-[#E7F1EC] shadow-[0_22px_50px_-16px_rgba(2,46,36,0.28)]"
                      : "border-[#9FC3B2]/65 bg-[#E7F1EC] text-[#022E24] hover:border-[#4F8F75] hover:bg-[#9FC3B2]/18"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(idx)}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left sm:p-6"
                  >
                    <span className="flex items-center gap-4">
                      <span
                        className={`font-[family-name:var(--font-public-display)] text-lg font-medium tabular-nums transition-colors ${
                          isOpen ? "text-[#9FC3B2]" : "text-[#4F8F75]"
                        }`}
                      >
                        {num}
                      </span>
                      <span className="font-[family-name:var(--font-public-display)] text-xl font-medium tracking-[0.01em] sm:text-[1.35rem]">
                        {item.title}
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isOpen
                          ? "border-[#E7F1EC]/25 bg-[#E7F1EC]/15 text-[#E7F1EC]"
                          : "border-[#022E24]/15 text-[#022E24]"
                      }`}
                    >
                      {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && item.description ? (
                      <motion.div
                        id={panelId}
                        key="body"
                        initial={reduced ? false : { height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.42, ease: EASE_CINEMATIC }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-5 pl-[3.75rem] sm:px-6 sm:pb-6 sm:pl-[4.25rem]">
                          <p className="font-[family-name:var(--font-public-body)] text-sm leading-[1.68] text-[#E7F1EC]/85 sm:text-[0.95rem]">
                            {item.description}
                          </p>

                          {/* Auto-Advance Progress Line */}
                          <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-[#E7F1EC]/15">
                            <motion.div
                              key={`amenity-bar-${safeIndex}-${isPaused}`}
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{
                                duration:
                                  isPaused || reduced ? 0.25 : AMENITY_CYCLE_MS / 1000,
                                ease: "linear",
                              }}
                              style={{ transformOrigin: "left" }}
                              className="h-full w-full rounded-full bg-[#9FC3B2]"
                            />
                          </div>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </PublicContainer>
    </section>
  );
}
