import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";

export async function gotoPublicHome(page: Page) {
  await page.goto("/", { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForSelector("#cinematic-hero", { timeout: 30_000 });
  await page.waitForFunction(() => document.fonts.status === "loaded", null, { timeout: 8_000 }).catch(async () => {
    await page.evaluate(() => document.fonts.ready);
  });
  await page.waitForFunction(
    () => {
      const video = document.querySelector<HTMLVideoElement>("#cinematic-hero video");
      const poster = document.querySelector<HTMLImageElement>("#cinematic-hero img");
      if (video) return video.dataset.ready === "true" || video.readyState >= 2;
      return !!poster?.complete;
    },
    null,
    { timeout: 20_000 },
  );
  await expect(page.locator("#hero-heading")).toBeVisible({ timeout: 10_000 });
}

export async function scrollFilmProgress(page: Page, progress: number) {
  await page.evaluate((value) => {
    const section = document.getElementById("cinematic-hero");
    if (!section) return;
    const width = window.innerWidth;
    const film = width >= 1024 ? 320 : width >= 768 ? 260 : 220;
    const exit = width >= 1024 ? 42 : width >= 768 ? 34 : 28;
    const unit = section.offsetHeight / (film + exit);
    const videoDistance = Math.max(film * unit - window.innerHeight, 1);
    window.scrollTo({ top: videoDistance * value, behavior: "instant" });
  }, progress);
  await page.waitForTimeout(500);
  await page.waitForFunction(
    (value) => {
      const video = document.querySelector<HTMLVideoElement>("#cinematic-hero video");
      if (!video || !Number.isFinite(video.duration)) return true;
      const expected = Math.min(value * video.duration, Math.max(video.duration - 0.04, 0));
      return Math.abs(video.currentTime - expected) < 0.12;
    },
    progress,
    { timeout: 4_000 },
  );
}

export async function scrollExitProgress(page: Page, exitProgress: number) {
  await page.evaluate((value) => {
    const section = document.getElementById("cinematic-hero");
    if (!section) return;
    const width = window.innerWidth;
    const film = width >= 1024 ? 320 : width >= 768 ? 260 : 220;
    const exit = width >= 1024 ? 42 : width >= 768 ? 34 : 28;
    const unit = section.offsetHeight / (film + exit);
    const videoDistance = Math.max(film * unit - window.innerHeight, 1);
    const exitPx = Math.max(exit * unit, 1);
    window.scrollTo({ top: videoDistance + exitPx * value, behavior: "instant" });
  }, exitProgress);
  await page.waitForTimeout(500);
}

export async function waitWelcomeHeadingSettled(page: Page) {
  const welcome = page.locator("#welcome");
  await welcome.scrollIntoViewIfNeeded();
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => {
    window.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("resize"));
  });
  const heading = welcome.getByRole("heading", { level: 2, name: /quieter side of Sri Lanka/i });
  await expect(heading).toHaveCount(1);
  const line = welcome.locator("[data-line-reveal]");
  await expect(line).toHaveCount(1);
  await page.waitForFunction(
    () => {
      const welcome = document.querySelector<HTMLElement>("#welcome");
      const node = document.querySelector<HTMLElement>("#welcome [data-line-reveal]");
      if (!welcome || !node) return false;
      if (welcome.dataset.lineRevealSettled === "true") return true;
      const style = window.getComputedStyle(node);
      const opacity = Number.parseFloat(style.opacity);
      if (style.visibility === "hidden" || style.display === "none" || opacity < 0.92) return false;
      const rect = node.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return false;
      if (rect.top >= window.innerHeight * 0.95 || rect.bottom <= 0) return false;
      const matrix = new DOMMatrixReadOnly(style.transform);
      return Math.abs(matrix.m42) < 3 && Math.abs(matrix.m41) < 3;
    },
    null,
    { timeout: 15_000 },
  );
  return heading;
}

export async function readExitWelcomeOpacity(page: Page) {
  return page.evaluate(() => {
    const node = document.querySelector<HTMLElement>("[data-exit-welcome]");
    return node ? Number.parseFloat(window.getComputedStyle(node).opacity) : null;
  });
}

export async function heroChromeOverlaps(page: Page, filmProgress: number) {
  await scrollFilmProgress(page, filmProgress);
  return page.evaluate(() => {
    const hero = document.getElementById("cinematic-hero");
    if (!hero) return true;

    const isVisible = (node: Element) => {
      let el: Element | null = node;
      while (el && el !== hero) {
        const style = window.getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden" || Number.parseFloat(style.opacity) < 0.2) {
          return false;
        }
        el = el.parentElement;
      }
      const rect = node.getBoundingClientRect();
      return rect.width > 8 && rect.height > 8 && rect.bottom > 0 && rect.top < window.innerHeight;
    };

    const nodes = [
      ...hero.querySelectorAll<HTMLElement>("#hero-heading, [data-story] .heading, [data-cta] a, [data-hero-indicator], [data-motion-toggle]"),
    ].filter(isVisible);

    const overlapArea = (a: DOMRect, b: DOMRect) => {
      const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      return width > 0 && height > 0 ? width * height : 0;
    };

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i]?.getBoundingClientRect();
        const b = nodes[j]?.getBoundingClientRect();
        if (!a || !b) continue;
        if (overlapArea(a, b) > 24) return true;
      }
    }
    return false;
  });
}