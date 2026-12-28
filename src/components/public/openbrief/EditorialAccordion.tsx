"use client";

import { Minus, Plus } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import styles from "./openbrief.module.css";

export type EditorialAccordionItem = {
  id: string;
  title: string;
  description?: string;
  detail?: string;
  detailLabel?: string;
};

export function EditorialAccordion({
  items,
  defaultOpenIndex = 0,
  className,
}: {
  items: readonly EditorialAccordionItem[];
  defaultOpenIndex?: number;
  className?: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex);
  const baseId = useId();

  return (
    <div className={cn(styles.accordionList, className)}>
      {items.map((item, index) => {
        const hasBody = Boolean(item.description || item.detail);
        const isOpen = hasBody && openIndex === index;
        const panelId = `${baseId}-panel-${index}`;
        const num = String(index + 1).padStart(2, "0");

        return (
          <div key={item.id} className={cn(styles.accordionItem, isOpen && styles.accordionItemActive)}>
            {hasBody ? (
              <>
                <button
                  type="button"
                  className={styles.accordionTrigger}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenIndex((prev) => (prev === index ? null : index))}
                >
                  <span className={styles.accordionLeft}>
                    <span className={styles.accordionNum}>{num}</span>
                    <span className={styles.accordionTitle}>{item.title}</span>
                  </span>
                  <span className={styles.accordionIcon} aria-hidden="true">
                    {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                  </span>
                </button>
                {isOpen ? (
                  <div id={panelId} className={styles.accordionBody}>
                    {item.description ? (
                      <p className="text-[0.98rem] leading-[1.6] text-[var(--lh-text-muted)]">{item.description}</p>
                    ) : null}
                    {item.detail ? (
                      <div className={styles.accordionTile}>
                        {item.detailLabel ? (
                          <p className="text-[0.72rem] font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
                            {item.detailLabel}
                          </p>
                        ) : null}
                        <p className="mt-1 text-[0.94rem] font-medium text-[var(--lh-text)]">{item.detail}</p>
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </>
            ) : (
              <div className={styles.accordionTrigger} style={{ cursor: "default" }}>
                <span className={styles.accordionLeft}>
                  <span className={styles.accordionNum}>{num}</span>
                  <span className={styles.accordionTitle}>{item.title}</span>
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
