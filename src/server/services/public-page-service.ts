import "server-only";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { isDatabaseConfigured } from "@/config/env";
import { connectToDatabase } from "@/server/db/mongoose";
import { PageModel } from "@/server/models";
import { getPublishedPageBySlug } from "@/server/services/page-cms-service";
import { logger } from "@/lib/logger";
import type { CmsSectionInput } from "@/features/cms/sections";

export type PublicPageResolution =
  | { kind: "published"; title: string; seoTitle: string; seoDescription: string; sections: CmsSectionInput[] }
  | { kind: "fallback" }
  | { kind: "unpublished" }
  | { kind: "unavailable" };

export async function resolvePublicPage(slug: string): Promise<PublicPageResolution> {
  if (!isDatabaseConfigured()) return { kind: "fallback" };
  try {
    await connection();
    await connectToDatabase();
    const page = await PageModel.findOne({ slug }).lean();
    if (!page) return { kind: "fallback" };
    if (page.publicationStatus !== "PUBLISHED") return { kind: "unpublished" };
    const published = await getPublishedPageBySlug(slug);
    if (!published) return { kind: "unpublished" };
    return {
      kind: "published",
      title: published.title ?? page.title,
      seoTitle: published.seoTitle ?? "",
      seoDescription: published.seoDescription ?? "",
      sections: published.sections as CmsSectionInput[],
    };
  } catch (error) {
    unstable_rethrow(error);
    logger.warn("Public page resolution failed; using bootstrap fallback.", {
      slug,
      message: error instanceof Error ? error.message : "unknown",
    });
    return { kind: "unavailable" };
  }
}

export function sectionByKey(sections: CmsSectionInput[], key: string) {
  return sections.find((section) => section.key === key && section.visible !== false) ?? null;
}