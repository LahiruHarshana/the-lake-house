import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EditorialHeading, PrimaryButton, PublicContainer, SectionLabel } from "@/components/public/openbrief";
import { createPublicMetadata } from "@/lib/public-metadata";
import { isSafeHref } from "@/lib/slug";
import { getPublishedBlogPostBySlug } from "@/server/services/blog-admin-service";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) {
    return createPublicMetadata({
      title: "Journal",
      description: "Stories from The Lake House Koggala.",
      path: `/blog/${slug}`,
    });
  }
  return createPublicMetadata({
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt || post.title,
    path: `/blog/${post.slug}`,
  });
}

export default async function BlogDetailPage({ params }: Params) {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) notFound();

  return (
    <article className="bg-[var(--lh-background)] pt-[calc(env(safe-area-inset-top,0px)+104px)] pb-20 text-[var(--lh-ink)]">
      <PublicContainer>
        <div className="mx-auto max-w-[76ch]">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]"
          >
            <Link href="/" className="hover:text-[var(--lh-ink)]">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/blog" className="hover:text-[var(--lh-ink)]">
              Journal
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{post.category}</span>
          </nav>

          <SectionLabel dot className="text-[var(--lh-text-muted)]">
            {post.category}
            {post.publishedAt ? ` · ${post.publishedAt.slice(0, 10)}` : ""}
          </SectionLabel>

          <EditorialHeading as="h1" size="h1" text={post.title} className="mt-4" />

          {post.excerpt ? (
            <p className="mt-5 text-lg leading-relaxed text-[var(--lh-text-muted)]">
              {post.excerpt}
            </p>
          ) : null}

          <p className="mt-4 text-xs font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
            By {post.authorName}
          </p>

          {post.coverImage ? (
            <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-[28px] bg-[var(--lh-surface-soft)]">
              <Image
                src={post.coverImage.url}
                alt={post.coverImage.alt}
                fill
                sizes="(min-width: 1024px) 760px, 100vw"
                className="object-cover"
                priority
              />
            </div>
          ) : null}

          <div className="mt-10 space-y-6 border-t border-[var(--lh-border)] pt-8 text-[1.0625rem] leading-[1.8] text-[var(--lh-text-muted)]">
            {post.blocks.map((block, idx) => {
              if (block.type === "heading") {
                const Tag = block.level === 3 ? "h3" : "h2";
                return (
                  <Tag key={idx} className="pt-2 text-2xl font-medium tracking-[-0.02em] text-[var(--lh-ink)]">
                    {block.text}
                  </Tag>
                );
              }
              if (block.type === "quote") {
                return (
                  <blockquote key={idx} className="border-l-2 border-[var(--lh-forest)] pl-5 text-lg italic text-[var(--lh-ink)]">
                    {block.text}
                    {block.attribution ? (
                      <footer className="mt-1 text-xs not-italic uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
                        — {block.attribution}
                      </footer>
                    ) : null}
                  </blockquote>
                );
              }
              if (block.type === "list") {
                return (
                  <ul key={idx} className="list-disc space-y-2 pl-6">
                    {block.items.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                );
              }
              if (block.type === "link" && isSafeHref(block.href)) {
                return (
                  <p key={idx}>
                    <Link href={block.href} className="font-medium text-[var(--lh-ink)] underline underline-offset-4">
                      {block.label}
                    </Link>
                  </p>
                );
              }
              if (block.type === "image") {
                const img = post.inlineImages[block.mediaId];
                if (!img) return null;
                return (
                  <figure key={idx} className="my-6 space-y-2">
                    <div className="relative aspect-[16/10] overflow-hidden rounded-[22px]">
                      <Image src={img.url} alt={img.alt || post.title} fill sizes="760px" className="object-cover" />
                    </div>
                    {block.caption ? (
                      <figcaption className="text-xs text-[var(--lh-text-muted)]">{block.caption}</figcaption>
                    ) : null}
                  </figure>
                );
              }
              if (block.type === "paragraph") {
                return <p key={idx}>{block.text}</p>;
              }
              return null;
            })}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--lh-border)] pt-8">
            <Link href="/blog" className="text-sm font-medium text-[var(--lh-ink)] underline underline-offset-4">
              ← Back to Journal
            </Link>
            <PrimaryButton href="/booking" variant="dark">
              Enquire for Stays
            </PrimaryButton>
          </div>
        </div>
      </PublicContainer>
    </article>
  );
}
