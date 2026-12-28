#!/usr/bin/env node
/** CLS attribution for public routes (Chromium PerformanceObserver). */

import { chromium } from "@playwright/test";

const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3002";
const routes = (process.env.MEASURE_ROUTES || "/,/rooms,/gallery,/about").split(",");

async function measure(route, preset) {
  const browser = await chromium.launch({ headless: true, channel: "chrome" }).catch(() => chromium.launch({ headless: true }));
  const context = await browser.newContext(
    preset === "mobile"
      ? { viewport: { width: 393, height: 852 }, isMobile: true }
      : { viewport: { width: 1440, height: 900 } },
  );
  const page = await context.newPage();
  await page.goto(`${BASE}${route}`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  if (route === "/rooms") await page.waitForSelector("#discover", { timeout: 30_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(route === "/" ? 4500 : 2800);

  const heights = await page.evaluate(() => ({
    scroll: document.documentElement.scrollHeight,
    footerY: document.querySelector("footer")?.getBoundingClientRect().y,
  }));

  const shifts = await page.evaluate(() => {
    return new Promise((resolve) => {
      const entries = [];
      const obs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType !== "layout-shift" || entry.hadRecentInput) continue;
          for (const src of entry.sources ?? []) {
            const node = src.node;
            let selector = node?.nodeName ?? "unknown";
            if (node instanceof Element) {
              const id = node.id ? `#${node.id}` : "";
              const cls = node.classList?.length ? `.${[...node.classList].slice(0, 2).join(".")}` : "";
              selector = `${node.tagName.toLowerCase()}${id}${cls}`;
            }
            entries.push({ value: entry.value, selector });
          }
        }
      });
      obs.observe({ type: "layout-shift", buffered: true });
      setTimeout(() => {
        obs.disconnect();
        resolve(entries);
      }, 250);
    });
  });

  await browser.close();
  const total = shifts.reduce((sum, row) => sum + row.value, 0);
  return { route, preset, total, heights, shifts: shifts.sort((a, b) => b.value - a.value).slice(0, 8) };
}

const preset = process.argv[2] || "mobile";
const results = [];
for (const route of routes) {
  results.push(await measure(route.trim(), preset));
}
console.log(JSON.stringify({ preset, results }, null, 2));