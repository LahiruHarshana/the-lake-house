"use client";

import { useEffect } from "react";
import { floatingFrame, welcomeIsDesktop } from "./cinematic-welcome-config";
import { loadGsapScroll, scheduleScrollTriggerRefresh } from "./gsap";

type Options = {
  root: HTMLElement | null;
  enabled: boolean;
};

export function useCinematicWelcome({ root, enabled }: Options) {
  useEffect(() => {
    if (!enabled || !root) return;

    let cancelled = false;
    let generation = 0;
    let cleanup = () => {};
    const desktop = window.matchMedia("(min-width: 1024px)");

    const start = async () => {
      const token = ++generation;
      const { gsap } = await loadGsapScroll();
      if (cancelled || token !== generation || !root.isConnected) return;

      const heading = root.querySelector<HTMLElement>("[data-welcome-heading]");
      const frame = root.querySelector<HTMLElement>("[data-welcome-frame]");
      const media = root.querySelector<HTMLElement>("[data-welcome-media]");
      const lines = root.querySelectorAll<HTMLElement>("[data-welcome-line]");
      if (!heading || !frame || !media) return;

      const isDesktop = welcomeIsDesktop(window.innerWidth);
      const imageY = isDesktop ? floatingFrame.imageY.desktop : floatingFrame.imageY.mobile;
      const textY = isDesktop ? floatingFrame.textY.desktop : floatingFrame.textY.mobile;

      const ctx = gsap.context(() => {
        gsap.set(lines, { yPercent: 16 });
        gsap.set(frame, {
          y: 0,
          clipPath: isDesktop ? floatingFrame.frameInset.desktopStart : floatingFrame.frameInset.mobile,
        });
        gsap.set(media, { scale: 1.03, y: 0 });
        gsap.set(heading, { y: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root,
            start: "top 78%",
            end: "bottom 18%",
            scrub: 0.85,
            invalidateOnRefresh: true,
          },
        });

        tl.to(lines, { yPercent: 0, duration: 0.18, stagger: 0.04 }, 0);
        tl.to(frame, { y: -imageY, duration: 0.42 }, 0.16);
        tl.to(heading, { y: textY, duration: 0.42 }, 0.16);
        tl.to(media, { scale: floatingFrame.imageScale, y: -10, duration: 0.42 }, 0.16);
        if (isDesktop) {
          tl.to(frame, { clipPath: floatingFrame.frameInset.desktopEnd, duration: 0.28 }, 0.52);
        }
        tl.to(frame, { y: -imageY * 0.45, duration: 0.22 }, 0.78);
        tl.to(media, { scale: 1.03, y: 0, duration: 0.22 }, 0.78);
        tl.to(heading, { y: textY * 0.35, duration: 0.22 }, 0.78);

        root.dataset.lineRevealSettled = "true";
      }, root);

      scheduleScrollTriggerRefresh();

      cleanup = () => {
        ctx.revert();
        delete root.dataset.lineRevealSettled;
      };
    };

    void start();

    const onViewport = () => {
      cleanup();
      cleanup = () => {};
      void start();
    };
    desktop.addEventListener("change", onViewport);

    return () => {
      cancelled = true;
      generation += 1;
      desktop.removeEventListener("change", onViewport);
      cleanup();
    };
  }, [enabled, root]);
}
