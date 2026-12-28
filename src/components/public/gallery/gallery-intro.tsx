"use client";

import Link from "next/link";
import { useRef } from "react";
import { useScopedGsap } from "@/components/public/home/cinematic-sections/motion/use-scoped-gsap";
import { EditorialHeading, usePublicReducedMotion } from "@/components/public/openbrief";
import styles from "./gallery.module.css";

export function GalleryIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = usePublicReducedMotion();

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const heading = root.querySelector<HTMLElement>("[data-gal-intro-h1]");
      const desc = root.querySelector<HTMLElement>("[data-gal-intro-desc]");
      if (heading) {
        gsap.fromTo(
          heading,
          { yPercent: 25, autoAlpha: 0.5 },
          { yPercent: 0, autoAlpha: 1, duration: 0.95, ease: "power3.out" },
        );
      }
      if (desc) {
        gsap.fromTo(
          desc,
          { y: 14, autoAlpha: 0.5 },
          { y: 0, autoAlpha: 1, duration: 0.75, delay: 0.1, ease: "power3.out" },
        );
      }
    },
    [],
  );

  return (
    <header ref={rootRef} className={styles.intro}>
      <div className={styles.shell}>
        <div className={styles.introGrid}>
          <div>
            <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{eyebrow}</span>
            </nav>
            <div className={styles.lineMask}>
              <div data-gal-intro-h1="" className={styles.lineInner}>
                <EditorialHeading as="h1" size="h1" text={title} className="mt-5" />
              </div>
            </div>
          </div>

          <p className={styles.introDesc} data-gal-intro-desc="">
            {description}
          </p>
        </div>
      </div>
    </header>
  );
}
