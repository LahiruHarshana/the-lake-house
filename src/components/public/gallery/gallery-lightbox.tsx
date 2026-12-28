"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useRef } from "react";
import { useSmoothScroll } from "@/components/public/motion/use-smooth-scroll";
import type { GalleryPhotoItem } from "./gallery-opening";
import styles from "./gallery.module.css";

export function GalleryLightbox({
  photos,
  activeIndex,
  onClose,
  onMove,
}: {
  photos: readonly GalleryPhotoItem[];
  activeIndex: number | null;
  onClose: () => void;
  onMove: (delta: number) => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const { pause, resume } = useSmoothScroll();

  const isOpen = activeIndex !== null && photos.length > 0;
  const safeIndex = isOpen ? Math.min(Math.max(0, activeIndex!), photos.length - 1) : 0;
  const active = isOpen ? photos[safeIndex] : null;

  useEffect(() => {
    if (!isOpen) return;
    pause();
    const previousFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();

    let touchStartX = 0;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onMove(1);
      if (event.key === "ArrowLeft") onMove(-1);
      if (event.key === "Tab") {
        const focusables = dialogRef.current?.querySelectorAll<HTMLElement>("button");
        if (!focusables?.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const onTouchStart = (event: TouchEvent) => {
      touchStartX = event.changedTouches[0]?.clientX ?? 0;
    };

    const onTouchEnd = (event: TouchEvent) => {
      const endX = event.changedTouches[0]?.clientX ?? touchStartX;
      const delta = endX - touchStartX;
      if (Math.abs(delta) < 48) return;
      if (delta < 0) onMove(1);
      else onMove(-1);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    return () => {
      document.body.style.overflow = prevOverflow;
      resume();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
      previousFocus?.focus();
    };
  }, [isOpen, onClose, onMove, pause, resume]);

  // Preload only adjacent photographs while lightbox is open
  useEffect(() => {
    if (!isOpen || photos.length <= 1) return;
    const prev = photos[(safeIndex - 1 + photos.length) % photos.length];
    const next = photos[(safeIndex + 1) % photos.length];
    [prev, next].forEach((item) => {
      if (!item) return;
      const img = new window.Image();
      img.src = item.src;
    });
  }, [isOpen, photos, safeIndex]);

  if (!isOpen || !active) return null;

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-lenis-prevent=""
      className={styles.lightbox}
      onClick={onClose}
    >
      <div className={styles.lightboxTop} onClick={(e) => e.stopPropagation()}>
        <span className={styles.lightboxCounter}>
          {String(safeIndex + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
        </span>
        <button
          ref={closeBtnRef}
          type="button"
          className={styles.lightboxIconBtn}
          onClick={onClose}
          aria-label="Close lightbox"
        >
          <X size={20} />
        </button>
      </div>

      <div className={styles.lightboxStage} onClick={(e) => e.stopPropagation()}>
        {photos.length > 1 ? (
          <button
            type="button"
            className={`${styles.lightboxIconBtn} ${styles.lightboxNav} ${styles.lightboxPrev}`}
            onClick={() => onMove(-1)}
            aria-label="Previous photograph"
          >
            <ChevronLeft size={20} />
          </button>
        ) : null}

        <div key={active.src} className={styles.lightboxImageWrap}>
          <Image
            src={active.src}
            alt={active.alt}
            fill
            sizes="92vw"
            className="object-contain"
            priority
          />
        </div>

        {photos.length > 1 ? (
          <button
            type="button"
            className={`${styles.lightboxIconBtn} ${styles.lightboxNav} ${styles.lightboxNext}`}
            onClick={() => onMove(1)}
            aria-label="Next photograph"
          >
            <ChevronRight size={20} />
          </button>
        ) : null}
      </div>

      <div className={styles.lightboxBottom} onClick={(e) => e.stopPropagation()}>
        {active.category ? <span className={styles.lightboxCategory}>{active.category}</span> : null}
        <p id={titleId} className={styles.lightboxCaption}>
          {active.caption}
        </p>
      </div>
    </div>
  );
}
