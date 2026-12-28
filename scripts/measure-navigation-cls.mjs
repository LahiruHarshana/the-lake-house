#!/usr/bin/env node
/** Full navigation CLS timeline (Chromium). */
import { chromium } from "@playwright/test";

const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3002";
const route = process.argv[2] || "/rooms";
const preset = process.argv[3] || "mobile";

async function main() {
  const browser = await chromium.launch({ headless: true, channel: "chrome" }).catch(() => chromium.launch({ headless: true }));
  const context = await browser.newContext(
    preset === "mobile"
      ? { viewport: { width: 393, height: 852 }, isMobile: true }
      : { viewport: { width: 1440, height: 900 } },
  );
  const page = await context.newPage();

  await page.addInitScript(() => {
    window.__clsEntries = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType !== "layout-shift" || entry.hadRecentInput) continue;
        const sources = (entry.sources ?? []).map((src) => {
          const node = src.node;
          let sel = "unknown";
          if (node instanceof Element) {
            const id = node.id ? `#${node.id}` : "";
            const cls = node.classList?.length ? `.${[...node.classList].slice(0, 2).join(".")}` : "";
            sel = `${node.tagName.toLowerCase()}${id}${cls}`;
          }
          return { value: entry.value, sel, dy: src.currentRect.top - src.previousRect.top };
        });
        window.__clsEntries.push({ t: entry.startTime, value: entry.value, sources });
      }
    }).observe({ type: "layout-shift", buffered: true });
  });

  const timeline = [];
  const poll = setInterval(async () => {
    try {
      const snap = await page.evaluate(() => {
        const footer = document.querySelector("footer");
        const main = document.querySelector("main");
        return {
          scroll: document.documentElement.scrollHeight,
          mainH: main?.getBoundingClientRect().height ?? 0,
          footerY: footer?.getBoundingClientRect().y ?? null,
          discover: !!document.getElementById("discover"),
          busy: document.querySelector("[aria-busy=true]")?.getAttribute("aria-label") ?? null,
        };
      });
      timeline.push({ ms: Date.now(), ...snap });
    } catch {
      /* navigating */
    }
  }, 80);

  const nav = page.goto(`${BASE}${route}`, { waitUntil: "load", timeout: 60_000 });
  await nav;
  await page.waitForTimeout(4000);
  clearInterval(poll);

  const result = await page.evaluate(() => {
    const total = (window.__clsEntries ?? []).reduce((s, e) => s + e.value, 0);
    return { total, entries: window.__clsEntries ?? [], footer: document.querySelector("footer")?.getBoundingClientRect().y };
  });

  await browser.close();
  console.log(JSON.stringify({ route, preset, cls: result, timeline: timeline.slice(0, 40), tail: timeline.slice(-5) }, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});