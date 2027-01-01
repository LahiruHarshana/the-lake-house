"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { MediaPickerDialog } from "@/components/admin/media-picker-dialog";
import { toMinorUnits } from "@/lib/money";

const tabs = ["General", "Details", "Amenities", "Media", "Pricing", "SEO", "Publishing"] as const;
const ROOM_CURRENCIES = ["LKR", "USD", "EUR", "GBP"] as const;
type RoomCurrency = (typeof ROOM_CURRENCIES)[number];

type RoomDetail = {
  id?: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  maxGuests: number | null;
  maxAdults: number | null;
  maxChildren: number | null;
  bedroomCount: number | null;
  bedConfigurations: string[];
  bathroom: string;
  bathroomCount: number | null;
  size: string;
  sizeUnit: string;
  viewType: string;
  features: string[];
  amenityIds: string[];
  coverImageId: string | null;
  galleryImageIds: string[];
  galleryItems: { mediaId: string; caption: string; alt: string; sortOrder: number }[];
  videoId: string | null;
  hasUnpublishedChanges?: boolean;
  baseRate: { amountMinor: number; currency: string } | null;
  priceVisible: boolean;
  featured: boolean;
  publicationStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  seoTitle: string;
  seoDescription: string;
  seoImageId: string | null;
  sortOrder: number;
  revision: number;
};

type Amenity = { id: string; name: string; category: string; roomTypeCount?: number };

const emptyRoom: RoomDetail = {
  name: "",
  slug: "",
  shortDescription: "",
  description: "",
  maxGuests: null,
  maxAdults: null,
  maxChildren: null,
  bedroomCount: null,
  bedConfigurations: [],
  bathroom: "",
  bathroomCount: null,
  size: "",
  sizeUnit: "sqm",
  viewType: "",
  features: [],
  amenityIds: [],
  coverImageId: null,
  galleryImageIds: [],
  galleryItems: [],
  videoId: null,
  baseRate: null,
  priceVisible: false,
  featured: false,
  publicationStatus: "DRAFT",
  seoTitle: "",
  seoDescription: "",
  seoImageId: null,
  sortOrder: 0,
  revision: 1,
};

