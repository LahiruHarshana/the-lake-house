"use client";

import { useEffect, useState } from "react";

/**
 * Checks both OS `prefers-reduced-motion: reduce` and the site's
 * manual `"lhk:motion-preference"` toggle event.
 */
export function useAboutReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);

    const onManual = (event: Event) => {
      const detail = (event as CustomEvent<{ still?: boolean }>).detail;
      if (typeof detail?.still === "boolean") {
        setReduced(detail.still || mq.matches);
      }
    };
    window.addEventListener("lhk:motion-preference", onManual);

    return () => {
      mq.removeEventListener("change", sync);
      window.removeEventListener("lhk:motion-preference", onManual);
    };
  }, []);

  return reduced;
}
