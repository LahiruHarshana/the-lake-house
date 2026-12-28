import { z } from "zod";
import { SUPPORTED_CURRENCIES } from "@/lib/money";

const stayDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const objectId = z.string().min(1);

export const ratePlanInputSchema = z.object({
  code: z.string().trim().max(40).optional().default(""),
  name: z.string().trim().min(2).max(120),
  roomTypeId: objectId,
  description: z.string().trim().max(2000).optional().default(""),
  currency: z.enum(SUPPORTED_CURRENCIES).default("LKR"),
  nightlyAmountMinor: z.number().int().positive(),
  effectiveFrom: stayDate.nullable().optional(),
  effectiveTo: stayDate.nullable().optional(),
  active: z.boolean().optional().default(false),
});

export const seasonalRateInputSchema = z.object({
  ratePlanId: objectId,
  roomTypeId: objectId.nullable().optional(),
  name: z.string().trim().min(2).max(120),
  startsOn: stayDate,
  endsOn: stayDate,
  nightlyAmountMinor: z.number().int().positive(),
  priority: z.number().int().min(0).max(1000).default(0),
  active: z.boolean().optional().default(true),
});

export const rateOverrideInputSchema = z.object({
  roomTypeId: objectId,
  ratePlanId: objectId.nullable().optional(),
  night: stayDate,
  nightlyAmountMinor: z.number().int().positive(),
  reason: z.string().trim().max(500).optional().default(""),
  active: z.boolean().optional().default(true),
});

export const quotationPreviewSchema = z.object({
  checkIn: stayDate,
  checkOut: stayDate,
  rooms: z
    .array(z.object({ roomTypeId: objectId, quantity: z.number().int().min(1).max(6) }))
    .min(1),
  currency: z.enum(SUPPORTED_CURRENCIES).optional().default("LKR"),
});