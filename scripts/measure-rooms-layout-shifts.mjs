#!/usr/bin/env node
/** Attribution pass for /rooms layout shifts (Chromium PerformanceObserver). */

import { chromium } from "@playwright/test";

const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3002";

async function measure(preset) {
  const browser = await chromium.launch({ headless: true, channel: "chrome" }).catch(() => chromium.launch({ headless: true }));
  const context = await browser.newContext(
    preset === "mobile"
      ? { viewport: { width: 393, height: 852 }, isMobile: true }
      : { viewport: { width: 1440, height: 900 } },
  );
  const page = await context.newPage();
  await page.goto(`${BASE}/rooms`, { waitUntil: "domcontentloaded", timeout: 60_000 });
  await page.waitForSelector("#discover", { timeout: 30_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(2500);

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
            entries.push({
              value: entry.value,
              selector,
              previousRect: src.previousRect,
              currentRect: src.currentRect,
            });
          }
        }
      });
      obs.observe({ type: "layout-shift", buffered: true });
      setTimeout(() => {
        obs.disconnect();
        resolve(entries);
      }, 200);
    });
  });

  await browser.close();
  const total = shifts.reduce((sum, row) => sum + row.value, 0);
  return { preset, total, shifts: shifts.sort((a, b) => b.value - a.value).slice(0, 12) };
}

const desktop = await measure("desktop");
const mobile = await measure("mobile");
console.log(JSON.stringify({ desktop, mobile }, null, 2));