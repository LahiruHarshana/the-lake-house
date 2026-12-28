"use client";

import { useState } from "react";
import { toast } from "sonner";

type NavItem = {
  id: string;
  label: string;
  href: string;
  visible: boolean;
  sortOrder: number;
  placement: "HEADER" | "FOOTER" | "BOTH";
  openInNewTab: boolean;
};

export function NavigationEditorPanel({ initialItems }: { initialItems: NavItem[] }) {
  const [items, setItems] = useState(initialItems);

  function update(index: number, patch: Partial<NavItem>) {
    setItems((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));
  }

  async function save() {
    const res = await fetch("/api/v1/admin/navigation", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        items: items.map((item, index) => ({ ...item, sortOrder: index })),
      }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Navigation could not be saved.");
      return;
    }
    toast.success("Navigation published.");
  }

  return (
    <div className="grid gap-3 rounded-3xl border border-line bg-white p-6">
      {items.map((item, index) => (
        <MotionRow key={item.id} item={item} index={index} onChange={update} />
      ))}
      <button type="button" className="btn btn-forest w-fit" onClick={() => void save()}>
        Save navigation
      </button>
    </div>
  );
}

function MotionRow({
  item,
  index,
  onChange,
}: {
  item: NavItem;
  index: number;
  onChange: (index: number, patch: Partial<NavItem>) => void;
}) {
  return (
    <div className="grid gap-2 rounded-2xl border border-line p-3 sm:grid-cols-[1fr_1fr_auto_auto]">
      <input className="rounded-xl border border-line px-3 py-2 text-sm" value={item.label} onChange={(e) => onChange(index, { label: e.target.value })} />
      <input className="rounded-xl border border-line px-3 py-2 text-sm" value={item.href} onChange={(e) => onChange(index, { href: e.target.value })} />
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={item.visible} onChange={(e) => onChange(index, { visible: e.target.checked })} />
        Visible
      </label>
      <select className="rounded-xl border border-line px-2 py-2 text-sm" value={item.placement} onChange={(e) => onChange(index, { placement: e.target.value as NavItem["placement"] })}>
        <option value="HEADER">HEADER</option>
        <option value="FOOTER">FOOTER</option>
        <option value="BOTH">BOTH</option>
      </select>
    </div>
  );
}