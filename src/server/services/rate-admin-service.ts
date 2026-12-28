import "server-only";

import { connectToDatabase } from "@/server/db/mongoose";
import {
  RateOverrideModel,
  RatePlanModel,
  RoomTypeModel,
  SeasonalRateModel,
} from "@/server/models/hospitality";
import { buildQuotation } from "@/server/services/pricing-service";

function serialize<T extends { _id: unknown }>(doc: T) {
  return { ...doc, id: String(doc._id) };
}

export async function listRatePlans(includeArchived = false) {
  await connectToDatabase();
  const filter = includeArchived ? {} : { archivedAt: null };
  const items = await RatePlanModel.find(filter).sort({ active: -1, name: 1 }).lean();
  return items.map(serialize);
}

export async function createRatePlan(input: {
  code?: string;
  name: string;
  roomTypeId: string;
  description?: string;
  currency: string;
  nightlyAmountMinor: number;
  effectiveFrom?: string | null;
  effectiveTo?: string | null;
  active?: boolean;
  updatedBy?: string;
}) {
  await connectToDatabase();
  const roomType = await RoomTypeModel.findById(input.roomTypeId);
  if (!roomType) throw new Error("Room type not found.");
  const plan = await RatePlanModel.create({
    ...input,
    code: input.code?.toUpperCase() ?? "",
    updatedBy: input.updatedBy ?? null,
  });
  return serialize(plan.toObject());
}

export async function updateRatePlan(
  id: string,
  patch: Partial<{
    code: string;
    name: string;
    description: string;
    nightlyAmountMinor: number;
    effectiveFrom: string | null;
    effectiveTo: string | null;
    active: boolean;
  }>,
  updatedBy?: string,
) {
  await connectToDatabase();
  const plan = await RatePlanModel.findById(id);
  if (!plan || plan.archivedAt) throw new Error("Rate plan not found.");
  if (patch.code) plan.code = patch.code.toUpperCase();
  if (patch.name) plan.name = patch.name;
  if (patch.description !== undefined) plan.description = patch.description;
  if (patch.nightlyAmountMinor !== undefined) plan.nightlyAmountMinor = patch.nightlyAmountMinor;
  if (patch.effectiveFrom !== undefined) plan.effectiveFrom = patch.effectiveFrom;
  if (patch.effectiveTo !== undefined) plan.effectiveTo = patch.effectiveTo;
  if (patch.active !== undefined) plan.active = patch.active;
  if (updatedBy) plan.updatedBy = updatedBy as unknown as typeof plan.updatedBy;
  await plan.save();
  return serialize(plan.toObject());
}

export async function archiveRatePlan(id: string) {
  await connectToDatabase();
  const plan = await RatePlanModel.findById(id);
  if (!plan || plan.archivedAt) throw new Error("Rate plan not found.");
  plan.active = false;
  plan.archivedAt = new Date();
  await plan.save();
  return serialize(plan.toObject());
}

export async function listSeasonalRates(includeArchived = false) {
  await connectToDatabase();
  const filter = includeArchived ? {} : { archivedAt: null };
  return (await SeasonalRateModel.find(filter).sort({ priority: -1, startsOn: 1 }).lean()).map(serialize);
}

export async function createSeasonalRate(input: {
  ratePlanId: string;
  roomTypeId?: string | null;
  name: string;
  startsOn: string;
  endsOn: string;
  nightlyAmountMinor: number;
  priority?: number;
  active?: boolean;
}) {
  await connectToDatabase();
  if (input.endsOn <= input.startsOn) throw new Error("Season end must be after season start.");
  const season = await SeasonalRateModel.create(input);
  return serialize(season.toObject());
}

export async function updateSeasonalRate(
  id: string,
  patch: Partial<{
    name: string;
    startsOn: string;
    endsOn: string;
    nightlyAmountMinor: number;
    priority: number;
    active: boolean;
  }>,
) {
  await connectToDatabase();
  const season = await SeasonalRateModel.findById(id);
  if (!season || season.archivedAt) throw new Error("Seasonal rate not found.");
  Object.assign(season, patch);
  if (season.endsOn <= season.startsOn) throw new Error("Season end must be after season start.");
  await season.save();
  return serialize(season.toObject());
}

export async function archiveSeasonalRate(id: string) {
  await connectToDatabase();
  const season = await SeasonalRateModel.findById(id);
  if (!season || season.archivedAt) throw new Error("Seasonal rate not found.");
  season.active = false;
  season.archivedAt = new Date();
  await season.save();
  return serialize(season.toObject());
}

export async function listRateOverrides(includeArchived = false) {
  await connectToDatabase();
  const filter = includeArchived ? {} : { archivedAt: null };
  return (await RateOverrideModel.find(filter).sort({ night: -1 }).limit(500).lean()).map(serialize);
}

export async function createRateOverride(input: {
  roomTypeId: string;
  ratePlanId?: string | null;
  night: string;
  nightlyAmountMinor: number;
  reason?: string;
  active?: boolean;
  updatedBy?: string;
}) {
  await connectToDatabase();
  const override = await RateOverrideModel.create({
    ...input,
    updatedBy: input.updatedBy ?? null,
  });
  return serialize(override.toObject());
}

export async function updateRateOverride(
  id: string,
  patch: Partial<{ nightlyAmountMinor: number; reason: string; active: boolean }>,
  updatedBy?: string,
) {
  await connectToDatabase();
  const row = await RateOverrideModel.findById(id);
  if (!row || row.archivedAt) throw new Error("Rate override not found.");
  if (patch.nightlyAmountMinor !== undefined) row.nightlyAmountMinor = patch.nightlyAmountMinor;
  if (patch.reason !== undefined) row.reason = patch.reason;
  if (patch.active !== undefined) row.active = patch.active;
  if (updatedBy) row.updatedBy = updatedBy as unknown as typeof row.updatedBy;
  await row.save();
  return serialize(row.toObject());
}

export async function archiveRateOverride(id: string) {
  await connectToDatabase();
  const row = await RateOverrideModel.findById(id);
  if (!row || row.archivedAt) throw new Error("Rate override not found.");
  row.active = false;
  row.archivedAt = new Date();
  await row.save();
  return serialize(row.toObject());
}

export async function previewQuotation(input: {
  checkIn: string;
  checkOut: string;
  currency: string;
  rooms: { roomTypeId: string; quantity: number }[];
}) {
  return buildQuotation(input);
}