import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { preload } from "react-dom";
import { localPhotographs } from "@/content/property";
import { sectionByKey } from "@/server/services/public-page-service";
import type { PublicPageResolution } from "@/server/services/public-page-service";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import { EditorialHeading } from "@/components/public/openbrief";
import styles from "./rooms.module.css";

const fallback = {
  eyebrow: "Stay",
  title: "Beautiful spaces beside the lake.",
  description:
    "Discover the published room types at The Lake House Koggala. Names and descriptions follow the official villa listing; room-specific photography appears when verified in the CMS.",
};

export function RoomsIntro({ pageResolution }: { pageResolution: PublicPageResolution }) {
  const hero = pageResolution.kind === "published" ? sectionByKey(pageResolution.sections, "hero") : null;
  const title = hero?.heading ?? fallback.title;
  const description = hero?.description ?? fallback.description;
  const photo = localPhotographs.courtyard;
  preload(photo.src, { as: "image", fetchPriority: "high" });

  return (
    <header className={`${styles.rooms} ${styles.intro}`}>
      <div className={styles.shell}>
        <div className={styles.heroCard}>
          <div className={styles.heroMedia}>
            <PropertyImage
              photo={photo}
              className="object-cover"
              sizes="100vw"
              priority
              loading="eager"
            />
          </div>
          <div className={styles.heroShade} />

          <div className={styles.heroGrid}>
            <div>
              <nav aria-label="Breadcrumb" className={styles.breadcrumbPill}>
                <Link href="/">Home</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">Stay</span>
              </nav>
              <EditorialHeading
                as="h1"
                size="h1"
                text={title}
                className="mt-5 max-w-[14ch] text-white"
              />
              <p className={styles.heroLead}>{description}</p>
            </div>

            <div className={styles.navRows}>
              <a className={styles.navRowLink} href="#discover">
                <span>Browse Room Types</span>
                <span className={styles.navRowArrow} aria-hidden="true">
                  <ArrowUpRight size={15} />
                </span>
              </a>
              <Link className={styles.navRowLink} href="/booking">
                <span>Enquire About Dates</span>
                <span className={styles.navRowArrow} aria-hidden="true">
                  <ArrowUpRight size={15} />
                </span>
              </Link>
              <Link className={styles.navRowLink} href="/gallery">
                <span>View Villa Gallery</span>
                <span className={styles.navRowArrow} aria-hidden="true">
                  <ArrowUpRight size={15} />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
