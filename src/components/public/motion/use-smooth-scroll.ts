"use client";

import { createContext, useContext } from "react";
import type { ScrollToOptions } from "lenis";

export type SmoothScrollContextValue = {
  isActive: boolean;
  pause: () => void;
  resume: () => void;
  scrollTo: (target: string | number | HTMLElement, options?: ScrollToOptions) => void;
  resize: () => void;
};

const noop = () => {};

export const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  isActive: false,
  pause: noop,
  resume: noop,
  scrollTo: noop,
  resize: noop,
});

export function useSmoothScroll(): SmoothScrollContextValue {
  return useContext(SmoothScrollContext);
}
