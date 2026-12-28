"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

type Amenity = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  scope: string;
  active: boolean;
  publicationStatus: string;
  sortOrder: number;
  roomTypeCount?: number;
};

export function AmenityAdminPanel({ initial }: { initial: Amenity[] }) {
  const [items, setItems] = useState(initial);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [form, setForm] = useState({ name: "", category: "General Facilities", scope: "BOTH" });
  const [editing, setEditing] = useState<Amenity | null>(null);

  const categories = useMemo(() => [...new Set(items.map((item) => item.category).filter(Boolean))].sort(), [items]);

  const filtered = useMemo(() => {
    return items
      .filter((item) => (showArchived ? item.publicationStatus === "ARCHIVED" : item.publicationStatus !== "ARCHIVED"))
      .filter((item) => (category ? item.category === category : true))
      .filter((item) => (query.trim() ? item.name.toLowerCase().includes(query.trim().toLowerCase()) : true))
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name));
  }, [items, query, category, showArchived]);

  async function create() {
    const res = await fetch("/api/v1/admin/amenities", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Amenity could not be created.");
      return;
    }
    setItems((rows) => [...rows, { ...payload.data, roomTypeCount: 0, publicationStatus: "PUBLISHED", description: "", sortOrder: payload.data.sortOrder ?? 0 }]);
    setForm({ name: "", category: "General Facilities", scope: "BOTH" });
    toast.success("Amenity created.");
  }

  async function saveEdit() {
    if (!editing) return;
    const res = await fetch(`/api/v1/admin/amenities/${editing.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: editing.name,
        description: editing.description,
        category: editing.category,
        scope: editing.scope,
        sortOrder: editing.sortOrder,
        active: editing.active,
      }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Amenity could not be saved.");
      return;
    }
    setItems((rows) => rows.map((row) => (row.id === editing.id ? { ...row, ...payload.data } : row)));
    setEditing(null);
    toast.success("Amenity updated.");
  }

  async function archive(item: Amenity) {
    if ((item.roomTypeCount ?? 0) > 0) {
      toast.error("This amenity is still assigned to room types.");
      return;
    }
    const res = await fetch(`/api/v1/admin/amenities/${item.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ publicationStatus: "ARCHIVED", active: false }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error("Could not archive amenity.");
      return;
    }
    setItems((rows) => rows.map((row) => (row.id === item.id ? { ...row, publicationStatus: "ARCHIVED", active: false } : row)));
    toast.success("Amenity archived.");
  }

  async function restore(item: Amenity) {
    const res = await fetch(`/api/v1/admin/amenities/${item.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ publicationStatus: "PUBLISHED", active: true }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error("Could not restore amenity.");
      return;
    }
    setItems((rows) => rows.map((row) => (row.id === item.id ? { ...row, publicationStatus: "PUBLISHED", active: true } : row)));
    toast.success("Amenity reactivated.");
  }

  async function move(item: Amenity, direction: -1 | 1) {
    const nextOrder = Math.max(0, item.sortOrder + direction);
    const res = await fetch(`/api/v1/admin/amenities/${item.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sortOrder: nextOrder }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) return;
    setItems((rows) => rows.map((row) => (row.id === item.id ? { ...row, sortOrder: nextOrder } : row)));
  }

  return (
    <div className="grid gap-6">
      <HullToolbar
        query={query}
        setQuery={setQuery}
        category={category}
        setCategory={setCategory}
        categories={categories}
        showArchived={showArchived}
        setShowArchived={setShowArchived}
      />
      <div className="rounded-3xl border border-line bg-white p-4">
        <p className="text-sm font-medium">New amenity</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <input className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
          <select className="rounded-xl border border-line px-3 py-2 text-sm" value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value })}>
            <option value="PROPERTY">PROPERTY</option>
            <option value="ROOM">ROOM</option>
            <option value="BOTH">BOTH</option>
          </select>
        </div>
        <button type="button" className="btn btn-forest mt-3" onClick={() => void create()}>
          Create amenity
        </button>
      </div>
      <div className="grid gap-2">
        {filtered.map((item) => (
          <article key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-sm">
            <div>
              <p className="font-medium">{item.name}</p>
              <p className="text-muted">
                {item.category} · {item.scope} · order {item.sortOrder} · used by {item.roomTypeCount ?? 0} room types
                {item.publicationStatus === "ARCHIVED" ? " · archived" : item.active ? "" : " · inactive"}
              </p>
            </div>
            <HullActions
              item={item}
              onEdit={() => setEditing(item)}
              onArchive={() => void archive(item)}
              onRestore={() => void restore(item)}
              onMove={(d: -1 | 1) => void move(item, d)}
            />
          </article>
        ))}
      </div>
      {editing ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6">
            <h2 className="text-lg font-medium">Edit amenity</h2>
            <div className="mt-4 grid gap-3">
              <input className="rounded-xl border border-line px-3 py-2 text-sm" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              <textarea className="min-h-20 rounded-xl border border-line px-3 py-2 text-sm" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              <input className="rounded-xl border border-line px-3 py-2 text-sm" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} />
              <select className="rounded-xl border border-line px-3 py-2 text-sm" value={editing.scope} onChange={(e) => setEditing({ ...editing, scope: e.target.value })}>
                <option value="PROPERTY">PROPERTY</option>
                <option value="ROOM">ROOM</option>
                <option value="BOTH">BOTH</option>
              </select>
              <input type="number" className="rounded-xl border border-line px-3 py-2 text-sm" value={editing.sortOrder} onChange={(e) => setEditing({ ...editing, sortOrder: Number(e.target.value) })} />
            </div>
            <div className="mt-4 flex gap-2">
              <button type="button" className="btn btn-forest" onClick={() => void saveEdit()}>
                Save
              </button>
              <button type="button" className="btn btn-line" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function HullToolbar(props: {
  query: string;
  setQuery: (v: string) => void;
  category: string;
  setCategory: (v: string) => void;
  categories: string[];
  showArchived: boolean;
  setShowArchived: (v: boolean) => void;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <input className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Search amenities" value={props.query} onChange={(e) => props.setQuery(e.target.value)} />
      <select className="rounded-xl border border-line px-3 py-2 text-sm" value={props.category} onChange={(e) => props.setCategory(e.target.value)}>
        <option value="">All categories</option>
        {props.categories.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={props.showArchived} onChange={(e) => props.setShowArchived(e.target.checked)} />
        Show archived
      </label>
    </div>
  );
}

function HullActions({
  item,
  onEdit,
  onArchive,
  onRestore,
  onMove,
}: {
  item: Amenity;
  onEdit: () => void;
  onArchive: () => void;
  onRestore: () => void;
  onMove: (direction: -1 | 1) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn btn-line" onClick={onEdit}>
        Edit
      </button>
      <button type="button" className="btn btn-line" onClick={() => onMove(-1)} aria-label="Move up">
        Up
      </button>
      <button type="button" className="btn btn-line" onClick={() => onMove(1)} aria-label="Move down">
        Down
      </button>
      {item.publicationStatus === "ARCHIVED" ? (
        <button type="button" className="btn btn-line" onClick={onRestore}>
          Reactivate
        </button>
      ) : (
        <button type="button" className="btn btn-line" onClick={onArchive}>
          Archive
        </button>
      )}
    </div>
  );
}