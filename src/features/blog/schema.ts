import { z } from "zod";
import { isSafeHref } from "@/lib/slug";

export const blogBlockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("paragraph"),
    text: z.string().trim().min(1).max(8000),
  }),
  z.object({
    type: z.literal("heading"),
    level: z.union([z.literal(2), z.literal(3)]).default(2),
    text: z.string().trim().min(1).max(240),
  }),
  z.object({
    type: z.literal("quote"),
    text: z.string().trim().min(1).max(2000),
    attribution: z.string().trim().max(160).optional(),
  }),
  z.object({
    type: z.literal("list"),
    items: z.array(z.string().trim().min(1).max(500)).min(1).max(30),
  }),
  z.object({
    type: z.literal("link"),
    label: z.string().trim().min(1).max(120),
    href: z
      .string()
      .trim()
      .max(300)
      .refine((value) => isSafeHref(value), "Unsafe link destination."),
  }),
  z.object({
    type: z.literal("image"),
    mediaId: z.string().trim().min(1),
    caption: z.string().trim().max(300).optional(),
  }),
]);

export type BlogBlock = z.infer<typeof blogBlockSchema>;

export const blogPostInputSchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(140).optional(),
  excerpt: z.string().trim().max(600).default(""),
  body: z.string().trim().max(30000).default(""),
  blocks: z.array(blogBlockSchema).max(60).optional(),
  category: z.string().trim().max(80).default("Journal"),
  tags: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  authorName: z.string().trim().max(120).default("The Lake House Koggala"),
  coverImageId: z.string().trim().nullable().optional(),
  galleryImageIds: z.array(z.string().trim()).max(20).optional(),
  seoImageId: z.string().trim().nullable().optional(),
  seoTitle: z.string().trim().max(160).default(""),
  seoDescription: z.string().trim().max(320).default(""),
});

export type BlogPostInput = z.infer<typeof blogPostInputSchema>;

/**
 * Strips raw HTML tags and unsafe patterns from plain-text body strings
 * so journal copy can never execute injected scripts or event handlers.
 */
export function sanitizePlainJournalText(value: string): string {
  return value
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]+>/g, "")
    .replace(/javascript:/gi, "")
    .trim();
}

export function bodyToSafeParagraphs(body: string, blocks?: BlogBlock[]): BlogBlock[] {
  if (blocks && blocks.length > 0) {
    return blocks.map((block) => {
      if (block.type === "paragraph") {
        return { type: "paragraph", text: sanitizePlainJournalText(block.text) };
      }
      if (block.type === "heading") {
        return { type: "heading", level: block.level, text: sanitizePlainJournalText(block.text) };
      }
      if (block.type === "quote") {
        return {
          type: "quote",
          text: sanitizePlainJournalText(block.text),
          attribution: block.attribution ? sanitizePlainJournalText(block.attribution) : undefined,
        };
      }
      if (block.type === "list") {
        return { type: "list", items: block.items.map(sanitizePlainJournalText).filter(Boolean) };
      }
      return block;
    });
  }
  return body
    .split(/\n{2,}/)
    .map((p) => sanitizePlainJournalText(p))
    .filter(Boolean)
    .map((text) => ({ type: "paragraph" as const, text }));
}
