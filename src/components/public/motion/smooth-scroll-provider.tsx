"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ScrollToOptions } from "lenis";
import { scheduleScrollTriggerRefresh } from "@/components/public/home/sections/creative-02/gsap";
import { smoothScrollController } from "./smooth-scroll-controller";
import { HEADER_SCROLL_OFFSET } from "./smooth-scroll-config";
import { SmoothScrollContext } from "./use-smooth-scroll";

function SmoothScrollRouteEffects({ reducedMotion }: { reducedMotion: boolean }) {
  const pathname = usePathname();

  useEffect(() => {
    if (reducedMotion) return;
    smoothScrollController.clearMomentum();
    const frame = window.requestAnimationFrame(() => {
      smoothScrollController.resize();
      scheduleScrollTriggerRefresh();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const target = (event.target as HTMLElement | null)?.closest<HTMLAnchorElement>("a[href]");
      if (!target) return;

      const href = target.getAttribute("href");
      if (!href) return;

      let hash = "";
      if (href.startsWith("#") && href.length > 1) {
        hash = href;
      } else if (href.startsWith(`${pathname}#`)) {
        hash = href.slice(pathname.length);
      } else if (pathname === "/" && href.startsWith("/#")) {
        hash = href.slice(1);
      }

      if (!hash) return;
      const destination = document.querySelector<HTMLElement>(hash);
      if (!destination) return;

      event.preventDefault();
      smoothScrollController.scrollTo(destination, { offset: HEADER_SCROLL_OFFSET });
    };

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [pathname, reducedMotion]);

  return null;
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const [systemReduced, setSystemReduced] = useState(false);
  const [manualReduced, setManualReduced] = useState(false);
  const reducedMotion = systemReduced || manualReduced;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setSystemReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);

    const onManualPreference = (event: Event) => {
      const detail = (event as CustomEvent<{ still?: boolean }>).detail;
      if (typeof detail?.still === "boolean") {
        setManualReduced(detail.still);
      }
    };
    window.addEventListener("lhk:motion-preference", onManualPreference);

    return () => {
      mq.removeEventListener("change", sync);
      window.removeEventListener("lhk:motion-preference", onManualPreference);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      smoothScrollController.destroy();
      return;
    }

    let cancelled = false;
    void smoothScrollController.init().then((instance) => {
      if (cancelled && instance) {
        smoothScrollController.destroy();
      }
    });

    const onVisibilityChange = () => {
      if (document.hidden) {
        smoothScrollController.pause();
      } else {
        smoothScrollController.resume();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibilityChange);
      smoothScrollController.destroy();
    };
  }, [reducedMotion]);

  const contextValue = useMemo(
    () => ({
      isActive: !reducedMotion,
      pause: () => smoothScrollController.pause(),
      resume: () => smoothScrollController.resume(),
      scrollTo: (target: string | number | HTMLElement, options?: ScrollToOptions) =>
        smoothScrollController.scrollTo(target, options),
      resize: () => smoothScrollController.resize(),
    }),
    [reducedMotion],
  );

  return (
    <SmoothScrollContext.Provider value={contextValue}>
      <Suspense fallback={null}>
        <SmoothScrollRouteEffects reducedMotion={reducedMotion} />
      </Suspense>
      {children}
    </SmoothScrollContext.Provider>
  );
}
