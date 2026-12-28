"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

export type MediaPickerAsset = {
  id: string;
  secureUrl: string;
  alt: string;
  originalFilename: string;
  resourceType: string;
};

export function MediaPickerDialog({
  open,
  onClose,
  onSelect,
  accept = "image",
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: MediaPickerAsset) => void;
  accept?: "image" | "video" | "any";
}) {
  const [items, setItems] = useState<MediaPickerAsset[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    void (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/v1/admin/media?limit=48&q=${encodeURIComponent(q)}`);
        const payload = await res.json();
        if (!active || !payload?.ok) return;
        setItems(
          (payload.data.items as MediaPickerAsset[]).filter((item) => {
            if (accept === "any") return true;
            if (accept === "video") return item.resourceType === "video";
            return item.resourceType === "image";
          }),
        );
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [open, q, accept]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
      <div className="max-h-[85vh] w-full max-w-4xl overflow-auto rounded-3xl bg-white p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-medium">Choose media</h2>
          <button type="button" className="btn btn-line" onClick={onClose}>
            Close
          </button>
        </div>
        <input
          className="mt-4 w-full rounded-xl border border-line px-3 py-2 text-sm"
          placeholder="Search media"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        {loading ? <p className="mt-4 text-sm text-muted">Loading…</p> : null}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              className="overflow-hidden rounded-2xl border border-line text-left"
              onClick={() => {
                onSelect(item);
                onClose();
              }}
            >
              {item.resourceType === "image" ? (
                <Image src={item.secureUrl} alt={item.alt || item.originalFilename} width={400} height={300} className="aspect-[4/3] w-full object-cover" />
              ) : (
                <div className="flex aspect-[4/3] items-center justify-center bg-ivory text-sm">Video</div>
              )}
              <p className="truncate px-3 py-2 text-xs">{item.originalFilename || item.id}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}