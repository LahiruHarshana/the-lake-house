"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import type { PropertyPhotograph } from "@/content/property";

export function RoomGallery({ photographs }: { photographs: PropertyPhotograph[] }) {
  const [active, setActive] = useState<PropertyPhotograph | null>(null);
  const titleId = useId();
  const photo = photographs[0];

  useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);

  if (!photo) return null;

  return (
    <>
      <button type="button" className="media-card block w-full text-left" onClick={() => setActive(photo)}>
        <div className="relative min-h-[280px] lg:min-h-[360px]">
          <Image src={photo.src} alt={photo.alt} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 40vw" />
        </div>
        <p className="px-4 py-3 text-sm text-muted">{photo.caption}</p>
      </button>
      {active ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-forest-deep/85 p-4" role="dialog" aria-modal="true" aria-labelledby={titleId}>
          <div className="max-h-[90vh] max-w-5xl overflow-auto rounded-3xl bg-ivory p-3">
            <Image src={active.src} alt={active.alt} width={1600} height={1200} className="max-h-[72vh] w-full rounded-2xl object-contain" />
            <div className="flex flex-wrap items-center justify-between gap-4 px-2 py-3">
              <p id={titleId} className="max-w-xl text-sm text-muted">
                {active.caption}. The published room photograph is not labelled to a specific bedroom on the official site.
              </p>
              <button type="button" className="btn btn-forest" onClick={() => setActive(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}