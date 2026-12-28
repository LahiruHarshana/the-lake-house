"use client";

import { EditorialAccordion } from "@/components/public/openbrief";
import styles from "./creative-public.module.css";

export function CreativeFaq({ items }: { items: [string, string][] }) {
  const mapped = items.map(([question, answer], index) => ({
    id: `faq-${index}`,
    title: question,
    description: answer,
  }));

  return (
    <div className={styles.shell}>
      <EditorialAccordion items={mapped} defaultOpenIndex={0} />
    </div>
  );
}
