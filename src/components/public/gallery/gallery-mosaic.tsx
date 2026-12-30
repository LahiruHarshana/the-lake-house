"use client";

import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { PropertyPhotograph } from "@/content/property";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { useScopedGsap } from "@/components/public/home/cinematic-sections/motion/use-scoped-gsap";
import { usePublicReducedMotion } from "@/components/public/openbrief";
import { cn } from "@/lib/cn";
import type { GalleryPhotoItem } from "./gallery-opening";
import styles from "./gallery.module.css";

const desktopRatios = [
  styles.ratioPortrait,
  styles.ratioLandscape,
  styles.ratioSquare,
  styles.ratioTall,
  styles.ratioWide,
  styles.ratioPortrait,
] as const;

export type MosaicEntry = {
  photo: GalleryPhotoItem;
  lightboxIndex: number;
};

export function GalleryMosaicGroup({
  entries,
  groupKey,
  onSelect,
}: {
  entries: readonly MosaicEntry[];
  groupKey: string;
  onSelect: (lightboxIndex: number) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduced = usePublicReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const useTwoCols = entries.length <= 4;
  const colCount = isDesktop && !useTwoCols ? 3 : 2;

  useScopedGsap(
    rootRef,
    !reduced && entries.length > 0,
    ({ gsap, root }) => {
      const mm = gsap.matchMedia();

      // Desktop 3-column differential parallax
      mm.add("(min-width: 900px)", () => {
        const cols = root.querySelectorAll<HTMLElement>("[data-gal-col]");
        const ranges: readonly [number, number][] = [
          [-28, 28],
          [48, -48],
          [-36, 36],
        ];
        cols.forEach((col, i) => {
          const [fromY, toY] = ranges[i] ?? [-24, 24];
          gsap.fromTo(
            col,
            { y: fromY },
            {
              y: toY,
              ease: "none",
              scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });

      // Mobile 2-column subtle parallax
      mm.add("(max-width: 899px)", () => {
        const cols = root.querySelectorAll<HTMLElement>("[data-gal-col]");
        cols.forEach((col, i) => {
          const fromY = i % 2 === 0 ? -8 : 12;
          const toY = i % 2 === 0 ? 8 : -12;
          gsap.fromTo(
            col,
            { y: fromY },
            {
              y: toY,
              ease: "none",
              scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      });

      // Individual photograph clip-path + scale entrance (plays once, never resets on reverse)
      const tiles = root.querySelectorAll<HTMLElement>("[data-gal-tile]");
      tiles.forEach((tile, idx) => {
        const inner = tile.querySelector<HTMLElement>("[data-gal-tile-inner]");
        gsap.fromTo(
          tile,
          { clipPath: "inset(0% 0% 12% 0% round 24px)", y: 20 },
          {
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            y: 0,
            duration: 0.95,
            delay: (idx % 3) * 0.07,
            ease: "power3.out",
            scrollTrigger: { trigger: tile, start: "top 90%", once: true },
          },
        );
        if (inner) {
          gsap.fromTo(
            inner,
            { scale: 1.06 },
            {
              scale: 1,
              duration: 1.05,
              delay: (idx % 3) * 0.07,
              ease: "power3.out",
              scrollTrigger: { trigger: tile, start: "top 90%", once: true },
            },
          );
        }
      });
    },
    [groupKey, entries.length, colCount],
  );

  if (entries.length === 0) return null;

  const columns = Array.from({ length: colCount }, (_, colIdx) =>
    entries.filter((_, idx) => idx % colCount === colIdx),
  );

  return (
    <div
      ref={rootRef}
      className={colCount === 2 ? styles.mosaicGrid2 : styles.mosaicGrid3}
    >
      {columns.map((column, colIdx) => (
        <div
          key={colIdx}
          data-gal-col=""
          className={cn(
            styles.mosaicCol,
            colCount === 3 && colIdx === 1 && styles.mosaicColCenter,
            colCount === 3 && colIdx === 2 && styles.mosaicColRight,
          )}
        >
          {column.map((entry, rowIdx) => {
            const ratioClass = desktopRatios[(colIdx + rowIdx * 2) % desktopRatios.length]!;
            return (
              <button
                key={entry.photo.src}
                type="button"
                className={styles.tileBtn}
                onClick={() => onSelect(entry.lightboxIndex)}
                aria-label={`View ${entry.photo.caption}`}
              >
                <div data-gal-tile="" className={cn(styles.tileReveal, ratioClass)}>
                  <div data-gal-tile-inner="" className={styles.tileMedia}>
                    <PropertyImage
                      photo={entry.photo as PropertyPhotograph}
                      sizes={useTwoCols ? "(min-width: 900px) 46vw, 48vw" : "(min-width: 900px) 33vw, 48vw"}
                      className="object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className={styles.tileOverlay} aria-hidden="true" />
                  <div className={styles.tileFooter} aria-hidden="true">
                    <div className={styles.tileMeta}>
                      {entry.photo.category ? (
                        <span className={styles.tileCategory}>{entry.photo.category}</span>
                      ) : null}
                      <span className={styles.tileCaption}>{entry.photo.caption}</span>
                    </div>
                    <span className={styles.tileExpandIcon}>
                      <ArrowUpRight size={15} />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
