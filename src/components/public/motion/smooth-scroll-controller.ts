"use client";

import Lenis from "lenis";
import type { ScrollToOptions } from "lenis";
import { loadGsapScroll } from "@/components/public/home/sections/creative-02/gsap";
import { HEADER_SCROLL_OFFSET, smoothScrollConfig } from "./smooth-scroll-config";

class SmoothScrollController {
  private lenis: Lenis | null = null;
  private gsapRef: (typeof import("gsap"))["default"] | null = null;
  private scrollTriggerRef: (typeof import("gsap/ScrollTrigger"))["ScrollTrigger"] | null = null;
  private tickerCallback: ((time: number) => void) | null = null;
  private unbindScroll: (() => void) | null = null;
  private initializing = false;
  private destroyed = false;
  private pauseCount = 0;

  async init(): Promise<Lenis | null> {
    if (typeof window === "undefined") return null;
    if (this.lenis) return this.lenis;
    if (this.initializing) return null;

    this.initializing = true;
    this.destroyed = false;

    try {
      const { gsap, ScrollTrigger } = await loadGsapScroll();
      if (this.destroyed) return null;

      this.gsapRef = gsap;
      this.scrollTriggerRef = ScrollTrigger;

      const instance = new Lenis(smoothScrollConfig);
      this.lenis = instance;

      const onLenisScroll = () => {
        ScrollTrigger.update();
      };
      this.unbindScroll = instance.on("scroll", onLenisScroll);

      const updateLenis = (time: number) => {
        instance.raf(time * 1000);
      };
      this.tickerCallback = updateLenis;
      gsap.ticker.add(updateLenis);

      if (this.pauseCount > 0) {
        instance.stop();
      }

      return instance;
    } finally {
      this.initializing = false;
    }
  }

  destroy(): void {
    this.destroyed = true;
    this.pauseCount = 0;

    if (this.gsapRef && this.tickerCallback) {
      this.gsapRef.ticker.remove(this.tickerCallback);
    }
    this.tickerCallback = null;

    if (this.unbindScroll) {
      this.unbindScroll();
      this.unbindScroll = null;
    }

    if (this.lenis) {
      this.lenis.destroy();
      this.lenis = null;
    }
  }

  pause(): void {
    this.pauseCount += 1;
    if (this.lenis) {
      this.lenis.stop();
    }
  }

  resume(): void {
    this.pauseCount = Math.max(0, this.pauseCount - 1);
    if (this.pauseCount === 0 && this.lenis) {
      this.lenis.start();
    }
  }

  clearMomentum(): void {
    if (!this.lenis) return;
    if (this.pauseCount === 0) {
      this.lenis.stop();
      this.lenis.start();
    }
  }

  resize(): void {
    this.lenis?.resize();
    this.scrollTriggerRef?.refresh();
  }

  resetScroll(): void {
    if (this.lenis) {
      this.lenis.scrollTo(0, { immediate: true, force: true, offset: 0 });
    }
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  }

  scrollTo(target: string | number | HTMLElement, options?: ScrollToOptions): void {
    if (this.lenis) {
      this.lenis.scrollTo(target, {
        offset: HEADER_SCROLL_OFFSET,
        ...options,
      });
      return;
    }

    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "auto" });
      return;
    }

    const element = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
    element?.scrollIntoView({ behavior: "auto" });
  }

  get instance(): Lenis | null {
    return this.lenis;
  }
}

export const smoothScrollController = new SmoothScrollController();
