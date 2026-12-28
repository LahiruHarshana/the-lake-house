"use client";

import { useState } from "react";
import { toast } from "sonner";

type Room = { id: string; label: string };
type Block = { _id: string; roomId: string; startsOn: string; endsOn: string; blockType: string; reason: string };

export function AvailabilityBlocksPanel({ rooms, initialBlocks }: { rooms: Room[]; initialBlocks: Block[] }) {
  const [blocks, setBlocks] = useState(initialBlocks);
  const [form, setForm] = useState({ roomId: rooms[0]?.id ?? "", startsOn: "", endsOn: "", blockType: "MAINTENANCE", reason: "" });

  async function createBlock() {
    const res = await fetch("/api/v1/admin/availability/blocks", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Block could not be created.");
      return;
    }
    setBlocks((rows) => [payload.data, ...rows]);
    toast.success("Block created.");
  }

  async function removeBlock(id: string) {
    const res = await fetch(`/api/v1/admin/availability/blocks/${id}`, { method: "DELETE" });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error("Could not remove block.");
      return;
    }
    setBlocks((rows) => rows.filter((row) => String(row._id) !== id));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <ul className="space-y-2 text-sm">
        {blocks.map((block) => (
          <li key={String(block._id)} className="flex items-center justify-between rounded-xl border border-line bg-white px-4 py-3">
            <span>
              {rooms.find((room) => room.id === String(block.roomId))?.label ?? "Room"} · {block.startsOn} → {block.endsOn} · {block.blockType}
            </span>
            <button type="button" className="btn btn-line" onClick={() => void removeBlock(String(block._id))}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <div className="space-y-3 rounded-2xl border border-line bg-white p-4 text-sm">
        <select className="w-full rounded-xl border border-line px-3 py-2" value={form.roomId} onChange={(e) => setForm({ ...form, roomId: e.target.value })}>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.label}
            </option>
          ))}
        </select>
        <input type="date" className="w-full rounded-xl border border-line px-3 py-2" value={form.startsOn} onChange={(e) => setForm({ ...form, startsOn: e.target.value })} />
        <input type="date" className="w-full rounded-xl border border-line px-3 py-2" value={form.endsOn} onChange={(e) => setForm({ ...form, endsOn: e.target.value })} />
        <select className="w-full rounded-xl border border-line px-3 py-2" value={form.blockType} onChange={(e) => setForm({ ...form, blockType: e.target.value })}>
          <option value="MAINTENANCE">Maintenance</option>
          <option value="OWNER_USE">Owner use</option>
          <option value="OPERATIONAL">Operational</option>
          <option value="OTHER">Other</option>
        </select>
        <textarea className="w-full rounded-xl border border-line px-3 py-2" placeholder="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
        <button type="button" className="btn btn-primary w-full" onClick={() => void createBlock()}>
          Create block
        </button>
      </div>
    </div>
  );
}