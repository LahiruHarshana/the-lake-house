import "server-only";
import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { connection } from "next/server";
import { isDatabaseConfigured } from "@/config/env";
import {
  blogPostInputSchema,
  bodyToSafeParagraphs,
  sanitizePlainJournalText,
  type BlogBlock,
  type BlogPostInput,
} from "@/features/blog/schema";
import { slugify } from "@/lib/slug";
import { logger } from "@/lib/logger";
import { connectToDatabase } from "@/server/db/mongoose";
import { BlogPostModel } from "@/server/models";
import {
  blogCoverRef,
  blogGalleryRef,
  blogSeoRef,
  syncEntityMediaReferences,
} from "@/server/services/media-reference-service";
import { PUBLIC_CONTENT_TAG, resolveMediaAssetsMap } from "@/server/services/public-content-service";

export type BlogSnapshot = {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  blocks: BlogBlock[];
  category: string;
  tags: string[];
  authorName: string;
  coverImageId: string | null;
  galleryImageIds: string[];
  seoImageId: string | null;
  seoTitle: string;
  seoDescription: string;
};

export type PublicBlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  blocks: BlogBlock[];
  category: string;
  tags: string[];
  authorName: string;
  publishedAt: string | null;
  coverImage: { url: string; alt: string } | null;
  inlineImages: Record<string, { url: string; alt: string }>;
  seoTitle: string;
  seoDescription: string;
};

function buildSnapshot(input: BlogPostInput, resolvedSlug: string): BlogSnapshot {
  const cleanBody = sanitizePlainJournalText(input.body);
  const safeBlocks = bodyToSafeParagraphs(cleanBody, input.blocks);
  return {
    title: sanitizePlainJournalText(input.title),
    slug: resolvedSlug,
    excerpt: sanitizePlainJournalText(input.excerpt),
    body: cleanBody,
    blocks: safeBlocks,
    category: sanitizePlainJournalText(input.category || "Journal"),
    tags: input.tags.map(sanitizePlainJournalText).filter(Boolean),
    authorName: sanitizePlainJournalText(input.authorName || "The Lake House Koggala"),
    coverImageId: input.coverImageId ?? null,
    galleryImageIds: input.galleryImageIds ?? [],
    seoImageId: input.seoImageId ?? null,
    seoTitle: sanitizePlainJournalText(input.seoTitle),
    seoDescription: sanitizePlainJournalText(input.seoDescription),
  };
}

function serializeAdminBlog(doc: Record<string, unknown>) {
  const draft = (doc.draftSnapshot as Partial<BlogSnapshot> | null) ?? {};
  return {
    id: String(doc._id),
    title: String(draft.title ?? doc.title ?? ""),
    slug: String(draft.slug ?? doc.slug ?? ""),
    excerpt: String(draft.excerpt ?? doc.excerpt ?? ""),
    body: String(draft.body ?? doc.body ?? ""),
    blocks: Array.isArray(draft.blocks) ? draft.blocks : ((doc.blocks as BlogBlock[]) ?? []),
    category: String(draft.category ?? doc.category ?? "Journal"),
    tags: Array.isArray(draft.tags) ? draft.tags : ((doc.tags as string[]) ?? []),
    authorName: String(draft.authorName ?? doc.authorName ?? "The Lake House Koggala"),
    coverImageId: (draft.coverImageId ?? (doc.coverImageId ? String(doc.coverImageId) : null)) as string | null,
    galleryImageIds: Array.isArray(draft.galleryImageIds)
      ? draft.galleryImageIds
      : ((doc.galleryImageIds as unknown[]) ?? []).map(String),
    seoImageId: (draft.seoImageId ?? (doc.seoImageId ? String(doc.seoImageId) : null)) as string | null,
    seoTitle: String(draft.seoTitle ?? doc.seoTitle ?? ""),
    seoDescription: String(draft.seoDescription ?? doc.seoDescription ?? ""),
    publicationStatus: String(doc.publicationStatus ?? "DRAFT"),
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt as Date).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt as Date).toISOString() : null,
  };
}

