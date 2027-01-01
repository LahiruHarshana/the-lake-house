import "server-only";
import { connection } from "next/server";
import { buildDefaultCmsPageDefinitions } from "@/config/cms-default-pages";
import { cmsSectionsSchema, type CmsSectionInput } from "@/features/cms/sections";
import { connectToDatabase } from "@/server/db/mongoose";
import { PageModel } from "@/server/models";
import { revalidatePath, revalidateTag } from "next/cache";
import { PUBLIC_CONTENT_TAG } from "@/server/services/public-content-service";
import { syncPageMediaReferences } from "@/server/services/media-reference-service";

export async function ensureDefaultCmsPages() {
  await connectToDatabase();
  const count = await PageModel.countDocuments({});
  if (count > 0) return;
  for (const definition of buildDefaultCmsPageDefinitions()) {
    await ensurePageRecord(definition);
  }
}

export async function listPages() {
  await connectToDatabase();
  await ensureDefaultCmsPages();
  const pages = await PageModel.find({}).sort({ title: 1 }).lean();
  return pages.map((page) => ({
    id: String(page._id),
    title: page.title,
    slug: page.slug,
    publicationStatus: page.publicationStatus,
    updatedAt: page.updatedAt,
    revision: page.revision ?? 1,
  }));
}

export async function getPageById(id: string) {
  await connectToDatabase();
  const page = await PageModel.findById(id).lean();
  if (!page) return null;
  return serializePage(page);
}

export async function getPublishedPageBySlug(slug: string) {
  await connection();
  await connectToDatabase();
  const page = await PageModel.findOne({ slug, publicationStatus: "PUBLISHED" }).lean();
  if (!page) return null;
  const sections = page.publishedSections?.length ? page.publishedSections : page.sections;
  return {
    slug: page.slug,
    title: page.title,
    seoTitle: page.seoTitle,
    seoDescription: page.seoDescription,
    sections: sections
      .filter((section: { visible?: boolean }) => section.visible !== false)
      .map(normalizeSection),
  };
}

export async function ensurePageRecord(input: {
  title: string;
  slug: string;
  draftSections: CmsSectionInput[];
  seoTitle?: string;
  seoDescription?: string;
}) {
  await connectToDatabase();
  const existing = await PageModel.findOne({ slug: input.slug });
  if (existing) return serializePage(existing.toObject());
  const storedSections = input.draftSections.map((section) =>
    "content" in section && section.content ? section : toStoredSection(section),
  );
  const created = await PageModel.create({
    title: input.title,
    slug: input.slug,
    draftSections: storedSections,
    sections: storedSections,
    seoTitle: input.seoTitle ?? "",
    seoDescription: input.seoDescription ?? "",
    publicationStatus: "DRAFT",
  });
  return serializePage(created.toObject());
}

export async function savePageDraft(id: string, input: {
  draftSections: CmsSectionInput[];
  seoTitle?: string;
  seoDescription?: string;
  revision?: number;
  actorId: string;
}) {
  const parsed = cmsSectionsSchema.safeParse(input.draftSections);
  if (!parsed.success) throw new Error("Invalid section content.");
  await connectToDatabase();
  const page = await PageModel.findById(id);
  if (!page) return null;
  if (input.revision && input.revision !== page.revision) {
    throw new Error("stale revision version");
  }
  const stored = parsed.data.map(toStoredSection);
  page.draftSections = stored;
  page.sections = stored;
  if (input.seoTitle !== undefined) page.seoTitle = input.seoTitle;
  if (input.seoDescription !== undefined) page.seoDescription = input.seoDescription;
  page.updatedBy = input.actorId as unknown as typeof page.updatedBy;
  page.revision = (page.revision ?? 1) + 1;
  await page.save();
  await syncPageMediaReferences(
    String(page._id),
    page.draftSections ?? [],
    page.publishedSections ?? [],
  );
  return serializePage(page.toObject());
}

function draftSectionsForPublish(
  sections: Array<{ type: string; visible?: boolean; content?: unknown } & Record<string, unknown>>,
) {
  return sections.map((section) => {
    const embedded = (section.content ?? {}) as Record<string, unknown>;
    const flat = Object.keys(embedded).length > 0 ? embedded : section;
    return {
      key: String(flat.key ?? section.type),
      type: String(flat.type ?? section.type),
      visible: section.visible !== false,
      eyebrow: flat.eyebrow as string | undefined,
      heading: flat.heading as string | undefined,
      emphasis: flat.emphasis as string | undefined,
      description: flat.description as string | undefined,
      caption: flat.caption as string | undefined,
      primaryCta: flat.primaryCta as { label?: string; href?: string } | undefined,
      secondaryCta: flat.secondaryCta as { label?: string; href?: string } | undefined,
      variant: flat.variant as string | undefined,
      sortOrder: flat.sortOrder as number | undefined,
      mediaId: flat.mediaId as string | undefined,
      items: Array.isArray(flat.items) ? flat.items : undefined,
    };
  });
}

