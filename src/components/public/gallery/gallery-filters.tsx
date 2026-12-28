"use client";

import styles from "./gallery.module.css";

export function GalleryFilters({
  categories,
  active,
  onSelect,
}: {
  categories: readonly string[];
  active: string;
  onSelect: (category: string) => void;
}) {
  if (categories.length <= 1) return null;

  return (
    <div className={styles.filterStickyWrap}>
      <div className={styles.filterPillBar} role="tablist" aria-label="Gallery categories">
        {categories.map((category) => {
          const isActive = category === active;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-active={isActive ? "true" : "false"}
              className={styles.filterBtn}
              onClick={() => onSelect(category)}
            >
              {isActive ? <span className={styles.limeDot} aria-hidden="true" /> : null}
              <span>{category}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