async function syncBlogMedia(id: string, beforeIds: unknown[], snapshot: BlogSnapshot) {
  const afterEntries: Array<{ mediaId: unknown; ref: string }> = [];
  if (snapshot.coverImageId) afterEntries.push({ mediaId: snapshot.coverImageId, ref: blogCoverRef(id) });
  if (snapshot.seoImageId) afterEntries.push({ mediaId: snapshot.seoImageId, ref: blogSeoRef(id) });
  for (const mediaId of snapshot.galleryImageIds) {
    afterEntries.push({ mediaId, ref: blogGalleryRef(id) });
  }
  for (const block of snapshot.blocks) {
    if (block.type === "image") {
      afterEntries.push({ mediaId: block.mediaId, ref: blogGalleryRef(id) });
    }
  }
  await syncEntityMediaReferences(beforeIds, afterEntries, `blog:${id}:`);
}

function collectDocMediaIds(doc: Record<string, unknown>): unknown[] {
  const draft = (doc.draftSnapshot as Partial<BlogSnapshot> | null) ?? {};
  const pub = (doc.publishedSnapshot as Partial<BlogSnapshot> | null) ?? {};
  return [
    doc.coverImageId,
    doc.seoImageId,
    ...((doc.galleryImageIds as unknown[]) ?? []),
    draft.coverImageId,
    draft.seoImageId,
    ...(draft.galleryImageIds ?? []),
    pub.coverImageId,
    pub.seoImageId,
    ...(pub.galleryImageIds ?? []),
  ];
}

export async function listAdminBlogPosts() {
  await connectToDatabase();
  const rows = await BlogPostModel.find({ archivedAt: null }).sort({ updatedAt: -1 }).lean();
  return rows.map((row) => serializeAdminBlog(row as unknown as Record<string, unknown>));
}

export async function getAdminBlogPostById(id: string) {
  await connectToDatabase();
  const row = await BlogPostModel.findById(id).lean();
  if (!row) return null;
  return serializeAdminBlog(row as unknown as Record<string, unknown>);
}

export async function createBlogPost(rawInput: unknown, actorId: string) {
  const parsed = blogPostInputSchema.safeParse(rawInput);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid blog post input.");
  await connectToDatabase();
  const resolvedSlug = slugify(parsed.data.slug || parsed.data.title);
  if (!resolvedSlug) throw new Error("A valid slug is required.");
  const snapshot = buildSnapshot(parsed.data, resolvedSlug);

  const created = await BlogPostModel.create({
    title: snapshot.title,
    slug: resolvedSlug,
    excerpt: snapshot.excerpt,
    body: snapshot.body,
    blocks: snapshot.blocks,
    category: snapshot.category,
    tags: snapshot.tags,
    authorName: snapshot.authorName,
    coverImageId: snapshot.coverImageId,
    galleryImageIds: snapshot.galleryImageIds,
    seoImageId: snapshot.seoImageId,
    seoTitle: snapshot.seoTitle,
    seoDescription: snapshot.seoDescription,
    publicationStatus: "DRAFT",
    draftSnapshot: snapshot,
    updatedBy: actorId,
  });

  await syncBlogMedia(String(created._id), [], snapshot);
  return serializeAdminBlog(created.toObject() as unknown as Record<string, unknown>);
}

export async function updateBlogPostDraft(id: string, rawInput: unknown, actorId: string) {
  const parsed = blogPostInputSchema.safeParse(rawInput);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid blog post input.");
  await connectToDatabase();
  const doc = await BlogPostModel.findById(id);
  if (!doc) return null;
  const beforeIds = collectDocMediaIds(doc.toObject() as unknown as Record<string, unknown>);
  const resolvedSlug = slugify(parsed.data.slug || doc.slug || parsed.data.title);
  const snapshot = buildSnapshot(parsed.data, resolvedSlug);

  doc.draftSnapshot = snapshot;
  if (doc.publicationStatus !== "PUBLISHED") {
    doc.title = snapshot.title;
    doc.slug = resolvedSlug;
    doc.excerpt = snapshot.excerpt;
    doc.body = snapshot.body;
    doc.blocks = snapshot.blocks;
    doc.category = snapshot.category;
    doc.tags = snapshot.tags;
    doc.authorName = snapshot.authorName;
    doc.coverImageId = snapshot.coverImageId as unknown as typeof doc.coverImageId;
    doc.galleryImageIds = snapshot.galleryImageIds as unknown as typeof doc.galleryImageIds;
    doc.seoImageId = snapshot.seoImageId as unknown as typeof doc.seoImageId;
    doc.seoTitle = snapshot.seoTitle;
    doc.seoDescription = snapshot.seoDescription;
  }
  doc.updatedBy = actorId as unknown as typeof doc.updatedBy;
  await doc.save();

  await syncBlogMedia(String(doc._id), beforeIds, snapshot);
  return serializeAdminBlog(doc.toObject() as unknown as Record<string, unknown>);
}

