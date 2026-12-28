"use client";

import { useRef } from "react";
import { useScopedGsap } from "@/components/public/home/cinematic-sections/motion/use-scoped-gsap";
import { EditorialHeading } from "@/components/public/openbrief";
import { useAboutReducedMotion } from "./about-motion";
import styles from "./about.module.css";

const chapters = [
  {
    number: "01",
    title: "The Setting",
    copy: "Set on the quiet shores of Koggala Lake at Habaraduwa, near Galle and the southern coast.",
  },
  {
    number: "02",
    title: "The House",
    copy: "Constructed in 2010 and designed by a British architect as a modern, environmentally conscious residence.",
  },
  {
    number: "03",
    title: "The Garden",
    copy: "Framed by a central frangipani courtyard, tropical greenery, and an infinity pool looking onto the water.",
  },
  {
    number: "04",
    title: "The Stay",
    copy: "Available as a private whole-villa escape or by individual en-suite room, hosted by an attentive local team.",
  },
] as const;

export function AboutJourney({
  eyebrow = "(02) The Journey",
  heading = "From arrival to stillness.",
  emphasis,
  lead = "Every part of the house is arranged around lake breezes, shaded verandas, and an unhurried daily pace.",
  items,
}: {
  eyebrow?: string;
  heading?: string;
  emphasis?: string;
  lead?: string;
  items?: Array<{ number: string; title: string; copy: string }>;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useAboutReducedMotion();
  const journeyChapters = items && items.length > 0 ? items : chapters;

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const line = root.querySelector<HTMLElement>("[data-timeline-line-desktop]");
        const dots = root.querySelectorAll<HTMLElement>("[data-timeline-dot]");
        const items = root.querySelectorAll<HTMLElement>("[data-timeline-item]");

        if (line) {
          gsap.fromTo(
            line,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: { trigger: root, start: "top 75%", end: "center 52%", scrub: true },
            },
          );
        }
        if (dots.length) {
          gsap.fromTo(
            dots,
            { scale: 0.4, autoAlpha: 0.3 },
            {
              scale: 1,
              autoAlpha: 1,
              stagger: 0.12,
              ease: "none",
              scrollTrigger: { trigger: root, start: "top 75%", end: "center 52%", scrub: true },
            },
          );
        }
        if (items.length) {
          gsap.fromTo(
            items,
            { y: 18 },
            {
              y: 0,
              stagger: 0.1,
              ease: "none",
              scrollTrigger: { trigger: root, start: "top 78%", end: "center 50%", scrub: true },
            },
          );
        }
      });

      mm.add("(max-width: 1023px)", () => {
        const line = root.querySelector<HTMLElement>("[data-timeline-line-mobile]");
        if (line) {
          gsap.fromTo(
            line,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: { trigger: root, start: "top 78%", end: "bottom 60%", scrub: true },
            },
          );
        }
      });
    },
    [],
  );

  return (
    <section ref={rootRef} className={styles.journeySection} aria-labelledby="about-journey-heading">
      <div className={styles.editorialShell}>
        <div className={styles.journeyHeader}>
          <div>
            <p className={styles.label}>
              <span className={styles.limeDot} aria-hidden="true" />
              <span>{eyebrow}</span>
            </p>
            <EditorialHeading
              as="h2"
              id="about-journey-heading"
              size="h2"
              text={heading}
              accent={emphasis}
              className="mt-4"
            />
          </div>
          <p className={styles.journeyLead}>
            {lead}
          </p>
        </div>

        <div className={styles.timelineWrap}>
          <div className={styles.timelineLineDesktop}>
            <span className={styles.timelineLineDesktopFill} data-timeline-line-desktop="" />
          </div>
          <div className={styles.timelineLineMobile}>
            <span className={styles.timelineLineMobileFill} data-timeline-line-mobile="" />
          </div>

          <div className={styles.timelineGrid}>
            {journeyChapters.map((chapter) => (
              <article key={chapter.number} className={styles.timelineItem} data-timeline-item="">
                <span className={styles.timelineDot} data-timeline-dot="" aria-hidden="true" />
                <p className={styles.timelineNum}>{chapter.number}</p>
                <h3 className={styles.timelineTitle}>{chapter.title}</h3>
                <p className={styles.timelineCopy}>{chapter.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
