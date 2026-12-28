"use client";

import { useRef } from "react";
import { localPhotographs } from "@/content/property";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { useScopedGsap } from "@/components/public/home/cinematic-sections/motion/use-scoped-gsap";
import { useAboutReducedMotion } from "./about-motion";
import styles from "./about.module.css";

export function AboutCinematicImage({
  photoOverride,
}: {
  photoOverride?: { url: string; alt: string; caption?: string };
}) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useAboutReducedMotion();
  const photo = photoOverride
    ? {
        ...localPhotographs.villaPool,
        src: photoOverride.url,
        alt: photoOverride.alt || localPhotographs.villaPool.alt,
        caption: photoOverride.caption || localPhotographs.villaPool.caption,
      }
    : localPhotographs.villaPool;

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px)", () => {
        const frame = root.querySelector<HTMLElement>("[data-reveal-frame]");
        const inner = root.querySelector<HTMLElement>("[data-reveal-inner]");
        if (!frame || !inner) return;

        gsap.set(frame, { clipPath: "inset(0% 10% 0% 10% round 36px)" });
        gsap.set(inner, { scale: 1.08 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top 82%",
            end: "center 45%",
            scrub: true,
          },
        });

        tl.to(frame, { clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1 }, 0);
        tl.to(inner, { scale: 1, duration: 1 }, 0);
      });
    },
    [],
  );

  return (
    <section ref={rootRef} className={styles.revealSection} aria-label="The Lake House lakeside facade">
      <div className={styles.shell}>
        <div className={styles.revealFrame} data-reveal-frame="">
          <div className={styles.revealInner} data-reveal-inner="">
            <PropertyImage
              photo={photo}
              sizes="100vw"
              className="object-cover"
              loading="lazy"
            />
          </div>
          <div className={styles.revealCaption}>{photo.caption} · Habaraduwa, Galle</div>
        </div>
      </div>
    </section>
  );
}
