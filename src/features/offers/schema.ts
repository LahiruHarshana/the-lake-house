import { z } from "zod";
import { isSafeHref } from "@/lib/slug";

const dateField = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format.")
  .nullable()
  .optional()
  .or(z.literal("").transform(() => null));

export const offerInputSchema = z
  .object({
    title: z.string().trim().min(2).max(160),
    slug: z.string().trim().min(2).max(140).optional(),
    summary: z.string().trim().max(600).default(""),
    description: z.string().trim().max(6000).default(""),
    terms: z.string().trim().max(3000).default(""),
    ctaLabel: z.string().trim().max(80).default("Enquire for Offer"),
    ctaHref: z
      .string()
      .trim()
      .max(300)
      .default("/booking")
      .refine((value) => !value || isSafeHref(value), "Unsafe CTA destination."),
    coverImageId: z.string().trim().nullable().optional(),
    startsOn: dateField,
    endsOn: dateField,
    sortOrder: z.number().int().min(0).max(999).default(0),
    seoTitle: z.string().trim().max(160).default(""),
    seoDescription: z.string().trim().max(320).default(""),
  })
  .refine(
    (data) => !(data.startsOn && data.endsOn && data.endsOn < data.startsOn),
    { message: "End date must be on or after start date.", path: ["endsOn"] },
  );

export type OfferInput = z.infer<typeof offerInputSchema>;
