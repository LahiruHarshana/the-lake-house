import { connection } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api";
import { auditAdminAction, withAdminMutation, withAdminRead } from "@/lib/admin-route";
import { getBookingSettings } from "@/server/services/booking-settings-service";
import { listPayments, PaymentUserError, recordPayment, reversePayment } from "@/server/services/payment-service";
import { queueBookingNotifications } from "@/server/services/booking-email-service";
import { BookingModel } from "@/server/models/hospitality";
import { recordedPaymentMethods } from "@/server/models/enums";
import type { SupportedCurrency } from "@/lib/money";

const recordSchema = z.object({
  bookingId: z.string().min(1),
  amountMinor: z.number().int().positive(),
  method: z.enum(recordedPaymentMethods),
  providerReference: z.string().optional(),
  note: z.string().optional(),
});

const reverseSchema = z.object({
  paymentId: z.string().min(1),
  amountMinor: z.number().int().positive(),
  reason: z.string().min(3).max(2000),
});

export async function GET(request: Request) {
  await connection();
  const bookingId = new URL(request.url).searchParams.get("bookingId") ?? undefined;
  return withAdminRead("payments.read", async () => apiSuccess(await listPayments({ bookingId })));
}

export async function POST(request: Request) {
  await connection();
  const body = await request.json().catch(() => null);
  if (body?.action === "reverse") {
    const parsed = reverseSchema.safeParse(body);
    if (!parsed.success) return apiError(400, "invalid_request", "Invalid reversal.");
    return withAdminMutation(request, "payments.reverse", async ({ user, ip }) => {
      try {
        const row = await reversePayment({ ...parsed.data, receivedBy: user.id });
        await auditAdminAction({ actorId: user.id, action: "payment.reverse", entityType: "Payment", entityId: String(row._id), ip });
        return apiSuccess(row);
      } catch (error) {
        if (error instanceof PaymentUserError) {
          return apiError(error.status, error.code, error.message);
        }
        return apiError(400, "payment_reverse_failed", "Payment reversal could not be recorded.");
      }
    });
  }
  const parsed = recordSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(400, "invalid_request", "Please enter a valid booking reference, positive amount, and payment method.");
  }
  return withAdminMutation(request, "payments.record", async ({ user, ip }) => {
    try {
      const settings = await getBookingSettings();
      const payment = await recordPayment({ ...parsed.data, currency: settings.currency, receivedBy: user.id });
      const booking = await BookingModel.findById(payment.bookingId);
      if (booking) {
        await queueBookingNotifications("payment_acknowledgement_guest", {
          id: String(booking._id),
          reference: booking.reference,
          guestName: booking.guestName,
          guestEmail: booking.guestEmail,
          checkIn: booking.checkIn,
          checkOut: booking.checkOut,
          adults: booking.adults,
          children: booking.children,
          totalMinor: parsed.data.amountMinor,
          currency: booking.currency as SupportedCurrency,
          checkInTime: settings.checkInTime,
          checkOutTime: settings.checkOutTime,
        });
      }
      await auditAdminAction({ actorId: user.id, action: "payment.record", entityType: "Payment", entityId: String(payment._id), ip });
      return apiSuccess(payment, 201);
    } catch (error) {
      if (error instanceof PaymentUserError) {
        return apiError(error.status, error.code, error.message);
      }
      return apiError(400, "payment_record_failed", "Payment could not be recorded. Please check the booking reference and try again.");
    }
  });
}