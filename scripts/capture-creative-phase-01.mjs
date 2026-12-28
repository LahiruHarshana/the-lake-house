#!/usr/bin/env node
/**
 * Creative Phase 01 visual capture.
 * Public GET pages only. No E2E provisioning or database writes.
 */

import { chromium } from "@playwright/test";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3002";
const OUT = path.join(ROOT, "docs/creative-phase-01");
const SHOTS = path.join(OUT, "screenshots");
const RECS = path.join(OUT, "recordings");
const SHEETS = path.join(OUT, "contact-sheets");
const PERCENTS = [0, 10, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];

function ensureDirs() {
  for (const dir of [SHOTS, RECS, SHEETS, path.join(SHOTS, "desktop"), path.join(SHOTS, "mobile"), path.join(SHOTS, "nav"), path.join(SHOTS, "exit"), path.join(SHOTS, "compare")]) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function loadSharp() {
  try {
    return require("sharp");
  } catch {
    const pnpm = path.join(ROOT, "node_modules/.pnpm");
    const dir = fs.readdirSync(pnpm).find((name) => name.startsWith("sharp@"));
    if (!dir) throw new Error("sharp unavailable");
    return require(path.join(pnpm, dir, "node_modules/sharp"));
  }
}

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch {
    return await chromium.launch({ headless: true, channel: "chrome" });
  }
}

async function waitHero(page) {
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForSelector("#cinematic-hero", { timeout: 30_000 });
  await page.waitForFunction(() => {
    const video = document.querySelector("#cinematic-hero video");
    return !video || video.dataset.ready === "true" || video.readyState >= 2;
  }, { timeout: 30_000 }).catch(() => {});
  await page.waitForTimeout(600);
}

async function heroMetrics(page) {
  return page.evaluate(() => {
    const section = document.getElementById("cinematic-hero");
    const video = document.querySelector("#cinematic-hero video");
    const width = window.innerWidth;
    const film = width >= 1024 ? 320 : width >= 768 ? 260 : 220;
    const exit = width >= 1024 ? 42 : width >= 768 ? 34 : 28;
    const unit = section.offsetHeight / (film + exit);
    const videoDistance = Math.max(film * unit - window.innerHeight, 1);
    const exitPx = Math.max(exit * unit, 1);
    return {
      videoDistance,
      exitPx,
      duration: video?.duration ?? 74.833,
      currentTime: video?.currentTime ?? null,
      paused: video?.paused ?? null,
      autoplay: video?.autoplay ?? null,
      src: video?.currentSrc ?? null,
    };
  });
}

async function scrollFilm(page, percent) {
  await page.evaluate((value) => {
    const section = document.getElementById("cinematic-hero");
    const width = window.innerWidth;
    const film = width >= 1024 ? 320 : width >= 768 ? 260 : 220;
    const exit = width >= 1024 ? 42 : width >= 768 ? 34 : 28;
    const unit = section.offsetHeight / (film + exit);
    const videoDistance = Math.max(film * unit - window.innerHeight, 1);
    window.scrollTo({ top: videoDistance * value, behavior: "instant" });
  }, percent / 100);
  await page.waitForTimeout(700);
}

async function captureSequence(browser, viewport, folder) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    isMobile: viewport.width <= 430,
    hasTouch: viewport.width <= 430,
  });
  const page = await context.newPage();
  await waitHero(page);
  const samples = [];
  for (const percent of PERCENTS) {
    await scrollFilm(page, percent);
    const metrics = await heroMetrics(page);
    const expected = (percent / 100) * metrics.duration;
    samples.push({
      percent,
      expected,
      currentTime: metrics.currentTime,
      delta: metrics.currentTime == null ? null : Math.abs(metrics.currentTime - Math.min(expected, metrics.duration - 0.04)),
      paused: metrics.paused,
      autoplay: metrics.autoplay,
    });
    await page.screenshot({ path: path.join(SHOTS, folder, `hero-${String(percent).padStart(3, "0")}.png`) });
  }
  await page.evaluate(() => {
    const section = document.getElementById("cinematic-hero");
    const width = window.innerWidth;
    const film = width >= 1024 ? 320 : width >= 768 ? 260 : 220;
    const exit = width >= 1024 ? 42 : width >= 768 ? 34 : 28;
    const unit = section.offsetHeight / (film + exit);
    const videoDistance = Math.max(film * unit - window.innerHeight, 1);
    const exitPx = Math.max(exit * unit, 1);
    window.scrollTo({ top: videoDistance + exitPx * 0.55, behavior: "instant" });
  });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(SHOTS, "exit", `${folder}-exit-055.png`) });
  await context.close();
  return samples;
}

async function recordScroll(browser, viewport, file, reverse = false) {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    isMobile: viewport.width <= 430,
    hasTouch: viewport.width <= 430,
    recordVideo: { dir: RECS, size: viewport },
  });
  const page = await context.newPage();
  await waitHero(page);
  const metrics = await heroMetrics(page);
  const steps = reverse ? [100, 75, 50, 25, 0] : [0, 25, 50, 75, 100];
  if (reverse) await scrollFilm(page, 100);
  for (const percent of steps) {
    await scrollFilm(page, percent);
    await page.waitForTimeout(350);
  }
  const video = page.video();
  await context.close();
  if (video) {
    const recorded = await video.path();
    fs.renameSync(recorded, path.join(RECS, file));
  }
  return metrics;
}

