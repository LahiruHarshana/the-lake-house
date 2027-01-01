"use client";

import { useCallback, useEffect, useId, useState } from "react";
import type { PropertyPhotograph } from "@/content/property";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { useSmoothScroll } from "@/components/public/motion/use-smooth-scroll";
import styles from "./creative-public.module.css";

type Photo = PropertyPhotograph | { src: string; alt: string; caption: string; category: string };

type TileLayout = { span: "galleryTileSpan8" | "galleryTileSpan6" | "galleryTileSpan4"; aspect: "galleryTileAspectWide" | "galleryTileAspectTall" };
const spanPattern: TileLayout[] = [
  { span: "galleryTileSpan8", aspect: "galleryTileAspectWide" },
  { span: "galleryTileSpan4", aspect: "galleryTileAspectTall" },
  { span: "galleryTileSpan4", aspect: "galleryTileAspectTall" },
  { span: "galleryTileSpan6", aspect: "galleryTileAspectWide" },
  { span: "galleryTileSpan6", aspect: "galleryTileAspectWide" },
  { span: "galleryTileSpan4", aspect: "galleryTileAspectTall" },
];

export function GalleryCreative({ photographs }: { photographs: Photo[] }) {
  const categories = ["All", ...new Set(photographs.map((photo) => photo.category).filter(Boolean))];
  const [filter, setFilter] = useState("All");
  const [index, setIndex] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const titleId = useId();
  const { pause, resume } = useSmoothScroll();
  const visible = filter === "All" ? photographs : photographs.filter((photo) => photo.category === filter);
  const safeIndex = visible.length ? Math.min(index, visible.length - 1) : 0;
  const active = visible[safeIndex];

  const move = useCallback(
    (delta: number) => {
      if (!visible.length) return;
      setIndex((value) => (value + delta + visible.length) % visible.length);
    },
    [visible.length],
  );

  const selectFilter = useCallback((item: string) => {
    setFilter(item);
    setIndex(0);
    setLightbox(false);
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    pause();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLightbox(false);
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };
    let touchX = 0;
    const onTouchStart = (event: TouchEvent) => {
      touchX = event.changedTouches[0]?.clientX ?? 0;
    };
    const onTouchEnd = (event: TouchEvent) => {
      const endX = event.changedTouches[0]?.clientX ?? touchX;
      const delta = endX - touchX;
      if (Math.abs(delta) < 48) return;
      if (delta < 0) move(1);
      else move(-1);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      resume();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [lightbox, move, pause, resume]);

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <div className={styles.galleryFilters} role="tablist" aria-label="Gallery categories">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={filter === item}
              data-active={filter === item ? "true" : "false"}
              className={styles.filterBtn}
              onClick={() => selectFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <div className={styles.galleryGrid}>
          {visible.map((photo, i) => {
            const layout = spanPattern[i % spanPattern.length]!;
            return (
              <button
                key={photo.src}
                type="button"
                data-gallery-tile=""
                className={`${styles.galleryTile} ${styles[layout.span]} ${styles[layout.aspect]}`}
                onClick={() => {
                  setIndex(i);
                  setLightbox(true);
                }}
              >
                <PropertyImage photo={photo as PropertyPhotograph} className="object-cover" sizes="(max-width:768px) 50vw, 33vw" loading={i < 4 ? "eager" : "lazy"} />
                <span className={styles.galleryCaption}>{photo.caption}</span>
              </button>
            );
          })}
        </div>
      </div>
      {lightbox && active ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#022E24]/92 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          data-lenis-prevent=""
        >
          <p id={titleId} className="sr-only">
            {active.caption}
          </p>
          <button type="button" className="absolute top-4 right-4 text-white" onClick={() => setLightbox(false)}>
            Close
          </button>
          <button type="button" className="absolute top-1/2 left-3 -translate-y-1/2 text-2xl text-white" onClick={() => move(-1)} aria-label="Previous">
            ‹
          </button>
          <LightboxFigure photo={active} />
          <button type="button" className="absolute top-1/2 right-3 -translate-y-1/2 text-2xl text-white" onClick={() => move(1)} aria-label="Next">
            ›
          </button>
          <p className="absolute bottom-6 text-sm text-white/90">
            {safeIndex + 1} / {visible.length}
          </p>
        </div>
      ) : null}
    </div>
  );
}

function LightboxFigure({ photo }: { photo: Photo }) {
  return (
    <div className="max-h-[85vh] max-w-5xl">
      <PropertyImage photo={photo as PropertyPhotograph} className="max-h-[78vh] w-auto object-contain" sizes="90vw" fill={false} width={1600} height={1200} />
      <p className="mt-3 text-center text-sm text-white/85">{photo.caption}</p>
    </div>
  );
}