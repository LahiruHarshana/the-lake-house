import { expect, test } from "@playwright/test";

const routes = ["/", "/rooms", "/gallery", "/about"];

for (const path of routes) {
  test(`layout shift budget on ${path} (mobile)`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile", "mobile viewport only");
    await page.addInitScript(() => {
      const g = globalThis as typeof globalThis & { __navCls?: number };
      g.__navCls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === "layout-shift" && !(entry as PerformanceEntry & { hadRecentInput?: boolean }).hadRecentInput) {
            g.__navCls = (g.__navCls ?? 0) + (entry as PerformanceEntry & { value: number }).value;
          }
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto(path, { waitUntil: "load", timeout: 60_000 });
    if (path === "/rooms") await page.waitForSelector("#discover", { timeout: 30_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(path === "/" ? 3500 : 2000);

    const cls = await page.evaluate(() => (globalThis as { __navCls?: number }).__navCls ?? 0);

    expect(cls, `CLS on ${path}`).toBeLessThan(0.11);
  });
}

test("homepage hero still presents chapters", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "chapter rail is desktop-only");
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("[data-hero-chapters]")).toBeVisible({ timeout: 15_000 });
});