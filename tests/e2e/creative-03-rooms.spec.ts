import { expect, test } from "@playwright/test";

const roomSlugs = [
  "lake-view-room-indoor-shower",
  "lake-view-room-outdoor-shower",
  "courtyard-room-indoor-shower",
  "courtyard-room-outdoor-shower",
  "twin-room",
] as const;

test("rooms listing discovery and keyboard selection", async ({ page, isMobile }) => {
  await page.goto("/rooms", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.waitForSelector("#discover", { timeout: 20_000 });
  if (!isMobile) {
    const tabs = page.locator("#discover [role='tab']");
    await expect(tabs).toHaveCount(5);
    await tabs.nth(2).click();
    await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#discover [role='tabpanel']")).toContainText("Courtyard");
  } else {
    await expect(page.locator("#discover article").first()).toBeVisible();
  }
});

test("room detail enquiry CTA and photography placeholder", async ({ page }) => {
  await page.goto("/rooms/lake-view-room-indoor-shower");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Lake View Room");
  await expect(page.getByRole("link", { name: /Request this stay/i })).toBeVisible();
  await expect(page.getByText("does not reserve", { exact: false }).first()).toBeVisible();
  await expect(page.getByText("Room imagery forthcoming")).toBeVisible();
});

test("all published room slugs resolve", async ({ page }) => {
  for (const slug of roomSlugs) {
    await page.goto(`/rooms/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Other accommodation" })).toHaveCount(1);
  }
});

test("related accommodation links stay on published rooms", async ({ page }) => {
  await page.goto("/rooms/twin-room");
  const section = page.locator("section").filter({
    has: page.getByRole("heading", { name: "Other accommodation" }),
  });
  await section.scrollIntoViewIfNeeded();
  const links = section.getByRole("link");
  const count = await links.count();
  expect(count).toBeGreaterThan(0);
  expect(count).toBeLessThanOrEqual(4);
  await links.first().click();
  await expect(page).toHaveURL(/\/rooms\//);
  await expect(page.getByRole("heading", { level: 1 })).not.toContainText("Twin Room");
});