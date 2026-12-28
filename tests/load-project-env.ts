import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

function parseEnvFile(contents: string) {
  const values: Record<string, string> = {};
  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    values[key] = value;
  }
  return values;
}

/** Load .env then .env.local without overwriting variables already present in the process. */
export function loadProjectEnvFiles(cwd = process.cwd()) {
  for (const file of [".env", ".env.local"]) {
    const fullPath = path.join(cwd, file);
    if (!existsSync(fullPath)) continue;
    const parsed = parseEnvFile(readFileSync(fullPath, "utf8"));
    for (const [key, value] of Object.entries(parsed)) {
      if (process.env[key] === undefined) process.env[key] = value;
    }
  }
}
