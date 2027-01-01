import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { bodyToSafeParagraphs } from "@/features/blog/schema";
import { getAdminBlogPostById } from "@/server/services/blog-admin-service";
import { resolveMediaAssetsMap } from "@/server/services/public-content-service";

type Params = { params: Promise<{ id: string }> };

export default function PreviewBlogPostPage(props: Parameters<typeof PreviewBlogPostPageContent>[0]) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <PreviewBlogPostPageContent {...props} />
    </Suspense>
  );
}

async function PreviewBlogPostPageContent({ params }: Params) {
  await connection();
  const { id } = await params;
  const post = await getAdminBlogPostById(id);
  if (!post) notFound();

  const mediaMap = await resolveMediaAssetsMap([post.coverImageId]);
  const cover = post.coverImageId ? mediaMap.get(post.coverImageId) : undefined;
  const blocks = bodyToSafeParagraphs(post.body, post.blocks);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <AdminHeading
          eyebrow={`Draft Preview · ${post.publicationStatus}`}
          title={post.title}
          description={`Category: ${post.category} · Author: ${post.authorName}`}
        />
        <Link href={`/admin/blog/${post.id}/edit`} className="btn btn-forest">
          Back to editor
        </Link>
      </div>

      <article className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-line bg-white p-8">
        {cover ? (
          <img
            src={cover.url}
            alt={cover.alt || post.title}
            className="aspect-[16/9] w-full rounded-xl object-cover"
          />
        ) : null}
        {post.excerpt ? <p className="text-lg text-moss">{post.excerpt}</p> : null}
        <div className="space-y-4 text-base leading-relaxed text-ink">
          {blocks.map((block, idx) => {
            if (block.type === "heading") {
              return <h2 key={idx} className="font-serif text-2xl text-ink">{block.text}</h2>;
            }
            if (block.type === "quote") {
              return (
                <blockquote key={idx} className="border-l-2 border-forest pl-4 italic text-moss">
                  {block.text}
                </blockquote>
              );
            }
            if (block.type === "list") {
              return (
                <ul key={idx} className="list-disc space-y-1 pl-6">
                  {block.items.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
              );
            }
            if (block.type === "paragraph") {
              return <p key={idx}>{block.text}</p>;
            }
            return null;
          })}
        </div>
      </article>
    </div>
  );
}
