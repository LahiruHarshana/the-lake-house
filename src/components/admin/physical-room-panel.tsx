"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";

type RoomTypeOption = { id: string; name: string };
type PhysicalRoom = {
  id: string;
  name: string;
  roomNumber: string;
  code: string;
  roomType: { id: string; name: string };
  operationalStatus: string;
  housekeepingStatus: string;
  internalNotes: string;
  sortOrder: number;
};

export function PhysicalRoomPanel({ rooms, roomTypes }: { rooms: PhysicalRoom[]; roomTypes: RoomTypeOption[] }) {
  const [rows, setRows] = useState(rooms);
  const [query, setQuery] = useState("");
  const [operationalFilter, setOperationalFilter] = useState("");
  const [housekeepingFilter, setHousekeepingFilter] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [createForm, setCreateForm] = useState({
    name: "",
    roomNumber: "",
    code: "",
    roomTypeId: roomTypes[0]?.id ?? "",
    housekeepingStatus: "CLEAN",
    internalNotes: "",
    sortOrder: 0,
  });
  const [editForm, setEditForm] = useState<PhysicalRoom | null>(null);

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      if (operationalFilter && row.operationalStatus !== operationalFilter) return false;
      if (housekeepingFilter && row.housekeepingStatus !== housekeepingFilter) return false;
      if (!query.trim()) return true;
      const q = query.trim().toLowerCase();
      return row.name.toLowerCase().includes(q) || row.code.toLowerCase().includes(q) || row.roomNumber.toLowerCase().includes(q);
    });
  }, [rows, query, operationalFilter, housekeepingFilter]);

  async function create() {
    const res = await fetch("/api/v1/admin/room-inventory", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(createForm),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Physical room could not be created.");
      return;
    }
    setRows((list) => [...list, payload.data]);
    setCreateForm({
      name: "",
      roomNumber: "",
      code: "",
      roomTypeId: roomTypes[0]?.id ?? "",
      housekeepingStatus: "CLEAN",
      internalNotes: "",
      sortOrder: 0,
    });
    toast.success("Physical room created.");
  }

  async function saveEdit() {
    if (!editForm) return;
    const res = await fetch(`/api/v1/admin/room-inventory/${editForm.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: editForm.name,
        roomNumber: editForm.roomNumber,
        code: editForm.code,
        roomTypeId: editForm.roomType.id,
        operationalStatus: editForm.operationalStatus,
        housekeepingStatus: editForm.housekeepingStatus,
        internalNotes: editForm.internalNotes,
        sortOrder: editForm.sortOrder,
      }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Physical room could not be updated.");
      return;
    }
    setRows((list) => list.map((row) => (row.id === editForm.id ? payload.data : row)));
    setEditingId(null);
    setEditForm(null);
    toast.success("Physical room updated.");
  }

  async function archive(id: string) {
    if (!window.confirm("Archive this physical room? Historical references are preserved.")) return;
    const res = await fetch(`/api/v1/admin/room-inventory/${id}`, { method: "DELETE" });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Could not archive physical room.");
      return;
    }
    setRows((list) => list.filter((row) => row.id !== id));
    toast.success("Physical room archived.");
  }

  return (
    <div className="rounded-3xl border border-line bg-white p-6">
      <div className="grid gap-2 sm:grid-cols-4">
        <input className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Search name or code" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select className="rounded-xl border border-line px-3 py-2 text-sm" value={operationalFilter} onChange={(e) => setOperationalFilter(e.target.value)}>
          <option value="">All operational statuses</option>
          {["ACTIVE", "MAINTENANCE", "OUT_OF_SERVICE", "INACTIVE"].map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <select className="rounded-xl border border-line px-3 py-2 text-sm" value={housekeepingFilter} onChange={(e) => setHousekeepingFilter(e.target.value)}>
          <option value="">All housekeeping statuses</option>
          {["CLEAN", "DIRTY", "INSPECTING"].map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      <p className="mt-6 text-sm font-medium">Create physical room</p>
      <MotionCreateForm form={createForm} setForm={setCreateForm} roomTypes={roomTypes} onCreate={() => void create()} />

      <table className="mt-8 min-w-full text-sm">
        <thead className="text-left text-muted">
          <tr>
            <th className="px-3 py-2">Code</th>
            <th className="px-3 py-2">Name</th>
            <th className="px-3 py-2">Type</th>
            <th className="px-3 py-2">Operational</th>
            <th className="px-3 py-2">Housekeeping</th>
            <th className="px-3 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((room) => (
            <tr key={room.id} className="border-t border-line align-top">
              <td className="px-3 py-2">{room.code}</td>
              <td className="px-3 py-2">
                {room.name}
                {room.roomNumber ? ` · ${room.roomNumber}` : ""}
              </td>
              <td className="px-3 py-2">{room.roomType.name}</td>
              <td className="px-3 py-2">{room.operationalStatus}</td>
              <td className="px-3 py-2">{room.housekeepingStatus}</td>
              <td className="px-3 py-2">
                <MotionRowActions
                  onEdit={() => {
                    setEditingId(room.id);
                    setEditForm({ ...room, internalNotes: room.internalNotes ?? "", sortOrder: room.sortOrder ?? 0 });
                  }}
                  onArchive={() => void archive(room.id)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {editingId && editForm ? (
        <MotionEditDialog
          editForm={editForm}
          setEditForm={setEditForm}
          roomTypes={roomTypes}
          onClose={() => {
            setEditingId(null);
            setEditForm(null);
          }}
          onSave={() => void saveEdit()}
        />
      ) : null}
    </div>
  );
}

function MotionCreateForm({
  form,
  setForm,
  roomTypes,
  onCreate,
}: {
  form: {
    name: string;
    roomNumber: string;
    code: string;
    roomTypeId: string;
    housekeepingStatus: string;
    internalNotes: string;
    sortOrder: number;
  };
  setForm: (value: typeof form) => void;
  roomTypes: RoomTypeOption[];
  onCreate: () => void;
}) {
  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-3">
      <input className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Internal name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Room number" value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value })} />
      <input className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
      <select className="rounded-xl border border-line px-3 py-2 text-sm" value={form.roomTypeId} onChange={(e) => setForm({ ...form, roomTypeId: e.target.value })}>
        {roomTypes.map((type) => (
          <option key={type.id} value={type.id}>
            {type.name}
          </option>
        ))}
      </select>
      <select className="rounded-xl border border-line px-3 py-2 text-sm" value={form.housekeepingStatus} onChange={(e) => setForm({ ...form, housekeepingStatus: e.target.value })}>
        {["CLEAN", "DIRTY", "INSPECTING"].map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
      <input type="number" className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Display order" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
      <textarea className="sm:col-span-3 min-h-20 rounded-xl border border-line px-3 py-2 text-sm" placeholder="Internal notes" value={form.internalNotes} onChange={(e) => setForm({ ...form, internalNotes: e.target.value })} />
      <button type="button" className="btn btn-forest sm:w-fit" onClick={onCreate}>
        Create physical room
      </button>
    </div>
  );
}

function MotionRowActions({ onEdit, onArchive }: { onEdit: () => void; onArchive: () => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className="btn btn-line" onClick={onEdit}>
        Edit
      </button>
      <button type="button" className="btn btn-line" onClick={onArchive}>
        Archive
      </button>
    </div>
  );
}

function MotionEditDialog({
  editForm,
  setEditForm,
  roomTypes,
  onClose,
  onSave,
}: {
  editForm: PhysicalRoom;
  setEditForm: (value: PhysicalRoom) => void;
  roomTypes: RoomTypeOption[];
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-3xl bg-white p-6">
        <h2 className="text-lg font-medium">Edit physical room</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm">
            Internal name
            <input className="rounded-xl border border-line px-3 py-2" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
          </label>
          <label className="grid gap-1 text-sm">
            Room number
            <input className="rounded-xl border border-line px-3 py-2" value={editForm.roomNumber} onChange={(e) => setEditForm({ ...editForm, roomNumber: e.target.value })} />
          </label>
          <label className="grid gap-1 text-sm">
            Code
            <input className="rounded-xl border border-line px-3 py-2" value={editForm.code} onChange={(e) => setEditForm({ ...editForm, code: e.target.value })} />
          </label>
          <label className="grid gap-1 text-sm">
            Room type
            <select
              className="rounded-xl border border-line px-3 py-2"
              value={editForm.roomType.id}
              onChange={(e) => setEditForm({ ...editForm, roomType: { ...editForm.roomType, id: e.target.value, name: roomTypes.find((t) => t.id === e.target.value)?.name ?? "" } })}
            >
              {roomTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Operational status
            <select className="rounded-xl border border-line px-3 py-2" value={editForm.operationalStatus} onChange={(e) => setEditForm({ ...editForm, operationalStatus: e.target.value })}>
              {["ACTIVE", "MAINTENANCE", "OUT_OF_SERVICE", "INACTIVE"].map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Housekeeping status
            <select className="rounded-xl border border-line px-3 py-2" value={editForm.housekeepingStatus} onChange={(e) => setEditForm({ ...editForm, housekeepingStatus: e.target.value })}>
              {["CLEAN", "DIRTY", "INSPECTING"].map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm sm:col-span-2">
            Display order
            <input type="number" className="rounded-xl border border-line px-3 py-2" value={editForm.sortOrder} onChange={(e) => setEditForm({ ...editForm, sortOrder: Number(e.target.value) })} />
          </label>
          <label className="grid gap-1 text-sm sm:col-span-2">
            Internal notes
            <textarea className="min-h-24 rounded-xl border border-line px-3 py-2" value={editForm.internalNotes} onChange={(e) => setEditForm({ ...editForm, internalNotes: e.target.value })} />
          </label>
        </div>
        <div className="mt-6 flex gap-2">
          <button type="button" className="btn btn-forest" onClick={onSave}>
            Save changes
          </button>
          <button type="button" className="btn btn-line" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}