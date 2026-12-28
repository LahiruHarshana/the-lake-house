"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import type { PropertyPhotograph } from "@/content/property";

type Photo = PropertyPhotograph | { src: string; alt: string; caption: string; category: string };

export function GalleryGrid({ photographs }: { photographs: Photo[] }) {
  const categories = ["All", ...new Set(photographs.map((photo) => photo.category).filter(Boolean))];
  const [filter, setFilter] = useState("All");
  const [active, setActive] = useState<Photo | null>(null);
  const titleId = useId();
  const visible = filter === "All" ? photographs : photographs.filter((photo) => photo.category === filter);

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        const index = visible.findIndex((photo) => photo.src === active.src);
        const next = event.key === "ArrowRight" ? index + 1 : index - 1;
        const photo = visible[(next + visible.length) % visible.length];
        if (photo) setActive(photo);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, visible]);

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Gallery categories">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={filter === item}
            className={`rounded-full px-4 py-2 text-sm ${filter === item ? "bg-forest text-white" : "border border-line bg-white"}`}
            onClick={() => setFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((photo) => (
          <button key={photo.src} type="button" className="media-card text-left" onClick={() => setActive(photo)}>
            <Image src={photo.src} alt={photo.alt} width={900} height={1125} className="aspect-[4/5] w-full object-cover" />
            <span className="block px-4 py-3 text-sm">{photo.caption}</span>
          </button>
        ))}
      </div>
      {active ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-deep/80 p-4" role="dialog" aria-modal="true" aria-labelledby={titleId}>
          <div className="max-h-[90vh] max-w-5xl overflow-auto rounded-3xl bg-ivory p-3">
            <Image src={active.src} alt={active.alt} width={1600} height={1200} className="max-h-[72vh] w-full rounded-2xl object-contain" />
            <div className="flex items-center justify-between gap-4 px-2 py-3">
              <p id={titleId}>{active.caption}</p>
              <button type="button" className="btn btn-forest" onClick={() => setActive(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
