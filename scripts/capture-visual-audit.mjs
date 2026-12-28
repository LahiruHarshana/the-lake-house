#!/usr/bin/env node
/**
 * Standalone visual-audit capture for The Lake House Koggala.
 * Uses the Playwright browser library directly.
 * Does not load the Playwright test runner, E2E global setup, or database seeders.
 * Public GET pages only. No form submissions.
 */

import { chromium } from "@playwright/test";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3000";
const OUT = path.join(ROOT, "docs/visual-audit/current-website");
const DIRS = {
  homeDesktop: path.join(OUT, "01-homepage-desktop"),
  homeMobile: path.join(OUT, "02-homepage-mobile"),
  hero: path.join(OUT, "03-hero-scroll-sequence"),
  pagesDesktop: path.join(OUT, "04-public-pages-desktop"),
  pagesMobile: path.join(OUT, "05-public-pages-mobile"),
  interactions: path.join(OUT, "06-navigation-interactions"),
  tablet: path.join(OUT, "07-tablet"),
  frames: path.join(OUT, "08-video-frames"),
  recordings: path.join(OUT, "09-scroll-recordings"),
  sheets: path.join(OUT, "10-contact-sheets"),
  reports: path.join(OUT, "11-reports"),
};

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  desktopWide: { width: 1920, height: 1080 },
  mobile: { width: 393, height: 852 },
  mobileSmall: { width: 375, height: 812 },
  mobileLarge: { width: 430, height: 932 },
  tabletPortrait: { width: 768, height: 1024 },
  tabletLandscape: { width: 1024, height: 768 },
};

const HERO_PERCENTS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];
const VIDEO_PERCENTS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 99];

const STATIC_PUBLIC_PAGES = [
  { path: "/", slug: "home" },
  { path: "/about", slug: "about" },
  { path: "/rooms", slug: "rooms" },
  { path: "/experiences", slug: "experiences" },
  { path: "/dining", slug: "dining" },
  { path: "/gallery", slug: "gallery" },
  { path: "/contact", slug: "contact" },
  { path: "/booking", slug: "booking" },
  { path: "/offers", slug: "offers" },
  { path: "/blog", slug: "blog" },
  { path: "/faq", slug: "faq" },
  { path: "/privacy-policy", slug: "privacy-policy" },
  { path: "/terms-and-conditions", slug: "terms-and-conditions" },
  { path: "/cancellation-policy", slug: "cancellation-policy" },
];

const log = [];
const failures = [];
let screenshotCount = 0;
let recordingCount = 0;

function ensureDirs() {
  for (const dir of Object.values(DIRS)) fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(path.join(DIRS.homeDesktop, "1920"), { recursive: true });
  fs.mkdirSync(path.join(DIRS.homeDesktop, "scroll-strip"), { recursive: true });
  fs.mkdirSync(path.join(DIRS.homeMobile, "375"), { recursive: true });
  fs.mkdirSync(path.join(DIRS.homeMobile, "430"), { recursive: true });
  fs.mkdirSync(path.join(DIRS.hero, "desktop"), { recursive: true });
  fs.mkdirSync(path.join(DIRS.hero, "mobile"), { recursive: true });
  fs.mkdirSync(path.join(DIRS.hero, "transitions"), { recursive: true });
  fs.mkdirSync(path.join(DIRS.frames, "desktop"), { recursive: true });
  fs.mkdirSync(path.join(DIRS.frames, "mobile"), { recursive: true });
  fs.mkdirSync(path.join(DIRS.frames, "posters"), { recursive: true });
}

function note(message) {
  const line = `[${new Date().toISOString()}] ${message}`;
  console.log(line);
  log.push(line);
}

function fail(name, error) {
  const message = error instanceof Error ? error.message : String(error);
  failures.push({ name, message });
  note(`FAILED ${name}: ${message}`);
}

