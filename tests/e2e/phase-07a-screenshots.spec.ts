import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { gotoPublicHome } from "./helpers/public-home";

const publicRoutes = ["/", "/about", "/rooms", "/contact", "/booking"] as const;
const adminRoutes = ["/admin/login", "/admin", "/admin/system-health"] as const;
const outDir = join(process.cwd(), "docs/screenshots/phase-07a");

test.describe("phase 07a visual fixtures", () => {
  test.beforeAll(() => {
    mkdirSync(outDir, { recursive: true });
  });

  for (const route of publicRoutes) {
    test(`public ${route || "home"}`, async ({ page }, testInfo) => {
      if (route === "/") {
        await gotoPublicHome(page);
      } else {
        await page.goto(route, { waitUntil: "domcontentloaded" });
        await page.waitForLoadState("load", { timeout: 15_000 }).catch(() => {});
      }
      const label = route === "/" ? "home" : route.replace(/\//g, "").replace(/^\//, "");
      const suffix = testInfo.project.name.includes("mobile") ? "mobile" : "desktop";
      await page.screenshot({ path: join(outDir, `public-${label}-${suffix}.png`), fullPage: route !== "/" });
    });
  }

  for (const route of adminRoutes) {
    test(`admin ${route}`, async ({ page }, testInfo) => {
      await page.goto(route);
      await page.waitForLoadState("domcontentloaded");
      const label = route.replace(/\//g, "-").replace(/^-/, "");
      const suffix = testInfo.project.name.includes("mobile") ? "mobile" : "desktop";
      await page.screenshot({ path: join(outDir, `admin-${label}-${suffix}.png`), fullPage: false });
    });
  }
});