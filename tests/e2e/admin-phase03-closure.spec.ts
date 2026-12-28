import { expect, test } from "@playwright/test";
import { loadE2eRuntime } from "./helpers/runtime-env";

test.describe("admin workflows", () => {
  test("staff login reaches dashboard", async ({ page }) => {
    const runtime = loadE2eRuntime();
    test.skip(!runtime, "E2E database provisioning required (MONGODB_URI).");
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(runtime!.email);
    await page.getByLabel("Password").fill(runtime!.password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin$/);
  });

  test("unauthenticated settings redirect to login", async ({ page }) => {
    await page.context().clearCookies();
    await page.goto("/admin/settings");
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});

test.describe("public cms fallback behaviour", () => {
  test("about page remains available with bootstrap copy when CMS unpublished", async ({ page }) => {
    await page.goto("/about");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Inspired by nature|not currently published/i);
  });
});