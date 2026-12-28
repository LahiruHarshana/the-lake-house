"use client";

import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";
import { MediaUploader } from "@/components/admin/media-uploader";

type Asset = {
  id: string;
  secureUrl: string;
  originalFilename: string;
  resourceType: string;
  alt: string;
  caption: string;
  folder: string;
};

export function MediaLibraryPanel({ initialAssets = [] }: { initialAssets?: Asset[] }) {
  const [assets, setAssets] = useState<Asset[]>(initialAssets);
  const [selected, setSelected] = useState<Asset | null>(null);
  const [usage, setUsage] = useState<{ usageCount: number; usageReferences: string[] } | null>(null);

  async function refresh() {
    const res = await fetch("/api/v1/admin/media?limit=48");
    const payload = await res.json();
    if (payload?.ok) setAssets(payload.data.items);
  }

  async function inspect(asset: Asset) {
    setSelected(asset);
    const res = await fetch(`/api/v1/admin/media/${asset.id}`);
    const payload = await res.json();
    if (payload?.ok) setUsage(payload.data);
  }

  async function saveMetadata() {
    if (!selected) return;
    const res = await fetch(`/api/v1/admin/media/${selected.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ alt: selected.alt, caption: selected.caption }),
    });
    if (res.ok) toast.success("Metadata updated.");
    else toast.error("Update failed.");
  }

  async function remove() {
    if (!selected) return;
    const res = await fetch(`/api/v1/admin/media/${selected.id}`, { method: "DELETE" });
    const payload = await res.json();
    if (!res.ok) {
      toast.error(payload?.error?.message ?? "Delete blocked.");
      return;
    }
    toast.success("Asset deleted.");
    setSelected(null);
    void refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <MediaUploader onRegistered={() => void refresh()} />
        <MotionGrid assets={assets} onSelect={inspect} />
      </div>
      <MotionAside selected={selected} setSelected={setSelected} usage={usage} onSave={() => void saveMetadata()} onDelete={() => void remove()} />
    </div>
  );
}

function MotionGrid({ assets, onSelect }: { assets: Asset[]; onSelect: (asset: Asset) => void }) {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {assets.map((asset) => (
        <button key={asset.id} type="button" className="overflow-hidden rounded-3xl border border-line bg-white text-left" onClick={() => onSelect(asset)}>
          {asset.resourceType === "image" ? (
            <Image src={asset.secureUrl} alt={asset.alt || asset.originalFilename} width={800} height={600} className="aspect-[4/3] w-full object-cover" />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center bg-ivory text-sm">Video</div>
          )}
          <p className="truncate px-3 py-2 text-sm">{asset.originalFilename}</p>
        </button>
      ))}
    </div>
  );
}

function MotionAside({
  selected,
  setSelected,
  usage,
  onSave,
  onDelete,
}: {
  selected: Asset | null;
  setSelected: (asset: Asset | null) => void;
  usage: { usageCount: number; usageReferences: string[] } | null;
  onSave: () => void;
  onDelete: () => void;
}) {
  if (!selected) return <p className="text-sm text-muted">Select an asset to edit metadata or review usage.</p>;
  return (
    <div className="rounded-3xl border border-line bg-white p-4 text-sm">
      <p className="font-medium">{selected.originalFilename}</p>
      <p className="text-muted">{selected.folder}</p>
      <label className="mt-3 grid gap-1">
        Alt text
        <input className="rounded-xl border border-line px-3 py-2" value={selected.alt} onChange={(e) => setSelected({ ...selected, alt: e.target.value })} />
      </label>
      <label className="mt-3 grid gap-1">
        Caption
        <textarea className="rounded-xl border border-line px-3 py-2" value={selected.caption} onChange={(e) => setSelected({ ...selected, caption: e.target.value })} />
      </label>
      <p className="mt-3 text-muted">Usage count: {usage?.usageCount ?? 0}</p>
      <ul className="mt-1 max-h-32 overflow-auto text-xs text-muted">
        {usage?.usageReferences.map((ref) => (
          <li key={ref}>{ref}</li>
        ))}
      </ul>
      <MotionActions onSave={onSave} onDelete={onDelete} />
    </div>
  );
}

function MotionActions({ onSave, onDelete }: { onSave: () => void; onDelete: () => void }) {
  return (
    <div className="mt-4 flex gap-2">
      <button type="button" className="btn btn-forest" onClick={onSave}>
        Save metadata
      </button>
      <button type="button" className="btn btn-line" onClick={onDelete}>
        Delete
      </button>
    </div>
  );
}