"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { loadGsapScroll, prefersReducedMotion, scheduleScrollTriggerRefresh } from "@/components/public/home/sections/creative-02/gsap";
import styles from "./openbrief.module.css";

export function ScrollWordReveal({
  text,
  tone = "dark",
  className,
}: {
  text: string;
  tone?: "dark" | "light";
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const words = text.trim().split(/\s+/).filter(Boolean);
  const mutedColor = tone === "light" ? "rgba(255, 255, 255, 0.34)" : "rgba(15, 30, 23, 0.28)";
  const activeColor = tone === "light" ? "#FFFFFF" : "#0F1E17";

  useEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion()) return;
    let cleanup = () => {};

    void loadGsapScroll().then(({ gsap }) => {
      const tokens = node.querySelectorAll<HTMLElement>("[data-word-token]");
      if (!tokens.length) return;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          tokens,
          { color: mutedColor },
          {
            color: activeColor,
            stagger: 0.05,
            ease: "none",
            scrollTrigger: {
              trigger: node,
              start: "top 84%",
              end: "bottom 56%",
              scrub: 0.45,
            },
          },
        );
      }, node);
      scheduleScrollTriggerRefresh();
      cleanup = () => ctx.revert();
    });

    return () => cleanup();
  }, [activeColor, mutedColor]);

  return (
    <p ref={ref} className={cn(styles.wordReveal, className)} style={{ color: activeColor }}>
      {words.map((word, index) => (
        <span key={`${index}-${word}`}>
          <span className={styles.wordToken} data-word-token="">
            {word}
          </span>
          {index < words.length - 1 ? " " : ""}
        </span>
      ))}
    </p>
  );
}
