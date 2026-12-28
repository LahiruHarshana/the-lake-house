import "server-only";
import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { connection } from "next/server";
import { isSafeHref } from "@/lib/slug";
import { navigation as fallbackNavigation } from "@/content/property";
import { isDatabaseConfigured } from "@/config/env";
import { connectToDatabase } from "@/server/db/mongoose";
import { NavigationModel } from "@/server/models";
import { revalidatePublicContent } from "@/server/services/public-content-service";
import { logger } from "@/lib/logger";

const PRIMARY_KEY = "primary";

export type PublicNavItem = { label: string; href: string; placement?: string; visible?: boolean };

type NavigationItemDoc = {
  _id?: unknown;
  label: string;
  href: string;
  visible?: boolean;
  sortOrder?: number;
  placement?: string;
  openInNewTab?: boolean;
};

function fallbackHeaderNav(): PublicNavItem[] {
  return fallbackNavigation.map((item) => ({ label: item.label, href: item.href }));
}

export async function getAdminNavigation() {
  await connectToDatabase();
  let doc = await NavigationModel.findOne({ key: PRIMARY_KEY });
  if (!doc) {
    doc = await NavigationModel.create({
      key: PRIMARY_KEY,
      items: fallbackNavigation.map((item, index) => ({
        label: item.label,
        href: item.href,
        visible: true,
        sortOrder: index,
        placement: "HEADER",
        openInNewTab: false,
      })),
    });
  }
  return {
    key: doc.key,
    items: (doc.items as NavigationItemDoc[])
      .map((item) => ({
        id: String(item._id),
        label: item.label,
        href: item.href,
        visible: item.visible !== false,
        sortOrder: item.sortOrder ?? 0,
        placement: (item.placement ?? "HEADER") as "HEADER" | "FOOTER" | "BOTH",
        openInNewTab: Boolean(item.openInNewTab),
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder),
  };
}

export async function updateAdminNavigation(items: Array<{
  id?: string;
  label: string;
  href: string;
  visible: boolean;
  sortOrder: number;
  placement: "HEADER" | "FOOTER" | "BOTH";
  openInNewTab: boolean;
}>) {
  for (const item of items) {
    if (!isSafeHref(item.href)) throw new Error("Unsafe navigation URL.");
  }
  await connectToDatabase();
  const doc = await NavigationModel.findOneAndUpdate(
    { key: PRIMARY_KEY },
    {
      $set: {
        items: items.map((item) => ({
          _id: item.id,
          label: item.label,
          href: item.href,
          visible: item.visible,
          sortOrder: item.sortOrder,
          placement: item.placement,
          openInNewTab: item.openInNewTab,
        })),
      },
    },
    { upsert: true, new: true },
  );
  revalidatePublicContent();
  return { itemCount: doc?.items.length ?? 0 };
}

export const getPublicHeaderNavigation = cache(async (): Promise<PublicNavItem[]> => {
  if (!isDatabaseConfigured()) return fallbackHeaderNav();
  try {
    await connection();
    await connectToDatabase();
    const doc = await NavigationModel.findOne({ key: PRIMARY_KEY }).lean();
    if (!doc?.items?.length) return fallbackHeaderNav();
    const items = (doc.items as NavigationItemDoc[])
      .filter((item) => item.visible !== false)
      .filter((item) => item.placement === "HEADER" || item.placement === "BOTH")
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((item) => ({ label: item.label, href: item.href }));
    return items.length > 0 ? items : fallbackHeaderNav();
  } catch (error) {
    unstable_rethrow(error);
    logger.warn("Navigation fell back to verified local copy.", {
      message: error instanceof Error ? error.message : "unknown",
    });
    return fallbackHeaderNav();
  }
});

export const getPublicFooterNavigation = cache(async (): Promise<PublicNavItem[]> => {
  if (!isDatabaseConfigured()) return fallbackHeaderNav();
  try {
    await connection();
    await connectToDatabase();
    const doc = await NavigationModel.findOne({ key: PRIMARY_KEY }).lean();
    if (!doc?.items?.length) return fallbackHeaderNav();
    const allItems = doc.items as NavigationItemDoc[];
    const hasExplicitFooterPlacement = allItems.some(
      (item) => item.placement === "FOOTER" || item.placement === "BOTH",
    );
    const items = allItems
      .filter((item) => item.visible !== false)
      .filter((item) =>
        hasExplicitFooterPlacement
          ? item.placement === "FOOTER" || item.placement === "BOTH"
          : item.placement === "HEADER",
      )
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      .map((item) => ({ label: item.label, href: item.href }));
    return items;
  } catch (error) {
    unstable_rethrow(error);
    logger.warn("Footer navigation fell back to verified local copy.", {
      message: error instanceof Error ? error.message : "unknown",
    });
    return fallbackHeaderNav();
  }
});