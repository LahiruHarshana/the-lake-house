import { Suspense } from "react";
import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { MediaLibraryPanel } from "@/components/admin/media-library-panel";
import { isCloudinaryConfigured, isDatabaseConfigured } from "@/config/env";
import { listMediaAssets } from "@/server/services/media-asset-service";

export default function MediaLibraryPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <MediaLibraryPageContent />
    </Suspense>
  );
}

async function MediaLibraryPageContent() {
  await connection();
  const initialAssets =
    isDatabaseConfigured()
      ? await listMediaAssets({ page: 1, limit: 48 }).then((data) => data.items).catch(() => [])
      : [];
  return (
    <div>
      <AdminHeading
        eyebrow="Media"
        title="Media library"
        description="Signed Cloudinary uploads with server-side verification, metadata editing, usage review, and safe deletion."
        actions={<span className="text-sm text-muted">{isCloudinaryConfigured() ? "Cloudinary configured" : "Cloudinary not configured"}</span>}
      />
      <MediaLibraryPanel initialAssets={initialAssets} />
    </div>
  );
}