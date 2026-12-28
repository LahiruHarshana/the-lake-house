"use client";

import { useEffect, type RefObject } from "react";
import { loadGsapScroll, scheduleScrollTriggerRefresh } from "./gsap";

type GsapApi = {
  gsap: typeof import("gsap").default;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
  root: HTMLElement;
};

export function useScopedGsap(
  rootRef: RefObject<HTMLElement | null>,
  enabled: boolean,
  setup: (api: GsapApi) => void | (() => void),
  deps: ReadonlyArray<unknown> = [],
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enabled) return;

    let cancelled = false;
    let ctx: { revert: () => void } | undefined;
    let extraCleanup: (() => void) | undefined;

    void loadGsapScroll().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || !root.isConnected) return;
      ctx = gsap.context(() => {
        extraCleanup = setup({ gsap, ScrollTrigger, root }) ?? undefined;
      }, root);
      scheduleScrollTriggerRefresh();
    });

    const onResize = () => scheduleScrollTriggerRefresh();
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      extraCleanup?.();
      ctx?.revert();
    };
    // setup is recreated by callers; deps capture the values that should rebuild timelines.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, rootRef, ...deps]);
}
