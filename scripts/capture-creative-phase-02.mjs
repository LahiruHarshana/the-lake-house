#!/usr/bin/env node
/**
 * Creative Phase 02 — homepage journey captures (post-hero only + full scroll).
 * No E2E DB provisioning. Uses domcontentloaded (not networkidle).
 */

import { chromium } from "@playwright/test";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3002";
const OUT = path.join(ROOT, "docs/creative-phase-02");
const SHOTS = path.join(OUT, "screenshots");
const RECS = path.join(OUT, "recordings");
const SHEETS = path.join(OUT, "contact-sheets");
const BEFORE = path.join(OUT, "screenshots/compare/before");
const AFTER = path.join(OUT, "screenshots/compare/after");

const SECTIONS = [
  "welcome",
  "stay",
  "passage",
  "story",
  "experiences",
  "dining",
  "amenities",
  "gallery",
  "location",
  "invite",
];

function ensure() {
  for (const dir of [
    SHOTS,
    RECS,
    SHEETS,
    path.join(SHOTS, "desktop"),
    path.join(SHOTS, "mobile"),
    path.join(SHOTS, "sections"),
    BEFORE,
    AFTER,
    path.join(SHOTS, "scroll-strip/desktop"),
    path.join(SHOTS, "scroll-strip/mobile"),
  ]) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function loadSharp() {
  try {
    return require("sharp");
  } catch {
    const pnpm = path.join(ROOT, "node_modules/.pnpm");
    const dir = fs.readdirSync(pnpm).find((name) => name.startsWith("sharp@"));
    if (!dir) return null;
    return require(path.join(pnpm, dir, "node_modules/sharp"));
  }
}

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true, channel: "chrome" });
  } catch {
    return await chromium.launch({ headless: true });
  }
}

async function waitHome(page) {
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForSelector("#cinematic-hero", { timeout: 30_000 });
  await page.waitForFunction(() => document.fonts?.status === "loaded").catch(() => {});
  await page.waitForFunction(() => {
    const video = document.querySelector("#cinematic-hero video");
    return !video || video.dataset.ready === "true" || video.readyState >= 2;
  }, { timeout: 25_000 }).catch(() => {});
  await page.waitForSelector("[data-journey-section='welcome']", { timeout: 15_000 });
}

async function scrollPastHero(page) {
  await page.evaluate(() => {
    const welcome = document.querySelector("[data-journey-section='welcome']");
    if (welcome) welcome.scrollIntoView({ behavior: "instant", block: "start" });
    else window.scrollBy({ top: window.innerHeight * 1.2, behavior: "instant" });
  });
  await page.waitForTimeout(800);
}

async function captureSections(page, prefix) {
  for (const id of SECTIONS) {
    const locator = page.locator(`[data-journey-section='${id}']`);
    if ((await locator.count()) === 0) continue;
    await locator.scrollIntoViewIfNeeded();
    await page.waitForTimeout(650);
    await page.screenshot({ path: path.join(SHOTS, "sections", `${prefix}-${id}.png`) });
  }
}

async function scrollStrip(page, folder, steps = 10) {
  const max = await page.evaluate(() => document.body.scrollHeight - window.innerHeight);
  for (let i = 0; i <= steps; i++) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round((max * i) / steps));
    await page.waitForTimeout(450);
    await page.screenshot({
      path: path.join(SHOTS, "scroll-strip", folder, `strip-${String(i).padStart(2, "0")}.png`),
      fullPage: false,
    });
  }
}

async function recordJourney(browser, viewport, file, reverse) {
  const context = await browser.newContext({
    viewport,
    isMobile: viewport.width <= 430,
    hasTouch: viewport.width <= 430,
    recordVideo: { dir: RECS, size: viewport },
  });
  const page = await context.newPage();
  await waitHome(page);
  const max = await page.evaluate(() => document.body.scrollHeight);
  const stops = reverse ? [max, max * 0.75, max * 0.5, max * 0.25, 0] : [0, max * 0.25, max * 0.5, max * 0.75, max];
  if (reverse) await page.evaluate((scrollTop) => window.scrollTo({ top: scrollTop, behavior: "instant" }), max);
  for (const y of stops) {
    await page.evaluate((scrollTop) => window.scrollTo({ top: scrollTop, behavior: "instant" }), y);
    await page.waitForTimeout(500);
  }
  const video = page.video();
  await context.close();
  if (video) {
    const recorded = await video.path();
    fs.renameSync(recorded, path.join(RECS, file));
  }
}

