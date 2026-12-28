"use client";

import { useRef, useState } from "react";
import { localPhotographs } from "@/content/property";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { useScopedGsap } from "@/components/public/home/cinematic-sections/motion/use-scoped-gsap";
import { EditorialHeading, PrimaryButton } from "@/components/public/openbrief";
import { cn } from "@/lib/cn";
import { useAboutReducedMotion } from "./about-motion";
import styles from "./about.module.css";

const lakeChapters = [
  {
    index: "01",
    title: "The Lake",
    body: "The house stands directly on Koggala Lake at Habaraduwa, with a private jetty for morning and sunset boat rides across the water.",
    photo: localPhotographs.jetty,
  },
  {
    index: "02",
    title: "The Residence",
    body: "Designed with open sitting and dining rooms that frame the water, allowing natural lake breezes to move freely through the house.",
    photo: localPhotographs.entrance,
  },
  {
    index: "03",
    title: "The Courtyard",
    body: "At the heart of the villa sits a tranquil frangipani courtyard and stone water urn, connecting the private bedrooms with the living pavilion.",
    photo: localPhotographs.courtyard,
  },
  {
    index: "04",
    title: "Daily Rhythm",
    body: "Swim in the infinity pool overlooking the lake, read beneath the garden trees, or ask the chef each morning to prepare fresh local meals at ingredient cost.",
    photo: localPhotographs.poolLake,
  },
] as const;

export function AboutStickyDiscovery({
  chapters,
}: {
  chapters?: Array<{
    index: string;
    title: string;
    body: string;
    photo?: { url: string; alt: string };
  }>;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useAboutReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const resolvedChapters =
    chapters && chapters.length > 0
      ? chapters.map((ch, idx) => {
          const fallback = lakeChapters[idx % lakeChapters.length]!;
          return {
            index: ch.index || fallback.index,
            title: ch.title || fallback.title,
            body: ch.body || fallback.body,
            photo: ch.photo
              ? { ...fallback.photo, src: ch.photo.url, alt: ch.photo.alt || fallback.photo.alt }
              : fallback.photo,
          };
        })
      : lakeChapters;

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const chapterNodes = root.querySelectorAll<HTMLElement>("[data-lake-chapter]");
        chapterNodes.forEach((node, index) => {
          gsap.timeline({
            scrollTrigger: {
              trigger: node,
              start: "top 58%",
              end: "bottom 42%",
              onEnter: () => setActiveIndex(index),
              onEnterBack: () => setActiveIndex(index),
            },
          });
        });
      });
    },
    [],
  );

  return (
    <section ref={rootRef} className={styles.lakeSection} aria-labelledby="about-lake-heading">
      <div className={styles.shell}>
        <div className={styles.lakeCard}>
          <div className={styles.lakeHeader}>
            <div>
              <p className={styles.label} style={{ color: "rgba(255,255,255,0.72)" }}>
                <span className={styles.limeDot} aria-hidden="true" />
                <span>(03) Life by the Lake</span>
              </p>
              <EditorialHeading
                as="h2"
                id="about-lake-heading"
                size="h2"
                text="Spaces shaped by water."
                className="mt-4 text-white"
              />
            </div>
            <div>
              <PrimaryButton href="/experiences" variant="lime">
                Explore Experiences
              </PrimaryButton>
            </div>
          </div>

          {/* Desktop Sticky Split */}
          <div className={styles.lakeDesktop}>
            <div className={styles.lakeSticky}>
              <div className={styles.lakeMediaFrame}>
                {resolvedChapters.map((chapter, index) => {
                  const isVisible = index <= activeIndex;
                  return (
                    <div
                      key={chapter.index}
                      className={styles.lakeLayer}
                      style={{
                        zIndex: index + 1,
                        clipPath: isVisible ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
                        opacity: isVisible ? 1 : 0,
                      }}
                      aria-hidden={index !== activeIndex}
                    >
                      <div
                        className={styles.lakeLayerInner}
                        style={{
                          transform: index === activeIndex ? "scale(1)" : "scale(1.045)",
                        }}
                      >
                        <PropertyImage
                          photo={chapter.photo}
                          sizes="52vw"
                          className="object-cover"
                          loading="lazy"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className={styles.lakeChapters}>
              {resolvedChapters.map((chapter, index) => {
                const isActive = index === activeIndex;
                return (
                  <article
                    key={chapter.index}
                    data-lake-chapter=""
                    className={cn(styles.lakeChapter, isActive && styles.lakeChapterActive)}
                  >
                    <p className={styles.lakeChapterIndex}>
                      <span className={styles.limeDot} aria-hidden="true" />
                      <span>{chapter.index}</span>
                    </p>
                    <h3 className={styles.lakeChapterTitle}>{chapter.title}</h3>
                    <p className={styles.lakeChapterBody}>{chapter.body}</p>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Mobile Stacked Pairs */}
          <div className={styles.lakeMobile}>
            {resolvedChapters.map((chapter) => (
              <article key={chapter.index}>
                <div className={styles.lakeMobileMedia}>
                  <PropertyImage
                    photo={chapter.photo}
                    sizes="100vw"
                    className="object-cover"
                    loading="lazy"
                  />
                </div>
                <p className={styles.lakeChapterIndex}>
                  <span className={styles.limeDot} aria-hidden="true" />
                  <span>{chapter.index}</span>
                </p>
                <h3 className={styles.lakeChapterTitle}>{chapter.title}</h3>
                <p className={styles.lakeChapterBody}>{chapter.body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
