import type { ReactNode } from "react";
import { ScrollEffectsBridge } from "@/components/public/creative-05/scroll-effects-bridge";

export function HomeBelowHeroShell({
  children,
  busy = false,
}: {
  children: ReactNode;
  busy?: boolean;
}) {
  return (
    <div
      data-home-below-stable=""
      style={{ minHeight: "var(--lh-home-below-min, 5200px)" }}
      aria-busy={busy || undefined}
      aria-label={busy ? "Loading homepage sections" : undefined}
    >
      <ScrollEffectsBridge />
      {children}
    </div>
  );
}