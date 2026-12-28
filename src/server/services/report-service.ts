import "server-only";

import { addCalendarDays, eachStayNight } from "@/lib/stay-dates";
import { connectToDatabase } from "@/server/db/mongoose";
import {
  AvailabilityBlockModel,
  BookingModel,
  PaymentModel,
  RoomModel,
  RoomNightInventoryModel,
} from "@/server/models/hospitality";
import { blockCoversNight } from "@/server/services/availability-block-service";

export async function bookingReport(input: { from: string; to: string; status?: string }) {
  await connectToDatabase();
  const filter: Record<string, unknown> = {
    createdAt: {
      $gte: new Date(`${input.from}T00:00:00.000Z`),
      $lte: new Date(`${input.to}T23:59:59.999Z`),
    },
  };
  if (input.status) filter.status = input.status;
  const bookings = await BookingModel.find(filter).lean();
  const byStatus = bookings.reduce<Record<string, number>>((acc, row) => {
    acc[row.status] = (acc[row.status] ?? 0) + 1;
    return acc;
  }, {});
  return { from: input.from, to: input.to, total: bookings.length, byStatus, bookings };
}

export async function occupancyReport(input: { from: string; to: string }) {
  await connectToDatabase();
  const nights = eachStayNight(input.from, addCalendarDays(input.to, 1));
  const roomCount = await RoomModel.countDocuments({ archivedAt: null, operationalStatus: "ACTIVE" });
  const availableRoomNights = roomCount * nights.length;
  const reserved = await RoomNightInventoryModel.countDocuments({ night: { $in: nights }, status: "RESERVED" });
  const blocks = await AvailabilityBlockModel.find();
  let blockedRoomNights = 0;
  for (const room of await RoomModel.find({ archivedAt: null }).lean()) {
    for (const night of nights) {
      if (blocks.some((block) => String(block.roomId) === String(room._id) && blockCoversNight(block, night))) {
        blockedRoomNights += 1;
      }
    }
  }
  const occupiedRoomNights = reserved;
  const denominator = availableRoomNights || 1;
  return {
    from: input.from,
    to: input.to,
    availableRoomNights,
    reservedRoomNights: reserved,
    occupiedRoomNights,
    blockedRoomNights,
    occupancyPercentage: Math.round((occupiedRoomNights / denominator) * 1000) / 10,
    note: "Pending requests are excluded. Denominator is active physical rooms × nights in range.",
  };
}

export async function paymentReport(input: { from: string; to: string }) {
  await connectToDatabase();
  const fromDate = new Date(`${input.from}T00:00:00.000Z`);
  const toDate = new Date(`${input.to}T23:59:59.999Z`);
  const rows = await PaymentModel.find({
    recordStatus: "ACTIVE",
    createdAt: { $gte: fromDate, $lte: toDate },
  }).lean();
  const gross = rows.filter((row) => row.status === "PAID" || row.status === "PARTIALLY_PAID").reduce((sum, row) => sum + row.amountMinor, 0);
  const refunds = rows.filter((row) => row.status === "REFUNDED" || row.status === "PARTIALLY_REFUNDED").reduce((sum, row) => sum + row.amountMinor, 0);
  const bookings = await BookingModel.find({ status: { $in: ["CONFIRMED", "CHECKED_IN", "CHECKED_OUT"] } }).lean();
  const outstanding = bookings.reduce((sum, row) => sum + Math.max(0, row.totalMinor - (row.totalPaidMinor ?? 0)), 0);
  return { from: input.from, to: input.to, grossMinor: gross, refundsMinor: refunds, netMinor: gross - refunds, outstandingMinor: outstanding };
}

export function toCsv(rows: Record<string, unknown>[]) {
  if (!rows.length) return "";
  const keys = Object.keys(rows[0]);
  const lines = [keys.join(",")];
  for (const row of rows) {
    lines.push(keys.map((key) => JSON.stringify(row[key] ?? "")).join(","));
  }
  return lines.join("\n");
}