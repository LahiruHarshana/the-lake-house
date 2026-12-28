import { z } from "zod";
import { amenityScopes, publicationStatuses } from "@/server/models/enums";
import { slugify } from "@/lib/slug";

export const amenityInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .max(80)
    .transform((value) => slugify(value))
    .optional(),
  description: z.string().trim().max(2000).optional(),
  iconKey: z.string().trim().max(60).optional(),
  category: z.string().trim().max(80).optional(),
  scope: z.enum(amenityScopes).optional(),
  active: z.boolean().optional(),
  publicationStatus: z.enum(publicationStatuses).optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
});