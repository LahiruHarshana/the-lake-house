import { z } from "zod";

const ctaSchema = z
  .object({
    label: z.string().trim().max(80).optional(),
    href: z.string().trim().max(300).optional(),
  })
  .optional();

export const cmsSectionItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().max(240).optional(),
  subtitle: z.string().trim().max(240).optional(),
  description: z.string().trim().max(4000).optional(),
  badge: z.string().trim().max(80).optional(),
  href: z.string().trim().max(300).optional(),
  mediaId: z.string().trim().optional(),
  visible: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(999).optional(),
});

const baseSection = z.object({
  key: z.string().trim().min(1).max(80),
  type: z.enum([
    "INTRODUCTION",
    "EDITORIAL_SPLIT",
    "PROPERTY_HIGHLIGHTS",
    "FEATURED_ROOMS",
    "MEDIA_SHOWCASE",
    "ABOUT_PREVIEW",
    "EXPERIENCE_GRID",
    "DINING_PREVIEW",
    "AMENITIES",
    "GALLERY",
    "LOCATION",
    "BOOKING_CTA",
    "TEXT_CONTENT",
  ]),
  visible: z.boolean().default(true),
  eyebrow: z.string().trim().max(120).optional(),
  heading: z.string().trim().max(240).optional(),
  emphasis: z.string().trim().max(120).optional(),
  description: z.string().trim().max(8000).optional(),
  caption: z.string().trim().max(300).optional(),
  primaryCta: ctaSchema,
  secondaryCta: ctaSchema,
  mediaId: z.string().trim().optional(),
  variant: z.string().trim().max(40).optional(),
  sortOrder: z.number().int().min(0).max(999).optional(),
  items: z.array(cmsSectionItemSchema).max(60).optional(),
});

export const cmsSectionSchema = baseSection;
export const cmsSectionsSchema = z.array(cmsSectionSchema).max(40);

export type CmsSectionItemInput = z.infer<typeof cmsSectionItemSchema>;
export type CmsSectionInput = z.infer<typeof cmsSectionSchema>;