"use client";

import { useCallback, useMemo, useState } from "react";
import { scheduleScrollTriggerRefresh } from "@/components/public/home/sections/creative-02/gsap";
import { GalleryFilters } from "./gallery-filters";
import { GalleryFeature } from "./gallery-feature";
import { GalleryIntro } from "./gallery-intro";
import { GalleryLightbox } from "./gallery-lightbox";
import { GalleryMosaicGroup, type MosaicEntry } from "./gallery-mosaic";
import { GalleryOpening, type GalleryPhotoItem } from "./gallery-opening";
import styles from "./gallery.module.css";

export function CinematicGallery({
  eyebrow,
  title,
  description,
  photographs,
}: {
  eyebrow: string;
  title: string;
  description: string;
  photographs: readonly GalleryPhotoItem[];
}) {
  const categories = useMemo(
    () => ["All", ...new Set(photographs.map((p) => p.category).filter((c): c is string => Boolean(c)))],
    [photographs],
  );

  const [filter, setFilter] = useState("All");
  const [transitioning, setTransitioning] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visible = useMemo(
    () => (filter === "All" ? photographs : photographs.filter((p) => p.category === filter)),
    [filter, photographs],
  );

  const handleSelectCategory = useCallback(
    (category: string) => {
      if (category === filter) return;
      setLightboxIndex(null);
      setTransitioning(true);
      window.setTimeout(() => {
        setFilter(category);
        setTransitioning(false);
        requestAnimationFrame(() => scheduleScrollTriggerRefresh());
      }, 180);
    },
    [filter],
  );

  const handleMove = useCallback(
    (delta: number) => {
      if (!visible.length) return;
      setLightboxIndex((curr) => {
        if (curr === null) return 0;
        return (curr + delta + visible.length) % visible.length;
      });
    },
    [visible.length],
  );

  // Split visible collection into Opening Image + Mosaic Group 1 + Featured Break + Mosaic Group 2
  const hasOpening = filter === "All" && visible.length >= 2;
  const openingPhoto = hasOpening ? visible[0]! : null;
  const restEntries: MosaicEntry[] = useMemo(
    () =>
      visible
        .map((photo, idx) => ({ photo, lightboxIndex: idx }))
        .slice(hasOpening ? 1 : 0),
    [visible, hasOpening],
  );

  const hasFeatureBreak = restEntries.length >= 9;
  const group1 = hasFeatureBreak ? restEntries.slice(0, 7) : restEntries;
  const featureEntry = hasFeatureBreak ? restEntries[7]! : null;
  const group2 = hasFeatureBreak ? restEntries.slice(8) : [];

  return (
    <div className={styles.galleryPage} data-gallery-page="">
      <GalleryIntro eyebrow={eyebrow} title={title} description={description} />

      {openingPhoto ? (
        <GalleryOpening photo={openingPhoto} onOpen={() => setLightboxIndex(0)} />
      ) : null}

      <div className={styles.shell} data-gallery-stable-shell="">
        <GalleryFilters categories={categories} active={filter} onSelect={handleSelectCategory} />

        <div
          className={styles.mosaicSection}
          style={{ opacity: transitioning ? 0.35 : 1 }}
        >
          {visible.length === 0 ? (
            <div className="rounded-[var(--lh-radius-card)] bg-[var(--lh-surface-soft)] p-10 text-center">
              <p className="text-base text-[var(--lh-text-muted)]">
                No photographs are currently published in this category.
              </p>
            </div>
          ) : visible.length === 1 ? (
            <GalleryFeature photo={visible[0]!} onOpen={() => setLightboxIndex(0)} />
          ) : (
            <>
              <GalleryMosaicGroup
                entries={group1}
                groupKey={`${filter}-g1`}
                onSelect={(idx) => setLightboxIndex(idx)}
              />
              {featureEntry ? (
                <GalleryFeature
                  photo={featureEntry.photo}
                  onOpen={() => setLightboxIndex(featureEntry.lightboxIndex)}
                />
              ) : null}
              {group2.length > 0 ? (
                <GalleryMosaicGroup
                  entries={group2}
                  groupKey={`${filter}-g2`}
                  onSelect={(idx) => setLightboxIndex(idx)}
                />
              ) : null}
            </>
          )}
        </div>
      </div>

      <GalleryLightbox
        photos={visible}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onMove={handleMove}
      />
    </div>
  );
}
