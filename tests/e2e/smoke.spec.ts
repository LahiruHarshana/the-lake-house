import { expect, test } from "@playwright/test";

test("homepage, navigation, and overflow", async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Where nature meets stillness");
  const video = page.locator("#cinematic-hero video");
  await expect(video).toHaveCount(1);
  await expect
    .poll(async () =>
      video.evaluate((node) => {
        const media = node as HTMLVideoElement;
        return media.paused && media.autoplay === false;
      }),
    )
    .toBe(true);
  await expect(page.getByRole("link", { name: "Book Your Stay" }).first()).toBeVisible();
  if (testInfo.project.name === "mobile") {
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  } else {
    await page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Stay" }).click();
    await expect(page).toHaveURL(/\/rooms$/);
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  expect(overflow).toBe(false);
  expect(errors).toEqual([]);
});

test("admin login is public and the desk is not", async ({ page }) => {
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
  await expect(page.getByRole("heading", { name: "Staff sign in." })).toBeVisible();
  await page.goto("/admin/settings");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("booking page explains that a request is not a reservation", async ({ page }) => {
  await page.goto("/booking");
  await expect(page.getByText("does not reserve", { exact: false }).first()).toBeVisible();
});
