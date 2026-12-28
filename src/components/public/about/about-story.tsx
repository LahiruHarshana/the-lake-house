"use client";

import { useRef } from "react";
import { useScopedGsap } from "@/components/public/home/cinematic-sections/motion/use-scoped-gsap";
import { useAboutReducedMotion } from "./about-motion";
import styles from "./about.module.css";

export function AboutStory({ text }: { text: string }) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useAboutReducedMotion();
  const words = text.trim().split(/\s+/).filter(Boolean);

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const tokens = root.querySelectorAll<HTMLElement>("[data-story-word]");
      if (!tokens.length) return;

      gsap.fromTo(
        tokens,
        { color: "rgba(86, 100, 92, 0.42)" },
        {
          color: "#0B110E",
          stagger: 0.04,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top 78%",
            end: "bottom 45%",
            scrub: true,
          },
        },
      );
    },
    [text],
  );

  return (
    <section ref={rootRef} className={styles.storySection} aria-labelledby="about-story-label">
      <div className={styles.editorialShell}>
        <div className={styles.fullRule} />
        <div className={styles.storyGrid}>
          <p id="about-story-label" className={styles.label}>
            <span className={styles.limeDot} aria-hidden="true" />
            <span>(01) Our Story</span>
          </p>

          <p className={styles.storyStatement}>
            {words.map((word, index) => (
              <span key={`${index}-${word}`}>
                <span className={styles.wordToken} data-story-word="">
                  {word}
                </span>
                {index < words.length - 1 ? " " : ""}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
