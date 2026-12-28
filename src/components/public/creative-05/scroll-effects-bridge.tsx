"use client";

import { useEffect } from "react";
import { scheduleScrollTriggerRefresh } from "@/components/public/home/sections/creative-02/gsap";

/**
 * Runs after streamed homepage sections mount so ScrollTrigger measures real layout.
 */
export function ScrollEffectsBridge() {
  useEffect(() => {
    let cancelled = false;
    const onLayout = () => {
      if (!cancelled) scheduleScrollTriggerRefresh();
    };

    void document.fonts.ready.then(onLayout);
    window.addEventListener("load", onLayout);
    window.addEventListener("pageshow", onLayout);
    onLayout();

    return () => {
      cancelled = true;
      window.removeEventListener("load", onLayout);
      window.removeEventListener("pageshow", onLayout);
    };
  }, []);

  return null;
}