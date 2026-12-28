import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";

const runtimePath = path.join(process.cwd(), "tests/e2e/.runtime-env");

if (process.env.MONGODB_URI?.trim()) {
  const provision = spawnSync("pnpm", ["exec", "tsx", "scripts/provision-e2e-environment.ts"], {
    stdio: "inherit",
    env: process.env,
    shell: false,
  });
  if (provision.status !== 0) {
    process.exit(provision.status ?? 1);
  }
}

const env = { ...process.env };

if (existsSync(runtimePath)) {
  for (const line of readFileSync(runtimePath, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index);
    const value = trimmed.slice(index + 1);
    env[key] = value;
  }
}

const child = spawn("pnpm", ["dev", "--port", "3000"], {
  stdio: "inherit",
  env,
  shell: false,
});

child.on("exit", (code) => process.exit(code ?? 1));