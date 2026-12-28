"use client";

import { useState } from "react";
import { toast } from "sonner";

type Experience = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  providerType: string;
  publicationStatus: string;
};

export function ExperienceAdminPanel({ initial }: { initial: Experience[] }) {
  const [items, setItems] = useState(initial);
  const [form, setForm] = useState({ title: "", summary: "", providerType: "PROPERTY_OPERATED" });

  async function create() {
    const res = await fetch("/api/v1/admin/experiences", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...form, providedByProperty: form.providerType === "PROPERTY_OPERATED" }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Experience could not be created.");
      return;
    }
    setItems((rows) => [...rows, payload.data]);
    setForm({ title: "", summary: "", providerType: "PROPERTY_OPERATED" });
    toast.success("Experience created.");
  }

  async function publish(id: string) {
    const res = await fetch(`/api/v1/admin/experiences/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ publicationStatus: "PUBLISHED" }),
    });
    if (res.ok) toast.success("Experience published.");
    else toast.error("Publish failed.");
  }

  return (
    <div className="grid gap-4">
      <div className="rounded-3xl border border-line bg-white p-4">
        <div className="grid gap-2 sm:grid-cols-3">
          <input className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Summary" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
          <select className="rounded-xl border border-line px-3 py-2 text-sm" value={form.providerType} onChange={(e) => setForm({ ...form, providerType: e.target.value })}>
            <option value="PROPERTY_OPERATED">Property operated</option>
            <option value="NEARBY_ATTRACTION">Nearby attraction</option>
            <option value="EXTERNAL_PROVIDER">External provider</option>
          </select>
        </div>
        <button type="button" className="btn btn-forest mt-3" onClick={() => void create()}>
          Add experience
        </button>
      </div>
      {items.map((item) => (
        <article key={item.id} className="flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3 text-sm">
          <div>
            <p className="font-medium">{item.title}</p>
            <p className="text-muted">
              {item.providerType} · {item.publicationStatus}
            </p>
          </div>
          <button type="button" className="btn btn-line" onClick={() => void publish(item.id)}>
            Publish
          </button>
        </article>
      ))}
    </div>
  );
}