export function RoomTypeEditor({ room, amenities }: { room?: RoomDetail; amenities: Amenity[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof tabs)[number]>("General");
  const [form, setForm] = useState<RoomDetail>(room ?? emptyRoom);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [picker, setPicker] = useState<null | "cover" | "video" | "seo" | "gallery">(null);
  const [rateDisplay, setRateDisplay] = useState(
    room?.baseRate ? String(room.baseRate.amountMinor / 100) : "",
  );
  const [bedLine, setBedLine] = useState(room?.bedConfigurations.join(", ") ?? "");

  function patch(partial: Partial<RoomDetail>) {
    setForm((current) => ({ ...current, ...partial }));
    setDirty(true);
  }

  async function save(): Promise<boolean> {
    setBusy(true);
    const currency: RoomCurrency = ROOM_CURRENCIES.includes((form.baseRate?.currency ?? "LKR") as RoomCurrency)
      ? ((form.baseRate?.currency ?? "LKR") as RoomCurrency)
      : "LKR";
    const galleryItems = form.galleryItems.length
      ? form.galleryItems
      : form.galleryImageIds.map((mediaId, index) => ({ mediaId, caption: "", alt: "", sortOrder: index }));
    const bedConfigurations = bedLine
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const payload = {
      ...form,
      bedConfigurations,
      galleryItems,
      baseRate:
        rateDisplay.trim() === ""
          ? null
          : {
              amountMinor: toMinorUnits(Number(rateDisplay), currency),
              currency,
            },
    };
    const endpoint = form.id ? `/api/v1/admin/rooms/${form.id}` : "/api/v1/admin/rooms";
    const method = form.id ? "PATCH" : "POST";
    const response = await fetch(endpoint, {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok || !data?.ok) {
      toast.error(data?.error?.message ?? "Room could not be saved.");
      return false;
    }
    toast.success(form.publicationStatus === "PUBLISHED" ? "Room saved and published." : "Room saved.");
    setDirty(false);
    if (!form.id) {
      router.push(`/admin/rooms/${data.data.id}/edit`);
    } else {
      setForm((current) => ({
        ...current,
        bedConfigurations,
        revision: data.data.revision,
        publicationStatus: data.data.publicationStatus ?? current.publicationStatus,
        hasUnpublishedChanges: Boolean(data.data.hasUnpublishedChanges),
      }));
      router.refresh();
    }
    return true;
  }

  async function setStatus(status: "DRAFT" | "PUBLISHED" | "ARCHIVED") {
    if (!form.id) {
      toast.error("Save the room type before changing publication status.");
      return;
    }
    if (status === "PUBLISHED" && dirty) {
      const saved = await save();
      if (!saved) return;
    }
    const response = await fetch(`/api/v1/admin/rooms/${form.id}/status`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await response.json();
    if (!response.ok || !data?.ok) {
      toast.error(data?.error?.message ?? "Status could not be updated.");
      return;
    }
    setForm((current) => ({
      ...current,
      publicationStatus: status,
      hasUnpublishedChanges: false,
      revision: data.data.revision,
    }));
    toast.success(`Room is now ${status.toLowerCase()}.`);
    router.refresh();
  }

  return (
    <div className="grid gap-6">
      <MotionUnsaved dirty={dirty} />
      <div className="flex flex-wrap gap-2">
        {tabs.map((label) => (
          <button
            key={label}
            type="button"
            className={`rounded-full px-4 py-2 text-sm ${tab === label ? "bg-forest text-white" : "border border-line"}`}
            onClick={() => setTab(label)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="rounded-3xl border border-line bg-white p-6">
        {tab === "General" ? (
          <div className="grid gap-4">
            <Field label="Room name" value={form.name} onChange={(v) => patch({ name: v })} />
            <Field label="Slug" value={form.slug} onChange={(v) => patch({ slug: v })} />
            <TextArea label="Short description" value={form.shortDescription} onChange={(v) => patch({ shortDescription: v })} />
            <TextArea label="Full description" value={form.description} onChange={(v) => patch({ description: v })} rows={8} />
            <NumberField label="Display order" value={form.sortOrder} onChange={(v) => patch({ sortOrder: v })} />
          </div>
        ) : null}
        {tab === "Details" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <NullableNumber label="Maximum guests" value={form.maxGuests} onChange={(v) => patch({ maxGuests: v })} />
            <NullableNumber label="Maximum adults" value={form.maxAdults} onChange={(v) => patch({ maxAdults: v })} />
            <NullableNumber label="Maximum children" value={form.maxChildren} onChange={(v) => patch({ maxChildren: v })} />
            <NullableNumber label="Bedrooms" value={form.bedroomCount} onChange={(v) => patch({ bedroomCount: v })} />
            <Field
              label="Bed configuration"
              value={bedLine}
              onChange={(v) => {
                setBedLine(v);
                setDirty(true);
              }}
            />
            <Field label="Bathroom notes" value={form.bathroom} onChange={(v) => patch({ bathroom: v })} />
            <NullableNumber label="Bathroom count" value={form.bathroomCount} onChange={(v) => patch({ bathroomCount: v })} />
            <Field label="Room size" value={form.size} onChange={(v) => patch({ size: v })} />
            <Field label="Size unit" value={form.sizeUnit} onChange={(v) => patch({ sizeUnit: v })} />
            <Field label="View type" value={form.viewType} onChange={(v) => patch({ viewType: v })} />
          </div>
        ) : null}
        {tab === "Amenities" ? (
          <MotionAmenityGrid amenities={amenities} selected={form.amenityIds} onChange={(amenityIds) => patch({ amenityIds })} />
        ) : null}
        {tab === "Media" ? (
          <MotionMediaTab form={form} patch={patch} setPicker={setPicker} />
        ) : null}
        {tab === "Pricing" ? (
          <MotionPricing
            rateDisplay={rateDisplay}
            setRateDisplay={(value) => {
              setRateDisplay(value);
              setDirty(true);
            }}
            form={form}
            patch={patch}
          />
        ) : null}
        {tab === "SEO" ? (
          <div className="grid gap-4">
            <Field label="SEO title" value={form.seoTitle} onChange={(v) => patch({ seoTitle: v })} />
            <TextArea label="Meta description" value={form.seoDescription} onChange={(v) => patch({ seoDescription: v })} />
            <p className="text-sm text-muted">SEO image id: {form.seoImageId ?? "Not set"}</p>
            <button type="button" className="btn btn-line w-fit" onClick={() => setPicker("seo")}>
              Choose SEO image
            </button>
          </div>
        ) : null}
        {tab === "Publishing" ? (
          <MotionPublishTab form={form} onPublish={() => void setStatus("PUBLISHED")} onUnpublish={() => void setStatus("DRAFT")} onArchive={() => void setStatus("ARCHIVED")} patch={patch} />
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-forest" disabled={busy} onClick={() => void save()}>
          Save changes
        </button>
        {form.id ? (
          <button type="button" className="btn btn-line" disabled={busy} onClick={() => void setStatus("PUBLISHED")}>
            Publish
          </button>
        ) : null}
        {form.id ? (
          <a className="btn btn-line" href={`/admin/rooms/${form.id}/preview`} target="_blank" rel="noreferrer">
            Preview draft
          </a>
        ) : null}
        {form.id && form.publicationStatus === "PUBLISHED" ? (
          <a className="btn btn-line" href={`/rooms/${form.slug}`} target="_blank" rel="noreferrer">
            View published page
          </a>
        ) : null}
      </div>
      <MediaPickerDialog
        open={picker !== null}
        onClose={() => setPicker(null)}
        accept={picker === "video" ? "video" : "image"}
        onSelect={(asset) => {
          if (picker === "cover") patch({ coverImageId: asset.id });
          if (picker === "video") patch({ videoId: asset.id });
          if (picker === "seo") patch({ seoImageId: asset.id });
          if (picker === "gallery") {
            const next = [
              ...(form.galleryItems.length ? form.galleryItems : form.galleryImageIds.map((mediaId, i) => ({ mediaId, caption: "", alt: "", sortOrder: i }))),
              { mediaId: asset.id, caption: asset.originalFilename, alt: asset.alt || "", sortOrder: form.galleryItems.length },
            ];
            patch({ galleryItems: next, galleryImageIds: next.map((item) => item.mediaId) });
          }
        }}
      />
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="grid gap-2 text-sm">
      <span>{label}</span>
      <input className="rounded-xl border border-line px-3 py-2" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function TextArea({ label, value, onChange, rows = 4 }: { label: string; value: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <label className="grid gap-2 text-sm">
      <span>{label}</span>
      <textarea className="rounded-xl border border-line px-3 py-2" rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="grid gap-2 text-sm">
      <span>{label}</span>
      <input type="number" className="rounded-xl border border-line px-3 py-2" value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

function NullableNumber({ label, value, onChange }: { label: string; value: number | null; onChange: (v: number | null) => void }) {
  return (
    <label className="grid gap-2 text-sm">
      <span>{label}</span>
      <input
        type="number"
        className="rounded-xl border border-line px-3 py-2"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
      />
    </label>
  );
}

function MotionUnsaved({ dirty }: { dirty: boolean }) {
  return dirty ? <p className="text-sm text-amber-800">You have unsaved changes.</p> : null;
}

function MotionAmenityGrid({
  amenities,
  selected,
  onChange,
}: {
  amenities: Amenity[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const categories = [...new Set(amenities.map((item) => item.category))].sort();
  const rows = amenities.filter((item) => {
    if (category && item.category !== category) return false;
    if (!query.trim()) return true;
    return item.name.toLowerCase().includes(query.trim().toLowerCase());
  });
  return (
    <div className="grid gap-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <input className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Search amenities" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="rounded-xl border border-line px-3 py-2 text-sm" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>
      <p className="text-sm text-muted">{selected.length} selected</p>
      <div className="grid gap-2">
        {rows.map((amenity) => (
          <label key={amenity.id} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2 text-sm">
            <input
              type="checkbox"
              checked={selected.includes(amenity.id)}
              onChange={() =>
                onChange(selected.includes(amenity.id) ? selected.filter((x) => x !== amenity.id) : [...selected, amenity.id])
              }
            />
            <span className="flex-1">{amenity.name}</span>
            <span className="text-muted">{amenity.category}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function MotionMediaTab({ form, patch, setPicker }: { form: RoomDetail; patch: (p: Partial<RoomDetail>) => void; setPicker: (v: "cover" | "video" | "seo" | "gallery") => void }) {
  const items = form.galleryItems.length
    ? [...form.galleryItems].sort((a, b) => a.sortOrder - b.sortOrder)
    : form.galleryImageIds.map((mediaId, index) => ({ mediaId, caption: "", alt: "", sortOrder: index }));
  function updateGallery(next: typeof items) {
    const galleryItems = next.map((item, index) => ({ ...item, sortOrder: index }));
    patch({ galleryItems, galleryImageIds: galleryItems.map((item) => item.mediaId) });
  }
  return (
    <div className="grid gap-4">
      <p className="text-sm">Cover: {form.coverImageId ?? "Not set"}</p>
      <div className="flex gap-2">
        <button type="button" className="btn btn-line w-fit" onClick={() => setPicker("cover")}>
          Choose cover image
        </button>
        {form.coverImageId ? (
          <button type="button" className="btn btn-line" onClick={() => patch({ coverImageId: null })}>
            Remove cover assignment
          </button>
        ) : null}
      </div>
      <p className="text-sm font-medium">Gallery</p>
      <div className="grid gap-3">
        {items.map((item, index) => (
          <div key={`${item.mediaId}-${index}`} className="rounded-2xl border border-line p-3 text-sm">
            <p className="text-muted">Media id: {item.mediaId}</p>
            <label className="mt-2 grid gap-1">
              Caption
              <input
                className="rounded-xl border border-line px-3 py-2"
                value={item.caption}
                onChange={(e) => {
                  const next = items.map((row, i) => (i === index ? { ...row, caption: e.target.value } : row));
                  updateGallery(next);
                }}
              />
            </label>
            <label className="mt-2 grid gap-1">
              Alternative text
              <input
                className="rounded-xl border border-line px-3 py-2"
                value={item.alt}
                onChange={(e) => {
                  const next = items.map((row, i) => (i === index ? { ...row, alt: e.target.value } : row));
                  updateGallery(next);
                }}
              />
            </label>
            <MotionGalleryControls
              index={index}
              total={items.length}
              onMove={(direction) => {
                const target = index + direction;
                if (target < 0 || target >= items.length) return;
                const next = [...items];
                const [moved] = next.splice(index, 1);
                next.splice(target, 0, moved);
                updateGallery(next);
              }}
              onRemove={() => updateGallery(items.filter((_, i) => i !== index))}
            />
          </div>
        ))}
      </div>
      <button type="button" className="btn btn-line w-fit" onClick={() => setPicker("gallery")}>
        Add gallery image
      </button>
      <p className="text-sm">Video: {form.videoId ?? "Not set"}</p>
      <MotionVideoPick form={form} patch={patch} setPicker={setPicker} />
    </div>
  );
}

function MotionGalleryControls({
  index,
  total,
  onMove,
  onRemove,
}: {
  index: number;
  total: number;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" className="btn btn-line" disabled={index === 0} onClick={() => onMove(-1)}>
        Move up
      </button>
      <button type="button" className="btn btn-line" disabled={index >= total - 1} onClick={() => onMove(1)}>
        Move down
      </button>
      <button type="button" className="btn btn-line" onClick={onRemove}>
        Remove assignment
      </button>
    </div>
  );
}

function MotionVideoPick({ form, patch, setPicker }: { form: RoomDetail; patch: (p: Partial<RoomDetail>) => void; setPicker: (v: "cover" | "video" | "seo" | "gallery") => void }) {
  return (
    <div className="flex gap-2">
      <button type="button" className="btn btn-line w-fit" onClick={() => setPicker("video")}>
        Choose video
      </button>
      {form.videoId ? (
        <button type="button" className="btn btn-line" onClick={() => patch({ videoId: null })}>
          Remove video assignment
        </button>
      ) : null}
    </div>
  );
}

function MotionPricing({ rateDisplay, setRateDisplay, form, patch }: { rateDisplay: string; setRateDisplay: (v: string) => void; form: RoomDetail; patch: (p: Partial<RoomDetail>) => void }) {
  const currency = form.baseRate?.currency ?? "LKR";
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="grid gap-2 text-sm">
        <span>Base nightly rate (optional)</span>
        <input className="rounded-xl border border-line px-3 py-2" value={rateDisplay} onChange={(e) => setRateDisplay(e.target.value)} />
      </label>
      <label className="grid gap-2 text-sm">
        <span>Currency</span>
        <select
          className="rounded-xl border border-line px-3 py-2"
          value={currency}
          onChange={(e) =>
            patch({
              baseRate: {
                amountMinor: form.baseRate?.amountMinor ?? 0,
                currency: e.target.value as RoomCurrency,
              },
            })
          }
        >
          {ROOM_CURRENCIES.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input type="checkbox" checked={form.priceVisible} onChange={(e) => patch({ priceVisible: e.target.checked })} />
        Show price on public website
      </label>
    </div>
  );
}

function MotionPublishTab({ form, onPublish, onUnpublish, onArchive, patch }: { form: RoomDetail; onPublish: () => void; onUnpublish: () => void; onArchive: () => void; patch: (p: Partial<RoomDetail>) => void }) {
  return (
    <div className="grid gap-4">
      <p className="text-sm">
        Status: <strong>{form.publicationStatus}</strong> · Revision {form.revision}
        {form.hasUnpublishedChanges ? " · Unpublished draft changes" : ""}
      </p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.featured} onChange={(e) => patch({ featured: e.target.checked })} />
        Featured on listings
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-forest" onClick={onPublish}>
          Publish
        </button>
        <button type="button" className="btn btn-line" onClick={onUnpublish}>
          Unpublish
        </button>
        <button type="button" className="btn btn-line" onClick={onArchive}>
          Archive
        </button>
      </div>
    </div>
  );
}