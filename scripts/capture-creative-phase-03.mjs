#!/usr/bin/env node
/** Creative Phase 03 — rooms listing & detail captures */

import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3002";
const OUT = path.join(ROOT, "docs/creative-phase-03");
const SHOTS = path.join(OUT, "screenshots");
const BEFORE = path.join(SHOTS, "before");
const AFTER = path.join(SHOTS, "after");
const CONTACT = path.join(OUT, "contact-sheets");
const RECORDINGS = path.join(OUT, "recordings");

const ROOM_SLUGS = [
  "lake-view-room-indoor-shower",
  "lake-view-room-outdoor-shower",
  "courtyard-room-indoor-shower",
  "courtyard-room-outdoor-shower",
  "twin-room",
];

const WIDTHS = [320, 375, 393, 430, 768, 1024, 1440];

async function launch() {
  try {
    return await chromium.launch({ headless: true, channel: "chrome" });
  } catch {
    return await chromium.launch({ headless: true });
  }
}

async function settleRoomSection(page, selector) {
  const node = page.locator(selector).first();
  if (!(await node.count())) return;
  await node.scrollIntoViewIfNeeded();
  await page.waitForTimeout(350);
  await page
    .waitForFunction(
      (sel) => {
        const section = document.querySelector(sel);
        if (!section) return true;
        for (const img of section.querySelectorAll("img")) {
          if (!(img.complete && img.naturalWidth > 0)) return false;
        }
        return true;
      },
      selector,
      { timeout: 15_000 },
    )
    .catch(() => {});
  await page.waitForTimeout(300);
}

function copyBeforeShots() {
  const pairs = [
    ["docs/visual-audit/current-website/04-public-pages-desktop/rooms/section-01-lake-view-room-indoor-shower.png", "rooms-listing-desktop-before.png"],
    ["docs/visual-audit/current-website/05-public-pages-mobile/rooms/section-01-lake-view-room-indoor-shower.png", "rooms-listing-mobile-before.png"],
    [
      "docs/visual-audit/current-website/04-public-pages-desktop/room-lake-view-room-indoor-shower/section-00-lake-view-room-indoor-shower.png",
      "room-detail-lake-view-before.png",
    ],
  ];
  fs.mkdirSync(BEFORE, { recursive: true });
  for (const [fromRel, name] of pairs) {
    const from = path.join(ROOT, fromRel);
    if (fs.existsSync(from)) fs.copyFileSync(from, path.join(BEFORE, name));
  }
}

async function captureRoomsListing(browser, width) {
  const height = width <= 430 ? 812 : 900;
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width <= 430,
    hasTouch: width <= 430,
  });
  await page.goto(`${BASE}/rooms`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForSelector("#discover", { timeout: 30_000 });
  await settleRoomSection(page, "header");
  await page.screenshot({ path: path.join(AFTER, `rooms-intro-${width}.png`), fullPage: false });
  await settleRoomSection(page, "#discover");
  await page.screenshot({ path: path.join(AFTER, `rooms-discovery-${width}.png`), fullPage: false });
  if (width >= 1024) {
    await page.locator("#discover [role='tab']").nth(1).click();
    await page.waitForTimeout(450);
    await page.screenshot({ path: path.join(AFTER, `rooms-selection-room-02-${width}.png`) });
  }
  if (width === 1440) {
    await page.screenshot({ path: path.join(AFTER, "rooms-listing-desktop-1440.png"), fullPage: true });
  }
  if (width === 393) {
    await page.screenshot({ path: path.join(AFTER, "rooms-listing-mobile-393.png"), fullPage: true });
    const track = page.locator("#discover [data-mobile-track]").first();
    if (await track.count()) {
      await track.evaluate((el) => el.scrollBy({ left: 280, behavior: "instant" }));
      await page.waitForTimeout(350);
      await page.screenshot({ path: path.join(AFTER, "rooms-mobile-swipe-393.png") });
    }
  }
  await page.close();
}

async function captureRoomDetail(browser, slug, width) {
  const height = width <= 430 ? 900 : 920;
  const page = await browser.newPage({ viewport: { width, height }, isMobile: width <= 393 });
  await page.goto(`${BASE}/rooms/${slug}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForSelector("article", { timeout: 25_000 });
  await settleRoomSection(page, "article");
  const tag = slug.replace(/-/g, "_");
  await page.screenshot({ path: path.join(AFTER, `room-${tag}-${width}.png`), fullPage: width <= 430 });
  if (width === 1440) {
    await page.screenshot({ path: path.join(AFTER, `room-${tag}-desktop-full.png`), fullPage: true });
    const galleryBtn = page.getByRole("button").filter({ has: page.locator("img") }).first();
    if (await galleryBtn.count()) {
      const placeholder = page.getByText("Room imagery forthcoming");
      if (!(await placeholder.count())) {
        await galleryBtn.click();
        await page.waitForTimeout(300);
        await page.screenshot({ path: path.join(AFTER, `room-${tag}-lightbox.png`) });
        await page.keyboard.press("Escape");
      } else {
        await page.screenshot({ path: path.join(AFTER, `room-${tag}-gallery-placeholder.png`) });
      }
    }
    await settleRoomSection(page, "section:last-of-type");
    await page.screenshot({ path: path.join(AFTER, `room-${tag}-related.png`) });
  }
  await page.close();
}

async function scrollRecording(browser, label, url, viewport) {
  const context = await browser.newContext({
    viewport,
    recordVideo: { dir: RECORDINGS, size: viewport },
    isMobile: label.includes("mobile"),
    hasTouch: label.includes("mobile"),
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForTimeout(800);
  const max = await page.evaluate(() => document.body.scrollHeight);
  for (let i = 0; i <= 10; i++) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round((max * i) / 10));
    await page.waitForTimeout(500);
  }
  const video = page.video();
  await context.close();
  if (video) {
    const file = await video.path();
    fs.renameSync(file, path.join(RECORDINGS, `${label}.webm`));
  }
}

async function reducedMotionShot(browser) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${BASE}/rooms`, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#discover");
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(AFTER, "rooms-reduced-motion-1440.png") });
  await page.close();
}

async function main() {
  for (const dir of [AFTER, BEFORE, CONTACT, RECORDINGS, path.join(SHOTS, "scroll-strip")]) {
    fs.mkdirSync(dir, { recursive: true });
  }
  copyBeforeShots();
  const browser = await launch();

  for (const width of WIDTHS) {
    await captureRoomsListing(browser, width);
  }
  await reducedMotionShot(browser);

  for (const slug of ROOM_SLUGS) {
    await captureRoomDetail(browser, slug, 1440);
    await captureRoomDetail(browser, slug, 393);
  }

  await scrollRecording(browser, "rooms-listing-desktop-scroll", `${BASE}/rooms`, { width: 1440, height: 900 });
  await scrollRecording(browser, "rooms-listing-mobile-scroll", `${BASE}/rooms`, { width: 393, height: 852 });
  await scrollRecording(
    browser,
    "room-detail-desktop-scroll",
    `${BASE}/rooms/lake-view-room-indoor-shower`,
    { width: 1440, height: 900 },
  );

  await browser.close();
  console.log(`Creative Phase 03 captures -> ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});