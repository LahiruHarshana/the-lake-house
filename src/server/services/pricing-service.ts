import "server-only";

import { createHash } from "node:crypto";
import { eachStayNight } from "@/lib/stay-dates";
import { connectToDatabase } from "@/server/db/mongoose";
import {
  RateOverrideModel,
  RatePlanModel,
  RoomTypeModel,
  SeasonalRateModel,
} from "@/server/models/hospitality";

export class MissingApprovedRateError extends Error {
  constructor(roomTypeId: string) {
    super(`No approved nightly rate is configured for room type ${roomTypeId}.`);
    this.name = "MissingApprovedRateError";
  }
}

function isDateInRange(date: string, start: string, end: string) {
  return date >= start && date < end;
}

function quotationVersion(payload: unknown) {
  const hex = createHash("sha256").update(JSON.stringify(payload)).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

export type QuotationLine = {
  roomTypeId: string;
  quantity: number;
  nights: { night: string; amountMinor: number }[];
  subtotalMinor: number;
};

export type Quotation = {
  version: string;
  currency: string;
  checkIn: string;
  checkOut: string;
  nightCount: number;
  lines: QuotationLine[];
  accommodationSubtotalMinor: number;
  discountMinor: number;
  taxMinor: number;
  totalMinor: number;
};

type QuoteRequest = {
  checkIn: string;
  checkOut: string;
  currency: string;
  rooms: { roomTypeId: string; quantity: number }[];
};

export async function buildQuotation(input: QuoteRequest): Promise<Quotation> {
  await connectToDatabase();
  const nights = eachStayNight(input.checkIn, input.checkOut);
  const roomTypeIds = input.rooms.map((line) => line.roomTypeId);
  const roomTypes = await RoomTypeModel.find({ _id: { $in: roomTypeIds } }).lean();
  const publishedIds = new Set(
    roomTypes.filter((rt) => rt.publicationStatus === "PUBLISHED").map((rt) => String(rt._id)),
  );

  const [ratePlans, seasonalRates, overrides] = await Promise.all([
    RatePlanModel.find({
      roomTypeId: { $in: roomTypeIds },
      active: true,
      archivedAt: null,
      currency: input.currency,
    }).lean(),
    SeasonalRateModel.find({
      active: true,
      archivedAt: null,
      $or: [{ roomTypeId: { $in: roomTypeIds } }, { roomTypeId: null }],
    }).lean(),
    RateOverrideModel.find({
      roomTypeId: { $in: roomTypeIds },
      night: { $in: nights },
      active: true,
      archivedAt: null,
    }).lean(),
  ]);

  const planByRoomType = new Map(ratePlans.map((plan) => [String(plan.roomTypeId), plan]));
  const lines: QuotationLine[] = [];

  for (const room of input.rooms) {
    if (!publishedIds.has(room.roomTypeId)) {
      throw new Error("Selected room type is not available for booking.");
    }
    const nightlyBreakdown: { night: string; amountMinor: number }[] = [];
    for (const night of nights) {
      const override = overrides
        .filter((row) => String(row.roomTypeId) === room.roomTypeId && row.night === night)
        .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))[0];
      if (override) {
        nightlyBreakdown.push({ night, amountMinor: override.nightlyAmountMinor });
        continue;
      }
      const applicableSeasonal = seasonalRates
        .filter((season) => {
          const typeMatch =
            !season.roomTypeId || String(season.roomTypeId) === room.roomTypeId;
          return typeMatch && isDateInRange(night, season.startsOn, season.endsOn);
        })
        .sort((a, b) => b.priority - a.priority);
      if (applicableSeasonal.length > 1 && applicableSeasonal[0].priority === applicableSeasonal[1].priority) {
        throw new Error("Ambiguous seasonal rate configuration for selected dates.");
      }
      if (applicableSeasonal[0]) {
        nightlyBreakdown.push({ night, amountMinor: applicableSeasonal[0].nightlyAmountMinor });
        continue;
      }
      const plan = planByRoomType.get(room.roomTypeId);
      if (!plan) {
        throw new MissingApprovedRateError(room.roomTypeId);
      }
      nightlyBreakdown.push({ night, amountMinor: plan.nightlyAmountMinor });
    }
    const perRoomSubtotal = nightlyBreakdown.reduce((sum, row) => sum + row.amountMinor, 0);
    lines.push({
      roomTypeId: room.roomTypeId,
      quantity: room.quantity,
      nights: nightlyBreakdown,
      subtotalMinor: perRoomSubtotal * room.quantity,
    });
  }

  const accommodationSubtotalMinor = lines.reduce((sum, line) => sum + line.subtotalMinor, 0);
  const quotation = {
    currency: input.currency,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    nightCount: nights.length,
    lines,
    accommodationSubtotalMinor,
    discountMinor: 0,
    taxMinor: 0,
    totalMinor: accommodationSubtotalMinor,
  };
  return {
    version: quotationVersion(quotation),
    ...quotation,
  };
}