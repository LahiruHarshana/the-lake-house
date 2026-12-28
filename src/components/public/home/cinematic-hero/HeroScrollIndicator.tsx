import styles from "./cinematic-hero.module.css";

export function HeroScrollIndicator() {
  return (
    <>
      <div data-hero-indicator="" className={styles.indicator} aria-hidden="true">
        <span>Scroll to discover</span>
        <span className={styles.line} />
      </div>
      <div className={styles.progress} aria-hidden="true">
        <span data-hero-bar="" />
      </div>
    </>
  );
}
