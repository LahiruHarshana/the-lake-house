"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PublishedRoom } from "@/types/published-room";
import { roomDisplayImage } from "@/lib/public-room-display";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import type { PropertyPhotograph } from "@/content/property";
import { lineReveal } from "@/components/public/home/sections/creative-02/gsap";
import { PrimaryButton } from "@/components/public/openbrief";
import styles from "./rooms.module.css";

function asPhoto(image: ReturnType<typeof roomDisplayImage>): PropertyPhotograph {
  return { src: image.src, alt: image.alt, caption: image.caption, category: "Rooms" };
}

export function RoomDiscovery({ rooms, origin }: { rooms: PublishedRoom[]; origin: PublishedRoom["origin"] }) {
  const [active, setActive] = useState(0);
  const room = rooms[active];
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const display = room ? roomDisplayImage(room) : null;

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    let cleanup = () => {};
    void lineReveal(root, "[data-room-reveal]").then((fn) => {
      cleanup = fn;
    });
    return () => cleanup();
  }, []);

  if (!room || !display) return null;

  const onKey = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, rooms.length - 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    }
  };

  return (
    <section ref={sectionRef} id="discover" className={`${styles.rooms} ${styles.discovery}`} onKeyDown={onKey}>
      <div className={styles.shell}>
        <div className={styles.discoveryCard}>
          <div className={`${styles.desktopOnly} ${styles.discoveryLayout}`}>
            <div className={styles.visual} aria-live="polite">
              <div key={room.slug} className={styles.visualCrossfade}>
                <PropertyImage
                  photo={asPhoto(display)}
                  className="object-cover"
                  sizes="(max-width: 1023px) 0px, 44vw"
                  loading="lazy"
                />
                {!display.verifiedRoomMedia ? (
                  <div className={styles.fallbackPlate}>
                    <p className={styles.fallbackNum}>0{active + 1}</p>
                    <p className={styles.fallbackNote}>Shared property atmosphere — not room-specific photography.</p>
                  </div>
                ) : null}
              </div>
            </div>

            <div>
              <div className={styles.list} role="tablist" aria-label="Room types">
                {rooms.map((item, index) => (
                  <button
                    key={item.slug}
                    type="button"
                    role="tab"
                    aria-selected={index === active}
                    data-active={index === active ? "true" : "false"}
                    className={styles.roomBtn}
                    onClick={() => setActive(index)}
                  >
                    <span className={styles.roomBtnIndex}>0{index + 1}</span>
                    <span className={styles.roomBtnName}>{item.name}</span>
                    <span className={styles.roomBtnView}>{item.viewType}</span>
                  </button>
                ))}
              </div>
              <RoomPanel room={room} index={active} />
            </div>
          </div>

          <div className={styles.mobileOnly}>
            <div ref={trackRef} className={styles.mobileTrack} data-mobile-track="">
              {rooms.map((item, index) => {
                const img = roomDisplayImage(item);
                return (
                  <article key={item.slug} className={styles.mobileCard}>
                    <div className="relative aspect-[5/4] overflow-hidden rounded-[18px]">
                      <PropertyImage photo={asPhoto(img)} className="object-cover" sizes="88vw" loading="lazy" />
                      {!img.verifiedRoomMedia ? (
                        <div className={styles.fallbackPlate}>
                          <p className={styles.fallbackNum}>0{index + 1}</p>
                        </div>
                      ) : null}
                    </div>
                    <div className="pt-4">
                      <h2 className="text-2xl font-medium tracking-[-0.025em] text-white">{item.name}</h2>
                      <p className="mt-2 text-sm leading-relaxed text-[rgba(255,255,255,0.78)]">{item.summary}</p>
                      <div className="mt-4">
                        <PrimaryButton href={`/rooms/${item.slug}`} variant="lime">
                          View Room
                        </PrimaryButton>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {origin === "official-website" ? (
            <p className="mt-8 max-w-2xl border-t border-[rgba(255,255,255,0.12)] pt-6 text-sm leading-6 text-[rgba(255,255,255,0.68)]" data-room-reveal="">
              Room names come from the official Lake House website. Guest counts, nightly rates, and room-specific photographs are omitted until the property publishes them here.
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function RoomPanel({ room, index }: { room: PublishedRoom; index: number }) {
  return (
    <div className={styles.roomPanel} role="tabpanel">
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--lh-lime)]">
        0{index + 1} · {room.bedConfiguration}
      </p>
      <p className="mt-3 text-base leading-7 text-[rgba(255,255,255,0.88)]">{room.summary}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="rounded-full border border-[rgba(255,255,255,0.18)] px-3 py-1 text-xs text-[rgba(255,255,255,0.84)]">
          {room.bathroom}
        </span>
        {room.facilities.map((facility) => (
          <span
            key={facility}
            className="rounded-full border border-[rgba(255,255,255,0.18)] px-3 py-1 text-xs text-[rgba(255,255,255,0.84)]"
          >
            {facility}
          </span>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <PrimaryButton href={`/rooms/${room.slug}`} variant="lime">
          View Room Details
        </PrimaryButton>
        <Link
          href={`/booking?room=${encodeURIComponent(room.slug)}`}
          className="inline-flex min-h-[46px] items-center rounded-full border border-[rgba(255,255,255,0.28)] px-5 text-sm font-medium text-white transition hover:bg-white/10"
        >
          Request Stay
        </Link>
      </div>
    </div>
  );
}
