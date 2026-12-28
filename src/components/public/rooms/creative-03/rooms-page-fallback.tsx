import styles from "./rooms.module.css";

/** Matches intro + discovery geometry to avoid footer layout shifts while rooms data streams. */
export function RoomsPageFallback() {
  return (
    <div className={styles.pageFallback} aria-busy="true" aria-label="Loading accommodation">
      <header className={`${styles.rooms} ${styles.intro}`}>
        <div className={styles.shell}>
          <div className={styles.introGrid}>
            <div className={styles.introCopy}>
              <hr className={styles.skeletonLine} style={{ width: "4.5rem", height: "0.75rem" }} />
              <hr className={`${styles.skeletonLine} mt-4`} style={{ width: "min(100%, 11rem)", height: "3.5rem" }} />
              <hr className={`${styles.skeletonLine} mt-6`} style={{ width: "min(100%, 20rem)", height: "4.5rem" }} />
            </div>
            <div className={styles.introMedia} />
          </div>
        </div>
      </header>
      <section className={styles.discovery} id="discover">
        <div className={styles.shell}>
          <div className={styles.pageFallbackDiscovery}>
            <div className={styles.visual} />
            <div className={styles.pageFallbackTabs}>
              {[0, 1, 2, 3, 4].map((slot) => (
                <hr key={slot} className={styles.skeletonLine} style={{ width: "100%", height: "4.25rem", marginBlock: 0 }} />
              ))}
            </div>
          </div>
          <div className={styles.mobileOnly}>
            <div className={styles.mobileTrack}>
              {[0, 1, 2, 3, 4].map((slot) => (
                <div key={slot} className={styles.mobileCard}>
                  <div className={styles.pageFallbackCardMedia} />
                  <div className="pt-4">
                    <hr className={styles.skeletonLine} style={{ width: "70%", height: "1.75rem" }} />
                    <hr className={`${styles.skeletonLine} mt-2`} style={{ width: "100%", height: "3.5rem" }} />
                    <hr className={`${styles.skeletonLine} mt-4`} style={{ width: "6.5rem", height: "2.75rem", borderRadius: "999px" }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <hr className={`${styles.skeletonLine} mt-8`} style={{ width: "min(100%, 20rem)", height: "4.5rem" }} />
        </div>
      </section>
    </div>
  );
}