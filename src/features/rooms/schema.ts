import { z } from "zod";
import { publicationStatuses } from "@/server/models/enums";
import { slugify } from "@/lib/slug";

const objectId = z.string().regex(/^[a-f\d]{24}$/i).optional().nullable();

const moneyInput = z
  .object({
    amountMinor: z.number().int().min(0).nullable().optional(),
    currency: z.string().trim().length(3).optional(),
  })
  .nullable()
  .optional();

export const roomTypeInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .transform((value) => slugify(value))
    .optional(),
  shortDescription: z.string().trim().max(500).optional(),
  description: z.string().trim().max(12000).optional(),
  maxGuests: z.number().int().min(1).max(30).nullable().optional(),
  maxAdults: z.number().int().min(1).max(30).nullable().optional(),
  maxChildren: z.number().int().min(0).max(20).nullable().optional(),
  bedroomCount: z.number().int().min(0).max(20).nullable().optional(),
  bedConfigurations: z.array(z.string().trim().max(120)).max(12).optional(),
  bathroom: z.string().trim().max(200).optional(),
  bathroomCount: z.number().int().min(0).max(20).nullable().optional(),
  size: z.string().trim().max(80).optional(),
  sizeUnit: z.string().trim().max(20).optional(),
  viewType: z.string().trim().max(120).optional(),
  features: z.array(z.string().trim().max(120)).max(30).optional(),
  amenityIds: z.array(z.string().regex(/^[a-f\d]{24}$/i)).max(40).optional(),
  coverImageId: objectId,
  galleryImageIds: z.array(z.string().regex(/^[a-f\d]{24}$/i)).max(40).optional(),
  galleryItems: z
    .array(
      z.object({
        id: z.string().optional(),
        mediaId: z.string().regex(/^[a-f\d]{24}$/i),
        caption: z.string().trim().max(500).optional(),
        alt: z.string().trim().max(240).optional(),
        sortOrder: z.number().int().min(0).max(999).optional(),
      }),
    )
    .max(40)
    .optional(),
  videoId: objectId,
  baseRate: moneyInput,
  priceVisible: z.boolean().optional(),
  featured: z.boolean().optional(),
  publicationStatus: z.enum(publicationStatuses).optional(),
  seoTitle: z.string().trim().max(160).optional(),
  seoDescription: z.string().trim().max(320).optional(),
  seoImageId: objectId,
  sortOrder: z.number().int().min(0).max(999).optional(),
  revision: z.number().int().min(1).optional(),
});

export const roomTypeListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  status: z.enum(publicationStatuses).optional(),
  featured: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const physicalRoomInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  roomNumber: z.string().trim().max(40).optional(),
  code: z.string().trim().min(2).max(24).transform((v) => v.toUpperCase()),
  roomTypeId: z.string().regex(/^[a-f\d]{24}$/i),
  operationalStatus: z.enum(["ACTIVE", "MAINTENANCE", "OUT_OF_SERVICE", "INACTIVE"]).optional(),
  housekeepingStatus: z.enum(["CLEAN", "DIRTY", "INSPECTING"]).optional(),
  internalNotes: z.string().trim().max(4000).optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
});

export type RoomTypeInput = z.infer<typeof roomTypeInputSchema>;