function pad(value, size = 3) {
  return String(value).padStart(size, "0");
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "section";
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { encoding: "utf8", ...options });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed: ${result.stderr || result.stdout}`);
  }
  return result.stdout;
}

function loadSharp() {
  try {
    return require("sharp");
  } catch {
    const pnpm = path.join(ROOT, "node_modules/.pnpm");
    const dir = fs.readdirSync(pnpm).find((name) => name.startsWith("sharp@"));
    if (!dir) throw new Error("sharp is not available for contact sheets");
    return require(path.join(pnpm, dir, "node_modules/sharp"));
  }
}

async function launchBrowser() {
  try {
    return await chromium.launch({ headless: true });
  } catch (error) {
    note(`Bundled Chromium unavailable (${error.message}). Falling back to system Chrome.`);
    return await chromium.launch({ headless: true, channel: "chrome" });
  }
}

async function newContext(browser, viewport, extras = {}) {
  const mobile = viewport.width <= 430;
  return browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    isMobile: mobile,
    hasTouch: mobile || extras.hasTouch === true,
    reducedMotion: "no-preference",
    ...extras,
  });
}

async function goto(page, pathname) {
  const url = new URL(pathname, BASE).toString();
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForLoadState("load", { timeout: 15_000 }).catch(() => {});
  await settle(page);
}

async function settle(page, extraMs = 400) {
  await Promise.race([
    page.evaluate(async () => {
      const viewBottom = window.scrollY + window.innerHeight * 1.35;
      const viewTop = window.scrollY - window.innerHeight * 0.35;
      const images = Array.from(document.images).filter((image) => {
        const rect = image.getBoundingClientRect();
        const top = rect.top + window.scrollY;
        const bottom = rect.bottom + window.scrollY;
        return bottom >= viewTop && top <= viewBottom;
      });
      await Promise.all(
        images.map((image) => {
          if (image.complete && image.naturalWidth > 0) {
            return image.decode?.().catch(() => {}) ?? Promise.resolve();
          }
          return new Promise((resolve) => {
            const done = () => resolve();
            image.addEventListener("load", done, { once: true });
            image.addEventListener("error", done, { once: true });
            window.setTimeout(done, 7000);
          });
        }),
      );
      if (document.fonts?.ready) await document.fonts.ready;
    }),
    page.waitForTimeout(9000),
  ]);
  await page.waitForTimeout(extraMs);
}

async function primeLazyMedia(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const step = await page.evaluate(() => Math.round(window.innerHeight * 0.85));
  for (let y = 0; y < height; y += step) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await settle(page, 180);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settle(page, 300);
}

async function shot(page, filePath, options = {}) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  await page.screenshot({ path: filePath, type: "png", animations: "allow", timeout: 30_000, ...options });
  screenshotCount += 1;
  note(`shot ${path.relative(OUT, filePath)}`);
  return filePath;
}

async function waitForHeroVideo(page) {
  await page.waitForSelector("#cinematic-hero", { timeout: 20_000 });
  await page
    .waitForFunction(() => {
      const video = document.getElementById("lake-house-hero-video");
      if (!video) return document.querySelector("#cinematic-hero video") === null;
      return video.readyState >= 2 && Number.isFinite(video.duration) && video.duration > 0;
    }, { timeout: 25_000 })
    .catch(() => {});
  await page.waitForTimeout(500);
}

async function readHeroState(page, requestedPercent) {
  return page.evaluate((requested) => {
    const section = document.getElementById("cinematic-hero");
    const video = document.getElementById("lake-house-hero-video");
    const header = document.querySelector("header");
    const stories = Array.from(document.querySelectorAll("[data-story]")).map((panel) => {
      const style = getComputedStyle(panel);
      return {
        id: panel.getAttribute("data-story"),
        opacity: Number(style.opacity),
        heading: panel.querySelector("h1, .heading, p")?.textContent?.trim() || "",
        visibleText: Array.from(panel.querySelectorAll("h1, p, a"))
          .filter((node) => Number(getComputedStyle(panel).opacity) > 0.08)
          .map((node) => node.textContent?.trim())
          .filter(Boolean),
      };
    });
    let actualProgress = 0;
    let sticky = null;
    if (section) {
      const rect = section.getBoundingClientRect();
      const distance = section.offsetHeight - window.innerHeight;
      actualProgress = distance <= 0 ? 0 : Math.min(1, Math.max(0, -rect.top / distance));
      const stage = section.querySelector("[class*='stage']") || section.firstElementChild;
      const stageStyle = stage ? getComputedStyle(stage) : null;
      sticky = {
        sectionTop: rect.top,
        sectionHeight: section.offsetHeight,
        stagePosition: stageStyle?.position || null,
        stageTop: stage ? stage.getBoundingClientRect().top : null,
        pinned: stageStyle?.position === "sticky" && Math.abs((stage?.getBoundingClientRect().top || 0)) < 2,
      };
    }
    const source = video?.querySelector("source");
    const overlays = [];
    if (document.querySelector("[data-hero-indicator]")) {
      const indicator = document.querySelector("[data-hero-indicator]");
      overlays.push({
        name: "scroll-indicator",
        opacity: Number(getComputedStyle(indicator).opacity),
      });
    }
    const bar = document.querySelector("[data-hero-bar]");
    if (bar) overlays.push({ name: "progress-bar", width: bar.style.width || getComputedStyle(bar).width });
    const motion = Array.from(document.querySelectorAll("button")).find((button) =>
      /reduce motion|play with scroll/i.test(button.textContent || ""),
    );
    if (motion) overlays.push({ name: "motion-toggle", label: motion.textContent?.trim() });
    return {
      requestedProgress: requested / 100,
      actualProgress,
      windowScrollY: window.scrollY,
      videoCurrentTime: video ? video.currentTime : null,
      videoDuration: video ? video.duration : null,
      activeVideoSource: source?.getAttribute("src") || video?.currentSrc || null,
      videoReadyState: video ? video.readyState : null,
      videoSeeking: video ? video.seeking : null,
      visibleTextElements: stories.filter((story) => story.opacity > 0.08),
      visibleOverlayElements: overlays,
      stickyPinnedBehaviour: sticky,
      headerClass: header?.className || null,
      animationState: {
        stories,
        indicatorOpacity: overlays.find((item) => item.name === "scroll-indicator")?.opacity ?? null,
      },
    };
  }, requestedPercent);
}

async function scrollHeroTo(page, percent) {
  await page.evaluate((progress) => {
    const section = document.getElementById("cinematic-hero");
    if (!section) return;
    const distance = Math.max(section.offsetHeight - window.innerHeight, 0);
    const top = section.offsetTop + distance * progress;
    window.scrollTo({ top, left: 0, behavior: "instant" });
  }, percent / 100);
  await page
    .waitForFunction((progress) => {
      const section = document.getElementById("cinematic-hero");
      const video = document.getElementById("lake-house-hero-video");
      if (!section) return false;
      const rect = section.getBoundingClientRect();
      const distance = section.offsetHeight - window.innerHeight;
      const actual = distance <= 0 ? 0 : Math.min(1, Math.max(0, -rect.top / distance));
      if (Math.abs(actual - progress) > 0.025) return false;
      if (!video) return true;
      if (video.seeking || video.readyState < 2) return false;
      const duration = video.duration;
      if (!Number.isFinite(duration) || duration <= 0) return false;
      const target = Math.min(Math.max(progress * duration, 0), Math.max(duration - 0.04, 0));
      return Math.abs(video.currentTime - target) < 0.22;
    }, percent / 100, { timeout: 12_000 })
    .catch(() => {});
  await page.waitForTimeout(280);
}

async function scrollToSelector(page, selector) {
  const exists = await page.$(selector);
  if (!exists) return false;
  await page.evaluate((sel) => {
    const node = document.querySelector(sel);
    if (!node) return;
    const top = node.getBoundingClientRect().top + window.scrollY - 24;
    window.scrollTo({ top: Math.max(top, 0), left: 0, behavior: "instant" });
  }, selector);
  await settle(page, 900);
  return true;
}

async function captureFullAndStrip(page, dir, prefix) {
  try {
    await primeLazyMedia(page);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await settle(page, 300);
    await shot(page, path.join(dir, `${prefix}-full.png`), { fullPage: true });
  } catch (error) {
    fail(`${prefix}-full`, error);
  }
  const metrics = await page.evaluate(() => ({
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: window.innerHeight,
  }));
  const step = Math.max(Math.round(metrics.innerHeight * 0.82), 240);
  let index = 0;
  for (let y = 0; y < metrics.scrollHeight - 8; y += step) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await settle(page, 350);
    await shot(page, path.join(dir, `${prefix}-strip-${pad(index, 2)}.png`));
    index += 1;
    if (index > 40) break;
  }
}

async function discoverHomepageSections(page) {
  return page.evaluate(() => {
    const sections = Array.from(document.querySelectorAll("main section, main header, footer"));
    return sections.map((section, index) => {
      const heading =
        section.querySelector("h1, h2, h3")?.textContent?.trim() ||
        section.getAttribute("aria-labelledby") ||
        section.id ||
        section.tagName.toLowerCase();
      return {
        index,
        id: section.id || null,
        tag: section.tagName.toLowerCase(),
        heading,
        top: Math.round(section.getBoundingClientRect().top + window.scrollY),
        height: Math.round(section.getBoundingClientRect().height),
      };
    });
  });
}

function homepageFileFor(section, used) {
  const heading = (section.heading || "").toLowerCase();
  const id = section.id || "";
  const map = [
    [id === "cinematic-hero" || heading.includes("where nature meets"), "03-hero-initial"],
    [id === "welcome" || heading.includes("quieter side"), "05-welcome-section"],
    [id === "stay" || heading.includes("beautiful spaces"), "07-room-section"],
    [heading.includes("immerse yourself"), "09-photography-section"],
    [heading.includes("inspired by nature"), "10-property-story"],
    [heading.includes("discover more"), "11-experiences"],
    [heading.includes("moments to savour"), "11b-dining"],
    [heading.includes("thoughtfully considered"), "12-amenities"],
    [heading.includes("guest notes"), "12b-reviews"],
    [heading.includes("discover the lake house"), "13-gallery"],
    [heading.includes("connected to nature"), "14-location"],
    [heading.includes("lakeside escape"), "15-booking-cta"],
    [section.tag === "footer", "16-footer"],
  ];
  for (const [match, name] of map) {
    if (match && !used.has(name)) {
      used.add(name);
      return name;
    }
  }
  return `extra-${pad(section.index, 2)}-${slugify(section.heading)}`;
}

async function captureHomepage(page, dir, options = {}) {
  await goto(page, "/");
  await waitForHeroVideo(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await settle(page, 700);

  if (options.initialName) await shot(page, path.join(dir, options.initialName));
  await shot(page, path.join(dir, options.headerName || "02-header-initial.png"));
  await shot(page, path.join(dir, options.heroName || "03-hero-initial.png"));

  const sections = await discoverHomepageSections(page);
  fs.writeFileSync(path.join(dir, "homepage-sections.json"), JSON.stringify(sections, null, 2));

  const used = new Set();
  for (const section of sections) {
    const file = homepageFileFor(section, used);
    const selector = section.id ? `#${section.id}` : null;
    if (selector) {
      await scrollToSelector(page, selector);
    } else {
      await page.evaluate((top) => window.scrollTo({ top: Math.max(top - 24, 0), behavior: "instant" }), section.top);
      await settle(page, 900);
    }
    await shot(page, path.join(dir, `${file}.png`));
  }

  await scrollToSelector(page, "#welcome");
  await shot(page, path.join(dir, "06-property-highlights.png"));
  await scrollToSelector(page, "#stay");
  await shot(page, path.join(dir, "08-room-cards.png"));

  await scrollHeroTo(page, 100);
  await shot(page, path.join(dir, "04-hero-end.png"));

  await captureFullAndStrip(page, options.stripDir || dir, options.stripPrefix || "homepage");
  if (options.fullName) {
    const generated = path.join(options.stripDir || dir, `${options.stripPrefix || "homepage"}-full.png`);
    const named = path.join(dir, options.fullName);
    if (fs.existsSync(generated) && generated !== named) fs.copyFileSync(generated, named);
  }
  return sections;
}