async function seedBefore() {
  const audit = path.join(ROOT, "docs/visual-audit/current-website/01-homepage-desktop");
  const map = [
    ["05-welcome-section.png", "welcome.png"],
    ["06-property-highlights.png", "highlights.png"],
    ["07-room-section.png", "stay.png"],
    ["10-property-story.png", "story.png"],
    ["11-experiences.png", "experiences.png"],
    ["11b-dining.png", "dining.png"],
    ["12-amenities.png", "amenities.png"],
    ["13-gallery.png", "gallery.png"],
    ["14-location.png", "location.png"],
    ["15-booking-cta.png", "invite.png"],
    ["16-footer.png", "footer.png"],
  ];
  for (const [src, dest] of map) {
    const from = path.join(audit, src);
    if (fs.existsSync(from)) fs.copyFileSync(from, path.join(BEFORE, dest));
  }
}

async function zipDeliverables() {
  const { execSync } = await import("node:child_process");
  const preview = path.join(ROOT, "LHK-CREATIVE-02-PREVIEW.zip");
  const recZip = path.join(ROOT, "LHK-CREATIVE-02-RECORDINGS.zip");
  if (fs.existsSync(preview)) fs.unlinkSync(preview);
  if (fs.existsSync(recZip)) fs.unlinkSync(recZip);
  execSync(`cd "${OUT}" && zip -rq "${preview}" screenshots contact-sheets IMPLEMENTATION_REPORT.md HOMEPAGE_ANIMATION_MAP.md RESPONSIVE_QA.md PERFORMANCE_COMPARISON.md`, {
    stdio: "inherit",
  });
  execSync(`cd "${RECS}" && zip -rq "${recZip}" .`, { stdio: "inherit" });
}

async function main() {
  ensure();
  seedBefore();
  const browser = await launchBrowser();

  for (const [vp, folder] of [
    [{ width: 1440, height: 900 }, "desktop"],
    [{ width: 393, height: 852 }, "mobile"],
  ]) {
    const context = await browser.newContext({
      viewport: vp,
      isMobile: vp.width <= 430,
      hasTouch: vp.width <= 430,
    });
    const page = await context.newPage();
    await waitHome(page);
    await scrollPastHero(page);
    await captureSections(page, folder);
    await scrollStrip(page, folder);
    await context.close();
  }

  for (const id of SECTIONS) {
    const after = path.join(SHOTS, "sections", `desktop-${id}.png`);
    if (fs.existsSync(after)) fs.copyFileSync(after, path.join(AFTER, `${id}.png`));
  }
  const footerShot = path.join(SHOTS, "sections", "desktop-invite.png");
  if (fs.existsSync(footerShot)) {
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    await waitHome(page);
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(AFTER, "footer.png"), fullPage: false });
    await page.close();
  }

  await recordJourney(browser, { width: 1440, height: 900 }, "desktop-forward.webm", false);
  await recordJourney(browser, { width: 1440, height: 900 }, "desktop-reverse.webm", true);
  await recordJourney(browser, { width: 393, height: 852 }, "mobile-forward.webm", false);

  const sharp = loadSharp();
  if (sharp) {
    const cells = SECTIONS.map((id) => path.join(AFTER, `${id}.png`)).filter((f) => fs.existsSync(f));
    if (cells.length) {
      const thumbs = await Promise.all(cells.map((file) => sharp(file).resize(360, 220, { fit: "cover" }).jpeg({ quality: 78 }).toBuffer()));
      const cols = 4;
      const rows = Math.ceil(thumbs.length / cols);
      await sharp({
        create: { width: cols * 360, height: rows * 220, channels: 3, background: "#f7f4ed" },
      })
        .composite(thumbs.map((input, i) => ({ input, left: (i % cols) * 360, top: Math.floor(i / cols) * 220 })))
        .jpeg({ quality: 82 })
        .toFile(path.join(SHEETS, "homepage-journey-storyboard.jpg"));
    }
  }

  await browser.close();
  console.log(`Creative Phase 02 captures -> ${OUT}`);
}

main()
  .then(() => zipDeliverables().catch(() => {}))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });