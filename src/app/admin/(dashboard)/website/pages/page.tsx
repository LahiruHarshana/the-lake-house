import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { AdminHeading } from "@/components/admin/admin-heading";
import { StatusBadge } from "@/components/admin/status-badge";
import { isDatabaseConfigured } from "@/config/env";
import { listPages } from "@/server/services/page-cms-service";

export default function WebsitePagesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <WebsitePagesPageContent />
    </Suspense>
  );
}

async function WebsitePagesPageContent() {
  await connection();
  const pages = isDatabaseConfigured() ? await listPages() : [];
  return (
    <div>
      <AdminHeading
        eyebrow="Website"
        title="Pages"
        description="Section-based content for public pages. The cinematic homepage hero is not editable here."
      />
      <div className="grid gap-3">
        {pages.map((page) => (
          <Link key={page.id} href={`/admin/website/pages/${page.id}`} className="rounded-2xl border border-line bg-white px-4 py-4 hover:border-forest/30">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium">{page.title}</p>
                <p className="text-sm text-muted">/{page.slug}</p>
              </div>
              <StatusBadge value={page.publicationStatus} />
            </div>
          </Link>
        ))}
        {pages.length === 0 ? (
          <p className="rounded-3xl bg-white p-5 text-sm text-muted">
            No CMS pages are available yet.
          </p>
        ) : null}
      </div>
    </div>
  );
}