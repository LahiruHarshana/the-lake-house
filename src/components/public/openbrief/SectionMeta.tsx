import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./openbrief.module.css";

export function PublicContainer({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn(styles.container, className)}>{children}</div>;
}

export function SectionLabel({
  children,
  number,
  dot = false,
  className,
}: {
  children: ReactNode;
  number?: string;
  dot?: boolean;
  className?: string;
}) {
  return (
    <p className={cn(styles.sectionLabel, className)}>
      {dot ? <span className={styles.dot} aria-hidden="true" /> : null}
      {number ? <span>({number})</span> : null}
      <span>{children}</span>
    </p>
  );
}

export function SectionNumber({
  number,
  active = false,
  className,
}: {
  number: string;
  active?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(styles.sectionNumber, className)}
      style={{
        backgroundColor: active ? "var(--lh-lime, #C8F169)" : "var(--lh-surface-soft, #E8EAE1)",
        color: "var(--lh-forest-dark, #0F1E17)",
      }}
    >
      {number}
    </span>
  );
}

export function MediaBadge({
  children,
  dot = true,
  tone = "dark",
  className,
}: {
  children: ReactNode;
  dot?: boolean;
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <span className={cn(styles.mediaBadge, tone === "light" && styles.mediaBadgeLight, className)}>
      {dot ? <span className={styles.dot} aria-hidden="true" /> : null}
      <span>{children}</span>
    </span>
  );
}

export function MetricRow({
  items,
  className,
}: {
  items: readonly { value: string; label: string }[];
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <dl className={cn(styles.metricRow, className)}>
      {items.map((item) => (
        <div key={item.label} className={styles.metricItem}>
          <dd className={styles.metricValue}>{item.value}</dd>
          <dt className={styles.metricLabel}>{item.label}</dt>
        </div>
      ))}
    </dl>
  );
}
