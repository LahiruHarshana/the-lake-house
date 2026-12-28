"use client";

import { useState } from "react";

export type EmailCommunicationRow = {
  id: string;
  template: string;
  recipient: string;
  deliveryStatus: string;
  sentAt: string | null;
  failureMessage: string;
  attemptCount: number;
};

export function EmailCommunicationList({
  rows,
  canRetry,
}: {
  rows: EmailCommunicationRow[];
  canRetry: boolean;
}) {
  const [pending, setPending] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function retry(id: string) {
    setPending(id);
    setMessage("");
    const res = await fetch(`/api/v1/admin/email/notifications/${id}/retry`, { method: "POST" });
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      setMessage(body?.error?.message ?? "Retry failed.");
    } else {
      setMessage("Retry queued.");
      window.location.reload();
    }
    setPending(null);
  }

  if (rows.length === 0) {
    return <p className="text-sm text-muted">No recorded emails yet.</p>;
  }

  return (
    <div className="space-y-2">
      <ul className="space-y-2 text-sm">
        {rows.map((row) => (
          <li key={row.id} className="rounded-2xl border border-line bg-white px-4 py-3">
            <p className="font-medium">{row.template}</p>
            <p className="text-muted">
              {row.recipient} · {row.deliveryStatus}
              {row.sentAt ? ` · ${new Date(row.sentAt).toLocaleString()}` : ""}
              {row.attemptCount > 1 ? ` · ${row.attemptCount} attempts` : ""}
            </p>
            {row.failureMessage ? <p className="text-red-700">{row.failureMessage}</p> : null}
            {canRetry && row.deliveryStatus !== "SENT" ? (
              <button
                type="button"
                className="btn btn-line mt-2 text-xs"
                disabled={pending === row.id}
                onClick={() => void retry(row.id)}
              >
                {pending === row.id ? "Retrying…" : "Retry delivery"}
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      {message ? <p className="text-xs text-muted">{message}</p> : null}
    </div>
  );
}