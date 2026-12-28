"use client";

import { useCallback, useEffect, useId, useState } from "react";
import type { PublicRoomImage } from "@/types/published-room";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { useSmoothScroll } from "@/components/public/motion/use-smooth-scroll";
import type { PropertyPhotograph } from "@/content/property";
import styles from "./rooms.module.css";

function asPhoto(image: PublicRoomImage): PropertyPhotograph {
  return { src: image.src, alt: image.alt, caption: image.caption, category: "Rooms" };
}

export function RoomGalleryCreative({ images }: { images: PublicRoomImage[] }) {
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const titleId = useId();
  const active = images[index];
  const { pause, resume } = useSmoothScroll();

  const move = useCallback(
    (delta: number) => {
      setIndex((value) => (value + delta + images.length) % images.length);
    },
    [images.length],
  );

  useEffect(() => {
    if (!lightbox) return;
    pause();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(false);
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      resume();
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox, move, pause, resume]);

  if (!active) {
    return (
      <div className={styles.placeholderPanel}>
        <p className={styles.eyebrow}>Photography</p>
        <p className="font-[family-name:var(--font-cormorant)] text-3xl">Room imagery forthcoming</p>
        <p className="mt-3 max-w-md text-sm text-[var(--r-muted)]">
          Verified room-specific photographs will appear here when published in the CMS. Until then, the editorial introduction above describes the accommodation.
        </p>
      </div>
    );
  }

  return (
    <div>
      <button type="button" className={`${styles.galleryMain} block w-full`} onClick={() => setLightbox(true)}>
        <PropertyImage photo={asPhoto(active)} className="object-cover" sizes="(max-width: 1024px) 100vw, 55vw" priority loading="eager" />
      </button>
      {images.length > 1 ? (
        <div className={`${styles.galleryThumbs} ${styles.desktopOnly}`}>
          {images.map((image, i) => (
            <button
              key={image.src}
              type="button"
              className={styles.thumb}
              data-active={i === index ? "true" : "false"}
              onClick={() => setIndex(i)}
              aria-label={`Show photograph ${i + 1}`}
            >
              <PropertyImage photo={asPhoto(image)} className="object-cover" sizes="96px" />
            </button>
          ))}
        </div>
      ) : null}
      {images.length > 1 ? (
        <div className={`${styles.mobileGallery} ${styles.mobileOnly}`} aria-label="Room photographs">
          {images.map((image, i) => (
            <div key={image.src} className={styles.mobileGallerySlide}>
              <button type="button" className={`${styles.mobileGallerySlide} relative aspect-[4/3] w-full`} onClick={() => { setIndex(i); setLightbox(true); }}>
                <PropertyImage photo={asPhoto(image)} className="object-cover" sizes="100vw" loading={i === 0 ? "eager" : "lazy"} />
              </button>
            </div>
          ))}
        </div>
      ) : null}
      <p className="mt-2 text-xs text-[var(--r-muted)]">
        {index + 1} / {images.length}
        {active.verifiedRoomMedia ? "" : " · Shared property photograph"}
      </p>
      {lightbox ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#10271f]/88 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          data-lenis-prevent=""
        >
          <table className="sr-only">
            <caption id={titleId}>{active.caption || active.alt}</caption>
          </table>
          <button type="button" className="absolute top-4 right-4 text-white" onClick={() => setLightbox(false)}>
            Close
          </button>
          <button type="button" className="absolute top-1/2 left-3 -translate-y-1/2 text-white" onClick={() => move(-1)} aria-label="Previous">
            ‹
          </button>
          <div className="max-h-[88vh] max-w-5xl">
            <PropertyImage photo={asPhoto(active)} className="max-h-[80vh] w-auto object-contain" sizes="90vw" fill={false} width={1600} height={1200} />
          </div>
          <button type="button" className="absolute top-1/2 right-3 -translate-y-1/2 text-white" onClick={() => move(1)} aria-label="Next">
            ›
          </button>
        </div>
      ) : null}
    </div>
  );
}