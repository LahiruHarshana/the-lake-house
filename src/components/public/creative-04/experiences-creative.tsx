"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PropertyPhotograph } from "@/content/property";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { lineReveal } from "@/components/public/home/sections/creative-02/gsap";
import styles from "./creative-public.module.css";

export type ExperienceItem = {
  title: string;
  text: string;
  image: Pick<PropertyPhotograph, "src" | "alt"> & Partial<Pick<PropertyPhotograph, "caption" | "category">>;
};

function asPhoto(image: ExperienceItem["image"]): PropertyPhotograph {
  return {
    src: image.src,
    alt: image.alt,
    caption: image.caption ?? "",
    category: image.category ?? "Garden",
  };
}

export function ExperiencesCreative({
  experiences,
  nearbyNotes,
}: {
  experiences: readonly ExperienceItem[];
  nearbyNotes: readonly string[];
}) {
  const [active, setActive] = useState(0);
  const item = experiences[active];
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let cleanup = () => {};
    void lineReveal(root, "[data-exp-reveal]").then((fn) => {
      cleanup = fn;
    });
    return () => cleanup();
  }, []);

  if (!item) return null;

  return (
    <section ref={rootRef} className={`${styles.page} ${styles.section}`}>
      <div className={styles.shell}>
        <div className={`${styles.expLayout} ${styles.desktopOnly}`}>
          <div className={styles.expVisual} aria-live="polite">
            <PropertyImage key={item.image.src} photo={asPhoto(item.image)} className="object-cover" sizes="52vw" loading="lazy" />
          </div>
          <div>
            <div className={styles.expList} role="tablist" aria-label="Experiences">
              {experiences.map((row, index) => (
                <button
                  key={row.title}
                  type="button"
                  role="tab"
                  aria-selected={index === active}
                  data-active={index === active ? "true" : "false"}
                  className={styles.expBtn}
                  onClick={() => setActive(index)}
                >
                  <span className="text-xs font-medium tracking-[0.08em] text-[var(--c-muted)] uppercase">0{index + 1}</span>
                  <span className="block text-2xl font-medium tracking-[-0.025em]">{row.title}</span>
                </button>
              ))}
            </div>
            <div className="mt-4" role="tabpanel">
              <h2 className={styles.h2}>{item.title}</h2>
              <p className={`${styles.body} mt-4`}>{item.text}</p>
              <p className="mt-3 text-sm text-[var(--c-muted)]">On the property — arrangements with the villa team.</p>
            </div>
          </div>
        </div>
        <div className={styles.mobileStack}>
          {experiences.map((row) => (
            <article key={row.title}>
              <div className={styles.expVisual}>
                <PropertyImage photo={asPhoto(row.image)} className="object-cover" sizes="100vw" loading="lazy" />
              </div>
              <h2 className={`${styles.h2} mt-4`}>{row.title}</h2>
              <p className={`${styles.body} mt-3`}>{row.text}</p>
            </article>
          ))}
        </div>
        <div className="mt-12 border-t border-[rgba(16,39,31,0.12)] pt-10" data-exp-reveal="">
          <p className={styles.eyebrow}>Nearby</p>
          <h2 className={`${styles.h2} mt-3`}>Not operated by the villa</h2>
          {nearbyNotes.map((note) => (
            <p key={note} className={`${styles.body} mt-4 max-w-3xl`}>
              {note}
            </p>
          ))}
          <Link href="/contact" className={`${styles.ctaLine} mt-6 inline-flex`}>
            Ask about arrangements
          </Link>
        </div>
      </div>
    </section>
  );
}