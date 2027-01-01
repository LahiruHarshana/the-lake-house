"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export type AdminExperienceItem = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description?: string;
  providerType: string;
  publicationStatus: string;
};

export function ExperienceAdminPanel({ initial }: { initial: AdminExperienceItem[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initial);
  const [form, setForm] = useState({ title: "", summary: "", providerType: "PROPERTY_OPERATED" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    title: "",
    summary: "",
    description: "",
    providerType: "PROPERTY_OPERATED",
  });
  const [busyId, setBusyId] = useState<string | null>(null);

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

  function startEdit(item: AdminExperienceItem) {
    setEditingId(item.id);
    setEditForm({
      title: item.title,
      summary: item.summary,
      description: item.description ?? "",
      providerType: item.providerType,
    });
  }

  async function saveEdit(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/v1/admin/experiences/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...editForm,
          providedByProperty: editForm.providerType === "PROPERTY_OPERATED",
        }),
      });
      const payload = await res.json().catch(() => null);
      if (res.ok && payload?.ok) {
        setItems((rows) => rows.map((row) => (row.id === id ? payload.data : row)));
        setEditingId(null);
        toast.success("Experience updated.");
        router.refresh();
      } else {
        toast.error(payload?.error?.message ?? "Experience could not be updated.");
      }
    } finally {
      setBusyId(null);
    }
  }

  async function updatePublicationStatus(id: string, publicationStatus: "PUBLISHED" | "DRAFT") {
    setBusyId(id);
    try {
      const res = await fetch(`/api/v1/admin/experiences/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ publicationStatus }),
      });
      const payload = await res.json().catch(() => null);
      if (res.ok && payload?.ok) {
        setItems((rows) => rows.map((row) => (row.id === id ? { ...row, publicationStatus } : row)));
        toast.success(publicationStatus === "PUBLISHED" ? "Experience published." : "Experience unpublished.");
        router.refresh();
      } else {
        toast.error(payload?.error?.message ?? "Status update failed.");
      }
    } finally {
      setBusyId(null);
    }
  }

  async function remove(id: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/v1/admin/experiences/${id}`, {
        method: "DELETE",
      });
      const payload = await res.json().catch(() => null);
      if (res.ok && payload?.ok) {
        setItems((rows) => rows.filter((row) => row.id !== id));
        if (editingId === id) setEditingId(null);
        toast.success("Experience deleted.");
        router.refresh();
      } else {
        toast.error(payload?.error?.message ?? "Delete failed.");
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="grid gap-4">
      <div className="rounded-3xl border border-line bg-white p-4">
        <div className="grid gap-2 sm:grid-cols-3">
          <input
            className="rounded-xl border border-line px-3 py-2 text-sm"
            placeholder="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <input
            className="rounded-xl border border-line px-3 py-2 text-sm"
            placeholder="Summary"
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
          />
          <select
            className="rounded-xl border border-line px-3 py-2 text-sm"
            value={form.providerType}
            onChange={(e) => setForm({ ...form, providerType: e.target.value })}
          >
            <option value="PROPERTY_OPERATED">Property operated</option>
            <option value="NEARBY_ATTRACTION">Nearby attraction</option>
            <option value="EXTERNAL_PROVIDER">External provider</option>
          </select>
        </div>
        <button type="button" className="btn btn-forest mt-3" onClick={() => void create()}>
          Add experience
        </button>
      </div>
      {items.map((item) => {
        const isEditing = editingId === item.id;
        const isPublished = item.publicationStatus === "PUBLISHED";
        const isBusy = busyId === item.id;

        return (
          <article key={item.id} className="rounded-2xl border border-line bg-white px-4 py-3 text-sm">
            {isEditing ? (
              <div className="grid gap-3">
                <div className="grid gap-2 sm:grid-cols-3">
                  <input
                    className="rounded-xl border border-line px-3 py-2 text-sm"
                    placeholder="Title"
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  />
                  <input
                    className="rounded-xl border border-line px-3 py-2 text-sm"
                    placeholder="Summary"
                    value={editForm.summary}
                    onChange={(e) => setEditForm({ ...editForm, summary: e.target.value })}
                  />
                  <select
                    className="rounded-xl border border-line px-3 py-2 text-sm"
                    value={editForm.providerType}
                    onChange={(e) => setEditForm({ ...editForm, providerType: e.target.value })}
                  >
                    <option value="PROPERTY_OPERATED">Property operated</option>
                    <option value="NEARBY_ATTRACTION">Nearby attraction</option>
                    <option value="EXTERNAL_PROVIDER">External provider</option>
                  </select>
                </div>
                <textarea
                  className="min-h-20 rounded-xl border border-line px-3 py-2 text-sm"
                  placeholder="Full description"
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-forest"
                    disabled={isBusy}
                    onClick={() => void saveEdit(item.id)}
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    className="btn btn-line"
                    disabled={isBusy}
                    onClick={() => setEditingId(null)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-medium">{item.title}</p>
                  {item.summary ? <p className="text-xs text-muted">{item.summary}</p> : null}
                  <p className="text-muted">
                    {item.providerType} · {item.publicationStatus}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-line"
                    disabled={isBusy}
                    onClick={() => startEdit(item)}
                  >
                    Edit
                  </button>
                  {isPublished ? (
                    <button
                      type="button"
                      className="btn btn-line"
                      disabled={isBusy}
                      onClick={() => void updatePublicationStatus(item.id, "DRAFT")}
                    >
                      Unpublish
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-line"
                      disabled={isBusy}
                      onClick={() => void updatePublicationStatus(item.id, "PUBLISHED")}
                    >
                      Publish
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-line text-red-700"
                    disabled={isBusy}
                    onClick={() => void remove(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
