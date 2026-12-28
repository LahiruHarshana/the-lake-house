"use client";

import { useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/admin/status-badge";

type Row = {
  id: string;
  template: string;
  recipient: string;
  deliveryStatus: string;
  attemptCount: number;
  failureMessage: string;
  createdAt?: string;
};

export function EmailNotificationsPanel({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState(initial);

  async function retry(id: string) {
    const res = await fetch(`/api/v1/admin/email/notifications/${id}/retry`, { method: "POST" });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Retry failed.");
      return;
    }
    toast.success("Retry queued.");
    setRows((list) => list.map((row) => (row.id === id ? { ...row, deliveryStatus: payload.data.deliveryStatus } : row)));
  }

  return (
    <div className="grid gap-3">
      {rows.map((row) => (
        <article key={row.id} className="rounded-2xl border border-line bg-white px-4 py-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium">{row.template}</p>
              <p className="text-muted">{row.recipient}</p>
            </div>
            <StatusBadge value={row.deliveryStatus} />
          </div>
          <p className="mt-2 text-muted">
            Attempts {row.attemptCount}
            {row.failureMessage ? ` · ${row.failureMessage}` : ""}
          </p>
          {row.deliveryStatus === "FAILED" || row.deliveryStatus === "PENDING" ? (
            <button type="button" className="btn btn-line mt-3" onClick={() => void retry(row.id)}>
              Retry delivery
            </button>
          ) : null}
        </article>
      ))}
      {rows.length === 0 ? <p className="text-muted">No notification records yet.</p> : null}
    </div>
  );
}