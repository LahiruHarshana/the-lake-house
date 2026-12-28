import { expect, test } from "@playwright/test";
import { loadE2eRuntime } from "./helpers/runtime-env";

test.describe("Phase 04 authenticated admin workflows", () => {
  test.beforeEach(() => {
    if (!loadE2eRuntime()) test.skip();
  });

  test("room management and CMS pages are reachable", async ({ page }) => {
    await page.goto("/admin/rooms");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.goto("/admin/website/pages");
    await expect(page).toHaveURL(/\/admin\/website\/pages/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("CMS page can be published", async ({ request }) => {
    const rt = loadE2eRuntime()!;
    expect(rt.pageId).toBeTruthy();
    const publish = await request.post(`/api/v1/admin/pages/${rt.pageId}/publish`);
    expect(publish.ok()).toBeTruthy();
    const body = await publish.json();
    expect(body.data?.publicationStatus).toBe("PUBLISHED");
  });

  test("manual booking, confirmation, conflict rejection, payment, stay, and housekeeping", async ({ request }) => {
    const rt = loadE2eRuntime()!;
    const guest = {
      checkIn: "2031-07-10",
      checkOut: "2031-07-12",
      adults: 2,
      children: 0,
      rooms: [{ roomTypeId: rt.roomTypeId, quantity: 1 }],
      guestName: "E2E Workflow Guest",
      guestEmail: "e2e-workflow@example.test",
      guestPhone: "+94000000099",
      source: "ADMIN" as const,
      confirm: false,
    };

    const pendingA = await request.post("/api/v1/admin/bookings", { data: guest });
    expect(pendingA.status()).toBe(201);
    const bookingA = (await pendingA.json()).data;
    const pendingB = await request.post("/api/v1/admin/bookings", {
      data: { ...guest, guestEmail: "e2e-workflow-b@example.test" },
    });
    expect(pendingB.status()).toBe(201);
    const bookingB = (await pendingB.json()).data;

    const confirmA = await request.post(`/api/v1/admin/bookings/${bookingA._id}/confirm`, {
      data: { physicalRoomIds: [rt.physicalRoomA] },
    });
    expect(confirmA.ok()).toBeTruthy();

    const conflict = await request.post(`/api/v1/admin/bookings/${bookingB._id}/confirm`, {
      data: { physicalRoomIds: [rt.physicalRoomA] },
    });
    expect(conflict.status()).toBe(409);

    const payment = await request.post("/api/v1/admin/payments", {
      data: { bookingId: bookingA._id, amountMinor: 5000, method: "CASH", note: "E2E deposit" },
    });
    expect(payment.ok()).toBeTruthy();

    const checkInRes = await request.post(`/api/v1/admin/bookings/${bookingA._id}/check-in`, { data: {} });
    expect(checkInRes.ok()).toBeTruthy();

    const hk = await request.patch(`/api/v1/admin/room-inventory/${rt.physicalRoomA}`, {
      data: { housekeepingStatus: "INSPECTING" },
    });
    expect(hk.ok()).toBeTruthy();

    const checkOutRes = await request.post(`/api/v1/admin/bookings/${bookingA._id}/check-out`, { data: {} });
    expect(checkOutRes.ok()).toBeTruthy();
  });

  test("enquiry converts to booking request", async ({ request }) => {
    const rt = loadE2eRuntime()!;
    const res = await request.post(`/api/v1/admin/enquiries/${rt.enquiryId}/convert-booking`, {
      data: { roomTypeId: rt.roomTypeId, roomQuantity: 1, confirm: false },
    });
    expect(res.status()).toBeLessThan(300);
    const body = await res.json();
    expect(body.data?.status).toMatch(/PENDING|REQUEST/);
  });

  test("booking wizard and readiness panels render", async ({ page }) => {
    await page.goto("/admin/bookings/new");
    await expect(page.getByRole("heading", { name: /new booking/i })).toBeVisible();
    await page.goto("/admin/settings/booking");
    await expect(page.getByText("Release readiness")).toBeVisible();
  });
});