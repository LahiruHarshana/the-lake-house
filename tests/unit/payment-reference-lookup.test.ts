import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  connectToDatabaseMock,
  findByIdMock,
  findOneMock,
  paymentFindMock,
  paymentCreateMock,
} = vi.hoisted(() => ({
  connectToDatabaseMock: vi.fn(),
  findByIdMock: vi.fn(),
  findOneMock: vi.fn(),
  paymentFindMock: vi.fn(),
  paymentCreateMock: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/server/db/mongoose", () => ({
  connectToDatabase: connectToDatabaseMock,
}));
vi.mock("@/server/models/hospitality", () => ({
  BookingModel: {
    findById: findByIdMock,
    findOne: findOneMock,
  },
  PaymentModel: {
    find: paymentFindMock,
    create: paymentCreateMock,
  },
}));

import { PaymentUserError, recordPayment, resolveBookingForPayment } from "@/server/services/payment-service";

describe("payment booking reference resolution", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("resolves a booking reference (case-insensitive) and records payment against its ObjectId", async () => {
    const bookingId = "507f1f77bcf86cd799439011";
    const bookingDoc = {
      _id: bookingId,
      reference: "LHK-20261230-C2RS",
      totalMinor: 72000,
      totalPaidMinor: 0,
      paymentStatus: "UNPAID",
      save: vi.fn(),
      toObject: () => ({ _id: bookingId, paymentStatus: "PARTIALLY_PAID" }),
    };

    findOneMock.mockResolvedValueOnce(bookingDoc);
    findByIdMock.mockResolvedValueOnce(bookingDoc);
    paymentCreateMock.mockResolvedValueOnce({
      toObject: () => ({
        _id: "507f1f77bcf86cd799439099",
        bookingId,
        amountMinor: 480,
        method: "CASH",
      }),
    });
    paymentFindMock.mockResolvedValueOnce([{ status: "PAID", amountMinor: 480 }]);

    const payment = await recordPayment({
      bookingId: "lhk-20261230-c2rs",
      amountMinor: 480,
      currency: "LKR",
      method: "CASH",
      receivedBy: "507f1f77bcf86cd799439001",
    });

    expect(findOneMock).toHaveBeenCalledWith({ reference: "LHK-20261230-C2RS" });
    expect(paymentCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        bookingId,
        amountMinor: 480,
        method: "CASH",
      }),
    );
    expect(payment.bookingId).toBe(bookingId);
    expect(bookingDoc.save).toHaveBeenCalled();
  });

  it("throws a plain-language PaymentUserError when no booking matches the reference", async () => {
    findOneMock.mockResolvedValueOnce(null);

    await expect(resolveBookingForPayment("LHK-00000000-XXXX")).rejects.toMatchObject({
      name: "PaymentUserError",
      message: "No booking was found for that reference or ID.",
      status: 404,
    });
  });

  it("throws PaymentUserError for empty input without calling Mongoose cast", async () => {
    await expect(resolveBookingForPayment("   ")).rejects.toBeInstanceOf(PaymentUserError);
    expect(findByIdMock).not.toHaveBeenCalled();
    expect(findOneMock).not.toHaveBeenCalled();
  });
});
