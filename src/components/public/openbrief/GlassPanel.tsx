import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import styles from "./openbrief.module.css";

export function GlassPanel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn(styles.glassPanel, className)}>{children}</div>;
}

export function PhotoFrame({
  children,
  hoverScale = true,
  className,
}: {
  children: ReactNode;
  hoverScale?: boolean;
  className?: string;
}) {
  return <div className={cn(styles.photoFrame, hoverScale && styles.photoFrameHover, className)}>{children}</div>;
}
