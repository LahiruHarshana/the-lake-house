#!/usr/bin/env node
import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "docs/.lighthouse-runs");
mkdirSync(OUT, { recursive: true });

const BASE = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3002";
const plan = [
  ["/", "home", "mobile"],
  ["/", "home", "desktop"],
  ["/rooms", "rooms", "mobile"],
  ["/rooms", "rooms", "desktop"],
  ["/rooms/lake-view-room-indoor-shower", "room-detail", "mobile"],
  ["/about", "about", "mobile"],
  ["/about", "about", "desktop"],
  ["/experiences", "experiences", "mobile"],
  ["/dining", "dining", "mobile"],
  ["/gallery", "gallery", "mobile"],
  ["/contact", "contact", "mobile"],
  ["/booking", "booking", "mobile"],
];

for (const [route, label, preset] of plan) {
  const url = `${BASE}${route}`;
  const name = `creative05-${label}-${preset}`;
  console.log(`\n## ${name}`);
  execSync(`node scripts/lighthouse-baseline.mjs "${url}" "${name}" "${preset}"`, {
    cwd: ROOT,
    stdio: "inherit",
    env: { ...process.env, LH_RUNS: process.env.LH_RUNS || "3" },
  });
}