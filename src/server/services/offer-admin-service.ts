import "server-only";
import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { connection } from "next/server";
import { isDatabaseConfigured } from "@/config/env";
import { offerInputSchema, type OfferInput } from "@/features/offers/schema";
import { getColomboDateKey, isOfferEligible } from "@/lib/offer-eligibility";
import { logger } from "@/lib/logger";
import { slugify } from "@/lib/slug";
import { connectToDatabase } from "@/server/db/mongoose";
import { OfferModel } from "@/server/models";
import { offerCoverRef, syncEntityMediaReferences } from "@/server/services/media-reference-service";
import { PUBLIC_CONTENT_TAG, resolveMediaAssetsMap } from "@/server/services/public-content-service";

export type OfferSnapshot = {
  title: string;
  slug: string;
  summary: string;
  description: string;
  terms: string;
  ctaLabel: string;
  ctaHref: string;
  coverImageId: string | null;
  startsOn: string | null;
  endsOn: string | null;
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
};

export type PublicOffer = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  terms: string;
  ctaLabel: string;
  ctaHref: string;
  startsOn: string | null;
  endsOn: string | null;
  coverImage: { url: string; alt: string } | null;
};

function buildSnapshot(input: OfferInput, resolvedSlug: string): OfferSnapshot {
  return {
    title: input.title,
    slug: resolvedSlug,
    summary: input.summary,
    description: input.description,
    terms: input.terms,
    ctaLabel: input.ctaLabel || "Enquire for Offer",
    ctaHref: input.ctaHref || "/booking",
    coverImageId: input.coverImageId ?? null,
    startsOn: input.startsOn ?? null,
    endsOn: input.endsOn ?? null,
    sortOrder: input.sortOrder ?? 0,
    seoTitle: input.seoTitle,
    seoDescription: input.seoDescription,
  };
}

function serializeAdminOffer(doc: Record<string, unknown>) {
  const draft = (doc.draftSnapshot as Partial<OfferSnapshot> | null) ?? {};
  return {
    id: String(doc._id),
    title: String(draft.title ?? doc.title ?? ""),
    slug: String(draft.slug ?? doc.slug ?? ""),
    summary: String(draft.summary ?? doc.summary ?? ""),
    description: String(draft.description ?? doc.description ?? ""),
    terms: String(draft.terms ?? doc.terms ?? ""),
    ctaLabel: String(draft.ctaLabel ?? doc.ctaLabel ?? "Enquire for Offer"),
    ctaHref: String(draft.ctaHref ?? doc.ctaHref ?? "/booking"),
    coverImageId: (draft.coverImageId ?? (doc.coverImageId ? String(doc.coverImageId) : null)) as string | null,
    startsOn: (draft.startsOn ?? doc.startsOn ?? null) as string | null,
    endsOn: (draft.endsOn ?? doc.endsOn ?? null) as string | null,
    sortOrder: Number(draft.sortOrder ?? doc.sortOrder ?? 0),
    seoTitle: String(draft.seoTitle ?? doc.seoTitle ?? ""),
    seoDescription: String(draft.seoDescription ?? doc.seoDescription ?? ""),
    publicationStatus: String(doc.publicationStatus ?? "DRAFT"),
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt as Date).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt as Date).toISOString() : null,
  };
}

async function syncOfferMedia(id: string, beforeIds: unknown[], snapshot: OfferSnapshot) {
  const afterEntries: Array<{ mediaId: unknown; ref: string }> = [];
  if (snapshot.coverImageId) afterEntries.push({ mediaId: snapshot.coverImageId, ref: offerCoverRef(id) });
  await syncEntityMediaReferences(beforeIds, afterEntries, `offer:${id}:`);
}

export async function listAdminOffers() {
  await connectToDatabase();
  const rows = await OfferModel.find({ archivedAt: null }).sort({ sortOrder: 1, updatedAt: -1 }).lean();
  return rows.map((row) => serializeAdminOffer(row as unknown as Record<string, unknown>));
}

