import "server-only";
import { connectToDatabase } from "@/server/db/mongoose";
import { DiningModel } from "@/server/models";
import { addMediaReference, diningCoverRef, removeMediaReference } from "@/server/services/media-reference-service";
import { revalidatePublicContent } from "@/server/services/public-content-service";

export async function listDiningAdmin() {
  await connectToDatabase();
  const rows = await DiningModel.find({ publicationStatus: { $ne: "ARCHIVED" } }).sort({ sortOrder: 1 }).lean();
  return rows.map(serializeDining);
}

export async function getDining(id: string) {
  await connectToDatabase();
  const row = await DiningModel.findById(id).lean();
  return row ? serializeDining(row) : null;
}

export async function updateDining(id: string, input: Partial<DiningInput>) {
  await connectToDatabase();
  const existing = await DiningModel.findById(id);
  if (!existing) return null;
  const prev = existing.coverImageId ? String(existing.coverImageId) : null;
  const wasPublished = existing.publicationStatus === "PUBLISHED";
  Object.assign(existing, input);
  await existing.save();
  if (input.coverImageId && String(input.coverImageId) !== prev) {
    if (prev) await removeMediaReference(prev, diningCoverRef(id));
    await addMediaReference(String(input.coverImageId), diningCoverRef(id));
  }
  if (input.publicationStatus === "PUBLISHED" || wasPublished) {
    revalidatePublicContent("dining");
    revalidatePublicContent("home");
  }
  return serializeDining(existing.toObject());
}

export async function ensureDefaultDining() {
  await connectToDatabase();
  let row = await DiningModel.findOne({ slug: "dining" });
  if (!row) {
    row = await DiningModel.create({
      title: "Dining at The Lake House",
      slug: "dining",
      summary: "",
      publicationStatus: "DRAFT",
    });
  }
  return serializeDining(row.toObject());
}

export type PublishedDiningContent = {
  title: string;
  summary: string;
  description: string;
  services: string[];
  mealInformation: string;
  enquiryCtaLabel: string;
  enquiryCtaHref: string;
  coverImage: { src: string; alt: string; caption: string } | null;
};

export async function getPublishedDiningState(): Promise<{
  totalCount: number;
  dining: PublishedDiningContent | null;
}> {
  await connectToDatabase();
  const totalCount = await DiningModel.countDocuments({ publicationStatus: { $ne: "ARCHIVED" } });
  const row = await DiningModel.findOne({ slug: "dining", publicationStatus: "PUBLISHED" })
    .populate("coverImageId")
    .lean();
  if (!row) return { totalCount, dining: null };

  const cover = row.coverImageId as { secureUrl?: string; alt?: string; altText?: string; caption?: string } | null;
  return {
    totalCount,
    dining: {
      title: row.title,
      summary: row.summary ?? "",
      description: row.description || row.summary || "",
      services: row.services ?? [],
      mealInformation: row.mealInformation ?? "",
      enquiryCtaLabel: row.enquiryCtaLabel || "Dining enquiry",
      enquiryCtaHref: row.enquiryCtaHref || "/contact",
      coverImage: cover?.secureUrl
        ? {
            src: cover.secureUrl,
            alt: cover.alt?.trim() || cover.altText?.trim() || cover.caption?.trim() || row.title,
            caption: cover.caption?.trim() || row.title,
          }
        : null,
    },
  };
}

export async function getPublishedDining() {
  const { dining } = await getPublishedDiningState();
  return dining;
}

type DiningInput = {
  title?: string;
  summary?: string;
  description?: string;
  services?: string[];
  mealInformation?: string;
  enquiryCtaLabel?: string;
  enquiryCtaHref?: string;
  coverImageId?: string | null;
  publicationStatus?: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  sortOrder?: number;
};

function serializeDining(row: {
  _id: unknown;
  title: string;
  slug: string;
  summary?: string;
  description?: string;
  services?: string[];
  mealInformation?: string;
  enquiryCtaLabel?: string;
  enquiryCtaHref?: string;
  coverImageId?: unknown;
  publicationStatus: string;
  sortOrder?: number;
}) {
  return {
    id: String(row._id),
    title: row.title,
    slug: row.slug,
    summary: row.summary ?? "",
    description: row.description ?? "",
    services: row.services ?? [],
    mealInformation: row.mealInformation ?? "",
    enquiryCtaLabel: row.enquiryCtaLabel ?? "Enquire about dining",
    enquiryCtaHref: row.enquiryCtaHref ?? "/contact",
    coverImageId: row.coverImageId ? String(row.coverImageId) : null,
    publicationStatus: row.publicationStatus,
    sortOrder: row.sortOrder ?? 0,
  };
}