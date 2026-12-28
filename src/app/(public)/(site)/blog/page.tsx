import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import {
  EditorialHeading,
  ImageMaskReveal,
  PrimaryButton,
  PublicContainer,
  SecondaryButton,
  SectionLabel,
} from "@/components/public/openbrief";
import { localPhotographs } from "@/content/property";
import { createPublicMetadata } from "@/lib/public-metadata";
import { listPublishedBlogPosts } from "@/server/services/blog-admin-service";

export const metadata: Metadata = createPublicMetadata({
  title: "Journal",
  description: "Stories from The Lake House Koggala when published.",
  path: "/blog",
});

function EmptyJournalState() {
  return (
    <div className="grid gap-8 rounded-[var(--lh-radius-media)] bg-[var(--lh-surface-soft)] p-6 md:p-12 lg:grid-cols-[52fr_48fr] lg:items-center lg:p-16">
      <div>
        <SectionLabel dot className="text-[var(--lh-text-muted)]">
          Journal
        </SectionLabel>
        <EditorialHeading
          as="h1"
          size="h1"
          text="Stories from the lake."
          className="mt-4"
        />
        <p className="mt-5 max-w-md text-base leading-relaxed text-[var(--lh-text-muted)]">
          No journal articles have been published yet. The journal opens when an editor publishes a post in the villa CMS.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <PrimaryButton href="/about" variant="dark">
            Read About the Villa
          </PrimaryButton>
          <SecondaryButton href="/gallery" variant="outline">
            View Gallery
          </SecondaryButton>
        </div>
      </div>

      <ImageMaskReveal className="relative aspect-[4/3] w-full" radius="24px">
        <PropertyImage
          photo={localPhotographs.courtyardLight}
          sizes="(min-width: 1024px) 44vw, 100vw"
          className="object-cover"
          priority
          loading="eager"
        />
      </ImageMaskReveal>
    </div>
  );
}

async function JournalListContent() {
  const posts = await listPublishedBlogPosts();
  if (posts.length === 0) return <EmptyJournalState />;

  const [featured, ...rest] = posts;

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--lh-border)] pb-8">
        <div>
          <SectionLabel dot className="text-[var(--lh-text-muted)]">
            Journal
          </SectionLabel>
          <EditorialHeading
            as="h1"
            size="h1"
            text="Stories from the lake."
            className="mt-4"
          />
        </div>
        <p className="max-w-md text-base leading-relaxed text-[var(--lh-text-muted)]">
          Notes on life at Koggala Lake, architecture, seasonal cooking, and the quiet rhythm of Habaraduwa.
        </p>
      </div>

      {featured ? (
        <Link
          href={`/blog/${featured.slug}`}
          className="group grid gap-8 rounded-[var(--lh-radius-media)] bg-[var(--lh-surface-soft)] p-6 transition hover:bg-[var(--lh-surface-sage)] md:p-10 lg:grid-cols-[54fr_46fr] lg:items-center"
        >
          <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-[var(--lh-forest)]">
            {featured.coverImage ? (
              <Image
                src={featured.coverImage.url}
                alt={featured.coverImage.alt}
                fill
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover transition duration-700 group-hover:scale-[1.03]"
                priority
              />
            ) : (
              <PropertyImage
                photo={localPhotographs.courtyardLight}
                sizes="(min-width: 1024px) 48vw, 100vw"
                className="object-cover transition duration-700 group-hover:scale-[1.03]"
                priority
              />
            )}
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
              {featured.category}
              {featured.publishedAt ? ` · ${featured.publishedAt.slice(0, 10)}` : ""}
            </p>
            <EditorialHeading
              as="h2"
              size="h2"
              text={featured.title}
              className="mt-3"
            />
            {featured.excerpt ? (
              <p className="mt-4 text-base leading-relaxed text-[var(--lh-text-muted)]">
                {featured.excerpt}
              </p>
            ) : null}
            <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--lh-ink)]">
              <span>Read article</span>
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--lh-lime)] text-[var(--lh-ink)]">
                <ArrowUpRight size={14} />
              </span>
            </span>
          </div>
        </Link>
      ) : null}

      {rest.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group flex flex-col justify-between rounded-[24px] border border-[var(--lh-border)] bg-white p-5 transition hover:border-[var(--lh-forest)]"
            >
              <div>
                <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] bg-[var(--lh-surface-soft)]">
                  {post.coverImage ? (
                    <Image
                      src={post.coverImage.url}
                      alt={post.coverImage.alt}
                      fill
                      sizes="(min-width: 1024px) 28vw, 100vw"
                      className="object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <PropertyImage
                      photo={localPhotographs.entrance}
                      sizes="(min-width: 1024px) 28vw, 100vw"
                      className="object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                  )}
                </div>
                <p className="mt-4 text-xs font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
                  {post.category}
                  {post.publishedAt ? ` · ${post.publishedAt.slice(0, 10)}` : ""}
                </p>
                <h2 className="mt-2 text-xl font-medium tracking-[-0.02em] text-[var(--lh-ink)]">
                  {post.title}
                </h2>
                {post.excerpt ? (
                  <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--lh-text-muted)]">
                    {post.excerpt}
                  </p>
                ) : null}
              </div>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[var(--lh-ink)]">
                <span>Read article</span>
                <ArrowUpRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function BlogPage() {
  return (
    <div className="bg-[var(--lh-background)] pt-[calc(env(safe-area-inset-top,0px)+104px)] pb-16 text-[var(--lh-ink)] md:pb-24">
      <PublicContainer>
        <Suspense fallback={<EmptyJournalState />}>
          <JournalListContent />
        </Suspense>
      </PublicContainer>
    </div>
  );
}
