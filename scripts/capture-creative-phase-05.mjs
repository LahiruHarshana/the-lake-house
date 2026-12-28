#!/usr/bin/env node
import { chromium, webkit, firefox } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3002";
const OUT = path.join(ROOT, "docs/creative-phase-05");
const SHOT = path.join(OUT, "screenshots");
const REC = path.join(OUT, "recordings");

const routes = [
  ["home", "/"],
  ["rooms", "/rooms"],
  ["room-lake-view", "/rooms/lake-view-room-indoor-shower"],
  ["about", "/about"],
  ["experiences", "/experiences"],
  ["dining", "/dining"],
  ["gallery", "/gallery"],
  ["gallery-lightbox", "/gallery"],
  ["contact", "/contact"],
  ["booking", "/booking"],
  ["faq", "/faq"],
  ["offers", "/offers"],
  ["blog", "/blog"],
  ["privacy", "/privacy-policy"],
];

async function launch(browserType) {
  const type = browserType === "webkit" ? webkit : browserType === "firefox" ? firefox : chromium;
  try {
    return await type.launch({ headless: true, channel: browserType === "chromium" ? "chrome" : undefined });
  } catch {
    return await type.launch({ headless: true });
  }
}

async function settle(page, route) {
  await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  if (route === "/") await page.waitForSelector("[data-hero-chapters]", { timeout: 20_000 }).catch(() => {});
  else await page.waitForSelector("h1", { timeout: 20_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(route === "/" ? 1200 : 700);
}

async function main() {
  for (const dir of [SHOT, REC, path.join(OUT, "contact-sheets")]) fs.mkdirSync(dir, { recursive: true });
  const browser = await launch("chromium");
  const page = await browser.newPage();

  for (const [name, route] of routes) {
    for (const [suffix, width] of [
      ["desktop-1440", 1440],
      ["mobile-393", 393],
    ]) {
      await page.setViewportSize({ width, height: width <= 430 ? 900 : 920 });
      await settle(page, route);
      if (name === "gallery-lightbox" && width === 393) {
        await page.getByRole("tablist", { name: "Gallery categories" }).locator("..").locator("button").nth(1).click({ timeout: 5000 }).catch(() => {});
        await page.waitForTimeout(400);
        await page.screenshot({ path: path.join(SHOT, `${name}-${suffix}.png`) });
        continue;
      }
      if (name === "home" && width === 1440) {
        await page.screenshot({ path: path.join(SHOT, `${name}-hero-top-${suffix}.png`) });
        await page.evaluate(() => window.scrollTo(0, window.innerHeight * 1.1));
        await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(SHOT, `${name}-welcome-${suffix}.png`) });
      }
      const full = name !== "home" || width === 393;
      await page.screenshot({ path: path.join(SHOT, `${name}-${suffix}.png`), fullPage: full && width > 430 });
    }
  }

  try {
    const ctx = await browser.newContext({
      viewport: { width: 393, height: 852 },
      recordVideo: { dir: REC, size: { width: 393, height: 852 } },
      hasTouch: true,
      isMobile: true,
    });
    const mobile = await ctx.newPage();
    await settle(mobile, "/");
    for (let y = 0; y < 4; y++) {
      await mobile.mouse.wheel(0, 800);
      await mobile.waitForTimeout(600);
    }
    const vid = mobile.video();
    await ctx.close();
    if (vid) {
      const file = await vid.path();
      fs.renameSync(file, path.join(REC, "home-mobile-forward.webm"));
    }
  } catch (error) {
    console.warn("Recording skipped:", error instanceof Error ? error.message : error);
  }

  await browser.close();
  console.log(`Captured to ${OUT}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});