async function captureHeroSequence(page, folder, prefix) {
  await goto(page, "/");
  await waitForHeroVideo(page);
  const frames = [];
  for (const percent of HERO_PERCENTS) {
    await scrollHeroTo(page, percent);
    const file = path.join(folder, `${prefix}-${pad(percent)}.png`);
    await shot(page, file);
    const state = await readHeroState(page, percent);
    frames.push({ file: path.basename(file), ...state });
    note(`${prefix} ${percent}% scroll=${state.windowScrollY} video=${state.videoCurrentTime?.toFixed?.(3)}`);
  }
  return frames;
}

async function captureHeroTransitions(page, label) {
  await goto(page, "/");
  await waitForHeroVideo(page);
  await scrollHeroTo(page, 100);
  await shot(page, path.join(DIRS.hero, "transitions", `${label}-hero-100.png`));
  await page.evaluate(() => {
    const section = document.getElementById("cinematic-hero");
    const next = section?.nextElementSibling;
    if (next) {
      const top = next.getBoundingClientRect().top + window.scrollY - 40;
      window.scrollTo({ top, behavior: "instant" });
    } else {
      window.scrollBy({ top: window.innerHeight * 0.45, behavior: "instant" });
    }
  });
  await settle(page, 800);
  await shot(page, path.join(DIRS.hero, "transitions", `${label}-hero-to-welcome.png`));

  const reverse = [];
  for (const percent of [100, 75, 50, 25, 0]) {
    await scrollHeroTo(page, percent);
    const file = path.join(DIRS.hero, "transitions", `${label}-reverse-${pad(percent)}.png`);
    await shot(page, file);
    reverse.push({ file: path.basename(file), ...(await readHeroState(page, percent)) });
  }
  return reverse;
}

async function discoverRoomSlugs(page) {
  await goto(page, "/rooms");
  const slugs = await page.evaluate(() =>
    Array.from(document.querySelectorAll('a[href^="/rooms/"]'))
      .map((anchor) => anchor.getAttribute("href") || "")
      .map((href) => href.replace("/rooms/", "").replace(/\/$/, ""))
      .filter((slug) => slug && !slug.includes("/")),
  );
  return [...new Set(slugs)];
}

async function capturePublicPage(page, dir, slug, pathname) {
  const pageDir = path.join(dir, slug);
  fs.mkdirSync(pageDir, { recursive: true });
  await goto(page, pathname);
  await shot(page, path.join(pageDir, "01-initial.png"));
  try {
    await primeLazyMedia(page);
    await shot(page, path.join(pageDir, "02-full.png"), { fullPage: true });
  } catch (error) {
    fail(`${slug}-full`, error);
  }

  const blocks = await page.evaluate(() => {
    const nodes = Array.from(document.querySelectorAll("main header, main section, main article, footer"));
    return nodes.slice(0, 12).map((node, index) => ({
      index,
      heading: node.querySelector("h1, h2, h3")?.textContent?.trim() || node.tagName.toLowerCase(),
      top: Math.round(node.getBoundingClientRect().top + window.scrollY),
    }));
  });
  for (const block of blocks) {
    await page.evaluate((top) => window.scrollTo({ top: Math.max(top - 20, 0), behavior: "instant" }), block.top);
    await settle(page, 700);
    await shot(page, path.join(pageDir, `section-${pad(block.index, 2)}-${slugify(block.heading)}.png`));
  }

  const cta = page.locator("a.btn, button.btn").first();
  if (await cta.count()) {
    await cta.scrollIntoViewIfNeeded().catch(() => {});
    await settle(page, 300);
    await shot(page, path.join(pageDir, "cta.png"));
  }

  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await settle(page, 400);
  await shot(page, path.join(pageDir, "footer.png"));
}

