import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { GalleryAdminPanel } from "@/components/admin/gallery-admin-panel";
import { isDatabaseConfigured } from "@/config/env";
import { listGalleryCategories, listGalleryItems } from "@/server/services/gallery-admin-service";

export default async function GalleryAdminPage() {
  await connection();
  const categories = isDatabaseConfigured() ? await listGalleryCategories().catch(() => []) : [];
  const firstCategoryId = categories[0]?.id ?? "";
  const initialItems =
    firstCategoryId && isDatabaseConfigured()
      ? await listGalleryItems(firstCategoryId).catch(() => [])
      : [];
  return (
    <div>
      <AdminHeading eyebrow="Website" title="Gallery" description="Publish approved categories and photographs to the public gallery." />
      <GalleryAdminPanel initialCategories={categories} initialCategoryId={firstCategoryId} initialItems={initialItems} />
    </div>
  );
}