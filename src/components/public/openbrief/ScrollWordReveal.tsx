"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { splitParagraphs } from "@/lib/text";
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
  const ref = useRef<HTMLDivElement>(null);
  const paragraphs = splitParagraphs(text);
  const mutedColor = tone === "light" ? "rgba(231, 241, 236, 0.34)" : "rgba(2, 46, 36, 0.28)";
  const activeColor = tone === "light" ? "#E7F1EC" : "#022E24";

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
    <div
      ref={ref}
      className={cn("space-y-6", styles.wordReveal, className)}
      style={{ color: activeColor }}
    >
      {paragraphs.map((paragraph, pIndex) => {
        const words = paragraph.split(/\s+/).filter(Boolean);
        return (
          <p key={pIndex}>
            {words.map((word, wIndex) => (
              <span key={`${pIndex}-${wIndex}-${word}`}>
                <span className={styles.wordToken} data-word-token="">
                  {word}
                </span>
                {wIndex < words.length - 1 ? " " : ""}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
