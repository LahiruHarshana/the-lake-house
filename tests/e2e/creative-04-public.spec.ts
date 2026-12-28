import { expect, test } from "@playwright/test";
import { gotoPublicHome, waitWelcomeHeadingSettled } from "./helpers/public-home";

const routes = [
  "/about",
  "/experiences",
  "/dining",
  "/gallery",
  "/contact",
  "/booking",
  "/faq",
  "/offers",
  "/blog",
  "/privacy-policy",
  "/terms-and-conditions",
  "/cancellation-policy",
] as const;

for (const path of routes) {
  test(`creative 04 page renders: ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
}

test("gallery filter and lightbox", async ({ page }) => {
  await page.goto("/gallery");
  await page.locator("[data-gallery-tile]").first().waitFor({ timeout: 20_000 });
  const tabs = page.getByRole("tablist", { name: "Gallery categories" }).getByRole("tab");
  if ((await tabs.count()) > 1) {
    await tabs.nth(1).click();
  }
  await page.locator("[data-gallery-tile]").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
});

test("faq accordion", async ({ page }) => {
  await page.goto("/faq");
  await expect(page.getByText("entire estate", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: /When can we arrive/i }).click();
  await expect(page.getByText("3 pm", { exact: false })).toBeVisible();
});

test("hero regression", async ({ page }) => {
  await gotoPublicHome(page);
  await waitWelcomeHeadingSettled(page);
  await expect(page.locator("#cinematic-hero video")).toHaveCount(1);
});