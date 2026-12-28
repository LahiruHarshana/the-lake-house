"use client";

import { useRef } from "react";
import { localPhotographs, team } from "@/content/property";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { useScopedGsap } from "@/components/public/home/cinematic-sections/motion/use-scoped-gsap";
import { EditorialHeading } from "@/components/public/openbrief";
import { useAboutReducedMotion } from "./about-motion";
import styles from "./about.module.css";

const detailPhotos = [localPhotographs.courtyard, localPhotographs.courtyardLight];

export function AboutPeople({
  eyebrow = "(04) The People Behind the House",
  heading = "Hosted with warmth.",
  emphasis,
  lead = "A team of six is described on the villa page, led by owner Gina Jennings and house manager Ranga Koralage.",
  members,
}: {
  eyebrow?: string;
  heading?: string;
  emphasis?: string;
  lead?: string;
  members?: Array<{ name: string; role: string; quote: string; photo?: { url: string; alt: string } }>;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = useAboutReducedMotion();
  const peopleList =
    members && members.length > 0
      ? members
      : team.map((m) => ({ name: m.name, role: m.role, quote: m.quote, photo: undefined }));

  useScopedGsap(
    rootRef,
    !reduced,
    ({ gsap, root }) => {
      const masks = root.querySelectorAll<HTMLElement>("[data-person-media]");
      const metas = root.querySelectorAll<HTMLElement>("[data-person-meta]");
      if (masks.length) {
        gsap.fromTo(
          masks,
          { clipPath: "inset(12% 0% 0% 0% round 24px)", scale: 1.045 },
          {
            clipPath: "inset(0% 0% 0% 0% round 24px)",
            scale: 1,
            stagger: 0.1,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: root, start: "top 78%", once: true },
          },
        );
      }
      if (metas.length) {
        gsap.fromTo(
          metas,
          { y: 14, autoAlpha: 0.3 },
          {
            y: 0,
            autoAlpha: 1,
            stagger: 0.1,
            duration: 0.75,
            ease: "power3.out",
            scrollTrigger: { trigger: root, start: "top 75%", once: true },
          },
        );
      }
    },
    [],
  );

  return (
    <section ref={rootRef} id="team" className={styles.peopleSection} aria-labelledby="about-people-heading">
      <div className={styles.editorialShell}>
        <div className={styles.peopleHeader}>
          <div>
            <p className={styles.label}>
              <span className={styles.limeDot} aria-hidden="true" />
              <span>{eyebrow}</span>
            </p>
            <EditorialHeading
              as="h2"
              id="about-people-heading"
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

        <div className={styles.peopleGrid}>
          {peopleList.map((member, index) => {
            const fallbackPhoto = detailPhotos[index % detailPhotos.length]!;
            const photo = member.photo
              ? { ...fallbackPhoto, src: member.photo.url, alt: member.photo.alt || fallbackPhoto.alt }
              : fallbackPhoto;
            return (
              <article key={member.name} className={styles.personCard}>
                <div className={styles.personMedia} data-person-media="">
                  <PropertyImage
                    photo={photo}
                    sizes="(min-width: 768px) 46vw, 100vw"
                    className="object-cover"
                    loading="lazy"
                  />
                </div>
                <div className={styles.personMeta} data-person-meta="">
                  <p className={styles.personRole}>{member.role}</p>
                  <h3 className={styles.personName}>{member.name}</h3>
                  <blockquote className={styles.personQuote}>“{member.quote}”</blockquote>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
