import { useEffect } from "react";
import { chapterAt, cinematicHero, readHeroMetrics, type HeroChapter } from "./hero.config";

type Options = {
  section: HTMLElement | null;
  video: HTMLVideoElement | null;
  enabled: boolean;
};

const SEEK_EPSILON = 0.045;

function headerToneFor(progress: number, chapter: ReturnType<typeof chapterAt>) {
  if (progress >= 0.48 && progress < 0.84) return "light";
  return chapter.tone;
}

function setHeaderTone(progress: number, overHero: boolean) {
  const root = document.documentElement;
  const chapter = chapterAt(progress);
  root.dataset.overHero = overHero ? "true" : "false";
  root.dataset.heroTone = overHero ? headerToneFor(progress, chapter) : "dark";
  root.dataset.heroChapter = chapter.id;
}

function prepareStroke(path: SVGPathElement) {
  const length = path.getTotalLength();
  path.style.strokeDasharray = `${length}`;
  path.style.strokeDashoffset = `${length}`;
  return length;
}

/**
 * Maps native scroll progress to a paused video frame and a single GSAP timeline.
 * Seeks are coalesced: a new currentTime is set only after the previous seek finishes.
 */
export function useScrollVideo({ section, video, enabled }: Options) {
  useEffect(() => {
    if (!enabled || !section || !video) return;

    let target = 0;
    let exitTarget = 0;
    let pending = false;
    let raf = 0;
    let watchdog = 0;
    let timeline: { progress: (value: number) => void; kill: () => void } | null = null;
    let cancelled = false;

    const mediaFrame = section.querySelector<HTMLElement>("[data-media-frame]");
    const stageNode = section.querySelector<HTMLElement>("[data-hero-stage]");
    const exitWelcome = section.querySelector<HTMLElement>("[data-exit-welcome]");
    const indicator = section.querySelector<HTMLElement>("[data-hero-indicator]");
    const bar = section.querySelector<HTMLElement>("[data-hero-bar]");
    const chapterIndex = section.querySelector<HTMLElement>("[data-chapter-index]");
    const chapterName = section.querySelector<HTMLElement>("[data-chapter-name]");
    const chapterFill = section.querySelector<HTMLElement>("[data-chapter-fill]");
    const shadeSide = section.querySelector<HTMLElement>("[data-shade-side]");
    const botanical = section.querySelector<HTMLElement>("[data-hero-botanical]");
    const panels = Array.from(section.querySelectorAll<HTMLElement>("[data-story]"));

    const panelVisible = (panel: HTMLElement, progress: number) => {
      const id = panel.dataset.story;
      const inline = panel.style.opacity;
      if (inline) return Number.parseFloat(inline);
      const computed = Number.parseFloat(window.getComputedStyle(panel).opacity);
      if (Number.isFinite(computed) && computed > 0.01) return computed;
      return id === "lake" && progress < 0.01 ? 1 : 0;
    };

    const applyChrome = (progress: number, exit: number) => {
      const chapter = chapterAt(progress);
      if (indicator) {
        const visible = progress < 0.05 ? 1 : Math.max(0, 1 - (progress - 0.05) / 0.08);
        indicator.style.opacity = (visible * (1 - exit)).toFixed(3);
      }
      if (bar) bar.style.width = `${(progress * 100).toFixed(2)}%`;
      if (chapterIndex) chapterIndex.textContent = chapter.index;
      if (chapterName) chapterName.textContent = chapter.name;
      if (chapterFill) chapterFill.style.height = `${(progress * 100).toFixed(2)}%`;
      if (shadeSide) {
        const lake = progress < 0.36 ? 0.9 : progress < 0.5 ? 0.15 : progress < 0.84 ? 0.55 : 0.35;
        shadeSide.style.opacity = (lake * (1 - exit)).toFixed(3);
      }
      if (botanical) {
        const show = progress >= 0.35 && progress <= 0.5 ? 0.18 : 0;
        botanical.style.opacity = (show * (1 - exit)).toFixed(3);
      }

      const lightChrome = chapter.tone === "light" && exit < 0.2;
      section.dataset.chrome = lightChrome ? "light" : "dark";

      if (mediaFrame) {
        const insetTop = exit * 12;
        const insetX = exit * 11;
        const insetBottom = exit * 38;
        const radius = exit * 28;
        mediaFrame.style.clipPath = `inset(${insetTop}% ${insetX}% ${insetBottom}% ${insetX}% round ${radius}px)`;
        mediaFrame.style.transform = `translateY(${(-exit * 4).toFixed(2)}%)`;
      }
      if (stageNode) {
        stageNode.style.background = exit > 0 ? `color-mix(in srgb, #f7f4ed ${Math.round(exit * 100)}%, #10271f)` : "#10271f";
      }
      if (exitWelcome) {
        const shown = Math.min(1, Math.max(0, (exit - 0.18) / 0.57));
        exitWelcome.style.opacity = shown.toFixed(3);
        exitWelcome.style.pointerEvents = shown > 0.85 ? "auto" : "none";
      }
      section.style.background = exit > 0 ? "#f7f4ed" : "#10271f";
      section.dataset.exiting = exit > 0.08 ? "true" : "false";

      const overHero = section.getBoundingClientRect().bottom > 72;
      setHeaderTone(progress, overHero && exit < 0.35);

      panels.forEach((panel) => {
        const id = panel.dataset.story;
        const story = cinematicHero.stages.find((item) => item.id === id);
        if (!story) return;
        const visible = panelVisible(panel, progress);
        const actionable = visible > 0.55 && exit < 0.2;
        const row = panel.querySelector<HTMLElement>("[data-cta]");
        if (row) row.inert = !actionable;
        if (id !== "lake") panel.setAttribute("aria-hidden", actionable ? "false" : "true");
        panel.style.visibility = visible > 0.02 ? "visible" : "hidden";
      });
    };

    const desiredTime = () => {
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return null;
      return Math.min(Math.max(target * duration, 0), Math.max(duration - 0.04, 0));
    };

    const clearWatchdog = () => {
      if (watchdog) window.clearTimeout(watchdog);
      watchdog = 0;
    };

    const seek = () => {
      raf = 0;
      const time = desiredTime();
      if (time === null || pending) return;
      if (Math.abs(video.currentTime - time) < SEEK_EPSILON) return;
      pending = true;
      clearWatchdog();
      watchdog = window.setTimeout(() => {
        pending = false;
        schedule();
      }, 220);
      try {
        video.currentTime = time;
      } catch {
        pending = false;
      }
    };

    const schedule = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(seek);
    };

    const measure = () => {
      const metrics = readHeroMetrics(section);
      target = metrics.videoProgress;
      exitTarget = metrics.exitProgress;
      timeline?.progress(target);
      applyChrome(target, exitTarget);
      schedule();
    };

    const onSeeked = () => {
      pending = false;
      clearWatchdog();
      const time = desiredTime();
      if (time !== null && Math.abs(video.currentTime - time) > 0.12) schedule();
    };

    const onReady = () => {
      video.pause();
      measure();
    };

    const onJump = (event: Event) => {
      const button = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-chapter-jump]");
      if (!button) return;
      const start = Number(button.dataset.chapterJump);
      if (!Number.isFinite(start)) return;
      const metrics = readHeroMetrics(section);
      const top = window.scrollY + section.getBoundingClientRect().top + start * metrics.videoDistance;
      window.scrollTo({ top, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };

    const gsapPromise = import("gsap").then(({ default: gsap }) => gsap);

    void gsapPromise.then((gsap) => {
      if (cancelled) return;
      const wave = section.querySelector<SVGPathElement>("[data-wave-path]");
      const botanicalPaths = Array.from(section.querySelectorAll<SVGPathElement>("[data-botanical-path]"));
      if (wave) prepareStroke(wave);
      botanicalPaths.forEach((path) => prepareStroke(path));

      const tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });
      tl.to({}, { duration: 1 });

      const lake = section.querySelector<HTMLElement>('[data-story="lake"]');
      const approach = section.querySelector<HTMLElement>('[data-story="approach"]');
      const garden = section.querySelector<HTMLElement>('[data-story="garden"]');
      const entrance = section.querySelector<HTMLElement>('[data-story="entrance"]');
      const room = section.querySelector<HTMLElement>('[data-story="room"]');
      const courtyard = section.querySelector<HTMLElement>('[data-story="courtyard"]');

      if (lake) {
        const first = lake.querySelector("[data-line]");
        const italic = lake.querySelector("[data-italic]");
        const cta = lake.querySelector("[data-cta]");
        if (first) tl.fromTo(first, { y: 0 }, { y: -16, duration: 0.16 }, 0.02);
        if (italic) tl.fromTo(italic, { y: 0 }, { y: 12, duration: 0.16 }, 0.02);
        if (wave) tl.fromTo(wave, { strokeDashoffset: wave.getTotalLength() * 0.72 }, { strokeDashoffset: 0, duration: 0.18 }, 0);
        if (cta) tl.to(cta, { autoAlpha: 0, duration: 0.05 }, 0.14);
        tl.to(lake, { autoAlpha: 0, duration: 0.05 }, 0.17);
        const lakeLines = lake.querySelectorAll("[data-line], [data-italic]");
        if (lakeLines.length) tl.to(lakeLines, { yPercent: -110, duration: 0.05 }, 0.17);
      }

      const reveal = (panel: HTMLElement | null, start: number, hold: number, end: number) => {
        if (!panel) return;
        const lines = panel.querySelectorAll("[data-line], [data-italic], [data-split-left], [data-split-right]");
        const rule = panel.querySelector("[data-rule]");
        tl.fromTo(panel, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, start);
        if (lines.length) tl.fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: 0.05, stagger: 0.012 }, start);
        if (rule) tl.fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: 0.06 }, start + 0.01);
        if (end < 1) {
          tl.to(panel, { autoAlpha: 0, duration: 0.04 }, hold);
          if (lines.length) tl.to(lines, { yPercent: -110, duration: 0.04 }, hold);
        }
      };

      reveal(approach, 0.2, 0.31, 0.36);
      reveal(garden, 0.35, 0.46, 0.51);
      if (entrance) {
        const left = entrance.querySelector("[data-split-left]");
        const right = entrance.querySelector("[data-split-right]");
        tl.fromTo(entrance, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.035 }, 0.5);
        if (left) tl.fromTo(left, { x: 40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.04 }, 0.5);
        if (right) tl.fromTo(right, { x: -40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.04 }, 0.5);
        tl.to(entrance, { autoAlpha: 0.18, duration: 0.04 }, 0.56);
        if (left) tl.to(left, { x: -48, duration: 0.05 }, 0.56);
        if (right) tl.to(right, { x: 48, duration: 0.05 }, 0.56);
        tl.to(entrance, { autoAlpha: 0, duration: 0.04 }, 0.62);
      }
      reveal(room, 0.66, 0.78, 0.83);
      reveal(courtyard, 0.83, 1, 1);
      if (courtyard) {
        const cta = courtyard.querySelector("[data-cta]");
        if (cta) tl.fromTo(cta, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, 0.9);
      }
      if (botanicalPaths.length) {
        botanicalPaths.forEach((path) => {
          tl.fromTo(path, { strokeDashoffset: path.getTotalLength() }, { strokeDashoffset: 0, duration: 0.12 }, 0.36);
        });
      }

      timeline = tl;
      measure();
    });

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            measure();
          })
        : null;
    resizeObserver?.observe(section);

    video.addEventListener("loadedmetadata", onReady);
    video.addEventListener("seeked", onSeeked);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    window.addEventListener("pageshow", measure);
    section.addEventListener("click", onJump);
    measure();
    if (video.readyState >= 1) onReady();

    return () => {
      cancelled = true;
      timeline?.kill();
      void gsapPromise.then((gsap) => {
        panels.forEach((panel) => {
          gsap.set(panel, { clearProps: "opacity,visibility,transform" });
          panel.querySelectorAll("[data-line], [data-italic], [data-split-left], [data-split-right], [data-rule], [data-cta]").forEach((node) => {
            gsap.set(node, { clearProps: "opacity,visibility,transform" });
          });
        });
      });
      resizeObserver?.disconnect();
      if (raf) cancelAnimationFrame(raf);
      clearWatchdog();
      video.removeEventListener("loadedmetadata", onReady);
      video.removeEventListener("seeked", onSeeked);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pageshow", measure);
      section.removeEventListener("click", onJump);
      delete document.documentElement.dataset.overHero;
      delete document.documentElement.dataset.heroTone;
      delete document.documentElement.dataset.heroChapter;
    };
  }, [enabled, section, video]);
}

export type { HeroChapter };