export async function publishBlogPost(id: string, actorId: string) {
  await connectToDatabase();
  const doc = await BlogPostModel.findById(id);
  if (!doc) return null;
  const draft = (doc.draftSnapshot as BlogSnapshot | null) ?? buildSnapshot(
    {
      title: doc.title,
      slug: doc.slug,
      excerpt: doc.excerpt ?? "",
      body: doc.body ?? "",
      blocks: (doc.blocks as BlogBlock[]) ?? [],
      category: doc.category ?? "Journal",
      tags: doc.tags ?? [],
      authorName: doc.authorName ?? "The Lake House Koggala",
      coverImageId: doc.coverImageId ? String(doc.coverImageId) : null,
      galleryImageIds: (doc.galleryImageIds ?? []).map(String),
      seoImageId: doc.seoImageId ? String(doc.seoImageId) : null,
      seoTitle: doc.seoTitle ?? "",
      seoDescription: doc.seoDescription ?? "",
    },
    doc.slug,
  );
  doc.title = draft.title;
  doc.slug = draft.slug;
  doc.excerpt = draft.excerpt;
  doc.body = draft.body;
  doc.blocks = draft.blocks;
  doc.category = draft.category;
  doc.tags = draft.tags;
  doc.authorName = draft.authorName;
  doc.coverImageId = draft.coverImageId as unknown as typeof doc.coverImageId;
  doc.galleryImageIds = draft.galleryImageIds as unknown as typeof doc.galleryImageIds;
  doc.seoImageId = draft.seoImageId as unknown as typeof doc.seoImageId;
  doc.seoTitle = draft.seoTitle;
  doc.seoDescription = draft.seoDescription;
  doc.publishedSnapshot = draft;
  doc.publicationStatus = "PUBLISHED";
  doc.publishedAt = doc.publishedAt ?? new Date();
  doc.updatedBy = actorId as unknown as typeof doc.updatedBy;
  await doc.save();

  revalidateTag(PUBLIC_CONTENT_TAG, "max");
  revalidatePath("/blog");
  revalidatePath(`/blog/${doc.slug}`);
  revalidatePath("/sitemap.xml");
  return serializeAdminBlog(doc.toObject() as unknown as Record<string, unknown>);
}

export async function unpublishBlogPost(id: string, actorId: string) {
  await connectToDatabase();
  const doc = await BlogPostModel.findById(id);
  if (!doc) return null;
  doc.publicationStatus = "DRAFT";
  doc.updatedBy = actorId as unknown as typeof doc.updatedBy;
  await doc.save();

  revalidateTag(PUBLIC_CONTENT_TAG, "max");
  revalidatePath("/blog");
  revalidatePath(`/blog/${doc.slug}`);
  revalidatePath("/sitemap.xml");
  return serializeAdminBlog(doc.toObject() as unknown as Record<string, unknown>);
}

export async function archiveBlogPost(id: string, actorId: string) {
  await connectToDatabase();
  const doc = await BlogPostModel.findById(id);
  if (!doc) return null;
  doc.publicationStatus = "ARCHIVED";
  doc.archivedAt = new Date();
  doc.updatedBy = actorId as unknown as typeof doc.updatedBy;
  await doc.save();

  revalidateTag(PUBLIC_CONTENT_TAG, "max");
  revalidatePath("/blog");
  revalidatePath(`/blog/${doc.slug}`);
  revalidatePath("/sitemap.xml");
  return true;
}

