#!/usr/bin/env node
/** Creative Phase 02B polish captures — domcontentloaded, animation/image settle waits. */

import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3002";
const OUT = path.join(ROOT, "docs/creative-phase-02b");
const BEFORE = path.join(OUT, "screenshots/before");
const AFTER = path.join(OUT, "screenshots/after");

const WIDTHS = [320, 375, 393, 430, 768, 1024, 1440];

async function waitHome(page) {
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForSelector("#cinematic-hero", { timeout: 30_000 });
  await page.waitForFunction(() => document.fonts?.status === "loaded").catch(() => {});
}

async function settleSection(page, selector) {
  const node = page.locator(selector);
  await node.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.waitForFunction(
    (sel) => {
      const section = document.querySelector(sel);
      if (!section) return false;
      const imgs = section.querySelectorAll("img");
      for (const img of imgs) {
        if (!(img.complete && img.naturalWidth > 0)) return false;
        const style = window.getComputedStyle(img);
        const opacity = Number.parseFloat(style.opacity);
        if (opacity < 0.9) return false;
      }
      const line = section.querySelector("[data-story-line], [data-exp-intro]");
      if (line) {
        const style = window.getComputedStyle(line);
        if (Number.parseFloat(style.opacity) < 0.9) return false;
      }
      return true;
    },
    selector,
    { timeout: 12_000 },
  ).catch(() => {});
  await page.waitForTimeout(350);
}

async function launch() {
  try {
    return await chromium.launch({ headless: true, channel: "chrome" });
  } catch {
    return await chromium.launch({ headless: true });
  }
}

function copyBefore() {
  fs.mkdirSync(BEFORE, { recursive: true });
  const src = path.join(ROOT, "docs/creative-phase-02/screenshots/sections");
  for (const name of ["desktop-story.png", "mobile-experiences.png", "mobile-gallery.png", "desktop-gallery.png"]) {
    const from = path.join(src, name);
    if (fs.existsSync(from)) fs.copyFileSync(from, path.join(BEFORE, name));
  }
}

async function main() {
  fs.mkdirSync(AFTER, { recursive: true });
  copyBefore();
  const browser = await launch();

  for (const width of WIDTHS) {
    const height = width <= 430 ? 812 : width <= 768 ? 900 : 900;
    const page = await browser.newPage({ viewport: { width, height }, isMobile: width <= 430, hasTouch: width <= 430 });
    await waitHome(page);

    if (width >= 1024) {
      await settleSection(page, "[data-journey-section='story']");
      await page.screenshot({ path: path.join(AFTER, `story-desktop-${width}.png`) });
    }
    if (width <= 430) {
      await settleSection(page, "[data-journey-section='story']");
      await page.screenshot({ path: path.join(AFTER, `story-mobile-${width}.png`) });
      await settleSection(page, "[data-journey-section='experiences']");
      await page.screenshot({ path: path.join(AFTER, `experiences-entry-${width}.png`) });
      const track = page.locator("[data-journey-section='experiences'] [data-exp-track]");
      if (await track.count()) {
        await track.evaluate((el) => el.scrollBy({ left: 200, behavior: "instant" }));
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(AFTER, `experiences-scrolled-${width}.png`) });
      }
      await settleSection(page, "[data-journey-section='gallery']");
      await page.screenshot({ path: path.join(AFTER, `gallery-mobile-${width}.png`) });
    }
    if (width === 1440) {
      await settleSection(page, "[data-journey-section='gallery']");
      await page.screenshot({ path: path.join(AFTER, "gallery-desktop-1440.png") });
      for (const id of ["stay", "dining", "passage"]) {
        await settleSection(page, `[data-journey-section='${id}']`);
        await page.screenshot({ path: path.join(AFTER, `${id}-desktop.png`) });
      }
      await settleSection(page, "[data-journey-section='stay']");
      await page.locator("[data-journey-section='stay'] [role='tab']").nth(1).click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(AFTER, "stay-room-02-desktop.png") });
    }
    await page.close();
  }

  for (const [vp, label] of [
    [{ width: 1440, height: 900 }, "desktop"],
    [{ width: 393, height: 852 }, "mobile"],
  ]) {
    const context = await browser.newContext({
      viewport: vp,
      recordVideo: { dir: path.join(OUT, "recordings"), size: vp },
      isMobile: label === "mobile",
      hasTouch: label === "mobile",
    });
    const page = await context.newPage();
    await waitHome(page);
    const max = await page.evaluate(() => document.body.scrollHeight);
    for (let i = 0; i <= 8; i++) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round((max * i) / 8));
      await page.waitForTimeout(550);
    }
    const video = page.video();
    await context.close();
    if (video) {
      const file = await video.path();
      fs.renameSync(file, path.join(OUT, "recordings", `${label}-scroll.webm`));
    }
  }

  await browser.close();
  console.log(`02B captures -> ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});