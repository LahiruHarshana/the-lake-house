"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import type { PublishedRoom } from "@/types/published-room";
import { roomDisplayImage } from "@/lib/public-room-display";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import type { PropertyPhotograph } from "@/content/property";
import { EditorialHeading, MediaBadge, PrimaryButton, PublicContainer, SectionLabel } from "@/components/public/openbrief";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "../motion/use-reduced-motion";
import { useScopedGsap } from "../motion/use-scoped-gsap";
import styles from "./stay.module.css";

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

export function StaySection({ home = defaultHomeSections, rooms = [], roomsOrigin }: StayProps) {
  const rootRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const triggerBoundsRef = useRef<{ start: number; end: number } | null>(null);

  useScopedGsap(
    rootRef,
    !reduced && rooms.length > 0,
    ({ gsap, root }) => {
      const card = root.querySelector<HTMLElement>("[data-stay-card]");
      if (card) {
        gsap.fromTo(
          card,
          { scale: 0.97, y: 24 },
          {
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top 90%",
              end: "top 35%",
              scrub: 0.45,
            },
          },
        );
      }

      if (rooms.length <= 1) return;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (min-height: 640px)", () => {
        const track = trackRef.current;
        const layers = Array.from(root.querySelectorAll<HTMLElement>("[data-stay-layer]"));
        const imgs = Array.from(root.querySelectorAll<HTMLElement>("[data-stay-img]"));
        const progressBar = root.querySelector<HTMLElement>("[data-stay-progress]");
        if (!track || layers.length < 2) return;

        // Initial state: layer 0 visible, layers 1..n-1 clipped from bottom
        layers.forEach((layer, i) => {
          gsap.set(layer, {
            clipPath: i === 0 ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
            zIndex: i + 1,
          });
        });
        imgs.forEach((img, i) => {
          gsap.set(img, { scale: i === 0 ? 1 : 1.1 });
        });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: track,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.45,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              triggerBoundsRef.current = { start: self.start, end: self.end };
              const nextIdx = Math.min(
                rooms.length - 1,
                Math.max(0, Math.round(self.progress * (rooms.length - 1))),
              );
              setActiveIndex(nextIdx);
              if (progressBar) {
                progressBar.style.transform = `scaleX(${Math.max(0.06, self.progress)})`;
              }
            },
          },
        });

        const segment = 1 / (rooms.length - 1);
        for (let i = 1; i < rooms.length; i++) {
          const startAt = (i - 1) * segment;
          const prevImg = imgs[i - 1];
          const nextLayer = layers[i];
          const nextImg = imgs[i];
          if (prevImg) {
            tl.to(prevImg, { scale: 1.06, yPercent: -4, duration: segment }, startAt);
          }
          if (nextLayer) {
            tl.to(nextLayer, { clipPath: "inset(0% 0% 0% 0%)", duration: segment }, startAt);
          }
          if (nextImg) {
            tl.to(nextImg, { scale: 1, duration: segment }, startAt);
          }
        }
      });
    },
    [rooms.length],
  );

  const jumpToRoom = (index: number) => {
    setActiveIndex(index);
    const bounds = triggerBoundsRef.current;
    if (!bounds || rooms.length <= 1 || reduced) return;
    const progress = index / (rooms.length - 1);
    const targetY = bounds.start + (bounds.end - bounds.start) * progress;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const safeIndex = Math.min(activeIndex, Math.max(0, rooms.length - 1));
  const activeRoom = rooms[safeIndex];
  const activeImage = activeRoom ? roomDisplayImage(activeRoom) : null;
  const usingMood = rooms.some((room) => !roomDisplayImage(room).verifiedRoomMedia);

  return (
    <section
      id="stay"
      ref={rootRef}
      className={styles.stay}
      data-journey-section="stay"
      aria-labelledby="stay-heading"
    >
      <PublicContainer>
        <div className={styles.forestCard} data-stay-card="">
          {/* Desktop Pinned/Sticky Scroll Track */}
          {rooms.length > 0 ? (
            <div
              ref={trackRef}
              className={styles.desktopTrack}
              style={{
                minHeight: rooms.length > 1 && !reduced ? `${rooms.length * 64}vh` : "auto",
              }}
            >
              <div className={styles.stickyStage}>
                <div className={styles.header}>
                  <div>
                    <SectionLabel number="03" dot className="text-[rgba(255,255,255,0.72)]">
                      {home.stay.eyebrow}
                    </SectionLabel>
                    <EditorialHeading
                      as="h2"
                      id="stay-heading"
                      size="h2"
                      text={home.stay.heading}
                      className="mt-3 text-white"
                    />
                  </div>
                  <div className={styles.headerRight}>
                    <p className={styles.headerLead}>
                      En-suite double rooms and a twin room overlooking the lake and courtyard.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                      <PrimaryButton href={home.stay.cta.href} variant="lime">
                        {home.stay.cta.label}
                      </PrimaryButton>
                      {rooms.length > 1 ? (
                        <div className={styles.progressWrap} aria-hidden="true">
                          <span className={styles.progressCount}>
                            {String(safeIndex + 1).padStart(2, "0")} / {String(rooms.length).padStart(2, "0")}
                          </span>
                          <div className={styles.progressTrack}>
                            <span className={styles.progressFill} data-stay-progress="" />
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className={styles.splitLayout}>
                  {/* Left: Scrubbed Curtain-Wipe Photo Stage */}
                  <div className={styles.mediaCol}>
                    <div className={styles.mediaFrame}>
                      {rooms.map((room, index) => {
                        const img = roomDisplayImage(room);
                        const isActive = index === safeIndex;
                        return (
                          <div
                            key={room.slug}
                            data-stay-layer=""
                            className={cn(
                              styles.photoLayer,
                              reduced && isActive && styles.photoLayerStaticActive,
                            )}
                            aria-hidden={!isActive}
                          >
                            <div data-stay-img="" className={styles.photoInner}>
                              <PropertyImage
                                photo={asPhoto(img)}
                                sizes="(min-width: 1024px) 44vw, 100vw"
                                className="object-cover"
                              />
                            </div>
                          </div>
                        );
                      })}
                      <div className={styles.photoShade} />
                      {activeRoom && activeImage ? (
                        <div className={styles.photoFooter}>
                          <MediaBadge>
                            {String(safeIndex + 1).padStart(2, "0")} · {activeRoom.name}
                          </MediaBadge>
                          {!activeImage.verifiedRoomMedia ? (
                            <p className={styles.moodNote}>Atmosphere photograph</p>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* Right: Interactive Numbered Room Index */}
                  <div className={styles.listCol}>
                    {rooms.map((room, index) => {
                      const isActive = index === safeIndex;
                      const num = String(index + 1).padStart(2, "0");
                      return (
                        <article
                          key={room.slug}
                          className={cn(styles.roomRow, isActive && styles.roomRowActive)}
                        >
                          <div className={styles.roomRowHeader}>
                            <button
                              type="button"
                              className={styles.roomSelectBtn}
                              onClick={() => jumpToRoom(index)}
                              aria-pressed={isActive}
                            >
                              <span className={styles.roomNum}>{num}</span>
                              <span className={styles.roomTitle}>{room.name}</span>
                            </button>
                            <Link
                              href={`/rooms/${room.slug}`}
                              className={styles.roomArrowSmall}
                              aria-label={`View ${room.name}`}
                            >
                              <ArrowUpRight size={15} />
                            </Link>
                          </div>

                          <div
                            className={cn(
                              styles.roomExpand,
                              isActive ? styles.roomExpandOpen : styles.roomExpandClosed,
                            )}
                          >
                            <div className={styles.roomExpandInner}>
                              <p className={styles.roomSummary}>{room.summary}</p>
                              <div className={styles.roomBottomBar}>
                                <div className={styles.roomTags}>
                                  <span>{room.bedConfiguration}</span>
                                  <span>{room.bathroom}</span>
                                  {room.viewType && room.viewType !== "Not published" ? (
                                    <span>{room.viewType}</span>
                                  ) : null}
                                </div>
                                <Link href={`/rooms/${room.slug}`} className={styles.roomTextLink}>
                                  View room details →
                                </Link>
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.emptyState}>
              <p>Published room types will appear here once configured in the villa CMS.</p>
              <PrimaryButton href="/contact" variant="lime" className="mt-4">
                Enquire Directly
              </PrimaryButton>
            </div>
          )}

          {/* Mobile Horizontal Snap Carousel */}
          {rooms.length > 0 ? (
            <div className={styles.mobileSection}>
              <div className={styles.mobileHeader}>
                <SectionLabel number="03" dot className="text-[rgba(255,255,255,0.72)]">
                  {home.stay.eyebrow}
                </SectionLabel>
                <EditorialHeading
                  as="h2"
                  size="h2"
                  text={home.stay.heading}
                  className="mt-3 text-white"
                />
                <p className={`${styles.headerLead} mt-3`}>
                  En-suite double rooms and a twin room overlooking the lake and courtyard.
                </p>
                <PrimaryButton href={home.stay.cta.href} variant="lime" className="mt-5">
                  {home.stay.cta.label}
                </PrimaryButton>
              </div>

              <div className={styles.mobileRail}>
                {rooms.map((room, index) => {
                  const img = roomDisplayImage(room);
                  const num = String(index + 1).padStart(2, "0");
                  return (
                    <article key={room.slug} className={styles.mobileCard}>
                      <div className={styles.mobileCardMedia}>
                        <PropertyImage
                          photo={asPhoto(img)}
                          sizes="84vw"
                          className="object-cover"
                        />
                        <div className={styles.photoShade} />
                        <div className={styles.photoFooter}>
                          <MediaBadge>{num}</MediaBadge>
                        </div>
                      </div>
                      <div className={styles.mobileCardBody}>
                        <h3 className={styles.mobileCardTitle}>{room.name}</h3>
                        <p className={styles.roomSummary}>{room.summary}</p>
                        <Link href={`/rooms/${room.slug}`} className={styles.roomLink}>
                          <span>View Room</span>
                          <span className={styles.roomLinkArrow} aria-hidden="true">
                            <ArrowUpRight size={14} />
                          </span>
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : null}

          {usingMood || roomsOrigin === "official-website" ? (
            <p className={styles.originNote}>{roomsOriginLabel}</p>
          ) : null}
        </div>
      </PublicContainer>
    </section>
  );
}
