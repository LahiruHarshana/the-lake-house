import styles from "@/components/public/rooms/creative-03/rooms.module.css";
import stability from "./layout-stability.module.css";

export function RoomDetailFallback() {
  return (
    <article className={`${styles.detail} ${stability.roomDetailShell}`} aria-busy="true" aria-label="Loading room">
      <header className={styles.detailHero}>
        <div className={styles.shell}>
          <hr className={stability.skeleton} style={{ width: "12rem", height: "1rem" }} />
          <hr className={`${stability.skeleton} mt-8`} style={{ width: "4.5rem", height: "0.75rem" }} />
          <hr className={`${stability.skeleton} mt-4`} style={{ width: "min(100%, 16rem)", height: "3.5rem" }} />
          <hr className={`${stability.skeleton} mt-6`} style={{ width: "min(100%, 28rem)", height: "4rem" }} />
        </div>
      </header>
      <div className={styles.shell}>
        <div className="py-8">
          <div className="grid aspect-[16/10] max-h-[520px] gap-2 bg-gradient-to-br from-[#9FC3B2]/30 to-[#E7F1EC] md:grid-cols-3" />
        </div>
        <div className={styles.detailGrid}>
          <TemplateSection />
          <div className={styles.bookingPanel} style={{ minHeight: "18rem" }} />
        </div>
      </div>
    </article>
  );
}

function TemplateSection() {
  return (
    <div>
      <hr className={stability.skeleton} style={{ width: "100%", height: "12rem" }} />
      <hr className={`${stability.skeleton} mt-6`} style={{ width: "100%", height: "8rem" }} />
    </div>
  );
}