#!/usr/bin/env node
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3002";
const OUT = path.join(ROOT, "docs/creative-phase-04");
const AFTER = path.join(OUT, "screenshots/after");
const BEFORE = path.join(OUT, "screenshots/before");
const RECORDINGS = path.join(OUT, "recordings");

const pages = [
  ["about", "/about"],
  ["experiences", "/experiences"],
  ["dining", "/dining"],
  ["gallery", "/gallery"],
  ["contact", "/contact"],
  ["booking", "/booking"],
  ["faq", "/faq"],
  ["offers", "/offers"],
  ["blog", "/blog"],
  ["privacy", "/privacy-policy"],
  ["terms", "/terms-and-conditions"],
  ["cancellation", "/cancellation-policy"],
];

async function launch() {
  try {
    return await chromium.launch({ headless: true, channel: "chrome" });
  } catch {
    return await chromium.launch({ headless: true });
  }
}

async function shot(page, url, name, width) {
  const height = width <= 430 ? 900 : 920;
  await page.setViewportSize({ width, height });
  await page.goto(`${BASE}${url}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForSelector("h1", { timeout: 20_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  const suffix = width <= 430 ? "mobile-393" : "desktop-1440";
  await page.screenshot({ path: path.join(AFTER, `${name}-${suffix}.png`), fullPage: width > 430 });
}

async function main() {
  for (const dir of [AFTER, BEFORE, RECORDINGS, path.join(OUT, "contact-sheets")]) fs.mkdirSync(dir, { recursive: true });
  const audit = path.join(ROOT, "docs/visual-audit/current-website/04-public-pages-desktop");
  for (const [name, route] of pages) {
    const guess = path.join(audit, route.slice(1) || "home");
    if (fs.existsSync(guess)) {
      const png = fs.readdirSync(guess).find((f) => f.endsWith(".png"));
      if (png) fs.copyFileSync(path.join(guess, png), path.join(BEFORE, `${name}-before.png`));
    }
  }
  const browser = await launch();
  const page = await browser.newPage();
  for (const [name, route] of pages) {
    await shot(page, route, name, 1440);
    await shot(page, route, name, 393);
  }
  try {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: RECORDINGS, size: { width: 1440, height: 900 } } });
    const browse = await ctx.newPage();
    for (const [, route] of pages.slice(0, 6)) {
      await browse.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded" });
      await browse.waitForTimeout(1200);
    }
    const vid = browse.video();
    await ctx.close();
    if (vid) {
      const file = await vid.path();
      fs.renameSync(file, path.join(RECORDINGS, "public-pages-desktop-browse.webm"));
    }
  } catch (error) {
    console.warn("Skipping browse recording (ffmpeg unavailable).", error instanceof Error ? error.message : error);
  }
  await browser.close();
  console.log(`Creative 04 captures -> ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});