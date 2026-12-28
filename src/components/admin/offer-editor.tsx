"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MediaPickerDialog } from "@/components/admin/media-picker-dialog";

type OfferFormValue = {
  id?: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  terms: string;
  ctaLabel: string;
  ctaHref: string;
  coverImageId: string | null;
  startsOn: string | null;
  endsOn: string | null;
  sortOrder: number;
  seoTitle: string;
  seoDescription: string;
  publicationStatus?: string;
};

export function OfferEditor({ initial }: { initial: OfferFormValue }) {
  const router = useRouter();
  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [summary, setSummary] = useState(initial.summary);
  const [description, setDescription] = useState(initial.description);
  const [terms, setTerms] = useState(initial.terms);
  const [ctaLabel, setCtaLabel] = useState(initial.ctaLabel || "Enquire for Offer");
  const [ctaHref, setCtaHref] = useState(initial.ctaHref || "/booking");
  const [coverImageId, setCoverImageId] = useState(initial.coverImageId ?? "");
  const [startsOn, setStartsOn] = useState(initial.startsOn ?? "");
  const [endsOn, setEndsOn] = useState(initial.endsOn ?? "");
  const [sortOrder, setSortOrder] = useState(initial.sortOrder ?? 0);
  const [seoTitle, setSeoTitle] = useState(initial.seoTitle);
  const [seoDescription, setSeoDescription] = useState(initial.seoDescription);
  const [status, setStatus] = useState(initial.publicationStatus ?? "DRAFT");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  function buildPayload() {
    return {
      title,
      slug: slug || undefined,
      summary,
      description,
      terms,
      ctaLabel,
      ctaHref,
      coverImageId: coverImageId || null,
      startsOn: startsOn || null,
      endsOn: endsOn || null,
      sortOrder: Number(sortOrder) || 0,
      seoTitle,
      seoDescription,
    };
  }

  async function saveDraft() {
    setBusy(true);
    setNotice(null);
    const isNew = !initial.id;
    const response = await fetch(
      isNew ? "/api/v1/admin/offers" : `/api/v1/admin/offers/${initial.id}`,
      {
        method: isNew ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      },
    );
    const payload = await response.json();
    setBusy(false);
    if (!response.ok) {
      setNotice(payload?.error?.message ?? "Failed to save offer.");
      return;
    }
    if (isNew) {
      router.push(`/admin/offers/${payload.data.id}/edit`);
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
    const response = await fetch(`/api/v1/admin/offers/${initial.id}/publish`, {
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
    setNotice(action === "publish" ? "Offer published." : "Offer unpublished.");
    router.refresh();
  }

  async function archiveOffer() {
    if (!initial.id) return;
    setBusy(true);
    const response = await fetch(`/api/v1/admin/offers/${initial.id}`, { method: "DELETE" });
    setBusy(false);
    if (!response.ok) {
      setNotice("Failed to archive offer.");
      return;
    }
    router.push("/admin/offers");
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
              <Link href={`/admin/offers/${initial.id}/preview`} className="btn btn-line">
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
              <button type="button" disabled={busy} className="btn btn-line text-red-700" onClick={() => void archiveOffer()}>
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

        <label className="grid gap-2 text-sm">
          <span>Summary</span>
          <textarea className="min-h-20 rounded-xl border border-line px-3 py-2" value={summary} onChange={(e) => setSummary(e.target.value)} />
        </label>

        <label className="grid gap-2 text-sm">
          <span>Full Description</span>
          <textarea className="min-h-32 rounded-xl border border-line px-3 py-2" value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>

        <label className="grid gap-2 text-sm">
          <span>Terms &amp; Conditions</span>
          <textarea className="min-h-24 rounded-xl border border-line px-3 py-2" value={terms} onChange={(e) => setTerms(e.target.value)} />
        </label>

        <div className="grid gap-4 md:grid-cols-3">
          <label className="grid gap-2 text-sm">
            <span>Valid From (YYYY-MM-DD, Asia/Colombo)</span>
            <input type="date" className="rounded-xl border border-line px-3 py-2" value={startsOn} onChange={(e) => setStartsOn(e.target.value)} />
          </label>
          <label className="grid gap-2 text-sm">
            <span>Valid Until (YYYY-MM-DD, inclusive)</span>
            <input type="date" className="rounded-xl border border-line px-3 py-2" value={endsOn} onChange={(e) => setEndsOn(e.target.value)} />
          </label>
          <label className="grid gap-2 text-sm">
            <span>Sort Order</span>
            <input type="number" min={0} className="rounded-xl border border-line px-3 py-2" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <label className="grid gap-2 text-sm">
            <span>CTA Label</span>
            <input className="rounded-xl border border-line px-3 py-2" value={ctaLabel} onChange={(e) => setCtaLabel(e.target.value)} />
          </label>
          <label className="grid gap-2 text-sm">
            <span>CTA Destination</span>
            <input className="rounded-xl border border-line px-3 py-2" value={ctaHref} onChange={(e) => setCtaHref(e.target.value)} />
          </label>
          <label className="grid gap-2 text-sm">
            <span>Cover Image ID</span>
            <div className="flex gap-2">
              <input className="flex-1 rounded-xl border border-line px-3 py-2 text-xs" value={coverImageId} onChange={(e) => setCoverImageId(e.target.value)} />
              <button type="button" className="btn btn-line" onClick={() => setPickerOpen(true)}>Pick</button>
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
        open={pickerOpen}
        accept="image"
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => {
          setCoverImageId(asset.id);
          setPickerOpen(false);
        }}
      />
    </div>
  );
}
