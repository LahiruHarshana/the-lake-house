"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type RoomFormState = {
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  publicationStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  revision?: number;
};

export function RoomTypeForm({ room }: { room?: RoomFormState & { id?: string } }) {
  const router = useRouter();
  const [form, setForm] = useState<RoomFormState>({
    name: room?.name ?? "",
    slug: room?.slug ?? "",
    shortDescription: room?.shortDescription ?? "",
    description: room?.description ?? "",
    publicationStatus: room?.publicationStatus ?? "DRAFT",
    revision: room?.revision,
  });
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    const endpoint = room?.id ? `/api/v1/admin/rooms/${room.id}` : "/api/v1/admin/rooms";
    const method = room?.id ? "PATCH" : "POST";
    const response = await fetch(endpoint, {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const payload = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Room type could not be saved.");
      return;
    }
    toast.success("Room type saved.");
    router.push(`/admin/rooms/${payload.data.id}/edit`);
    router.refresh();
  }

  async function publish() {
    if (!room?.id) {
      toast.error("Save the draft before publishing.");
      return;
    }
    setBusy(true);
    const response = await fetch(`/api/v1/admin/rooms/${room.id}/status`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status: "PUBLISHED" }),
    });
    setBusy(false);
    const payload = await response.json().catch(() => null);
    if (!response.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Room type could not be published.");
      return;
    }
    toast.success("Room type published.");
    router.refresh();
  }

  return (
    <div className="grid gap-5 rounded-3xl border border-line bg-white p-6">
      <label className="grid gap-2 text-sm">
        <span>Name</span>
        <input className="rounded-xl border border-line px-3 py-2" value={form.name} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} />
      </label>
      <label className="grid gap-2 text-sm">
        <span>Slug</span>
        <input className="rounded-xl border border-line px-3 py-2" value={form.slug} onChange={(e) => setForm((s) => ({ ...s, slug: e.target.value }))} />
      </label>
      <label className="grid gap-2 text-sm">
        <span>Short description</span>
        <textarea className="min-h-24 rounded-xl border border-line px-3 py-2" value={form.shortDescription} onChange={(e) => setForm((s) => ({ ...s, shortDescription: e.target.value }))} />
      </label>
      <label className="grid gap-2 text-sm">
        <span>Full description</span>
        <textarea className="min-h-40 rounded-xl border border-line px-3 py-2" value={form.description} onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))} />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn btn-forest" disabled={busy} onClick={() => void save()}>
          Save
        </button>
        {room?.id ? (
          <button type="button" className="btn btn-line" disabled={busy} onClick={() => void publish()}>
            Publish
          </button>
        ) : null}
      </div>
    </div>
  );
}