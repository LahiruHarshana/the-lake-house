import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { AdminHeading } from "@/components/admin/admin-heading";
import { listAdminBlogPosts } from "@/server/services/blog-admin-service";

export default function AdminBlogPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading journal articles…</p>}>
      <AdminBlogContent />
    </Suspense>
  );
}

async function AdminBlogContent() {
  await connection();
  const posts = await listAdminBlogPosts();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <AdminHeading
          eyebrow="Website · Journal"
          title="Journal Articles"
          description="Create, edit, preview, and publish editorial stories for /blog."
        />
        <Link href="/admin/blog/new" className="btn btn-forest">
          New article
        </Link>
      </div>

      <div className="mt-8 grid gap-4">
        {posts.length === 0 ? (
          <p className="rounded-2xl border border-line bg-white p-6 text-sm text-moss">
            No journal articles yet. Create your first draft to open the public journal.
          </p>
        ) : (
          posts.map((post) => (
            <div
              key={post.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-white p-6"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-moss">
                  {post.publicationStatus} · {post.category} · /{post.slug}
                </p>
                <h2 className="mt-1 font-serif text-2xl text-ink">{post.title}</h2>
                {post.excerpt ? <p className="mt-1 text-sm text-moss">{post.excerpt}</p> : null}
              </div>
              <div className="flex gap-2">
                <Link href={`/admin/blog/${post.id}/preview`} className="btn btn-line">
                  Preview
                </Link>
                <Link href={`/admin/blog/${post.id}/edit`} className="btn btn-forest">
                  Edit
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
