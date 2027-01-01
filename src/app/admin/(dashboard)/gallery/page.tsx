import { Suspense } from "react";
import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { GalleryAdminPanel } from "@/components/admin/gallery-admin-panel";
import { isDatabaseConfigured } from "@/config/env";
import { listGalleryCategories, listGalleryItems } from "@/server/services/gallery-admin-service";

export default function GalleryAdminPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <GalleryAdminPageContent />
    </Suspense>
  );
}

async function GalleryAdminPageContent() {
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