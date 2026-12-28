import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import type { PropertyPhotograph } from "@/content/property";
import { CreativeReveal } from "./creative-reveal";
import styles from "./creative-public.module.css";

export function CreativeSplit({
  eyebrow,
  heading,
  body,
  image,
  reverse,
}: {
  eyebrow: string;
  heading: string;
  body: string;
  image: PropertyPhotograph;
  reverse?: boolean;
}) {
  return (
    <CreativeReveal>
      <div className={`${styles.split} ${reverse ? styles.splitReverse : ""}`}>
        <div className={styles.splitMedia}>
          <PropertyImage photo={image} className="object-cover" sizes="(max-width: 1023px) 100vw, 45vw" loading="lazy" />
        </div>
        <div>
          <p className={styles.eyebrow}>{eyebrow}</p>
          <h2 className={`${styles.h2} mt-3`}>
            <span className={styles.lineMask}>
              <span data-c-reveal="">{heading}</span>
            </span>
          </h2>
          <p className={`${styles.body} mt-5`}>{body}</p>
        </div>
      </div>
    </CreativeReveal>
  );
}