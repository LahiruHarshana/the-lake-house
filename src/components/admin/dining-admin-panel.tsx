"use client";

import { useState } from "react";
import { toast } from "sonner";

type Dining = {
  id: string;
  title: string;
  summary: string;
  description: string;
  services: string[];
  mealInformation: string;
  publicationStatus: string;
};

export function DiningAdminPanel({ record }: { record: Dining }) {
  const [form, setForm] = useState(record);

  async function save(publish = false) {
    const res = await fetch(`/api/v1/admin/dining/${form.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        summary: form.summary,
        description: form.description,
        mealInformation: form.mealInformation,
        services: form.services,
        publicationStatus: publish ? "PUBLISHED" : form.publicationStatus,
      }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Dining content could not be saved.");
      return;
    }
    setForm(payload.data);
    toast.success(publish ? "Dining published." : "Dining saved.");
  }

  return (
    <div className="grid gap-4 rounded-3xl border border-line bg-white p-6">
      <label className="grid gap-2 text-sm" htmlFor="dining-title">
        <span>Dining page title</span>
        <span className="text-xs text-muted">Heading on the public Dining page and the Home dining section.</span>
        <input
          id="dining-title"
          className="rounded-xl border border-line px-3 py-2 text-sm"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
      </label>
      <label className="grid gap-2 text-sm" htmlFor="dining-summary">
        <span>Hero summary</span>
        <span className="text-xs text-muted">Introduction beside the Dining page heading.</span>
        <textarea
          id="dining-summary"
          className="min-h-24 rounded-xl border border-line px-3 py-2 text-sm"
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
        />
      </label>
      <label className="grid gap-2 text-sm" htmlFor="dining-description">
        <span>Philosophy description</span>
        <span className="text-xs text-muted">Philosophy section on the Dining page, and the Home dining section body.</span>
        <textarea
          id="dining-description"
          className="min-h-40 rounded-xl border border-line px-3 py-2 text-sm"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </label>
      <label className="grid gap-2 text-sm" htmlFor="dining-meal-information">
        <span>Kitchen and meal information</span>
        <span className="text-xs text-muted">Culinary Details copy on the Dining page.</span>
        <textarea
          id="dining-meal-information"
          className="min-h-24 rounded-xl border border-line px-3 py-2 text-sm"
          value={form.mealInformation}
          onChange={(e) => setForm({ ...form, mealInformation: e.target.value })}
        />
      </label>
      <div className="flex gap-2">
        <button type="button" className="btn btn-forest" onClick={() => void save(false)}>
          Save draft
        </button>
        <button type="button" className="btn btn-line" onClick={() => void save(true)}>
          Publish
        </button>
      </div>
    </div>
  );
}
