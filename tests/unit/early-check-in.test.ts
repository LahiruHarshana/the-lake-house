import { createElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const {
  bookingFindByIdMock,
  roomFindMock,
  statusCreateMock,
} = vi.hoisted(() => ({
  bookingFindByIdMock: vi.fn(),
  roomFindMock: vi.fn(),
  statusCreateMock: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));
vi.mock("@/server/models/hospitality", () => ({
  AvailabilityBlockModel: {},
  BookingModel: { findById: bookingFindByIdMock },
  BookingRevisionModel: {},
  BookingRoomModel: {},
  BookingStatusHistoryModel: { create: statusCreateMock },
  GuestModel: {},
  RatePlanModel: {},
  RoomModel: { find: roomFindMock },
  RoomNightInventoryModel: {},
  RoomTypeModel: {},
}));
vi.mock("@/server/services/rate-service", () => ({
  calculateBookingQuote: vi.fn(),
}));
vi.mock("@/server/services/booking-settings-service", () => ({
  getBookingSettings: vi.fn(),
}));
vi.mock("@/server/services/booking-email-service", () => ({
  queueBookingNotifications: vi.fn(),
}));

import { BookingDetailActions } from "@/components/admin/booking-detail-actions";
import { checkInBooking } from "@/server/services/booking-service";

describe("early check-in guard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("blocks check-in before arrival date unless earlyArrivalConfirmed is true", async () => {
    bookingFindByIdMock.mockResolvedValueOnce({
      _id: "507f1f77bcf86cd799439011",
      status: "CONFIRMED",
      checkIn: "2027-01-01",
      roomIds: ["507f1f77bcf86cd799439022"],
    });

    await expect(
      checkInBooking("507f1f77bcf86cd799439011", "507f1f77bcf86cd799439001", {
        today: "2026-12-30",
      }),
    ).rejects.toThrow("Check-in is blocked before the arrival date (2027-01-01).");
  });

  it("allows check-in before arrival date when earlyArrivalConfirmed is true", async () => {
    const bookingDoc = {
      _id: "507f1f77bcf86cd799439011",
      status: "CONFIRMED",
      checkIn: "2027-01-01",
      roomIds: ["507f1f77bcf86cd799439022"],
      internalNotes: "",
      checkedInAt: null as Date | null,
      save: vi.fn(),
      toObject: () => ({ status: "CHECKED_IN" }),
    };

    bookingFindByIdMock.mockResolvedValueOnce(bookingDoc);
    roomFindMock.mockResolvedValueOnce([
      { code: "L1", housekeepingStatus: "CLEAN", operationalStatus: "ACTIVE" },
    ]);

    const result = await checkInBooking("507f1f77bcf86cd799439011", "507f1f77bcf86cd799439001", {
      earlyArrivalConfirmed: true,
      today: "2026-12-30",
    });

    expect(result.status).toBe("CHECKED_IN");
    expect(bookingDoc.internalNotes).toContain("Early arrival confirmed (scheduled 2027-01-01, checked in 2026-12-30).");
    expect(bookingDoc.save).toHaveBeenCalled();
    expect(statusCreateMock).toHaveBeenCalled();
  });

  it("renders early arrival confirmation and disables Check in before arrival date in BookingDetailActions", () => {
    const htmlBefore = renderToStaticMarkup(
      createElement(BookingDetailActions, {
        bookingId: "507f1f77bcf86cd799439011",
        status: "CONFIRMED",
        checkInDate: "2027-01-01",
        propertyToday: "2026-12-30",
        roomOptions: [],
        assignedRooms: [{ code: "L1", housekeepingStatus: "CLEAN" }],
        roomCount: 1,
        canHousekeepingOverride: false,
      }),
    );

    expect(htmlBefore).toContain("Confirm early arrival");
    expect(htmlBefore).toContain("disabled=\"\"");

    const htmlOnDay = renderToStaticMarkup(
      createElement(BookingDetailActions, {
        bookingId: "507f1f77bcf86cd799439011",
        status: "CONFIRMED",
        checkInDate: "2027-01-01",
        propertyToday: "2027-01-01",
        roomOptions: [],
        assignedRooms: [{ code: "L1", housekeepingStatus: "CLEAN" }],
        roomCount: 1,
        canHousekeepingOverride: false,
      }),
    );

    expect(htmlOnDay).not.toContain("Confirm early arrival");
  });
});
