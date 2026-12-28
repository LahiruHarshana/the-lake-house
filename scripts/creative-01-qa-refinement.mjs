#!/usr/bin/env node
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3002";
const label = process.argv[2] === "after" ? "after" : "before";
const OUT = path.join(process.cwd(), "docs/creative-phase-01/qa-refinement", label);

function ensure() {
  fs.mkdirSync(OUT, { recursive: true });
}

async function waitHero(page) {
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForSelector("#cinematic-hero", { timeout: 30_000 });
  await page.waitForFunction(() => document.fonts?.status === "loaded" || document.fonts?.ready).catch(() => {});
  await page.waitForFunction(() => {
    const video = document.querySelector("#cinematic-hero video");
    return !video || video.dataset.ready === "true" || video.readyState >= 2;
  }, { timeout: 20_000 }).catch(() => {});
  await page.waitForSelector("#hero-heading", { state: "visible", timeout: 10_000 });
}

async function film(page, progress) {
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
  await page.waitForTimeout(650);
}

async function exit(page, progress) {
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
  }, progress);
  await page.waitForTimeout(650);
}

async function desktop(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await waitHero(page);
  await film(page, 0);
  await page.screenshot({ path: path.join(OUT, "header-lake.png") });
  await film(page, 0.72);
  await page.screenshot({ path: path.join(OUT, "header-interior.png") });
  await film(page, 0.57);
  await page.screenshot({ path: path.join(OUT, "entrance-057.png") });
  await film(page, 0.74);
  await page.screenshot({ path: path.join(OUT, "interior-074.png") });
  for (const p of [0.25, 0.5, 0.75, 1]) {
    await exit(page, p);
    await page.screenshot({ path: path.join(OUT, `exit-${String(Math.round(p * 100)).padStart(3, "0")}.png`) });
  }
  await page.close();
}

async function mobile(browser, width, height) {
  const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true });
  await waitHero(page);
  await film(page, 0.35);
  await page.screenshot({ path: path.join(OUT, `mobile-${width}-scene.png`) });
  await page.close();
}

async function main() {
  ensure();
  const browser = await chromium.launch({ headless: true, channel: "chrome" }).catch(() => chromium.launch({ headless: true }));
  await desktop(browser);
  for (const [w, h] of [[320, 700], [375, 812], [393, 852], [430, 932]]) {
    await mobile(browser, w, h);
  }
  await browser.close();
  console.log(`QA refinement captures (${label}) -> ${OUT}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});