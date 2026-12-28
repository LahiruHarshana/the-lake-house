"use client";

import { ArrowUpRight, Compass, Sparkles, Trees, Waves } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { onPropertyExperiences } from "@/content/property";
import { homeSections as defaultHomeSections } from "@/content/public-pages";
import type { HomeSectionsContent } from "@/server/services/public-content-service";
import { EditorialHeading, PrimaryButton, PublicContainer, SectionLabel } from "@/components/public/openbrief";
import { cn } from "@/lib/cn";
import { useReducedMotion } from "../motion/use-reduced-motion";
import { useScopedGsap } from "../motion/use-scoped-gsap";
import styles from "./experiences.module.css";

export type HomeExperience = {
  title: string;
  text: string;
  href?: string;
  image: { src: string; alt: string; caption?: string };
};

const fallbackExperiences: HomeExperience[] = onPropertyExperiences.map((item) => ({
  title: item.title,
  text: item.text,
  href: "/experiences",
  image: item.image,
}));

const cardIcons = [Waves, Trees, Compass, Sparkles];

export function ExperiencesSection({
  home = defaultHomeSections,
  experiences = fallbackExperiences,
}: {
  home?: HomeSectionsContent;
  experiences?: HomeExperience[];
}) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const featured = experiences.slice(0, 3);

  useScopedGsap(
    rootRef,
    !reduced && featured.length > 0,
    ({ gsap, root }) => {
      const cards = root.querySelectorAll<HTMLElement>("[data-exp-card]");
      if (!cards.length) return;
      gsap.fromTo(
        cards,
        { y: 36, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          stagger: 0.12,
          duration: 0.75,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root,
            start: "top 78%",
            once: true,
          },
        },
      );
    },
    [featured.length],
  );

  return (
    <section
      ref={rootRef}
      className={styles.experiences}
      data-journey-section="experiences"
      aria-labelledby="experiences-heading"
    >
      <PublicContainer>
        <div className={styles.header}>
          <div>
            <SectionLabel number="04" dot className="text-[var(--lh-text-muted)]">
              {home.experiences.eyebrow}
            </SectionLabel>
            <EditorialHeading
              as="h2"
              id="experiences-heading"
              size="h2"
              text={home.experiences.heading}
              className="mt-4 max-w-[14ch] text-[var(--lh-text)]"
            />
          </div>
          <div className={styles.headerRight}>
            <p className={styles.lead}>On-property calm and lakeside time at your own pace.</p>
            <PrimaryButton href={home.experiences.cta.href} variant="dark" className="mt-6">
              {home.experiences.cta.label}
            </PrimaryButton>
          </div>
        </div>

        <div className={styles.cardGrid}>
          {featured.map((item, index) => {
            const Icon = cardIcons[index % cardIcons.length] ?? Waves;
            const toneClass =
              index === 0 ? styles.cardSoft : index === 1 ? styles.cardForest : styles.cardDark;
            const num = String(index + 1).padStart(2, "0");
            const href = item.href || "/experiences";
            const isExternal = href.startsWith("http");

            return (
              <article
                key={item.title}
                data-exp-card=""
                className={cn(styles.card, toneClass)}
              >
                <div className={styles.cardTop}>
                  <span className={styles.iconCircle} aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span className={styles.cardNumber}>{num}</span>
                </div>

                <div className={styles.cardBody}>
                  <h3 className={styles.cardTitle}>{item.title}</h3>
                  <p className={styles.cardText}>{item.text}</p>
                </div>

                <div className={styles.cardFooter}>
                  <span className={styles.cardTag}>At the villa</span>
                  {isExternal ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.cardArrow}
                      aria-label={`Explore ${item.title}`}
                    >
                      <ArrowUpRight size={16} />
                    </a>
                  ) : (
                    <Link
                      href={href}
                      className={styles.cardArrow}
                      aria-label={`Explore ${item.title}`}
                    >
                      <ArrowUpRight size={16} />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </PublicContainer>
    </section>
  );
}
