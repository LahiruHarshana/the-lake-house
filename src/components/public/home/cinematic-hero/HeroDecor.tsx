import styles from "./cinematic-hero.module.css";

export function HeroWave() {
  return (
    <svg className={styles.wave} viewBox="0 0 180 22" aria-hidden="true" data-hero-wave="">
      <path
        data-wave-path=""
        d="M1 12 C 18 4, 32 20, 50 12 S 82 4, 100 12 S 132 20, 150 12 S 170 6, 179 12"
      />
    </svg>
  );
}

export function HeroBotanical() {
  return (
    <svg className={styles.botanical} viewBox="0 0 120 180" aria-hidden="true" data-hero-botanical="">
      <path data-botanical-path="" d="M60 176 C 58 132, 62 96, 60 48" />
      <path data-botanical-path="" d="M60 92 C 38 84, 24 68, 22 48 C 40 56, 54 72, 60 92" />
      <path data-botanical-path="" d="M60 78 C 82 70, 98 54, 100 34 C 80 42, 66 58, 60 78" />
      <path data-botanical-path="" d="M60 118 C 42 112, 30 100, 28 84 C 44 90, 54 104, 60 118" />
      <path data-botanical-path="" d="M60 108 C 78 102, 92 90, 94 74 C 78 80, 66 94, 60 108" />
    </svg>
  );
}
