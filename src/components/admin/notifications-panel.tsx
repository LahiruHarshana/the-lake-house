"use client";

import Link from "next/link";
import { useState } from "react";

type Notification = {
  id: string;
  type: string;
  title: string;
  body: string;
  href: string;
  readAt: string | null;
  createdAt: string;
};

export function NotificationsPanel({
  initialItems,
  initialUnreadCount,
}: {
  initialItems: Notification[];
  initialUnreadCount: number;
}) {
  const [items, setItems] = useState<Notification[]>(initialItems);
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const [typeFilter, setTypeFilter] = useState("");

  async function load() {
    const params = new URLSearchParams();
    if (typeFilter) params.set("type", typeFilter);
    const res = await fetch(`/api/v1/admin/notifications?${params.toString()}`);
    const json = await res.json();
    if (json.ok) {
      setItems(json.data.items);
      setUnreadCount(json.data.unreadCount);
    }
  }

  async function markRead(id: string) {
    await fetch("/api/v1/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    await load();
  }

  async function markAll() {
    await fetch("/api/v1/admin/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "mark_all_read" }),
    });
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <p>
          Unread: <strong>{unreadCount}</strong>
        </p>
        <select className="rounded-xl border border-line px-3 py-2" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
          <option value="">All types</option>
          <option value="booking_request">Booking requests</option>
          <option value="enquiry">Enquiries</option>
          <option value="email_failed">Failed email</option>
          <option value="housekeeping">Housekeeping</option>
        </select>
        <button type="button" className="btn btn-line" onClick={() => void load()}>
          Refresh
        </button>
        <button type="button" className="btn btn-line" onClick={() => void markAll()}>
          Mark all read
        </button>
      </div>
      <ol className="grid gap-2">
        {items.map((item) => (
          <li key={item.id} className={`rounded-2xl border px-4 py-3 text-sm ${item.readAt ? "border-line bg-white" : "border-forest/30 bg-forest/5"}`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium">{item.title}</p>
                <p className="text-muted">{item.body}</p>
                <p className="mt-1 text-xs text-muted">{new Date(item.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex gap-2">
                {item.href ? (
                  <Link href={item.href} className="btn btn-line text-xs">
                    Open
                  </Link>
                ) : null}
                {!item.readAt ? (
                  <button type="button" className="btn btn-line text-xs" onClick={() => void markRead(item.id)}>
                    Mark read
                  </button>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}