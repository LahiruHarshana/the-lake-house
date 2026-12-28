"use client";

import { useEffect, useRef } from "react";
import { revealPlacement, scheduleScrollTriggerRefresh } from "@/components/public/home/sections/creative-02/gsap";

export function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cancelled = false;
    let cleanup = () => {};

    void import("gsap").then(async ({ default: gsap }) => {
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      const showImmediately = revealPlacement(node) === "settled";
      if (!showImmediately) {
        gsap.set(node, { autoAlpha: 0, y: 24 });
      }

      const tween = gsap.to(node, {
        autoAlpha: 1,
        y: 0,
        duration: showImmediately ? 0.01 : 0.8,
        ease: "power2.out",
        scrollTrigger: showImmediately
          ? undefined
          : {
              trigger: node,
              start: "top 88%",
              once: true,
            },
      });

      if (showImmediately) {
        tween.progress(1);
      }

      scheduleScrollTriggerRefresh();

      cleanup = () => {
        tween.scrollTrigger?.kill();
        tween.kill();
        gsap.set(node, { clearProps: "opacity,visibility,transform" });
      };
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}