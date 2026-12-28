"use client";

type GsapModule = typeof import("gsap");
type ScrollTriggerModule = typeof import("gsap/ScrollTrigger");

let gsapReady: Promise<{ gsap: GsapModule["default"]; ScrollTrigger: ScrollTriggerModule["ScrollTrigger"] }> | null =
  null;

export function loadGsapScroll() {
  if (!gsapReady) {
    gsapReady = Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([gsap, st]) => {
      gsap.default.registerPlugin(st.ScrollTrigger);
      return { gsap: gsap.default, ScrollTrigger: st.ScrollTrigger };
    });
  }
  return gsapReady;
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export type ScrollCleanup = () => void;

/** Whether a reveal should play on scroll or already belongs in its end state. */
export function revealPlacement(root: HTMLElement, viewportHeight = typeof window !== "undefined" ? window.innerHeight : 0) {
  const rect = root.getBoundingClientRect();
  if (rect.bottom <= 0) return "settled" as const;
  if (rect.top < viewportHeight * 0.85) return "settled" as const;
  return "animate" as const;
}

function rootIsInRevealViewport(root: HTMLElement) {
  return revealPlacement(root) === "settled";
}

let refreshQueued = false;

/** Coalesce layout-driven ScrollTrigger recomputes (streaming, images, fonts). */
export function scheduleScrollTriggerRefresh() {
  if (typeof window === "undefined" || refreshQueued) return;
  refreshQueued = true;
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      refreshQueued = false;
      void loadGsapScroll().then(({ ScrollTrigger }) => {
        ScrollTrigger.refresh();
      });
    });
  });
}

export async function lineReveal(
  root: HTMLElement,
  selector: string,
  options?: { start?: string; stagger?: number },
): Promise<ScrollCleanup> {
  if (prefersReducedMotion()) return () => {};
  const lines = root.querySelectorAll<HTMLElement>(selector);
  if (!lines.length) return () => {};

  const { gsap, ScrollTrigger } = await loadGsapScroll();
  let showImmediately = rootIsInRevealViewport(root);
  if (!showImmediately) {
    gsap.set(lines, { yPercent: 110, opacity: 0 });
  }

  const tween = gsap.to(lines, {
    yPercent: 0,
    opacity: 1,
    duration: showImmediately ? 0.01 : 1,
    stagger: showImmediately ? 0 : (options?.stagger ?? 0.08),
    ease: "power3.out",
    scrollTrigger: showImmediately
      ? undefined
      : {
          trigger: root,
          start: options?.start ?? "top 78%",
          once: true,
        },
  });

  const completeIfVisible = () => {
    if (!showImmediately && rootIsInRevealViewport(root)) {
      showImmediately = true;
      tween.progress(1);
      tween.scrollTrigger?.kill();
    }
  };

  const markSettled = () => {
    root.dataset.lineRevealSettled = "true";
  };

  const onRefresh = () => {
    completeIfVisible();
    if (root.dataset.lineRevealSettled === "true") return;
    if (rootIsInRevealViewport(root)) markSettled();
  };

  if (showImmediately) {
    tween.progress(1);
    markSettled();
  } else {
    tween.eventCallback("onComplete", markSettled);
    requestAnimationFrame(() => {
      completeIfVisible();
      if (rootIsInRevealViewport(root)) markSettled();
    });
    ScrollTrigger.addEventListener("refresh", onRefresh);
  }
  scheduleScrollTriggerRefresh();

  return () => {
    ScrollTrigger.removeEventListener("refresh", onRefresh);
    tween.scrollTrigger?.kill();
    tween.kill();
    delete root.dataset.lineRevealSettled;
    gsap.set(lines, { clearProps: "opacity,transform" });
  };
}

export async function maskReveal(root: HTMLElement, innerSelector: string): Promise<ScrollCleanup> {
  if (prefersReducedMotion()) return () => {};
  const inner = root.querySelector<HTMLElement>(innerSelector);
  if (!inner) return () => {};

  const { gsap, ScrollTrigger } = await loadGsapScroll();
  let showImmediately = rootIsInRevealViewport(root);
  if (!showImmediately) {
    gsap.set(inner, { scale: 1.05 });
  }
  const tween = gsap.to(inner, {
    scale: 1,
    duration: showImmediately ? 0.01 : 1.35,
    ease: "power2.out",
    scrollTrigger: showImmediately ? undefined : { trigger: root, start: "top 80%", once: true },
  });

  const completeIfVisible = () => {
    if (!showImmediately && rootIsInRevealViewport(root)) {
      showImmediately = true;
      tween.progress(1);
      tween.scrollTrigger?.kill();
    }
  };

  if (showImmediately) {
    tween.progress(1);
  } else {
    requestAnimationFrame(completeIfVisible);
    ScrollTrigger.addEventListener("refresh", completeIfVisible);
  }
  scheduleScrollTriggerRefresh();

  return () => {
    ScrollTrigger.removeEventListener("refresh", completeIfVisible);
    tween.scrollTrigger?.kill();
    tween.kill();
    gsap.set(inner, { clearProps: "transform" });
  };
}

export async function parallaxY(root: HTMLElement, innerSelector: string, distance = 48): Promise<ScrollCleanup> {
  if (prefersReducedMotion()) return () => {};
  const { gsap } = await loadGsapScroll();
  const inner = root.querySelector<HTMLElement>(innerSelector);
  if (!inner) return () => {};
  const tween = gsap.fromTo(
    inner,
    { y: distance * 0.35 },
    {
      y: -distance * 0.35,
      ease: "none",
      scrollTrigger: {
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.45,
      },
    },
  );
  scheduleScrollTriggerRefresh();
  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
    gsap.set(inner, { clearProps: "transform" });
  };
}