import type { ReactNode } from "react";
import styles from "./creative-public.module.css";

export function CreativePolicyBody({ children }: { children: ReactNode }) {
  return (
    <div className={`${styles.page} ${styles.policy} ${styles.shell}`}>
      <div className="prose-policy">{children}</div>
    </div>
  );
}