export async function getAdminOfferById(id: string) {
  await connectToDatabase();
  const row = await OfferModel.findById(id).lean();
  if (!row) return null;
  return serializeAdminOffer(row as unknown as Record<string, unknown>);
}

export async function createOffer(rawInput: unknown, actorId: string) {
  const parsed = offerInputSchema.safeParse(rawInput);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid offer input.");
  await connectToDatabase();
  const resolvedSlug = slugify(parsed.data.slug || parsed.data.title);
  if (!resolvedSlug) throw new Error("A valid slug is required.");
  const snapshot = buildSnapshot(parsed.data, resolvedSlug);

  const created = await OfferModel.create({
    ...snapshot,
    publicationStatus: "DRAFT",
    draftSnapshot: snapshot,
    updatedBy: actorId,
  });

  await syncOfferMedia(String(created._id), [], snapshot);
  return serializeAdminOffer(created.toObject() as unknown as Record<string, unknown>);
}

export async function updateOfferDraft(id: string, rawInput: unknown, actorId: string) {
  const parsed = offerInputSchema.safeParse(rawInput);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid offer input.");
  await connectToDatabase();
  const doc = await OfferModel.findById(id);
  if (!doc) return null;
  const draft = (doc.draftSnapshot as Partial<OfferSnapshot> | null) ?? {};
  const beforeIds = [doc.coverImageId, draft.coverImageId];
  const resolvedSlug = slugify(parsed.data.slug || doc.slug || parsed.data.title);
  const snapshot = buildSnapshot(parsed.data, resolvedSlug);

  doc.draftSnapshot = snapshot;
  if (doc.publicationStatus !== "PUBLISHED") {
    doc.title = snapshot.title;
    doc.slug = snapshot.slug;
    doc.summary = snapshot.summary;
    doc.description = snapshot.description;
    doc.terms = snapshot.terms;
    doc.ctaLabel = snapshot.ctaLabel;
    doc.ctaHref = snapshot.ctaHref;
    doc.coverImageId = snapshot.coverImageId as unknown as typeof doc.coverImageId;
    doc.startsOn = snapshot.startsOn;
    doc.endsOn = snapshot.endsOn;
    doc.sortOrder = snapshot.sortOrder;
    doc.seoTitle = snapshot.seoTitle;
    doc.seoDescription = snapshot.seoDescription;
  }
  doc.updatedBy = actorId as unknown as typeof doc.updatedBy;
  await doc.save();

  await syncOfferMedia(String(doc._id), beforeIds, snapshot);
  return serializeAdminOffer(doc.toObject() as unknown as Record<string, unknown>);
}

export async function publishOffer(id: string, actorId: string) {
  await connectToDatabase();
  const doc = await OfferModel.findById(id);
  if (!doc) return null;
  const draft = (doc.draftSnapshot as OfferSnapshot | null) ?? {
    title: doc.title,
    slug: doc.slug,
    summary: doc.summary ?? "",
    description: doc.description ?? "",
    terms: doc.terms ?? "",
    ctaLabel: doc.ctaLabel ?? "Enquire for Offer",
    ctaHref: doc.ctaHref ?? "/booking",
    coverImageId: doc.coverImageId ? String(doc.coverImageId) : null,
    startsOn: doc.startsOn ?? null,
    endsOn: doc.endsOn ?? null,
    sortOrder: doc.sortOrder ?? 0,
    seoTitle: doc.seoTitle ?? "",
    seoDescription: doc.seoDescription ?? "",
  };

  doc.title = draft.title;
  doc.slug = draft.slug;
  doc.summary = draft.summary;
  doc.description = draft.description;
  doc.terms = draft.terms;
  doc.ctaLabel = draft.ctaLabel;
  doc.ctaHref = draft.ctaHref;
  doc.coverImageId = draft.coverImageId as unknown as typeof doc.coverImageId;
  doc.startsOn = draft.startsOn;
  doc.endsOn = draft.endsOn;
  doc.sortOrder = draft.sortOrder;
  doc.seoTitle = draft.seoTitle;
  doc.seoDescription = draft.seoDescription;
  doc.publishedSnapshot = draft;
  doc.publicationStatus = "PUBLISHED";
  doc.publishedAt = doc.publishedAt ?? new Date();
  doc.updatedBy = actorId as unknown as typeof doc.updatedBy;
  await doc.save();

  revalidateTag(PUBLIC_CONTENT_TAG, "max");
  revalidatePath("/offers");
  return serializeAdminOffer(doc.toObject() as unknown as Record<string, unknown>);
}

