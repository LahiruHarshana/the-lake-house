"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { lineReveal } from "@/components/public/home/sections/creative-02/gsap";

export function CreativeReveal({ children, selector = "[data-c-reveal]" }: { children: ReactNode; selector?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let cleanup = () => {};
    let disposed = false;
    void lineReveal(root, selector).then((fn) => {
      if (disposed) {
        fn();
        return;
      }
      cleanup = fn;
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, [selector]);

  return (
    <div ref={ref} data-creative-reveal-root="">
      {children}
    </div>
  );
}