"use client";

import { ArrowUpRight, Pause, Play } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import type { PublishedRoom } from "@/types/published-room";
import { roomDisplayImage } from "@/lib/public-room-display";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import type { PropertyPhotograph } from "@/content/property";
import { EditorialHeading, PublicContainer } from "@/components/public/openbrief";
import { cn } from "@/lib/cn";
import {
  CinematicReveal,
  CinematicSheen,
  EASE_CINEMATIC,
  useCinematicReducedMotion,
} from "../motion/cinematic-motion";
import styles from "./stay.module.css";

const AUTOPLAY_INTERVAL_MS = 3800;

const roomsOriginLabel =
  "Room names follow the official Lake House website. Atmosphere photographs are used until verified room images are assigned in the CMS.";

type StayProps = {
  home?: HomeSectionsContent;
  rooms?: PublishedRoom[];
  roomsOrigin?: PublishedRoom["origin"];
};

function asPhoto(image: ReturnType<typeof roomDisplayImage>): PropertyPhotograph {
  return { src: image.src, alt: image.alt, caption: image.caption, category: "Rooms" };
}

/**
 * "Beautiful Spaces. Peaceful Moments." — Auto-cycling architectural
 * accordion showcase with Ken Burns camera motion & ambient light sweep.
 */
export function StaySection({ home = defaultHomeSections, rooms = [], roomsOrigin }: StayProps) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useCinematicReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  const isPaused = isHovered || userPaused;
  const safeIndex = rooms.length > 0 ? activeIndex % rooms.length : 0;

  // Continuous smooth auto-cycling across all rooms
  useEffect(() => {
    if (reduced || isPaused || rooms.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % rooms.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [reduced, isPaused, rooms.length]);

  return (
    <section
      ref={rootRef}
      className={styles.stay}
      data-journey-section="stay"
      aria-labelledby="stay-heading"
    >
      <PublicContainer>
        <div className="mx-auto max-w-[1380px]">
          {/* Centered Editorial Heading — Top-Down Reveal */}
          <CinematicReveal
            direction="down"
            reduced={reduced}
            amount={0.35}
            className="flex flex-col items-center text-center"
          >
            <span className="mb-3 font-[family-name:var(--font-public-body)] text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[#4F8F75]">
              Suites &amp; Sanctuaries
            </span>
            <EditorialHeading
              as="h2"
              id="stay-heading"
              size="h2"
              text={home.stay.heading}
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

          {rooms.length > 0 ? (
            <>
              {/* Desktop: Auto-Cycling Horizontal Architectural Accordion */}
              <motion.div
                data-stay-accordion=""
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                onFocusCapture={() => setIsHovered(true)}
                onBlurCapture={() => setIsHovered(false)}
                initial={reduced ? false : { opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.85, ease: EASE_CINEMATIC }}
                className="mt-11 hidden h-[560px] gap-3.5 lg:flex"
              >
                {rooms.map((room, index) => {
                  const isActive = index === safeIndex;
                  const img = roomDisplayImage(room);
                  const numLabel = String(index + 1).padStart(2, "0");

                  return (
                    <div
                      key={room.slug}
                      onMouseEnter={() => setActiveIndex(index)}
                      style={{
                        transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                      }}
                      className={cn(
                        "group relative flex flex-col overflow-hidden rounded-[22px] ring-1 transition-[flex-grow,box-shadow,ring-color] duration-700",
                        isActive
                          ? "flex-[2.85] ring-[#4F8F75]/50 shadow-[0_28px_64px_-18px_rgba(2,46,36,0.28)]"
                          : "flex-[0.8] cursor-pointer ring-[#022E24]/10 shadow-[0_12px_30px_-14px_rgba(2,46,36,0.12)]",
                      )}
                    >
                      <div className="relative h-full w-full overflow-hidden bg-[#022E24]/10">
                        {/* Image with Ken Burns Zoom when Active */}
                        <motion.div
                          animate={
                            reduced
                              ? undefined
                              : isActive
                                ? { scale: 1.07 }
                                : { scale: 1 }
                          }
                          transition={{
                            duration: isActive ? AUTOPLAY_INTERVAL_MS / 1000 + 0.5 : 0.8,
                            ease: isActive ? "linear" : EASE_CINEMATIC,
                          }}
                          className="relative h-full w-full will-change-transform"
                        >
                          <PropertyImage
                            photo={asPhoto(img)}
                            sizes={isActive ? "48vw" : "18vw"}
                            className={cn(
                              "object-cover transition-[filter] duration-700",
                              isActive
                                ? "saturate-100 brightness-100"
                                : "saturate-[0.45] brightness-[0.92] group-hover:saturate-90 group-hover:brightness-100",
                            )}
                            loading="lazy"
                          />
                        </motion.div>

                        {/* Ambient Light Sweep when Panel Expands */}
                        {isActive && (
                          <CinematicSheen
                            triggerKey={`${room.slug}-${safeIndex}`}
                            reduced={reduced}
                          />
                        )}

                        {/* Top-Left Number Pill */}
                        <div className="pointer-events-none absolute left-4 top-4 z-20">
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-3 py-1 font-[family-name:var(--font-public-body)] text-[0.65rem] font-medium uppercase tracking-[0.16em] backdrop-blur-md transition-all duration-500",
                              isActive
                                ? "border-[#E7F1EC]/40 bg-[#E7F1EC] text-[#022E24]"
                                : "border-[#E7F1EC]/25 bg-[#022E24]/45 text-[#E7F1EC]",
                            )}
                          >
                            {numLabel}
                          </span>
                        </div>

                        {/* Active Panel: Rich Gradient Scrim + Animated Editorial Content */}
                        <AnimatePresence mode="wait">
                          {isActive ? (
                            <motion.div
                              key={`content-${room.slug}`}
                              initial={reduced ? false : { opacity: 0, y: 16 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                              transition={{ duration: 0.45, ease: EASE_CINEMATIC }}
                              className="absolute inset-0 z-10 flex flex-col justify-end p-7 xl:p-9"
                              style={{
                                background:
                                  "linear-gradient(to top, rgba(2, 46, 36, 0.92) 0%, rgba(2, 46, 36, 0.48) 48%, transparent 100%)",
                              }}
                            >
                              <h3 className="font-[family-name:var(--font-public-display)] text-2xl font-medium uppercase tracking-[0.04em] text-[#E7F1EC] xl:text-[1.75rem]">
                                {room.name}
                              </h3>
                              <p className="mt-2 line-clamp-2 max-w-md font-[family-name:var(--font-public-body)] text-sm leading-relaxed text-[#E7F1EC]/90">
                                {room.summary}
                              </p>

                              <div className="mt-5 flex items-center justify-between gap-4">
                                <Link
                                  href={`/rooms/${room.slug}`}
                                  className="group/btn inline-flex items-center gap-2 rounded-full bg-[#E7F1EC] px-5 py-2.5 font-[family-name:var(--font-public-body)] text-[0.7rem] font-medium uppercase tracking-[0.14em] !text-[#022E24] shadow-[0_8px_24px_rgba(2,46,36,0.25)] transition-all duration-300 hover:bg-[#9FC3B2]"
                                >
                                  <span>Explore More</span>
                                  <ArrowUpRight
                                    size={14}
                                    aria-hidden="true"
                                    className="transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                                  />
                                </Link>
                              </div>

                              {/* Bottom Auto-Advance Progress Line */}
                              <div className="mt-5 h-[2px] w-full overflow-hidden rounded-full bg-[#E7F1EC]/20">
                                <motion.div
                                  key={`stay-bar-${safeIndex}-${isPaused}`}
                                  initial={{ scaleX: 0 }}
                                  animate={{ scaleX: 1 }}
                                  transition={{
                                    duration:
                                      isPaused || reduced ? 0.25 : AUTOPLAY_INTERVAL_MS / 1000,
                                    ease: "linear",
                                  }}
                                  style={{ transformOrigin: "left" }}
                                  className="h-full w-full rounded-full bg-[#E7F1EC]"
                                />
                              </div>
                            </motion.div>
                          ) : (
                            /* Inactive Panel: Frosted Bottom Label + Click Trigger */
                            <button
                              type="button"
                              onClick={() => setActiveIndex(index)}
                              aria-label={`Inspect ${room.name}`}
                              className="absolute inset-0 z-10 flex flex-col justify-end p-4 text-left"
                              style={{
                                background:
                                  "linear-gradient(to top, rgba(2, 46, 36, 0.78) 0%, rgba(2, 46, 36, 0.15) 40%, transparent 100%)",
                              }}
                            >
                              <span className="line-clamp-2 font-[family-name:var(--font-public-display)] text-sm font-medium uppercase tracking-[0.04em] text-[#E7F1EC]/95">
                                {room.name}
                              </span>
                            </button>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  );
                })}
              </motion.div>

              {/* Desktop Cycle Controls */}
              {rooms.length > 1 && (
                <div className="mt-6 hidden items-center justify-center gap-3 lg:flex">
                  {!reduced && (
                    <button
                      type="button"
                      onClick={() => setUserPaused((p) => !p)}
                      aria-label={userPaused ? "Resume room showcase" : "Pause room showcase"}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#022E24]/20 text-[#022E24] transition-colors hover:bg-[#022E24] hover:text-[#E7F1EC]"
                    >
                      {userPaused ? (
                        <Play size={12} aria-hidden="true" className="translate-x-[0.5px]" />
                      ) : (
                        <Pause size={12} aria-hidden="true" />
                      )}
                    </button>
                  )}
                  <div className="flex items-center gap-1.5" aria-label="Room showcase slides">
                    {rooms.map((room, idx) => {
                      const isActive = idx === safeIndex;
                      return (
                        <button
                          key={room.slug}
                          type="button"
                          aria-label={`Show ${room.name}`}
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
              )}

              {/* Mobile / Tablet: Modern Rounded Cards */}
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:hidden">
                {rooms.map((room, idx) => {
                  const img = roomDisplayImage(room);
                  return (
                    <motion.article
                      key={room.slug}
                      initial={reduced ? false : { opacity: 0, y: 24 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.7,
                        delay: reduced ? 0 : idx * 0.08,
                        ease: EASE_CINEMATIC,
                      }}
                      className="flex flex-col overflow-hidden rounded-2xl border border-[#9FC3B2]/60 bg-[#E7F1EC] shadow-[0_14px_34px_-16px_rgba(2,46,36,0.14)]"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#9FC3B2]/25">
                        <PropertyImage
                          photo={asPhoto(img)}
                          sizes="(min-width: 640px) 48vw, 100vw"
                          className="object-cover"
                          loading="lazy"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <h3 className="font-[family-name:var(--font-public-display)] text-xl font-medium uppercase tracking-[0.03em] text-[#022E24]">
                            {room.name}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#1F4D3A]">
                            {room.summary}
                          </p>
                        </div>
                        <Link
                          href={`/rooms/${room.slug}`}
                          className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-[#022E24] px-4 py-2 text-[0.7rem] font-medium uppercase tracking-[0.14em] !text-[#E7F1EC] transition-colors hover:bg-[#1F4D3A]"
                        >
                          <span>Explore More</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </Link>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </>
          ) : (
            <p className="mt-8 text-center text-sm text-[#1F4D3A]">
              Room descriptions and availability are confirmed directly with the villa.
            </p>
          )}

          {roomsOrigin === "official-website" ? (
            <p className="mt-6 text-center text-xs text-[#4F8F75]">{roomsOriginLabel}</p>
          ) : null}
        </div>
      </PublicContainer>
    </section>
  );
}