export async function unpublishOffer(id: string, actorId: string) {
  await connectToDatabase();
  const doc = await OfferModel.findById(id);
  if (!doc) return null;
  doc.publicationStatus = "DRAFT";
  doc.updatedBy = actorId as unknown as typeof doc.updatedBy;
  await doc.save();

  revalidateTag(PUBLIC_CONTENT_TAG, "max");
  revalidatePath("/offers");
  return serializeAdminOffer(doc.toObject() as unknown as Record<string, unknown>);
}

export async function archiveOffer(id: string, actorId: string) {
  await connectToDatabase();
  const doc = await OfferModel.findById(id);
  if (!doc) return null;
  doc.publicationStatus = "ARCHIVED";
  doc.archivedAt = new Date();
  doc.updatedBy = actorId as unknown as typeof doc.updatedBy;
  await doc.save();

  revalidateTag(PUBLIC_CONTENT_TAG, "max");
  revalidatePath("/offers");
  return true;
}

export const listPublishedEligibleOffers = cache(async (): Promise<PublicOffer[]> => {
  if (!isDatabaseConfigured()) return [];
  try {
    await connection();
    await connectToDatabase();
    const today = getColomboDateKey();
    const rows = await OfferModel.find({
      publicationStatus: "PUBLISHED",
      archivedAt: null,
    })
      .sort({ sortOrder: 1, publishedAt: -1 })
      .lean();

    const eligible = rows.filter((row) => {
      const snap = (row.publishedSnapshot as Partial<OfferSnapshot> | null) ?? {};
      return isOfferEligible(
        {
          publicationStatus: row.publicationStatus,
          startsOn: snap.startsOn ?? row.startsOn,
          endsOn: snap.endsOn ?? row.endsOn,
          archivedAt: row.archivedAt,
        },
        today,
      );
    });

    const mediaIds = eligible.map((row) => {
      const snap = (row.publishedSnapshot as Partial<OfferSnapshot> | null) ?? {};
      return snap.coverImageId ?? (row.coverImageId ? String(row.coverImageId) : null);
    });
    const mediaMap = await resolveMediaAssetsMap(mediaIds);

    return eligible.map((row) => {
      const snap = (row.publishedSnapshot as Partial<OfferSnapshot> | null) ?? {};
      const coverId = snap.coverImageId ?? (row.coverImageId ? String(row.coverImageId) : null);
      const cover = coverId ? mediaMap.get(coverId) : undefined;
      return {
        id: String(row._id),
        title: String(snap.title ?? row.title),
        slug: String(snap.slug ?? row.slug),
        summary: String(snap.summary ?? row.summary ?? ""),
        description: String(snap.description ?? row.description ?? ""),
        terms: String(snap.terms ?? row.terms ?? ""),
        ctaLabel: String(snap.ctaLabel ?? row.ctaLabel ?? "Enquire for Offer"),
        ctaHref: String(snap.ctaHref ?? row.ctaHref ?? "/booking"),
        startsOn: (snap.startsOn ?? row.startsOn ?? null) as string | null,
        endsOn: (snap.endsOn ?? row.endsOn ?? null) as string | null,
        coverImage: cover ? { url: cover.url, alt: cover.alt || String(snap.title ?? row.title) } : null,
      };
    });
  } catch (error) {
    unstable_rethrow(error);
    logger.warn("Failed to list published offers.", {
      message: error instanceof Error ? error.message : "unknown",
    });
    return [];
  }
});