async function captureInteractions(browser) {
  const desktop = await newContext(browser, VIEWPORTS.desktop);
  const page = await desktop.newPage();
  try {
    await goto(page, "/");
    await waitForHeroVideo(page);
    await shot(page, path.join(DIRS.interactions, "01-desktop-navigation.png"));

    const stay = page.locator('nav[aria-label="Primary"] a[href="/rooms"]');
    if (await stay.count()) {
      await stay.hover();
      await page.waitForTimeout(250);
      await shot(page, path.join(DIRS.interactions, "02-desktop-navigation-hover.png"));
    }

    await page.evaluate(() => window.scrollTo({ top: 40, behavior: "instant" }));
    await page.waitForTimeout(300);
    await shot(page, path.join(DIRS.interactions, "03-header-over-hero-scrolled.png"));

    await scrollToSelector(page, "#stay");
    await shot(page, path.join(DIRS.interactions, "04-sticky-header-scrolled.png"));
    const card = page.locator("#stay article").first();
    if (await card.count()) {
      await card.hover();
      await page.waitForTimeout(250);
      await shot(page, path.join(DIRS.interactions, "05-room-card-hover.png"));
    }
    await shot(page, path.join(DIRS.interactions, "06-room-carousel-start.png"));
    const next = page.getByRole("button", { name: "Next rooms" });
    if (await next.count()) {
      await next.click();
      await page.waitForTimeout(500);
      await shot(page, path.join(DIRS.interactions, "07-room-carousel-next.png"));
      await next.click();
      await page.waitForTimeout(500);
      await shot(page, path.join(DIRS.interactions, "08-room-carousel-further.png"));
    }

    const book = page.locator("a.btn-forest, a.btn").filter({ hasText: /book/i }).first();
    if (await book.count()) {
      await book.hover();
      await page.waitForTimeout(200);
      await shot(page, path.join(DIRS.interactions, "09-button-hover.png"));
    }

    await goto(page, "/gallery");
    await shot(page, path.join(DIRS.interactions, "10-gallery-filters-all.png"));
    const pool = page.getByRole("tab", { name: "Pool" });
    if (await pool.count()) {
      await pool.click();
      await settle(page, 400);
      await shot(page, path.join(DIRS.interactions, "11-gallery-filter-pool.png"));
    }
    const roomsFilter = page.getByRole("tab", { name: "Rooms" });
    if (await roomsFilter.count()) {
      await roomsFilter.click();
      await settle(page, 400);
      await shot(page, path.join(DIRS.interactions, "12-gallery-filter-rooms.png"));
    }
    await page.getByRole("tab", { name: "All" }).click().catch(() => {});
    await settle(page, 300);
    const photo = page.locator("button.media-card").first();
    if (await photo.count()) {
      await photo.click();
      await page.waitForTimeout(400);
      await shot(page, path.join(DIRS.interactions, "13-gallery-lightbox-open.png"));
      await page.getByRole("button", { name: "Close" }).click().catch(() => {});
    }

    await goto(page, "/rooms/lake-view-room-indoor-shower");
    const roomPhoto = page.locator("button.media-card").first();
    if (await roomPhoto.count()) {
      await roomPhoto.click();
      await page.waitForTimeout(400);
      await shot(page, path.join(DIRS.interactions, "14-room-gallery-lightbox.png"));
      await page.getByRole("button", { name: "Close" }).click().catch(() => {});
    }

    await goto(page, "/contact");
    await shot(page, path.join(DIRS.interactions, "15-contact-header-scrolled-style.png"));
    const nameField = page.locator('input[autocomplete="name"]');
    if (await nameField.count()) {
      await nameField.focus();
      await page.waitForTimeout(200);
      await shot(page, path.join(DIRS.interactions, "16-form-focus-name.png"));
    }
    const message = page.locator("textarea");
    if (await message.count()) {
      await message.focus();
      await page.waitForTimeout(200);
      await shot(page, path.join(DIRS.interactions, "17-form-focus-message.png"));
    }

    await goto(page, "/about");
    await page.waitForTimeout(120);
    await shot(page, path.join(DIRS.interactions, "18-page-transition-about.png"));
    await goto(page, "/experiences");
    await page.waitForTimeout(120);
    await shot(page, path.join(DIRS.interactions, "19-page-transition-experiences.png"));

    const backToTop = await page.locator("text=/back to top/i").count();
    fs.writeFileSync(
      path.join(DIRS.interactions, "interaction-notes.json"),
      JSON.stringify({ backToTopPresent: backToTop > 0, capturedAt: new Date().toISOString() }, null, 2),
    );
  } catch (error) {
    fail("desktop-interactions", error);
  } finally {
    await desktop.close();
  }

  const mobile = await newContext(browser, VIEWPORTS.mobile);
  const mobilePage = await mobile.newPage();
  try {
    await goto(mobilePage, "/");
    await waitForHeroVideo(mobilePage);
    await shot(mobilePage, path.join(DIRS.interactions, "20-mobile-header.png"));
    const menu = mobilePage.getByRole("button", { name: /open menu/i });
    if (await menu.count()) {
      await menu.click();
      await mobilePage.waitForTimeout(300);
      await shot(mobilePage, path.join(DIRS.interactions, "21-mobile-menu-open.png"));
    }
    await mobilePage.goto(new URL("/rooms", BASE).toString(), { waitUntil: "domcontentloaded" });
    await settle(mobilePage, 500);
    const menu2 = mobilePage.getByRole("button", { name: /open menu/i });
    if (await menu2.count()) {
      await menu2.click();
      await mobilePage.waitForTimeout(300);
      await shot(mobilePage, path.join(DIRS.interactions, "22-mobile-menu-open-rooms.png"));
    }
  } catch (error) {
    fail("mobile-interactions", error);
  } finally {
    await mobile.close();
  }
}

async function captureTablet(browser) {
  for (const [name, viewport] of [
    ["768x1024", VIEWPORTS.tabletPortrait],
    ["1024x768", VIEWPORTS.tabletLandscape],
  ]) {
    const context = await newContext(browser, viewport, { hasTouch: true, isMobile: viewport.width < 1024 });
    const page = await context.newPage();
    const dir = path.join(DIRS.tablet, name);
    fs.mkdirSync(dir, { recursive: true });
    try {
      await goto(page, "/");
      await waitForHeroVideo(page);
      await shot(page, path.join(dir, "01-homepage.png"));
      await shot(page, path.join(dir, "02-hero.png"));
      await shot(page, path.join(dir, "03-navigation.png"));
      await scrollToSelector(page, "#stay");
      await shot(page, path.join(dir, "04-rooms.png"));
      await goto(page, "/gallery");
      await shot(page, path.join(dir, "05-gallery.png"));
      await goto(page, "/contact");
      await shot(page, path.join(dir, "06-contact.png"));
      await goto(page, "/rooms");
      await shot(page, path.join(dir, "07-rooms-page.png"));
    } catch (error) {
      fail(`tablet-${name}`, error);
    } finally {
      await context.close();
    }
  }
}

async function naturalScroll(page, distance, steps, pauseMs) {
  const delta = distance / steps;
  for (let i = 0; i < steps; i += 1) {
    await page.mouse.wheel(0, delta);
    await page.waitForTimeout(pauseMs);
  }
}

