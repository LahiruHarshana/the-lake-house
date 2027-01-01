import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { CmsPageEditor } from "@/components/admin/cms-page-editor";
import { getPageById } from "@/server/services/page-cms-service";

type Params = { params: Promise<{ id: string }> };

export default function WebsitePageEditor(props: Parameters<typeof WebsitePageEditorContent>[0]) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <WebsitePageEditorContent {...props} />
    </Suspense>
  );
}

async function WebsitePageEditorContent({ params }: Params) {
  await connection();
  const { id } = await params;
  const page = await getPageById(id);
  if (!page) notFound();
  const initialSections = page.draftSections.map((section, index) => ({
    id: section.id,
    key: section.key,
    type: section.type,
    visible: section.visible,
    eyebrow: section.eyebrow,
    heading: section.heading,
    emphasis: section.emphasis ?? "",
    description: section.description,
    caption: section.caption ?? "",
    mediaId: section.mediaId ?? "",
    variant: section.variant ?? "",
    sortOrder: section.sortOrder ?? index,
    primaryCta: section.primaryCta,
    secondaryCta: section.secondaryCta,
    items: (section.items ?? []).map((item, itemIdx) => ({
      id: item.id,
      title: item.title ?? "",
      subtitle: item.subtitle ?? "",
      description: item.description ?? "",
      badge: item.badge ?? "",
      href: item.href ?? "",
      mediaId: item.mediaId ?? "",
      visible: item.visible !== false,
      sortOrder: item.sortOrder ?? itemIdx,
    })),
  }));
  return (
    <div>
      <AdminHeading
        eyebrow="Website"
        title={page.title}
        description={`Slug /${page.slug} · ${page.publicationStatus} · revision ${page.revision}`}
      />
      <CmsPageEditor
        pageId={page.id}
        pageSlug={page.slug}
        initialStatus={page.publicationStatus}
        initialSections={initialSections}
        initialSeoTitle={page.seoTitle}
        initialSeoDescription={page.seoDescription}
        revision={page.revision}
      />
    </div>
  );
}
