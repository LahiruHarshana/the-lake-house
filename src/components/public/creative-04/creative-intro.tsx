import type { ReactNode } from "react";
import { preload } from "react-dom";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import type { PropertyPhotograph } from "@/content/property";
import { EditorialHeading, SectionLabel } from "@/components/public/openbrief";
import styles from "./creative-public.module.css";

export function CreativeIntro({
  eyebrow,
  title,
  description,
  image,
  children,
  solo = false,
}: {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  image?: PropertyPhotograph;
  children?: ReactNode;
  solo?: boolean;
}) {
  if (image) preload(image.src, { as: "image", fetchPriority: "high" });

  return (
    <header className={`${styles.page} ${styles.intro}`}>
      <div className={styles.shell}>
        <div className={solo ? styles.introGridSolo : styles.introGrid}>
          <div className={solo ? undefined : styles.introCopyPanel}>
            <SectionLabel dot className="text-[var(--lh-text-muted)]">
              {eyebrow}
            </SectionLabel>
            <EditorialHeading as="h1" size="h1" text={title} className="mt-4" />
            {description ? <div className={`${styles.lead} mt-6`}>{description}</div> : null}
            {children}
          </div>
          {image && !solo ? (
            <div className={styles.introMedia}>
              <PropertyImage
                photo={image}
                className="object-cover"
                sizes="(max-width: 1023px) 100vw, 45vw"
                priority
                loading="eager"
              />
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
