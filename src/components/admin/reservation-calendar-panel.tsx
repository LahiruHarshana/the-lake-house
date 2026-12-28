"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type CalendarPayload = {
  nights: string[];
  rows: {
    roomCode: string;
    roomTypeName: string;
    days: { night: string; status: string; label: string; bookingId?: string }[];
  }[];
  pendingCount: number;
};

export function ReservationCalendarPanel({ anchorDate }: { anchorDate: string }) {
  const [view, setView] = useState<"day" | "week" | "month">("week");
  const [data, setData] = useState<CalendarPayload | null>(null);

  useEffect(() => {
    void fetch(`/api/v1/admin/bookings/calendar?view=${view}&anchorDate=${anchorDate}`)
      .then((res) => res.json())
      .then((payload) => {
        if (payload?.ok) setData(payload.data);
      });
  }, [view, anchorDate]);

  if (!data) return <p className="text-sm text-muted">Loading calendar…</p>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 text-sm">
        {(["day", "week", "month"] as const).map((mode) => (
          <button key={mode} type="button" className={`btn ${view === mode ? "btn-primary" : "btn-line"}`} onClick={() => setView(mode)}>
            {mode}
          </button>
        ))}
        <span className="text-muted">Pending requests nearby: {data.pendingCount} (no inventory hold)</span>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="min-w-full text-xs">
          <thead>
            <tr className="border-b border-line">
              <th className="px-3 py-2 text-left">Room</th>
              {data.nights.map((night) => (
                <th key={night} className="px-2 py-2 text-left whitespace-nowrap">
                  {night}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row) => (
              <tr key={row.roomCode} className="border-b border-line/60">
                <td className="px-3 py-2 font-medium">
                  {row.roomCode}
                  <span className="block text-muted">{row.roomTypeName}</span>
                </td>
                {row.days.map((day) => (
                  <td key={day.night} className="px-2 py-2 align-top">
                    <span
                      className={`block rounded-lg px-2 py-1 ${
                        day.status === "confirmed"
                          ? "bg-emerald-100 text-emerald-900"
                          : day.status === "checked_in"
                            ? "bg-sky-100 text-sky-900"
                            : day.status === "block"
                              ? "bg-neutral-200 text-neutral-800"
                              : day.status === "pending_nearby"
                                ? "bg-amber-100 text-amber-900"
                                : "bg-transparent text-muted"
                      }`}
                      title={day.label}
                    >
                      {day.bookingId ? (
                        <Link href={`/admin/bookings/${day.bookingId}`} className="underline">
                          {day.label}
                        </Link>
                      ) : (
                        day.label
                      )}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}