export async function publishPage(id: string, actorId: string) {
  await connectToDatabase();
  const page = await PageModel.findById(id);
  if (!page) return null;
  const draft = page.draftSections?.length ? page.draftSections : page.sections;
  const parsed = cmsSectionsSchema.safeParse(draftSectionsForPublish(draft));
  if (!parsed.success) throw new Error("Invalid section content.");
  page.publishedSections = parsed.data.map(toStoredSection);
  page.publicationStatus = "PUBLISHED";
  page.publishedAt = new Date();
  page.updatedBy = actorId as unknown as typeof page.updatedBy;
  page.revision = (page.revision ?? 1) + 1;
  await page.save();
  await syncPageMediaReferences(
    String(page._id),
    page.draftSections ?? [],
    page.publishedSections ?? [],
  );
  revalidateTag(PUBLIC_CONTENT_TAG, "max");
  if (page.slug === "home") revalidatePath("/");
  else revalidatePath(`/${page.slug}`);
  return serializePage(page.toObject());
}

export async function unpublishPage(id: string, actorId: string) {
  await connectToDatabase();
  const page = await PageModel.findById(id);
  if (!page) return null;
  page.publicationStatus = "DRAFT";
  page.updatedBy = actorId as unknown as typeof page.updatedBy;
  page.revision = (page.revision ?? 1) + 1;
  await page.save();
  revalidateTag(PUBLIC_CONTENT_TAG, "max");
  if (page.slug === "home") revalidatePath("/");
  else revalidatePath(`/${page.slug}`);
  return serializePage(page.toObject());
}

function toStoredSection(section: CmsSectionInput) {
  const { type, visible, ...content } = section;
  return { type, visible: visible !== false, content };
}

function normalizeSection(section: { type: string; visible?: boolean; content: unknown }) {
  const content = (section.content ?? {}) as Record<string, unknown>;
  return {
    key: String(content.key ?? section.type),
    type: section.type,
    visible: section.visible !== false,
    eyebrow: content.eyebrow as string | undefined,
    heading: content.heading as string | undefined,
    emphasis: content.emphasis as string | undefined,
    description: content.description as string | undefined,
    caption: content.caption as string | undefined,
    body: content.body as string | undefined,
    mediaId: content.mediaId as string | undefined,
    variant: content.variant as string | undefined,
    sortOrder: typeof content.sortOrder === "number" ? content.sortOrder : undefined,
    primaryCta: content.primaryCta as { label?: string; href?: string } | undefined,
    secondaryCta: content.secondaryCta as { label?: string; href?: string } | undefined,
    items: Array.isArray(content.items) ? (content.items as CmsSectionInput["items"]) : undefined,
  };
}

function serializePage(page: {
  _id: unknown;
  title: string;
  slug: string;
  seoTitle?: string;
  seoDescription?: string;
  publicationStatus: string;
  draftSections?: Array<{ type: string; visible?: boolean; content: unknown }>;
  publishedSections?: Array<{ type: string; visible?: boolean; content: unknown }>;
  sections?: Array<{ type: string; visible?: boolean; content: unknown }>;
  revision?: number;
  updatedAt?: Date;
}) {
  const mapSections = (sections?: Array<{ type: string; visible?: boolean; content: unknown }>) =>
    (sections ?? []).map((section) => {
      const content = (section.content ?? {}) as Record<string, unknown>;
      return {
        id: String((section as { _id?: unknown })._id ?? content.key ?? section.type),
        type: section.type,
        visible: section.visible !== false,
        key: String(content.key ?? section.type),
        eyebrow: String(content.eyebrow ?? ""),
        heading: String(content.heading ?? ""),
        emphasis: String(content.emphasis ?? ""),
        description: String(content.description ?? ""),
        caption: String(content.caption ?? ""),
        mediaId: typeof content.mediaId === "string" ? content.mediaId : undefined,
        variant: typeof content.variant === "string" ? content.variant : undefined,
        sortOrder: typeof content.sortOrder === "number" ? content.sortOrder : undefined,
        primaryCta: (content.primaryCta as { label?: string; href?: string }) ?? undefined,
        secondaryCta: (content.secondaryCta as { label?: string; href?: string }) ?? undefined,
        items: Array.isArray(content.items) ? (content.items as CmsSectionInput["items"]) : [],
      };
    });
  return {
    id: String(page._id),
    title: page.title,
    slug: page.slug,
    seoTitle: page.seoTitle ?? "",
    seoDescription: page.seoDescription ?? "",
    publicationStatus: page.publicationStatus,
    draftSections: mapSections(page.draftSections ?? page.sections),
    publishedSections: mapSections(page.publishedSections),
    revision: page.revision ?? 1,
    updatedAt: page.updatedAt,
  };
}