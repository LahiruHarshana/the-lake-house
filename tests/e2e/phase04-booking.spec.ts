import { test, expect } from "@playwright/test";

test.describe("Phase 04 booking (public)", () => {
  test("booking page loads and enquiry fallback is visible when engine disabled", async ({ page }) => {
    await page.goto("/booking");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const engineForm = page.getByRole("button", { name: /check availability/i });
    const enquiryName = page.getByLabel("Name");
    await expect(engineForm.or(enquiryName)).toBeVisible();
  });
});

test.describe("Phase 04 booking (admin)", () => {
  test("unauthenticated admin booking API is rejected", async ({ playwright }) => {
    const context = await playwright.request.newContext({ baseURL: "http://127.0.0.1:3000" });
    const res = await context.get("/api/v1/admin/bookings");
    expect(res.status()).toBeGreaterThanOrEqual(401);
    await context.dispose();
  });
});

test.describe("Hero regression", () => {
  test("home cinematic hero section still renders", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("section").first()).toBeVisible();
  });
});