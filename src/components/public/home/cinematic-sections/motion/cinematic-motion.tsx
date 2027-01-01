"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";
import { useReducedMotion } from "./use-reduced-motion";

export const EASE_CINEMATIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Combines OS-level `prefers-reduced-motion` with the site's custom
 * `lhk:motion-preference` event so every section respects motion preferences uniformly.
 */
export function useCinematicReducedMotion(): boolean {
  const prefersReducedMotion = useReducedMotion();
  const [manualReduced, setManualReduced] = useState(false);

  useEffect(() => {
    const onManualPreference = (event: Event) => {
      const detail = (event as CustomEvent<{ still?: boolean }>).detail;
      if (typeof detail?.still === "boolean") {
        setManualReduced(detail.still);
      }
    };
    window.addEventListener("lhk:motion-preference", onManualPreference);
    return () => window.removeEventListener("lhk:motion-preference", onManualPreference);
  }, []);

  return Boolean(prefersReducedMotion) || manualReduced;
}

export type RevealDirection = "up" | "down" | "left" | "right" | "curtain-x" | "curtain-y";

function getInitialVariant(direction: RevealDirection) {
  switch (direction) {
    case "left":
      return { opacity: 0, x: -36, y: 0 };
    case "right":
      return { opacity: 0, x: 36, y: 0 };
    case "down":
      return { opacity: 0, x: 0, y: -28 };
    case "curtain-x":
      return { opacity: 0, clipPath: "inset(0% 100% 0% 0%)", scale: 1.03 };
    case "curtain-y":
      return { opacity: 0, clipPath: "inset(100% 0% 0% 0%)", scale: 1.03 };
    case "up":
    default:
      return { opacity: 0, x: 0, y: 30 };
  }
}

function getAnimateVariant(direction: RevealDirection) {
  if (direction === "curtain-x" || direction === "curtain-y") {
    return { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", scale: 1 };
  }
  return { opacity: 1, x: 0, y: 0 };
}

type CinematicRevealProps = Omit<HTMLMotionProps<"div">, "initial" | "whileInView" | "viewport"> & {
  children: ReactNode;
  direction?: RevealDirection;
  delay?: number;
  duration?: number;
  reduced?: boolean;
  amount?: number;
};

/**
 * Smooth directional & curtain reveal for editorial blocks and media frames.
 */
export function CinematicReveal({
  children,
  direction = "up",
  delay = 0,
  duration = 0.85,
  reduced = false,
  amount = 0.25,
  ...rest
}: CinematicRevealProps) {
  return (
    <motion.div
      initial={reduced ? false : getInitialVariant(direction)}
      whileInView={getAnimateVariant(direction)}
      viewport={{ once: true, amount }}
      transition={{ duration, delay: reduced ? 0 : delay, ease: EASE_CINEMATIC }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/**
 * Ambient diagonal light sweep overlay for active frames and transitions.
 */
export function CinematicSheen({
  triggerKey,
  reduced = false,
  repeat = false,
}: {
  triggerKey: string | number;
  reduced?: boolean;
  repeat?: boolean;
}) {
  if (reduced) return null;
  return (
    <motion.div
      key={`sheen-${triggerKey}`}
      aria-hidden="true"
      initial={{ x: "-115%", opacity: 0 }}
      animate={{ x: "135%", opacity: [0, 0.32, 0] }}
      transition={
        repeat
          ? { duration: 2.2, repeat: Infinity, repeatDelay: 5.5, ease: EASE_CINEMATIC }
          : { duration: 1.5, ease: EASE_CINEMATIC }
      }
      className="pointer-events-none absolute inset-y-0 z-10 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-[#E7F1EC]/25 to-transparent"
    />
  );
}
