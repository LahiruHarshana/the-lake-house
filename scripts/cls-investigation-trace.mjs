#!/usr/bin/env node
/**
 * Targeted CLS investigation for PPR public routes.
 * Mobile 393x852, Lighthouse-like Slow 4G + 4x CPU.
 * Playwright numbers are diagnostic only and are not Lighthouse scores.
 *
 * Usage:
 *   node scripts/cls-investigation-trace.mjs /gallery
 *   CLS_RUNS=5 CLS_OUT=docs/phase-06a/cls-investigation node scripts/cls-investigation-trace.mjs /gallery
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3002";
const route = process.argv[2] || "/gallery";
const runs = Number(process.env.CLS_RUNS || 5);
const OUT = path.resolve(ROOT, process.env.CLS_OUT || "docs/phase-06a/cls-investigation");
const TRACE_DIR = path.join(OUT, "traces");
const SHOT_DIR = path.join(OUT, "screenshots");
const throttle = process.env.CLS_THROTTLE !== "0";

mkdirSync(TRACE_DIR, { recursive: true });
mkdirSync(SHOT_DIR, { recursive: true });

const INIT = () => {
  const describe = (el) => {
    if (!(el instanceof Element)) return { sel: "?", ancestors: [] };
    const parts = [];
    let node = el;
    while (node && node.nodeType === 1 && parts.length < 8) {
      const id = node.id ? `#${node.id}` : "";
      const attrs = [...node.attributes]
        .filter((a) => a.name.startsWith("data-") || a.name === "hidden")
        .map((a) => `[${a.name}${a.value ? `="${a.value}"` : ""}]`)
        .join("");
      const cls = node.classList?.length ? `.${[...node.classList].slice(0, 2).join(".")}` : "";
      parts.push(`${node.tagName.toLowerCase()}${id}${attrs}${cls}`);
      node = node.parentElement;
    }
    return { sel: parts[0], ancestors: parts.slice(1) };
  };

  window.__cls = {
    shifts: [],
    paints: [],
    geom: [],
    events: [],
    css: [],
  };

  const mark = (name, extra = {}) => {
    window.__cls.events.push({ t: performance.now(), name, ...extra });
  };

  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      if (entry.entryType !== "layout-shift" || entry.hadRecentInput) continue;
      const sources = (entry.sources || []).map((src) => {
        const info = describe(src.node);
        return {
          ...info,
          previousRect: src.previousRect
            ? { x: src.previousRect.x, y: src.previousRect.y, w: src.previousRect.width, h: src.previousRect.height }
            : null,
          currentRect: src.currentRect
            ? { x: src.currentRect.x, y: src.currentRect.y, w: src.currentRect.width, h: src.currentRect.height }
            : null,
          dy: src.currentRect && src.previousRect ? src.currentRect.top - src.previousRect.top : null,
        };
      });
      window.__cls.shifts.push({ t: entry.startTime, value: entry.value, sources });
    }
  }).observe({ type: "layout-shift", buffered: true });

  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      window.__cls.paints.push({ t: entry.startTime, name: entry.name });
    }
  }).observe({ type: "paint", buffered: true });

  const snap = (reason) => {
    try {
      const main = document.querySelector("main#content");
      const footer = document.querySelector("footer");
      const header = document.querySelector("header");
      const loading = [...document.querySelectorAll("[aria-busy=true], .sr-only")].map((el) =>
        (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 80),
      );
      let sheets = 0;
      try {
        sheets = [...document.styleSheets].filter((s) => s.href).length;
      } catch {
        sheets = -1;
      }
      window.__cls.geom.push({
        t: performance.now(),
        reason,
        readyState: document.readyState,
        mainPresent: !!main,
        mainHiddenAncestor: !!main?.closest("[hidden]"),
        mainH: main ? main.getBoundingClientRect().height : 0,
        mainMin: main ? getComputedStyle(main).minHeight : "",
        mainRoute: main?.getAttribute("data-lhk-route") || null,
        footerY: footer ? footer.getBoundingClientRect().y : null,
        footerH: footer ? footer.getBoundingClientRect().height : null,
        headerH: header ? header.getBoundingClientRect().height : null,
        headerPos: header ? getComputedStyle(header).position : null,
        scrollH: document.documentElement?.scrollHeight ?? 0,
        bodyH: document.body?.getBoundingClientRect().height ?? 0,
        galleryBusy: !!document.querySelector('[aria-label="Loading gallery"]'),
        publicLoading: !!document.body?.textContent?.includes("Loading page"),
        hiddenMain: !!document.querySelector("div[hidden] main#content"),
        sheets,
        loading,
      });
    } catch (err) {
      window.__cls.geom.push({ t: performance.now(), reason, error: String(err) });
    }
  };

  snap("init");
  document.addEventListener("readystatechange", () => snap(`ready:${document.readyState}`));
  window.addEventListener("DOMContentLoaded", () => snap("domcontentloaded"));
  window.addEventListener("load", () => snap("load"));
  requestAnimationFrame(() => snap("raf1"));
  const mo = new MutationObserver(() => snap("mutation"));
  const startMo = () => {
    if (!document.documentElement) return;
    mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "style", "class"] });
  };
  startMo();
  document.addEventListener("DOMContentLoaded", startMo);
  setInterval(() => snap("interval"), 50);

  const origRC = () => {};
  Object.defineProperty(window, "$RC", {
    configurable: true,
    set(fn) {
      window.__$RC = function (...args) {
        mark("stream-replace", { boundary: args[0], slot: args[1] });
        return fn.apply(this, args);
      };
    },
    get() {
      return window.__$RC;
    },
  });
  void origRC;
};

async function applyThrottle(page) {
  const client = await page.context().newCDPSession(page);
  await client.send("Network.enable");
  await client.send("Network.setCacheDisabled", { cacheDisabled: true });
  if (throttle) {
    await client.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150 * 3.75,
      downloadThroughput: ((1.6 * 1024 * 1024) / 8) * 0.9,
      uploadThroughput: ((750 * 1024) / 8) * 0.9,
      connectionType: "cellular4g",
    });
    await client.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  }
  return client;
}

async function runOnce(browser, index) {
  const context = await browser.newContext({
    viewport: { width: 393, height: 852 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
  });
  const page = await context.newPage();
  const network = [];
  page.on("response", (res) => {
    const req = res.request();
    network.push({
      t: Date.now(),
      url: res.url(),
      status: res.status(),
      type: req.resourceType(),
      fromCache: res.fromServiceWorker(),
    });
  });

  await page.addInitScript(INIT);
  const client = await applyThrottle(page);

  const tracing = index === 0 || process.env.CLS_TRACE_ALL === "1";
  if (tracing) {
    await context.tracing.start({ screenshots: true, snapshots: true });
    await client.send("Tracing.start", {
      categories: "devtools.timeline,disabled-by-default-devtools.timeline,blink,loading,latencyInfo",
      options: "record-as-much-as-possible",
    }).catch(() => {});
  }

  const t0 = Date.now();
  const nav = page.goto(`${BASE}${route}`, { waitUntil: "commit", timeout: 90_000 });
  await nav;

  // First paint opportunity: wait a short beat then screenshot whatever is visible.
  await page.waitForTimeout(throttle ? 900 : 250);
  const slug = `${route.replace(/\W+/g, "_") || "home"}-run${index + 1}`;
  await page.screenshot({ path: path.join(SHOT_DIR, `${slug}-early.png`), fullPage: false });

  await page.waitForTimeout(throttle ? 7000 : 4000);
  await page.screenshot({ path: path.join(SHOT_DIR, `${slug}-settled.png`), fullPage: false });

  const data = await page.evaluate(() => {
    const cls = window.__cls || { shifts: [], paints: [], geom: [], events: [] };
    const total = (cls.shifts || []).reduce((s, e) => s + e.value, 0);
    const largest = [...(cls.shifts || [])].sort((a, b) => b.value - a.value)[0] || null;
    const firstPaint = (cls.paints || []).find((p) => p.name === "first-paint") || null;
    const fcp = (cls.paints || []).find((p) => p.name === "first-contentful-paint") || null;
    const geomChanges = [];
    let prev = null;
    for (const g of cls.geom || []) {
      if (!prev || prev.footerY !== g.footerY || prev.mainH !== g.mainH || prev.mainPresent !== g.mainPresent || prev.scrollH !== g.scrollH) {
        geomChanges.push(g);
        prev = g;
      }
    }
    return {
      clsTotal: total,
      shiftCount: (cls.shifts || []).length,
      largest,
      shifts: cls.shifts,
      paints: cls.paints,
      firstPaint,
      fcp,
      events: cls.events,
      geomChanges,
      geom: cls.geom,
      geomLast: (cls.geom || []).at(-1) || null,
      nav: performance.getEntriesByType("navigation")[0]
        ? {
            responseStart: performance.getEntriesByType("navigation")[0].responseStart,
            domContentLoaded: performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd,
            load: performance.getEntriesByType("navigation")[0].loadEventEnd,
          }
        : null,
    };
  });

  let chromeTracePath = null;
  if (tracing) {
    try {
      const chunks = [];
      await new Promise((resolve) => {
        client.on("Tracing.dataCollected", (d) => chunks.push(...(d.value || [])));
        client.once("Tracing.tracingComplete", resolve);
        client.send("Tracing.end").catch(resolve);
      });
      chromeTracePath = path.join(TRACE_DIR, `${slug}-chrome-trace.json`);
      writeFileSync(chromeTracePath, JSON.stringify({ traceEvents: chunks }));
    } catch {
      chromeTracePath = null;
    }
    await context.tracing.stop({ path: path.join(TRACE_DIR, `${slug}-playwright.zip`) });
  }

  const css = network.filter((n) => n.type === "stylesheet" || n.url.includes(".css"));
  const report = {
    run: index + 1,
    route,
    base: BASE,
    throttle,
    wallMs: Date.now() - t0,
    ...data,
    cssResponses: css.map((c) => ({ url: c.url, status: c.status })),
    networkCount: network.length,
    chromeTracePath,
  };

  writeFileSync(path.join(TRACE_DIR, `${slug}.json`), JSON.stringify({ ...report, network }, null, 2));
  await context.close();
  return report;
}

async function main() {
  const browser = await chromium.launch({ headless: true, channel: "chrome" }).catch(() => chromium.launch({ headless: true }));
  const results = [];
  for (let i = 0; i < runs; i++) {
    const r = await runOnce(browser, i);
    results.push(r);
    const largest = r.largest
      ? `${r.largest.value.toFixed(4)} @ ${r.largest.t.toFixed(1)}ms ${r.largest.sources?.[0]?.sel || "?"}`
      : "none";
    console.log(
      `run ${r.run}: cls=${r.clsTotal.toFixed(4)} shifts=${r.shiftCount} fp=${r.firstPaint?.t?.toFixed?.(1) ?? "?"} largest=${largest} footerLast=${r.geomLast?.footerY}`,
    );
  }
  await browser.close();

  const summary = {
    route,
    base: BASE,
    throttle,
    runs,
    samples: results.map((r) => ({
      run: r.run,
      clsTotal: r.clsTotal,
      shiftCount: r.shiftCount,
      firstPaint: r.firstPaint,
      fcp: r.fcp,
      largest: r.largest,
      geomChanges: r.geomChanges,
      events: r.events,
    })),
  };
  const slug = route.replace(/\W+/g, "_") || "home";
  const summaryPath = path.join(TRACE_DIR, `${slug}-summary.json`);
  writeFileSync(summaryPath, JSON.stringify(summary, null, 2));
  console.log("Wrote", summaryPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
