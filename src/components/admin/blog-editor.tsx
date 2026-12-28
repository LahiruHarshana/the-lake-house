"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MediaPickerDialog } from "@/components/admin/media-picker-dialog";

type BlogPostFormValue = {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  category: string;
  tags: string[];
  authorName: string;
  coverImageId: string | null;
  seoImageId: string | null;
  seoTitle: string;
  seoDescription: string;
  publicationStatus?: string;
};

export function BlogEditor({ initial }: { initial: BlogPostFormValue }) {
  const router = useRouter();
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [excerpt, setExcerpt] = useState(initial.excerpt);
  const [body, setBody] = useState(initial.body);
  const [category, setCategory] = useState(initial.category || "Journal");
  const [tagsText, setTagsText] = useState(initial.tags.join(", "));
  const [authorName, setAuthorName] = useState(initial.authorName || "The Lake House Koggala");
  const [coverImageId, setCoverImageId] = useState(initial.coverImageId ?? "");
  const [seoImageId, setSeoImageId] = useState(initial.seoImageId ?? "");
  const [seoTitle, setSeoTitle] = useState(initial.seoTitle);
  const [seoDescription, setSeoDescription] = useState(initial.seoDescription);
  const [status, setStatus] = useState(initial.publicationStatus ?? "DRAFT");
  const [pickerFor, setPickerFor] = useState<"cover" | "seo" | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  function buildPayload() {
    return {
      title,
      slug: slug || undefined,
      excerpt,
      body,
      category,
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      authorName,
      coverImageId: coverImageId || null,
      seoImageId: seoImageId || null,
      seoTitle,
      seoDescription,
    };
  }

  async function saveDraft() {
    setBusy(true);
    setNotice(null);
    const isNew = !initial.id;
    const response = await fetch(
      isNew ? "/api/v1/admin/blog" : `/api/v1/admin/blog/${initial.id}`,
      {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      },
    );
    const payload = await response.json();
    setBusy(false);
    if (!response.ok) {
      setNotice(payload?.error?.message ?? "Failed to save article.");
      return;
    }
    if (isNew) {
      router.push(`/admin/blog/${payload.data.id}/edit`);
      router.refresh();
      return;
    }
    setSlug(payload.data.slug);
    setNotice("Draft saved.");
    router.refresh();
  }

  async function togglePublish(action: "publish" | "unpublish") {
    if (!initial.id) return;
    setBusy(true);
    setNotice(null);
    const response = await fetch(`/api/v1/admin/blog/${initial.id}/publish`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    const payload = await response.json();
    setBusy(false);
    if (!response.ok) {
      setNotice(payload?.error?.message ?? "Failed to update publication status.");
      return;
    }
    setStatus(payload.data.publicationStatus);
    setNotice(action === "publish" ? "Article published." : "Article unpublished.");
    router.refresh();
  }

  async function archiveArticle() {
    if (!initial.id) return;
    setBusy(true);
    const response = await fetch(`/api/v1/admin/blog/${initial.id}`, { method: "DELETE" });
    setBusy(false);
    if (!response.ok) {
      setNotice("Failed to archive article.");
      return;
    }
    router.push("/admin/blog");
    router.refresh();
  }

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4">
        <span className="text-xs uppercase tracking-[0.16em] text-moss">Status: {status}</span>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={busy} className="btn btn-forest" onClick={() => void saveDraft()}>
            {initial.id ? "Save draft" : "Create draft"}
          </button>
          {initial.id ? (
            <>
              <Link href={`/admin/blog/${initial.id}/preview`} className="btn btn-line">
                Preview
              </Link>
              {status === "PUBLISHED" ? (
                <button
                  type="button"
                  disabled={busy}
                  className="btn btn-line"
                  onClick={() => void togglePublish("unpublish")}
                >
                  Unpublish
                </button>
              ) : (
                <button
                  type="button"
                  disabled={busy}
                  className="btn btn-line"
                  onClick={() => void togglePublish("publish")}
                >
                  Publish
                </button>
              )}
              <button type="button" disabled={busy} className="btn btn-line text-red-700" onClick={() => void archiveArticle()}>
                Archive
              </button>
            </>
          ) : null}
        </div>
      </div>

      {notice ? <p className="rounded-xl border border-line bg-mist px-4 py-2 text-sm text-forest">{notice}</p> : null}

      <div className="grid gap-6 rounded-2xl border border-line bg-white p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span>Title</span>
            <input className="rounded-xl border border-line px-3 py-2" value={title} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label className="grid gap-2 text-sm">
            <span>Slug (auto-generated if blank)</span>
            <input className="rounded-xl border border-line px-3 py-2" value={slug} onChange={(e) => setSlug(e.target.value)} />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <label className="grid gap-2 text-sm">
            <span>Category</span>
            <input className="rounded-xl border border-line px-3 py-2" value={category} onChange={(e) => setCategory(e.target.value)} />
          </label>
          <label className="grid gap-2 text-sm">
            <span>Author</span>
            <input className="rounded-xl border border-line px-3 py-2" value={authorName} onChange={(e) => setAuthorName(e.target.value)} />
          </label>
          <label className="grid gap-2 text-sm">
            <span>Tags (comma separated)</span>
            <input className="rounded-xl border border-line px-3 py-2" value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
          </label>
        </div>

        <label className="grid gap-2 text-sm">
          <span>Excerpt</span>
          <textarea className="min-h-20 rounded-xl border border-line px-3 py-2" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
        </label>

        <label className="grid gap-2 text-sm">
          <span>Article Body (separate paragraphs with a blank line; plain text only)</span>
          <textarea className="min-h-56 rounded-xl border border-line px-3 py-2" value={body} onChange={(e) => setBody(e.target.value)} />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span>Cover Image ID</span>
            <div className="flex gap-2">
              <input className="flex-1 rounded-xl border border-line px-3 py-2 text-xs" value={coverImageId} onChange={(e) => setCoverImageId(e.target.value)} />
              <button type="button" className="btn btn-line" onClick={() => setPickerFor("cover")}>Pick</button>
            </div>
          </label>
          <label className="grid gap-2 text-sm">
            <span>SEO Image ID</span>
            <div className="flex gap-2">
              <input className="flex-1 rounded-xl border border-line px-3 py-2 text-xs" value={seoImageId} onChange={(e) => setSeoImageId(e.target.value)} />
              <button type="button" className="btn btn-line" onClick={() => setPickerFor("seo")}>Pick</button>
            </div>
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <label className="grid gap-2 text-sm">
            <span>SEO Title</span>
            <input className="rounded-xl border border-line px-3 py-2" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
          </label>
          <label className="grid gap-2 text-sm">
            <span>SEO Description</span>
            <input className="rounded-xl border border-line px-3 py-2" value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} />
          </label>
        </div>
      </div>

      <MediaPickerDialog
        open={Boolean(pickerFor)}
        accept="image"
        onClose={() => setPickerFor(null)}
        onSelect={(asset) => {
          if (pickerFor === "cover") setCoverImageId(asset.id);
          if (pickerFor === "seo") setSeoImageId(asset.id);
          setPickerFor(null);
        }}
      />
    </div>
  );
}
