"use client";

import { useState } from "react";

type AuditRow = {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actorName: string | null;
  createdAt: string;
};

export function AuditLogsPanel({ initialRows }: { initialRows: AuditRow[] }) {
  const [rows, setRows] = useState<AuditRow[]>(initialRows);
  const [search, setSearch] = useState("");
  const [action, setAction] = useState("");

  async function load() {
    const params = new URLSearchParams({ limit: "50", page: "1" });
    if (search) params.set("search", search);
    if (action) params.set("action", action);
    const res = await fetch(`/api/v1/admin/audit-logs?${params.toString()}`);
    const json = await res.json();
    if (json.ok) setRows(json.data.items);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <input className="rounded-xl border border-line px-3 py-2 text-sm" placeholder="Action filter" value={action} onChange={(e) => setAction(e.target.value)} />
        <button type="button" className="btn btn-line" onClick={() => void load()}>
          Apply filters
        </button>
      </div>
      <ol className="grid gap-2">
        {rows.map((row) => (
          <li key={row.id} className="rounded-2xl border border-line bg-white px-4 py-3 text-sm">
            <p className="font-medium">{row.action}</p>
            <p className="text-muted">
              {row.entityType}
              {row.entityId ? ` · ${row.entityId}` : ""} · {row.actorName ?? "System"} · {new Date(row.createdAt).toLocaleString()}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}