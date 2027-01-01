import styles from "@/components/public/creative-04/creative-public.module.css";
import stability from "./layout-stability.module.css";

const slots = Array.from({ length: 8 }, (_, i) => i);

export function GalleryGridFallback() {
  return (
    <div className={stability.galleryShell} aria-busy="true" aria-hidden aria-label="Loading gallery">
      <div className={styles.shell}>
        <div className={styles.galleryFilters}>
          <span className={styles.filterBtn}>All</span>
        </div>
        <div className={styles.galleryGrid}>
          {slots.map((slot) => (
            <MotionlessTile key={slot} aspectWide={slot % 3 === 0} />
          ))}
        </div>
      </div>
    </div>
  );
}

function MotionlessTile({ aspectWide }: { aspectWide: boolean }) {
  return (
    <div className={`${styles.galleryTile} ${aspectWide ? styles.galleryTileAspectWide : styles.galleryTileAspectTall}`}>
      <div className="h-full w-full bg-gradient-to-br from-[#9FC3B2]/30 to-[#E7F1EC]" />
    </div>
  );
}