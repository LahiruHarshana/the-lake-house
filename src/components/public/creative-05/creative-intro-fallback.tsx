import type { ReactNode } from "react";
import type { PropertyPhotograph } from "@/content/property";
import styles from "@/components/public/creative-04/creative-public.module.css";

/** Geometry-matched intro shell while CMS hero resolves. */
export function CreativeIntroFallback({
  eyebrow,
  title,
  description,
  image,
  solo = false,
}: {
  eyebrow: string;
  title: string;
  description: ReactNode;
  image?: PropertyPhotograph;
  solo?: boolean;
}) {
  return (
    <header className={`${styles.page} ${styles.intro}`} aria-busy="true" aria-label="Loading page introduction">
      <div className={styles.shell}>
        <div className={solo ? styles.introGridSolo : styles.introGrid}>
          <div>
            <p className={styles.eyebrow}>{eyebrow}</p>
            <h1 className={`${styles.h1} mt-4`}>{title}</h1>
            <div className={`${styles.lead} mt-6`}>{description}</div>
          </div>
          {image && !solo ? <div className={styles.introMedia} role="presentation" /> : null}
        </div>
      </div>
    </header>
  );
}