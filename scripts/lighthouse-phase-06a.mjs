#!/usr/bin/env node
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "docs/phase-06a/lighthouse-samples");
mkdirSync(OUT, { recursive: true });
const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3002";
const RUNS = Number(process.env.LH_RUNS || 5);

const plan = [
  ["/", "home", "mobile"],
  ["/rooms", "rooms", "mobile"],
  ["/gallery", "gallery", "mobile"],
  ["/rooms", "rooms", "desktop"],
];

const summary = [];

for (const [route, label, preset] of plan) {
  const url = `${BASE}${route}`;
  const tag = `phase06a-${label}-${preset}`;
  execSync(`node scripts/lighthouse-baseline.mjs "${url}" "${tag}" "${preset}"`, {
    cwd: ROOT,
    stdio: "inherit",
    env: { ...process.env, LH_RUNS: String(RUNS) },
  });
  const json = JSON.parse(readFileSync(path.join(ROOT, `docs/.lighthouse-runs/${tag}-${preset}.json`), "utf8"));
  const s = json.samples;
  summary.push({
    route,
    preset,
    runs: RUNS,
    performance: { samples: s.perf, min: Math.min(...s.perf), max: Math.max(...s.perf), median: json.median.performance },
    cls: { samples: s.cls, min: Math.min(...s.cls), max: Math.max(...s.cls), median: json.median.cls },
    lcpMs: { samples: s.lcp, min: Math.min(...s.lcp), max: Math.max(...s.lcp), median: json.median.lcpMs },
    tbtMs: { samples: s.tbt, min: Math.min(...s.tbt), max: Math.max(...s.tbt), median: json.median.tbtMs },
    accessibility: json.median.accessibility,
    bestPractices: json.median.bestPractices,
    seo: json.median.seo,
  });
}

writeFileSync(path.join(OUT, "summary.json"), JSON.stringify(summary, null, 2));
console.log("\nWrote", path.join(OUT, "summary.json"));