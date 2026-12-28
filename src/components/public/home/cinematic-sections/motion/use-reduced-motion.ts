"use client";

import { useSyncExternalStore } from "react";

let motionKnown = false;

function subscribeReduced(onChange: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onQuery = () => onChange();
  query.addEventListener("change", onQuery);
  const frame = window.requestAnimationFrame(() => {
    motionKnown = true;
    onChange();
  });
  return () => {
    window.cancelAnimationFrame(frame);
    query.removeEventListener("change", onQuery);
  };
}

function reducedSnapshot() {
  if (!motionKnown) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useReducedMotion() {
  return useSyncExternalStore(subscribeReduced, reducedSnapshot, () => false);
}
