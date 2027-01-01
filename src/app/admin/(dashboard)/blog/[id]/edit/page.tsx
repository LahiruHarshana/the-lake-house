import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { BlogEditor } from "@/components/admin/blog-editor";
import { getAdminBlogPostById } from "@/server/services/blog-admin-service";

type Params = { params: Promise<{ id: string }> };

export default function EditBlogPostPage(props: Parameters<typeof EditBlogPostPageContent>[0]) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <EditBlogPostPageContent {...props} />
    </Suspense>
  );
}

async function EditBlogPostPageContent({ params }: Params) {
  await connection();
  const { id } = await params;
  const post = await getAdminBlogPostById(id);
  if (!post) notFound();

  return (
    <div>
      <AdminHeading
        eyebrow="Website · Journal"
        title={post.title}
        description={`Slug /blog/${post.slug} · ${post.publicationStatus}`}
      />
      <BlogEditor initial={post} />
    </div>
  );
}