async function captureNav(browser) {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const dpage = await desktop.newPage();
  await waitHero(dpage);
  await dpage.screenshot({ path: path.join(SHOTS, "nav", "desktop-hero-header.png") });
  await dpage.evaluate(() => window.scrollTo({ top: document.body.scrollHeight * 0.45, behavior: "instant" }));
  await dpage.waitForTimeout(500);
  await dpage.screenshot({ path: path.join(SHOTS, "nav", "desktop-scrolled-header.png") });
  await desktop.close();

  const mobile = await browser.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true });
  const mpage = await mobile.newPage();
  await waitHero(mpage);
  await mpage.screenshot({ path: path.join(SHOTS, "nav", "mobile-header.png") });
  await mpage.getByRole("button", { name: "Open menu" }).click();
  await mpage.waitForTimeout(300);
  await mpage.screenshot({ path: path.join(SHOTS, "nav", "mobile-menu.png") });
  await mpage.keyboard.press("Escape");
  await mobile.close();
}

async function captureReduced(browser) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await waitHero(page);
  await page.screenshot({ path: path.join(SHOTS, "desktop", "reduced-motion.png") });
  await context.close();
}

async function makeSheet(sharp, files, dest, cols = 4) {
  const images = files.filter((file) => fs.existsSync(file));
  if (!images.length) return;
  const thumbs = await Promise.all(images.map((file) => sharp(file).resize(360, 225, { fit: "cover" }).jpeg({ quality: 78 }).toBuffer()));
  const rows = Math.ceil(thumbs.length / cols);
  const canvas = sharp({
    create: { width: cols * 360, height: rows * 225, channels: 3, background: "#f7f4ed" },
  });
  await canvas
    .composite(thumbs.map((input, index) => ({ input, left: (index % cols) * 360, top: Math.floor(index / cols) * 225 })))
    .jpeg({ quality: 82 })
    .toFile(dest);
}

async function main() {
  ensureDirs();
  const browser = await launchBrowser();
  const desktop = await captureSequence(browser, { width: 1440, height: 900 }, "desktop");
  const mobile = await captureSequence(browser, { width: 393, height: 852 }, "mobile");
  await captureNav(browser);
  await captureReduced(browser);
  await recordScroll(browser, { width: 1440, height: 900 }, "desktop-forward.webm", false);
  await recordScroll(browser, { width: 1440, height: 900 }, "desktop-reverse.webm", true);
  await recordScroll(browser, { width: 393, height: 852 }, "mobile-forward.webm", false);
  await recordScroll(browser, { width: 393, height: 852 }, "mobile-reverse.webm", true);
  await browser.close();

  const sharp = loadSharp();
  await makeSheet(
    sharp,
    PERCENTS.map((percent) => path.join(SHOTS, "desktop", `hero-${String(percent).padStart(3, "0")}.png`)),
    path.join(SHEETS, "hero-desktop-storyboard.jpg"),
    5,
  );
  await makeSheet(
    sharp,
    PERCENTS.map((percent) => path.join(SHOTS, "mobile", `hero-${String(percent).padStart(3, "0")}.png`)),
    path.join(SHEETS, "hero-mobile-storyboard.jpg"),
    5,
  );

  const beforeDesktop = path.join(ROOT, "docs/visual-audit/current-website/03-hero-scroll-sequence/desktop/hero-desktop-000.png");
  const afterDesktop = path.join(SHOTS, "desktop", "hero-000.png");
  const beforeMobile = path.join(ROOT, "docs/visual-audit/current-website/03-hero-scroll-sequence/mobile/hero-mobile-000.png");
  const afterMobile = path.join(SHOTS, "mobile", "hero-000.png");
  if (fs.existsSync(beforeDesktop) && fs.existsSync(afterDesktop)) {
    const left = await sharp(beforeDesktop).resize(720, 450, { fit: "cover" }).toBuffer();
    const right = await sharp(afterDesktop).resize(720, 450, { fit: "cover" }).toBuffer();
    await sharp({ create: { width: 1440, height: 450, channels: 3, background: "#111" } })
      .composite([{ input: left, left: 0, top: 0 }, { input: right, left: 720, top: 0 }])
      .jpeg({ quality: 84 })
      .toFile(path.join(SHOTS, "compare", "desktop-before-after.jpg"));
  }
  if (fs.existsSync(beforeMobile) && fs.existsSync(afterMobile)) {
    const left = await sharp(beforeMobile).resize(393, 852, { fit: "cover" }).toBuffer();
    const right = await sharp(afterMobile).resize(393, 852, { fit: "cover" }).toBuffer();
    await sharp({ create: { width: 786, height: 852, channels: 3, background: "#111" } })
      .composite([{ input: left, left: 0, top: 0 }, { input: right, left: 393, top: 0 }])
      .jpeg({ quality: 84 })
      .toFile(path.join(SHOTS, "compare", "mobile-before-after.jpg"));
  }

  const report = { capturedAt: new Date().toISOString(), baseUrl: BASE, desktop, mobile };
  fs.writeFileSync(path.join(OUT, "sync-samples.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ desktop: desktop.map((s) => ({ p: s.percent, d: s.delta })), mobile: mobile.map((s) => ({ p: s.percent, d: s.delta })) }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
