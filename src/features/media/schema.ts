import { z } from "zod";
import { MEDIA_FOLDERS } from "@/config/media-folders";

export const mediaSignSchema = z.object({ folder: z.enum(MEDIA_FOLDERS) });

export const mediaRegisterSchema = z.object({
  publicId: z.string().trim().min(3).max(400),
  folder: z.enum(MEDIA_FOLDERS),
  originalFilename: z.string().trim().max(240).optional(),
  alt: z.string().trim().max(240).optional(),
  caption: z.string().trim().max(500).optional(),
  category: z.string().trim().max(80).optional(),
});

export const mediaListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  folder: z.string().trim().max(120).optional(),
  category: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(24),
});