async function recordWithCdp(page, dest, runner) {
  const framesDir = `${dest}.frames`;
  fs.mkdirSync(framesDir, { recursive: true });
  const client = await page.context().newCDPSession(page);
  let index = 0;
  client.on("Page.screencastFrame", async (event) => {
    const file = path.join(framesDir, `frame-${String(index).padStart(5, "0")}.jpg`);
    index += 1;
    fs.writeFileSync(file, Buffer.from(event.data, "base64"));
    await client.send("Page.screencastFrameAck", { sessionId: event.sessionId }).catch(() => {});
  });
  await client.send("Page.startScreencast", { format: "jpeg", quality: 62, everyNthFrame: 2 });
  try {
    await runner(page);
  } finally {
    await client.send("Page.stopScreencast").catch(() => {});
  }
  if (index < 4) throw new Error("CDP screencast produced too few frames");
  run("ffmpeg", [
    "-y",
    "-framerate",
    "12",
    "-i",
    path.join(framesDir, "frame-%05d.jpg"),
    "-c:v",
    "libvpx",
    "-b:v",
    "1.6M",
    dest,
  ]);
  fs.rmSync(framesDir, { recursive: true, force: true });
}

async function recordSession(browser, viewport, filename, runner) {
  const dest = path.join(DIRS.recordings, filename);
  const tmp = path.join(DIRS.recordings, `.tmp-${filename}`);
  fs.mkdirSync(tmp, { recursive: true });
  let recorded = false;
  try {
    const context = await browser.newContext({
      viewport,
      deviceScaleFactor: 1,
      isMobile: viewport.width <= 430,
      hasTouch: viewport.width <= 430,
      recordVideo: { dir: tmp, size: viewport },
    });
    const page = await context.newPage();
    try {
      await runner(page);
    } catch (error) {
      fail(`record-${filename}`, error);
    }
    await context.close();
    const produced = fs.existsSync(tmp) ? fs.readdirSync(tmp).find((file) => file.endsWith(".webm")) : null;
    if (produced) {
      fs.renameSync(path.join(tmp, produced), dest);
      recorded = true;
    }
  } catch (error) {
    note(`Playwright video unavailable for ${filename}: ${error.message.split("\n")[0]}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });

  if (!recorded) {
    const context = await newContext(browser, viewport);
    const page = await context.newPage();
    try {
      await recordWithCdp(page, dest, runner);
      recorded = true;
    } catch (error) {
      fail(`record-${filename}`, error);
    } finally {
      await context.close();
    }
  }

  if (recorded) {
    recordingCount += 1;
    note(`Recorded ${filename}`);
  }
}

async function makeMp4Preview(webmName) {
  const input = path.join(DIRS.recordings, webmName);
  const output = path.join(DIRS.recordings, webmName.replace(/\.webm$/, ".mp4"));
  if (!fs.existsSync(input)) return;
  try {
    run("ffmpeg", ["-y", "-i", input, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "26", "-preset", "veryfast", "-movflags", "+faststart", output]);
  } catch (error) {
    fail(`mp4-${webmName}`, error);
  }
}

function probeVideo(filePath) {
  const json = run("ffprobe", [
    "-v",
    "error",
    "-show_entries",
    "format=duration,size,bit_rate,format_name:stream=codec_name,codec_type,width,height,r_frame_rate,avg_frame_rate,pix_fmt,bit_rate",
    "-of",
    "json",
    filePath,
  ]);
  const parsed = JSON.parse(json);
  const video = (parsed.streams || []).find((stream) => stream.codec_type === "video") || {};
  return {
    file: path.relative(ROOT, filePath),
    bytes: Number(parsed.format?.size || 0),
    duration: Number(parsed.format?.duration || 0),
    bitRate: Number(parsed.format?.bit_rate || 0),
    format: parsed.format?.format_name || null,
    codec: video.codec_name || null,
    width: video.width || null,
    height: video.height || null,
    frameRate: video.r_frame_rate || null,
    avgFrameRate: video.avg_frame_rate || null,
    pixFmt: video.pix_fmt || null,
  };
}

function extractFrames(source, destDir, prefix, duration) {
  fs.mkdirSync(destDir, { recursive: true });
  const frames = [];
  for (const percent of VIDEO_PERCENTS) {
    const time = Math.min((percent / 100) * duration, Math.max(duration - 0.05, 0));
    const output = path.join(destDir, `${prefix}-${pad(percent)}.png`);
    run("ffmpeg", ["-y", "-ss", time.toFixed(3), "-i", source, "-frames:v", "1", output]);
    frames.push({ percent, time, file: path.relative(OUT, output) });
  }
  return frames;
}

async function measureDesignSystem(page) {
  await goto(page, "/");
  await waitForHeroVideo(page);
  return page.evaluate(() => {
    const pick = (selector) => document.querySelector(selector);
    const styleOf = (node) => {
      if (!node) return null;
      const style = getComputedStyle(node);
      return {
        fontFamily: style.fontFamily,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight,
        lineHeight: style.lineHeight,
        letterSpacing: style.letterSpacing,
        color: style.color,
        backgroundColor: style.backgroundColor,
        maxWidth: style.maxWidth,
        padding: style.padding,
        borderRadius: style.borderRadius,
      };
    };
    const root = getComputedStyle(document.documentElement);
    const body = getComputedStyle(document.body);
    const header = pick("header");
    const heroHeading = pick("#hero-heading");
    const welcome = pick("#welcome h2");
    const bodyCopy = pick("#welcome p");
    const button = pick("a.btn, .btn");
    const section = pick("#welcome");
    const container = pick("#welcome > div");
    const card = pick("#stay article");
    const image = pick("#welcome img");
    return {
      cssVariables: {
        ivory: root.getPropertyValue("--ivory").trim(),
        forest: root.getPropertyValue("--forest").trim(),
        forestDeep: root.getPropertyValue("--forest-deep").trim(),
        sand: root.getPropertyValue("--sand").trim(),
        charcoal: root.getPropertyValue("--charcoal").trim(),
        muted: root.getPropertyValue("--muted").trim(),
        line: root.getPropertyValue("--line").trim(),
        danger: root.getPropertyValue("--danger").trim(),
        display: root.getPropertyValue("--display").trim(),
        headline: root.getPropertyValue("--headline").trim(),
        title: root.getPropertyValue("--title").trim(),
      },
      body: {
        fontFamily: body.fontFamily,
        fontSize: body.fontSize,
        lineHeight: body.lineHeight,
        color: body.color,
        background: body.backgroundColor,
      },
      header: styleOf(header),
      headerHeight: header ? header.getBoundingClientRect().height : null,
      heroHeading: styleOf(heroHeading),
      welcomeHeading: styleOf(welcome),
      bodyCopy: styleOf(bodyCopy),
      button: styleOf(button),
      section: styleOf(section),
      container: styleOf(container),
      card: styleOf(card),
      imageAspect: image
        ? {
            width: image.getBoundingClientRect().width,
            height: image.getBoundingClientRect().height,
            ratio: image.getBoundingClientRect().width / Math.max(image.getBoundingClientRect().height, 1),
          }
        : null,
      viewport: { width: window.innerWidth, height: window.innerHeight },
    };
  });
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function makeContactSheet(sharp, output, items, options = {}) {
  const columns = options.columns || 3;
  const cellW = options.cellW || 480;
  const cellH = options.cellH || 300;
  const labelH = 42;
  const gap = 18;
  const padX = 28;
  const padY = 28;
  const titleH = 64;
  const rows = Math.ceil(items.length / columns);
  const width = padX * 2 + columns * cellW + (columns - 1) * gap;
  const height = padY * 2 + titleH + rows * (cellH + labelH) + (rows - 1) * gap;
  const composites = [];

  const titleSvg = Buffer.from(
    `<svg width="${width}" height="${titleH}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#f4f1ea"/>
      <text x="0" y="38" font-family="Helvetica, Arial, sans-serif" font-size="26" fill="#182e27">${escapeXml(options.title || path.basename(output))}</text>
    </svg>`,
  );
  composites.push({ input: titleSvg, top: padY, left: padX });

  for (const [index, item] of items.entries()) {
    if (!item.file || !fs.existsSync(item.file)) continue;
    const col = index % columns;
    const row = Math.floor(index / columns);
    const left = padX + col * (cellW + gap);
    const top = padY + titleH + row * (cellH + labelH + gap);
    const image = await sharp(item.file)
      .resize(cellW, cellH, { fit: "contain", background: "#e7e2d8" })
      .png()
      .toBuffer();
    const label = Buffer.from(
      `<svg width="${cellW}" height="${labelH}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#f4f1ea"/>
        <text x="8" y="26" font-family="Helvetica, Arial, sans-serif" font-size="16" fill="#151515">${escapeXml(item.label)}</text>
      </svg>`,
    );
    composites.push({ input: image, top, left });
    composites.push({ input: label, top: top + cellH, left });
  }

  await sharp({
    create: { width, height, channels: 3, background: "#f4f1ea" },
  })
    .composite(composites)
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(output);
}

function listPngs(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".png"))
    .sort()
    .map((file) => path.join(dir, file));
}

async function buildContactSheets() {
  const sharp = loadSharp();
  const desktopHome = [
    "01-homepage-full.png",
    "02-header-initial.png",
    "03-hero-initial.png",
    "04-hero-end.png",
    "05-welcome-section.png",
    "06-property-highlights.png",
    "07-room-section.png",
    "08-room-cards.png",
    "09-photography-section.png",
    "10-property-story.png",
    "11-experiences.png",
    "11b-dining.png",
    "12-amenities.png",
    "13-gallery.png",
    "14-location.png",
    "15-booking-cta.png",
    "16-footer.png",
  ]
    .map((file) => ({ file: path.join(DIRS.homeDesktop, file), label: file.replace(".png", "") }))
    .filter((item) => fs.existsSync(item.file));

  await makeContactSheet(sharp, path.join(DIRS.sheets, "01-DESKTOP-HOMEPAGE-OVERVIEW.jpg"), desktopHome, {
    title: "Desktop homepage overview · 1440×900",
    columns: 3,
    cellW: 520,
    cellH: 325,
  });

  const mobileHome = listPngs(DIRS.homeMobile)
    .filter((file) => !file.includes("/375/") && !file.includes("/430/") && !path.basename(file).includes("strip"))
    .slice(0, 18)
    .map((file) => ({ file, label: path.basename(file, ".png") }));
  await makeContactSheet(sharp, path.join(DIRS.sheets, "02-MOBILE-HOMEPAGE-OVERVIEW.jpg"), mobileHome, {
    title: "Mobile homepage overview · 393×852",
    columns: 4,
    cellW: 280,
    cellH: 520,
  });

  const heroDesktop = HERO_PERCENTS.map((percent) => ({
    file: path.join(DIRS.hero, "desktop", `hero-desktop-${pad(percent)}.png`),
    label: `Desktop ${percent}%`,
  }));
  await makeContactSheet(sharp, path.join(DIRS.sheets, "03-HERO-DESKTOP-STORYBOARD.jpg"), heroDesktop, {
    title: "Hero desktop scroll storyboard",
    columns: 3,
    cellW: 480,
    cellH: 300,
  });

  const heroMobile = HERO_PERCENTS.map((percent) => ({
    file: path.join(DIRS.hero, "mobile", `hero-mobile-${pad(percent)}.png`),
    label: `Mobile ${percent}%`,
  }));
  await makeContactSheet(sharp, path.join(DIRS.sheets, "04-HERO-MOBILE-STORYBOARD.jpg"), heroMobile, {
    title: "Hero mobile scroll storyboard",
    columns: 3,
    cellW: 280,
    cellH: 520,
  });

  const videoItems = [
    ...VIDEO_PERCENTS.map((percent) => ({
      file: path.join(DIRS.frames, "desktop", `desktop-${pad(percent)}.png`),
      label: `Desktop film ${percent}%`,
    })),
    ...VIDEO_PERCENTS.map((percent) => ({
      file: path.join(DIRS.frames, "mobile", `mobile-${pad(percent)}.png`),
      label: `Mobile film ${percent}%`,
    })),
  ];
  await makeContactSheet(sharp, path.join(DIRS.sheets, "05-ORIGINAL-VIDEO-STORYBOARD.jpg"), videoItems, {
    title: "Original hero video frames · no website overlays",
    columns: 4,
    cellW: 400,
    cellH: 225,
  });

  const pageShots = [];
  for (const dir of fs.readdirSync(DIRS.pagesDesktop).sort()) {
    const initial = path.join(DIRS.pagesDesktop, dir, "01-initial.png");
    if (fs.existsSync(initial)) pageShots.push({ file: initial, label: dir });
  }
  await makeContactSheet(sharp, path.join(DIRS.sheets, "06-PUBLIC-PAGES-OVERVIEW.jpg"), pageShots, {
    title: "Public pages · desktop initial viewports",
    columns: 3,
    cellW: 480,
    cellH: 300,
  });

  const roomsGallery = [
    { file: path.join(DIRS.pagesDesktop, "rooms", "01-initial.png"), label: "Rooms index" },
    { file: path.join(DIRS.pagesDesktop, "rooms", "02-full.png"), label: "Rooms full page" },
    { file: path.join(DIRS.homeDesktop, "08-room-cards.png"), label: "Homepage room cards" },
    { file: path.join(DIRS.pagesDesktop, "gallery", "01-initial.png"), label: "Gallery" },
    { file: path.join(DIRS.interactions, "11-gallery-filter-pool.png"), label: "Gallery filter Pool" },
    { file: path.join(DIRS.interactions, "13-gallery-lightbox-open.png"), label: "Gallery lightbox" },
    { file: path.join(DIRS.interactions, "14-room-gallery-lightbox.png"), label: "Room lightbox" },
    { file: path.join(DIRS.pagesMobile, "gallery", "01-initial.png"), label: "Gallery mobile" },
    { file: path.join(DIRS.pagesMobile, "rooms", "01-initial.png"), label: "Rooms mobile" },
  ].filter((item) => fs.existsSync(item.file));
  for (const slug of fs.readdirSync(DIRS.pagesDesktop).filter((name) => name.startsWith("room-"))) {
    const file = path.join(DIRS.pagesDesktop, slug, "01-initial.png");
    if (fs.existsSync(file)) roomsGallery.push({ file, label: slug });
  }
  await makeContactSheet(sharp, path.join(DIRS.sheets, "07-ROOMS-AND-GALLERY.jpg"), roomsGallery, {
    title: "Rooms and gallery",
    columns: 3,
    cellW: 480,
    cellH: 300,
  });

  const interactions = listPngs(DIRS.interactions).map((file) => ({
    file,
    label: path.basename(file, ".png"),
  }));
  await makeContactSheet(sharp, path.join(DIRS.sheets, "08-NAVIGATION-AND-INTERACTIONS.jpg"), interactions, {
    title: "Navigation and interactions",
    columns: 3,
    cellW: 480,
    cellH: 300,
  });
}

function zipFolder(zipPath, sources) {
  if (fs.existsSync(zipPath)) fs.rmSync(zipPath);
  const args = ["-r", "-X", zipPath, ...sources];
  run("zip", args, { cwd: ROOT });
}

async function main() {
  ensureDirs();
  note(`Starting visual audit capture against ${BASE}`);

  const videoAssets = {
    original: probeVideo(path.join(ROOT, "public/video/DJI_20261207111754_0155_D_stabilized.mp4")),
    desktopWebm: probeVideo(path.join(ROOT, "public/video/lake-house-hero.webm")),
    desktopMp4: probeVideo(path.join(ROOT, "public/video/lake-house-hero-fallback.mp4")),
    mobileWebm: probeVideo(path.join(ROOT, "public/video/lake-house-hero-mobile.webm")),
    mobileMp4: probeVideo(path.join(ROOT, "public/video/lake-house-hero-mobile.mp4")),
    poster: {
      file: "public/images/lake-house-hero-poster.webp",
      bytes: fs.statSync(path.join(ROOT, "public/images/lake-house-hero-poster.webp")).size,
    },
  };
  fs.writeFileSync(path.join(DIRS.frames, "video-assets.json"), JSON.stringify(videoAssets, null, 2));
  fs.copyFileSync(
    path.join(ROOT, "public/images/lake-house-hero-poster.webp"),
    path.join(DIRS.frames, "posters", "lake-house-hero-poster.webp"),
  );

  note("Extracting original video frames");
  const desktopFrames = extractFrames(
    path.join(ROOT, "public/video/lake-house-hero.webm"),
    path.join(DIRS.frames, "desktop"),
    "desktop",
    videoAssets.desktopWebm.duration,
  );
  const mobileFrames = extractFrames(
    path.join(ROOT, "public/video/lake-house-hero-mobile.webm"),
    path.join(DIRS.frames, "mobile"),
    "mobile",
    videoAssets.mobileWebm.duration,
  );

  const browser = await launchBrowser();
  const metadata = {
    capturedAt: new Date().toISOString(),
    baseUrl: BASE,
    videoAssets,
    desktopFrames,
    mobileFrames,
    hero: { desktop: [], mobile: [], reverseDesktop: [], reverseMobile: [] },
    homepageSections: [],
    roomSlugs: [],
    designSystem: null,
  };

  try {
    note("Homepage desktop 1440x900");
    const desktop = await newContext(browser, VIEWPORTS.desktop);
    const desktopPage = await desktop.newPage();
    metadata.homepageSections = await captureHomepage(desktopPage, DIRS.homeDesktop, {
      initialName: "01-homepage-initial.png",
      fullName: "01-homepage-full.png",
      stripDir: path.join(DIRS.homeDesktop, "scroll-strip"),
      stripPrefix: "1440",
    });
    metadata.designSystem = await measureDesignSystem(desktopPage);
    metadata.roomSlugs = await discoverRoomSlugs(desktopPage);
    await desktop.close();

    note("Homepage desktop 1920x1080");
    const wide = await newContext(browser, VIEWPORTS.desktopWide);
    const widePage = await wide.newPage();
    await captureHomepage(widePage, path.join(DIRS.homeDesktop, "1920"), {
      initialName: "01-homepage-initial.png",
      fullName: "01-homepage-full.png",
      stripPrefix: "1920",
    });
    await wide.close();

    note("Hero desktop sequence");
    const heroDesktopCtx = await newContext(browser, VIEWPORTS.desktop);
    const heroDesktopPage = await heroDesktopCtx.newPage();
    metadata.hero.desktop = await captureHeroSequence(heroDesktopPage, path.join(DIRS.hero, "desktop"), "hero-desktop");
    metadata.hero.reverseDesktop = await captureHeroTransitions(heroDesktopPage, "desktop");
    await heroDesktopCtx.close();

    note("Homepage mobile 393x852");
    const mobile = await newContext(browser, VIEWPORTS.mobile);
    const mobilePage = await mobile.newPage();
    await captureHomepage(mobilePage, DIRS.homeMobile, {
      initialName: "01-homepage-initial.png",
      fullName: "02-homepage-full.png",
      headerName: "03-header-initial.png",
      heroName: "04-hero-initial.png",
      stripPrefix: "393",
    });
    const menu = mobilePage.getByRole("button", { name: /open menu/i });
    await goto(mobilePage, "/");
    if (await menu.count()) {
      await menu.click();
      await mobilePage.waitForTimeout(300);
      await shot(mobilePage, path.join(DIRS.homeMobile, "mobile-navigation.png"));
    }
    await mobile.close();

    note("Hero mobile sequence");
    const heroMobileCtx = await newContext(browser, VIEWPORTS.mobile);
    const heroMobilePage = await heroMobileCtx.newPage();
    metadata.hero.mobile = await captureHeroSequence(heroMobilePage, path.join(DIRS.hero, "mobile"), "hero-mobile");
    metadata.hero.reverseMobile = await captureHeroTransitions(heroMobilePage, "mobile");
    await heroMobileCtx.close();

    for (const [label, viewport] of [
      ["375", VIEWPORTS.mobileSmall],
      ["430", VIEWPORTS.mobileLarge],
    ]) {
      note(`Representative mobile ${label}`);
      const context = await newContext(browser, viewport);
      const page = await context.newPage();
      const dir = path.join(DIRS.homeMobile, label);
      try {
        await goto(page, "/");
        await waitForHeroVideo(page);
        await shot(page, path.join(dir, "01-homepage.png"));
        await shot(page, path.join(dir, "02-hero.png"));
        await scrollToSelector(page, "#stay");
        await shot(page, path.join(dir, "03-rooms.png"));
        await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
        await settle(page, 400);
        await shot(page, path.join(dir, "04-footer.png"));
      } catch (error) {
        fail(`mobile-${label}`, error);
      } finally {
        await context.close();
      }
    }

    const pages = [
      ...STATIC_PUBLIC_PAGES,
      ...metadata.roomSlugs.map((slug) => ({ path: `/rooms/${slug}`, slug: `room-${slug}` })),
    ];

    note("Public pages desktop");
    const pagesDesktop = await newContext(browser, VIEWPORTS.desktop);
    const pagesDesktopPage = await pagesDesktop.newPage();
    for (const item of pages) {
      try {
        await capturePublicPage(pagesDesktopPage, DIRS.pagesDesktop, item.slug, item.path);
      } catch (error) {
        fail(`desktop-${item.slug}`, error);
      }
    }
    await pagesDesktop.close();

    note("Public pages mobile");
    const pagesMobile = await newContext(browser, VIEWPORTS.mobile);
    const pagesMobilePage = await pagesMobile.newPage();
    for (const item of pages) {
      try {
        await capturePublicPage(pagesMobilePage, DIRS.pagesMobile, item.slug, item.path);
      } catch (error) {
        fail(`mobile-${item.slug}`, error);
      }
    }
    await pagesMobile.close();

    note("Interactions");
    await captureInteractions(browser);

    note("Tablet");
    await captureTablet(browser);

    note("Scroll recordings");
    await recordSession(browser, VIEWPORTS.desktop, "01-homepage-desktop-scroll.webm", async (page) => {
      await goto(page, "/");
      await waitForHeroVideo(page);
      await page.waitForTimeout(800);
      await naturalScroll(page, 14000, 48, 180);
      await page.waitForTimeout(700);
    });
    await recordSession(browser, VIEWPORTS.mobile, "02-homepage-mobile-scroll.webm", async (page) => {
      await goto(page, "/");
      await waitForHeroVideo(page);
      await page.waitForTimeout(800);
      await naturalScroll(page, 12000, 46, 180);
      await page.waitForTimeout(700);
    });
    await recordSession(browser, VIEWPORTS.desktop, "03-hero-desktop-scroll.webm", async (page) => {
      await goto(page, "/");
      await waitForHeroVideo(page);
      await page.waitForTimeout(1200);
      await naturalScroll(page, 900, 18, 220);
      await page.waitForTimeout(900);
      await naturalScroll(page, 700, 20, 280);
      await page.waitForTimeout(1100);
      await naturalScroll(page, 1600, 22, 200);
      await page.waitForTimeout(800);
      await naturalScroll(page, -1400, 20, 180);
      await page.waitForTimeout(700);
      await naturalScroll(page, 2600, 28, 160);
      await page.waitForTimeout(900);
    });
    await recordSession(browser, VIEWPORTS.mobile, "04-hero-mobile-scroll.webm", async (page) => {
      await goto(page, "/");
      await waitForHeroVideo(page);
      await page.waitForTimeout(1200);
      await naturalScroll(page, 700, 16, 220);
      await page.waitForTimeout(900);
      await naturalScroll(page, 500, 16, 280);
      await page.waitForTimeout(1000);
      await naturalScroll(page, 1100, 18, 200);
      await page.waitForTimeout(800);
      await naturalScroll(page, -900, 16, 180);
      await page.waitForTimeout(700);
      await naturalScroll(page, 1800, 22, 160);
      await page.waitForTimeout(900);
    });
    await recordSession(browser, VIEWPORTS.desktop, "05-gallery-interaction.webm", async (page) => {
      await goto(page, "/gallery");
      await page.waitForTimeout(700);
      const pool = page.getByRole("tab", { name: "Pool" });
      if (await pool.count()) await pool.click();
      await page.waitForTimeout(600);
      const villa = page.getByRole("tab", { name: "Villa" });
      if (await villa.count()) await villa.click();
      await page.waitForTimeout(600);
      await page.getByRole("tab", { name: "All" }).click().catch(() => {});
      await page.waitForTimeout(400);
      const photo = page.locator("button.media-card").first();
      if (await photo.count()) await photo.click();
      await page.waitForTimeout(900);
      await page.getByRole("button", { name: "Close" }).click().catch(() => {});
      await naturalScroll(page, 1600, 12, 160);
    });
    await recordSession(browser, VIEWPORTS.desktop, "06-room-experience.webm", async (page) => {
      await goto(page, "/rooms");
      await page.waitForTimeout(700);
      await naturalScroll(page, 1400, 12, 160);
      const firstRoom = page.locator('a[href^="/rooms/"]').first();
      if (await firstRoom.count()) await firstRoom.click();
      await settle(page, 700);
      const photo = page.locator("button.media-card").first();
      if (await photo.count()) await photo.click();
      await page.waitForTimeout(800);
      await page.getByRole("button", { name: "Close" }).click().catch(() => {});
      await naturalScroll(page, 900, 8, 160);
    });
  } finally {
    await browser.close();
  }

  for (const file of [
    "01-homepage-desktop-scroll.webm",
    "02-homepage-mobile-scroll.webm",
    "03-hero-desktop-scroll.webm",
    "04-hero-mobile-scroll.webm",
    "05-gallery-interaction.webm",
    "06-room-experience.webm",
  ]) {
    await makeMp4Preview(file);
  }

  fs.writeFileSync(path.join(DIRS.hero, "hero-scroll-metadata.json"), JSON.stringify(metadata, null, 2));
  fs.writeFileSync(path.join(DIRS.reports, "capture-log.json"), JSON.stringify({ log, failures, screenshotCount, recordingCount }, null, 2));
  fs.writeFileSync(path.join(DIRS.reports, "design-system-measurements.json"), JSON.stringify(metadata.designSystem, null, 2));
  fs.writeFileSync(path.join(DIRS.reports, "homepage-sections.json"), JSON.stringify(metadata.homepageSections, null, 2));

  note("Building contact sheets");
  await buildContactSheets();

  const pngCount = Number(
    run("bash", ["-lc", `find "${OUT}" -name '*.png' | wc -l`]).trim(),
  );
  note(`Capture complete. PNG count ${pngCount}. Failures ${failures.length}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
