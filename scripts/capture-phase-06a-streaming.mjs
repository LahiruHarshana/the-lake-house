#!/usr/bin/env node
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3002";
const OUT = path.join(ROOT, "docs/phase-06a/screenshots");

const targets = [
  { name: "home", path: "/", ready: "[data-hero-chapters], #welcome" },
  { name: "rooms", path: "/rooms", ready: "#discover" },
  { name: "gallery", path: "/gallery", ready: "[data-gallery-tile], [data-gallery-stable-shell]" },
];

async function launch() {
  try {
    return await chromium.launch({ headless: true, channel: "chrome" });
  } catch {
    return await chromium.launch({ headless: true });
  }
}

async function capture(page, route, name, width, phase) {
  const suffix = width === 393 ? "mobile-393" : "desktop-1440";
  await page.screenshot({ path: path.join(OUT, `${name}-${phase}-${suffix}.png`), fullPage: phase === "settled" && width > 430 });
}

async function run(target, width) {
  const browser = await launch();
  const page = await browser.newPage({ viewport: { width, height: width <= 430 ? 900 : 920 } });
  const clsInit = await page.addInitScript(() => {
    globalThis.__capCls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType === "layout-shift" && !entry.hadRecentInput) globalThis.__capCls += entry.value;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  void clsInit;
  await page.goto(`${BASE}${target.path}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await capture(page, target.path, target.name, width, "shell");
  await page.waitForTimeout(400);
  await capture(page, target.path, target.name, width, "stream");
  await page.waitForSelector(target.ready, { timeout: 30_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(target.path === "/" ? 2500 : 1500);
  await capture(page, target.path, target.name, width, "settled");
  const metrics = await page.evaluate(() => ({
    cls: globalThis.__capCls ?? 0,
    scroll: document.documentElement.scrollHeight,
    footerY: document.querySelector("footer")?.getBoundingClientRect().y,
    busy: document.querySelectorAll("[aria-busy=true]").length,
    galleryTiles: document.querySelectorAll("[data-gallery-tile]").length,
    tablists: document.querySelectorAll('[role="tablist"][aria-label="Gallery categories"]').length,
  }));
  await browser.close();
  return { target: target.name, width, metrics };
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const results = [];
  for (const target of targets) {
    for (const width of [1440, 393]) {
      results.push(await run(target, width));
    }
  }
  fs.writeFileSync(path.join(ROOT, "docs/phase-06a/streaming-capture-metrics.json"), JSON.stringify(results, null, 2));
  console.log("Wrote screenshots to", OUT);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});