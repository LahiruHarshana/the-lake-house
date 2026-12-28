"use client";

import { useState } from "react";
import { toast } from "sonner";
import { MediaPickerDialog } from "@/components/admin/media-picker-dialog";

type Category = { id: string; name: string; slug: string; publishedCount: number };
type Item = { id: string; categoryId: string; secureUrl: string; caption: string; publicationStatus: string };

export function GalleryAdminPanel({
  initialCategories,
  initialCategoryId = "",
  initialItems = [],
}: {
  initialCategories: Category[];
  initialCategoryId?: string;
  initialItems?: Item[];
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [categoryId, setCategoryId] = useState((initialCategoryId || initialCategories[0]?.id) ?? "");
  const [items, setItems] = useState<Item[]>(initialItems);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  async function loadItems(id: string) {
    const res = await fetch(`/api/v1/admin/gallery/items?categoryId=${id}`);
    const payload = await res.json();
    if (payload?.ok) setItems(payload.data);
  }

  function selectCategory(id: string) {
    setCategoryId(id);
    void loadItems(id);
  }

  async function createCategory() {
    const res = await fetch("/api/v1/admin/gallery/categories", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, slug }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Category could not be created.");
      return;
    }
    setCategories((rows) => [...rows, { ...payload.data, publishedCount: 0 }]);
    setCategoryId(payload.data.id);
    setName("");
    setSlug("");
    toast.success("Category created.");
  }

  async function publishItem(id: string) {
    const res = await fetch(`/api/v1/admin/gallery/items/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ publicationStatus: "PUBLISHED" }),
    });
    if (!res.ok) toast.error("Could not publish image.");
    else {
      toast.success("Gallery image published.");
      void loadItems(categoryId);
    }
  }

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="rounded-3xl border border-line bg-white p-4">
          <p className="text-xs uppercase tracking-wide text-muted">Categories</p>
          <ul className="mt-3 grid gap-1">
            {categories.map((cat) => (
              <li key={cat.id}>
                <button type="button" className={`w-full rounded-xl px-3 py-2 text-left text-sm ${categoryId === cat.id ? "bg-forest text-white" : ""}`} onClick={() => selectCategory(cat.id)}>
                  {cat.name} ({cat.publishedCount})
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-2">
            <input className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <input className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="slug" value={slug} onChange={(e) => setSlug(e.target.value)} />
            <button type="button" className="btn btn-line" onClick={() => void createCategory()}>
              Add category
            </button>
          </div>
        </div>
        <div className="rounded-3xl border border-line bg-white p-4">
          <MotionToolbar onAdd={() => setPickerOpen(true)} categoryId={categoryId} />
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {items.map((item) => (
              <article key={item.id} className="rounded-2xl border border-line p-3 text-sm">
                <p>{item.caption || "Untitled"}</p>
                <p className="text-muted">{item.publicationStatus}</p>
                <button type="button" className="btn btn-line mt-2" onClick={() => void publishItem(item.id)}>
                  Publish
                </button>
              </article>
            ))}
            {items.length === 0 ? <p className="text-muted">No images in this category yet.</p> : null}
          </div>
        </div>
      </div>
      <MediaPickerDialog
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => {
          void fetch("/api/v1/admin/gallery/items", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ categoryId, mediaId: asset.id, caption: asset.originalFilename }),
          }).then(() => loadItems(categoryId));
        }}
      />
    </>
  );
}

function MotionToolbar({ onAdd, categoryId }: { onAdd: () => void; categoryId: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <p className="text-sm text-muted">Category {categoryId || "—"}</p>
      <button type="button" className="btn btn-forest" disabled={!categoryId} onClick={onAdd}>
        Add from media library
      </button>
    </div>
  );
}