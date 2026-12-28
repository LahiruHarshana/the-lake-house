#!/usr/bin/env node
/**
 * Run Lighthouse N times; print median category scores and key metrics.
 * Usage: node scripts/lighthouse-baseline.mjs http://127.0.0.1:PORT/ label preset
 * preset: mobile (default) | desktop
 */
import { execSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const url = process.argv[2] || "http://127.0.0.1:3000/";
const label = process.argv[3] || "run";
const preset = process.argv[4] || "mobile";
const runs = Number(process.env.LH_RUNS || 3);

const flags =
  preset === "desktop"
    ? '--preset=desktop --screenEmulation.disabled --throttling.cpuSlowdownMultiplier=1'
    : "";

function median(nums) {
  const s = [...nums].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

const perf = [];
const a11y = [];
const bp = [];
const seo = [];
const lcp = [];
const cls = [];
const tbt = [];

for (let i = 0; i < runs; i++) {
  const out = join(tmpdir(), `lh-${label}-${i}.json`);
  try {
    execSync(
      `npx --yes lighthouse "${url}" --only-categories=performance,accessibility,best-practices,seo --chrome-flags="--headless=new --no-sandbox" --quiet --output=json --output-path="${out}" ${flags}`,
      { stdio: "pipe", encoding: "utf8" },
    );
    const report = JSON.parse(readFileSync(out, "utf8"));
    perf.push(Math.round(report.categories.performance.score * 100));
    a11y.push(Math.round(report.categories.accessibility.score * 100));
    bp.push(Math.round(report.categories["best-practices"].score * 100));
    seo.push(Math.round(report.categories.seo.score * 100));
    lcp.push(report.audits["largest-contentful-paint"].numericValue);
    cls.push(report.audits["cumulative-layout-shift"].numericValue);
    tbt.push(report.audits["total-blocking-time"].numericValue);
  } finally {
    try {
      rmSync(out);
    } catch {
      /* ignore */
    }
  }
}

const result = {
  label,
  preset,
  url,
  runs,
  median: {
    performance: median(perf),
    accessibility: median(a11y),
    bestPractices: median(bp),
    seo: median(seo),
    lcpMs: Math.round(median(lcp)),
    cls: Math.round(median(cls) * 1000) / 1000,
    tbtMs: Math.round(median(tbt)),
  },
  samples: { perf, a11y, bp, seo, lcp, cls, tbt },
};

const dir = join(process.cwd(), "docs", ".lighthouse-runs");
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, `${label}-${preset}.json`), JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));