export const listPublishedBlogPosts = cache(async (): Promise<PublicBlogPost[]> => {
  if (!isDatabaseConfigured()) return [];
  try {
    await connection();
    await connectToDatabase();
    const rows = await BlogPostModel.find({
      publicationStatus: "PUBLISHED",
      archivedAt: null,
    })
      .sort({ publishedAt: -1, updatedAt: -1 })
      .lean();

    const mediaIds: Array<string | null | undefined> = [];
    for (const row of rows) {
      const snap = (row.publishedSnapshot as Partial<BlogSnapshot> | null) ?? {};
      mediaIds.push(snap.coverImageId ?? (row.coverImageId ? String(row.coverImageId) : null));
    }
    const mediaMap = await resolveMediaAssetsMap(mediaIds);

    return rows.map((row) => {
      const snap = (row.publishedSnapshot as Partial<BlogSnapshot> | null) ?? {};
      const coverId = snap.coverImageId ?? (row.coverImageId ? String(row.coverImageId) : null);
      const cover = coverId ? mediaMap.get(coverId) : undefined;
      const body = String(snap.body ?? row.body ?? "");
      const blocks = Array.isArray(snap.blocks) && snap.blocks.length > 0
        ? snap.blocks
        : bodyToSafeParagraphs(body, (row.blocks as BlogBlock[]) ?? []);

      return {
        id: String(row._id),
        title: String(snap.title ?? row.title),
        slug: String(snap.slug ?? row.slug),
        excerpt: String(snap.excerpt ?? row.excerpt ?? ""),
        body,
        blocks,
        category: String(snap.category ?? row.category ?? "Journal"),
        tags: Array.isArray(snap.tags) ? snap.tags : (row.tags ?? []),
        authorName: String(snap.authorName ?? row.authorName ?? "The Lake House Koggala"),
        publishedAt: row.publishedAt ? new Date(row.publishedAt).toISOString() : null,
        coverImage: cover ? { url: cover.url, alt: cover.alt || String(snap.title ?? row.title) } : null,
        inlineImages: {},
        seoTitle: String(snap.seoTitle ?? row.seoTitle ?? ""),
        seoDescription: String(snap.seoDescription ?? row.seoDescription ?? ""),
      };
    });
  } catch (error) {
    unstable_rethrow(error);
    logger.warn("Failed to list published blog posts.", {
      message: error instanceof Error ? error.message : "unknown",
    });
    return [];
  }
});

export const getPublishedBlogPostBySlug = cache(async (slug: string): Promise<PublicBlogPost | null> => {
  if (!isDatabaseConfigured()) return null;
  try {
    await connection();
    await connectToDatabase();
    const row = await BlogPostModel.findOne({
      slug,
      publicationStatus: "PUBLISHED",
      archivedAt: null,
    }).lean();
    if (!row) return null;

    const snap = (row.publishedSnapshot as Partial<BlogSnapshot> | null) ?? {};
    const body = String(snap.body ?? row.body ?? "");
    const blocks = Array.isArray(snap.blocks) && snap.blocks.length > 0
      ? snap.blocks
      : bodyToSafeParagraphs(body, (row.blocks as BlogBlock[]) ?? []);
    const coverId = snap.coverImageId ?? (row.coverImageId ? String(row.coverImageId) : null);
    const blockImageIds = blocks
      .filter((b): b is Extract<BlogBlock, { type: "image" }> => b.type === "image")
      .map((b) => b.mediaId);
    const mediaMap = await resolveMediaAssetsMap([coverId, ...blockImageIds]);
    const cover = coverId ? mediaMap.get(coverId) : undefined;

    const inlineImages: Record<string, { url: string; alt: string }> = {};
    for (const id of blockImageIds) {
      const asset = mediaMap.get(id);
      if (asset) inlineImages[id] = { url: asset.url, alt: asset.alt || "" };
    }

    return {
      id: String(row._id),
      title: String(snap.title ?? row.title),
      slug: String(snap.slug ?? row.slug),
      excerpt: String(snap.excerpt ?? row.excerpt ?? ""),
      body,
      blocks,
      category: String(snap.category ?? row.category ?? "Journal"),
      tags: Array.isArray(snap.tags) ? snap.tags : (row.tags ?? []),
      authorName: String(snap.authorName ?? row.authorName ?? "The Lake House Koggala"),
      publishedAt: row.publishedAt ? new Date(row.publishedAt).toISOString() : null,
      coverImage: cover ? { url: cover.url, alt: cover.alt || String(snap.title ?? row.title) } : null,
      inlineImages,
      seoTitle: String(snap.seoTitle ?? row.seoTitle ?? ""),
      seoDescription: String(snap.seoDescription ?? row.seoDescription ?? ""),
    };
  } catch (error) {
    unstable_rethrow(error);
    logger.warn("Failed to load published blog post.", {
      slug,
      message: error instanceof Error ? error.message : "unknown",
    });
    return null;
  }
});
