import { expect, test } from "@playwright/test";
import { gotoPublicHome, waitWelcomeHeadingSettled } from "./helpers/public-home";

test("homepage sections after the hero", async ({ page }) => {
  await gotoPublicHome(page);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Where nature meets stillness");
  await waitWelcomeHeadingSettled(page);
  await expect(page.locator("#cinematic-hero video")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "View all rooms" })).toBeVisible();
});

test("gallery filters and opens a photograph", async ({ page }) => {
  await page.goto("/gallery");
  await page.locator("[data-gallery-tile]").first().waitFor({ timeout: 20_000 });
  const tabs = page.getByRole("tablist", { name: "Gallery categories" }).getByRole("tab");
  if ((await tabs.count()) > 1) await tabs.nth(1).click();
  await page.locator("[data-gallery-tile]").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("room detail and booking explanation", async ({ page }) => {
  await page.goto("/rooms/lake-view-room-indoor-shower");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Lake View Room");
  await page.goto("/booking");
  await expect(page.getByText("does not reserve", { exact: false }).first()).toBeVisible();
});