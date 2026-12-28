"use client";

import { useRef } from "react";
import { useScopedGsap } from "@/components/public/home/cinematic-sections/motion/use-scoped-gsap";
import { EditorialHeading } from "@/components/public/openbrief";
import { cn } from "@/lib/cn";
import { useAboutReducedMotion } from "./about-motion";
import styles from "./about.module.css";

const principles = [
  {
    num: "01",
    title: "Natural Ventilation",
    desc: "Built for the tropical climate with cross-breezes and ceiling fans in every room rather than sealed air conditioning.",
    offset: 24,
    colClass: styles.philosophyCol1,
  },
  {
    num: "02",
    title: "Local Materials",
    desc: "Constructed using local timber, stone pavers, and terracotta tiles that weather naturally beside the lake.",
    offset: 32,
    colClass: styles.philosophyCol2,
  },
  {
    num: "03",
    title: "Solar Power",
    desc: "Environmental consciousness is part of the house design, incorporating solar power into daily villa operations.",
    offset: 40,
    colClass: styles.philosophyCol3,
  },
  {
    num: "04",
    title: "Open Living",
    desc: "Open sitting and dining rooms look straight onto Koggala Lake, blurring the boundary between house and garden.",
    offset: 48,
    colClass: styles.philosophyCol4,
  },
] as const;

export function AboutPhilosophy({
  eyebrow = "(05) Our Philosophy",
  heading = "Built for the climate.",
  emphasis,
  lead = "Designed in 2010 as a modern, environmentally conscious residence that belongs naturally to its lakeside setting.",
  items,
}: {
  eyebrow?: string;
  heading?: string;
  emphasis?: string;
  lead?: string;
  items?: Array<{ num: string; title: string; desc: string }>;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useAboutReducedMotion();
  const resolvedPrinciples =
    items && items.length > 0
      ? items.map((item, index) => {
          const fallback = principles[index % principles.length]!;
          return {
            num: item.num || fallback.num,
            title: item.title || fallback.title,
            desc: item.desc || fallback.desc,
            offset: fallback.offset,
            colClass: fallback.colClass,
          };
        })
      : principles;

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const cols = root.querySelectorAll<HTMLElement>("[data-phil-col]");
      const lines = root.querySelectorAll<HTMLElement>("[data-phil-line]");

      if (lines.length) {
        gsap.fromTo(
          lines,
          { scaleY: 0 },
          {
            scaleY: 1,
            stagger: 0.08,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: { trigger: root, start: "top 75%", once: true },
          },
        );
      }

      cols.forEach((col, index) => {
        const offset = principles[index]?.offset ?? 24;
        gsap.fromTo(
          col,
          { y: offset, autoAlpha: 0.45 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.85,
            delay: index * 0.06,
            ease: "power3.out",
            scrollTrigger: { trigger: root, start: "top 76%", once: true },
          },
        );
      });
    },
    [],
  );

  return (
    <section ref={rootRef} className={styles.philosophySection} aria-labelledby="about-philosophy-heading">
      <div className={styles.shell}>
        <div className={styles.philosophyCard}>
          <div className={styles.philosophyTop}>
            <div>
              <p className={styles.label} style={{ color: "rgba(255,255,255,0.72)" }}>
                <span className={styles.limeDot} aria-hidden="true" />
                <span>{eyebrow}</span>
              </p>
              <EditorialHeading
                as="h2"
                id="about-philosophy-heading"
                size="h2"
                text={heading}
                accent={emphasis}
                className="mt-4 text-white"
              />
            </div>
            <p className="m-0 max-w-[30rem] text-base leading-relaxed text-[rgba(255,255,255,0.78)]">
              {lead}
            </p>
          </div>

          <div className={styles.philosophyGrid}>
            {resolvedPrinciples.map((item) => (
              <article key={item.num} data-phil-col="" className={cn(styles.philosophyCol, item.colClass)}>
                <span className={styles.philosophyLine} data-phil-line="" aria-hidden="true" />
                <p className={styles.philosophyNum}>
                  <span className={styles.limeDot} aria-hidden="true" />
                  <span>{item.num}</span>
                </p>
                <h3 className={styles.philosophyTitle}>{item.title}</h3>
                <p className={styles.philosophyDesc}>{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
