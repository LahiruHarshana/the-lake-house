import { expect, test as setup } from "@playwright/test";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { loadE2eRuntime } from "./helpers/runtime-env";

const authFile = path.join(process.cwd(), "tests/e2e/.auth/admin.json");

setup("provisioned administrator can sign in", async ({ page }) => {
  const runtime = loadE2eRuntime();
  setup.skip(!runtime, "E2E runtime env missing — run with MONGODB_URI configured.");
  if (!runtime) return;
  mkdirSync(path.dirname(authFile), { recursive: true });
  await page.goto("/admin/login");
  await page.getByLabel(/email/i).fill(runtime!.email);
  await page.getByLabel(/password/i).fill(runtime!.password);
  await page.getByRole("button", { name: /sign in/i }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await page.context().storageState({ path: authFile });
});