#!/usr/bin/env node
/** First-paint / stream / CLS trace for PPR routes (Chromium mobile). */
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3002";
const route = process.argv[2] || "/rooms";
const OUT = path.join(ROOT, "docs/phase-06a/traces");

mkdirSync(OUT, { recursive: true });

async function main() {
  const browser = await chromium.launch({ headless: true, channel: "chrome" }).catch(() => chromium.launch({ headless: true }));
  const context = await browser.newContext({
    viewport: { width: 393, height: 852 },
    isMobile: true,
    userAgent:
      "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
  });
  const page = await context.newPage();

  const headCss = [];
  page.on("response", async (res) => {
    const url = res.url();
    if (url.includes(".css") && res.status() === 200) headCss.push({ url, t: Date.now() });
  });

  let firstDoc = "";
  page.on("response", async (res) => {
    if (res.request().resourceType() === "document" && res.url().includes(route === "/" ? `${BASE}/` : `${BASE}${route}`)) {
      try {
        firstDoc = await res.text();
      } catch {
        /* ignore */
      }
    }
  });

  await page.addInitScript(() => {
    window.__shiftLog = [];
    window.__geomLog = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.entryType !== "layout-shift" || entry.hadRecentInput) continue;
        const sources = (entry.sources ?? []).map((src) => {
          const el = src.node;
          let sel = "?";
          if (el instanceof Element) {
            const id = el.id ? `#${el.id}` : "";
            const dt = el.getAttribute("data-rooms-stable-shell") !== null ? "[data-rooms-stable-shell]" : "";
            const dg = el.getAttribute("data-gallery-stable-shell") !== null ? "[data-gallery-stable-shell]" : "";
            const cls = el.classList?.length ? `.${[...el.classList].slice(0, 1).join(".")}` : "";
            sel = `${el.tagName.toLowerCase()}${id}${dt || dg || cls}`;
          }
          return {
            sel,
            value: entry.value,
            dy: src.currentRect.top - src.previousRect.top,
            prevTop: src.previousRect.top,
            curTop: src.currentRect.top,
          };
        });
        window.__shiftLog.push({ t: entry.startTime, value: entry.value, sources });
      }
    }).observe({ type: "layout-shift", buffered: true });

    const snap = () => {
      const main = document.querySelector("main#content");
      const footer = document.querySelector("footer");
      const plateauStyle = [...document.querySelectorAll("style")].some((s) =>
        (s.textContent || "").includes("main#content{min-height"),
      );
      window.__geomLog.push({
        t: performance.now(),
        mainH: main?.getBoundingClientRect().height ?? 0,
        mainMin: main ? getComputedStyle(main).minHeight : "",
        footerY: footer?.getBoundingClientRect().y ?? null,
        stableRooms: !!document.querySelector("[data-rooms-stable-shell]"),
        stableGallery: !!document.querySelector("[data-gallery-stable-shell]"),
        stableHome: !!document.querySelector("[data-home-below-stable]"),
        hero: !!document.querySelector("#cinematic-hero"),
        busy: document.querySelector("[aria-busy=true]")?.getAttribute("aria-label") ?? null,
        inlinePlateauStyle: plateauStyle,
      });
    };
    snap();
    requestAnimationFrame(snap);
    setInterval(snap, 50);
  });

  const t0 = Date.now();
  await page.goto(`${BASE}${route}`, { waitUntil: "commit", timeout: 60_000 });
  await page.waitForTimeout(5000);

  const settled = await page.evaluate(() => ({
    shifts: window.__shiftLog ?? [],
    geom: window.__geomLog ?? [],
    cls: (window.__shiftLog ?? []).reduce((s, e) => s + e.value, 0),
  }));

  const docHints = {
    hasStableRoomsInHtml: firstDoc.includes("data-rooms-stable-shell"),
    hasMainMinHeightInHtml: /main#content\{min-height:\d+px\}/.test(firstDoc),
    hasPlateauStyleTag: firstDoc.includes("main#content{min-height"),
    mainSnippetLength: (firstDoc.match(/<main[^>]*id="content"[^>]*>[\s\S]{0,800}/) || [""])[0].length,
    buildId: (firstDoc.match(/"buildId":"([^"]+)"/) || firstDoc.match(/\/_next\/static\/([^/]+)\//) || [])[1] ?? null,
  };

  const report = {
    route,
    base: BASE,
    wallMs: Date.now() - t0,
    docHints,
    cssResponses: headCss.slice(0, 20),
    clsTotal: settled.cls,
    layoutShifts: settled.shifts,
    geometryTimeline: settled.geom.filter((_, i) => i % 4 === 0),
    footerYFirst: settled.geom[0]?.footerY,
    footerYLast: settled.geom.at(-1)?.footerY,
  };

  const slug = route.replace(/\//g, "_") || "home";
  const outPath = path.join(OUT, `first-paint-${slug}.json`);
  writeFileSync(outPath, JSON.stringify(report, null, 2));
  console.log("Wrote", outPath, "cls", report.clsTotal.toFixed(4));

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});