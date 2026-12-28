"use client";

import { useMemo, useState } from "react";

export function ReportsPanel({ kind }: { kind: "bookings" | "occupancy" | "payments" }) {
  const [from, setFrom] = useState(new Date().toISOString().slice(0, 10));
  const [to, setTo] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState("");
  const [result, setResult] = useState<unknown>(null);

  async function runJson() {
    const params = new URLSearchParams({ from, to });
    if (kind === "bookings" && status) params.set("status", status);
    const res = await fetch(`/api/v1/admin/reports/${kind}?${params.toString()}`);
    setResult(await res.json().catch(() => null));
  }

  function exportCsv() {
    const params = new URLSearchParams({ from, to, format: "csv" });
    if (kind === "bookings" && status) params.set("status", status);
    window.open(`/api/v1/admin/reports/${kind}?${params.toString()}`, "_blank");
  }

  const summary = useMemo(() => buildSummary(kind, result), [kind, result]);

  return (
    <div className="max-w-5xl space-y-4 rounded-2xl border border-line bg-white p-5 text-sm">
      <DateRangeFields from={from} to={to} onFrom={setFrom} onTo={setTo} />
      {kind === "bookings" ? (
        <select className="rounded-xl border border-line px-3 py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CHECKED_IN">Checked in</option>
          <option value="CHECKED_OUT">Checked out</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      ) : null}
      <div className="flex gap-2">
        <button type="button" className="btn btn-primary" onClick={() => void runJson()}>
          Run report
        </button>
        <button type="button" className="btn btn-line" onClick={exportCsv}>
          Export CSV
        </button>
      </div>
      {summary ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{summary}</div> : null}
      {result ? <ReportTable kind={kind} data={result} /> : null}
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-neutral-50 px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-lg font-medium">{value}</p>
    </div>
  );
}

function buildSummary(kind: string, result: unknown) {
  if (!result || typeof result !== "object") return null;
  const row = result as Record<string, unknown>;
  if (kind === "bookings") {
    const byStatus = (row.byStatus ?? {}) as Record<string, number>;
    return (
      <>
        <SummaryCard label="Total bookings" value={String(row.total ?? 0)} />
        {Object.entries(byStatus).map(([key, value]) => (
          <SummaryCard key={key} label={key} value={String(value)} />
        ))}
      </>
    );
  }
  if (kind === "occupancy") {
    return (
      <>
        <SummaryCard label="Occupancy" value={`${row.occupancyPercentage ?? 0}%`} />
        <SummaryCard label="Reserved nights" value={String(row.reservedRoomNights ?? 0)} />
        <SummaryCard label="Available nights" value={String(row.availableRoomNights ?? 0)} />
        <SummaryCard label="Blocked nights" value={String(row.blockedRoomNights ?? 0)} />
      </>
    );
  }
  if (kind === "payments") {
    return (
      <>
        <SummaryCard label="Gross (minor units)" value={String(row.grossMinor ?? 0)} />
        <SummaryCard label="Refunds" value={String(row.refundsMinor ?? 0)} />
        <SummaryCard label="Net" value={String(row.netMinor ?? 0)} />
        <SummaryCard label="Outstanding" value={String(row.outstandingMinor ?? 0)} />
      </>
    );
  }
  return null;
}

function ReportTable({ kind, data }: { kind: "bookings" | "occupancy" | "payments"; data: unknown }) {
  if (!data || typeof data !== "object") return null;
  const row = data as Record<string, unknown>;
  if (kind === "bookings" && Array.isArray(row.bookings)) {
    const bookings = row.bookings as Array<Record<string, unknown>>;
    if (!bookings.length) return <p className="text-muted">No bookings in range.</p>;
    return (
      <div className="overflow-auto rounded-xl border border-line">
        <table className="min-w-full text-left text-xs">
          <thead className="bg-neutral-50">
            <tr>
              <th className="px-3 py-2">Reference</th>
              <th className="px-3 py-2">Guest</th>
              <th className="px-3 py-2">Stay</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Total</th>
            </tr>
          </thead>
          <tbody>
            {bookings.slice(0, 100).map((booking) => (
              <tr key={String(booking._id)} className="border-t border-line">
                <td className="px-3 py-2">{String(booking.reference ?? "")}</td>
                <td className="px-3 py-2">{String(booking.guestName ?? "")}</td>
                <td className="px-3 py-2">
                  {String(booking.checkIn ?? "")} → {String(booking.checkOut ?? "")}
                </td>
                <td className="px-3 py-2">{String(booking.status ?? "")}</td>
                <td className="px-3 py-2">{String(booking.totalMinor ?? "")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {bookings.length > 100 ? <p className="px-3 py-2 text-muted">Showing first 100 rows. Export CSV for full results.</p> : null}
      </div>
    );
  }
  return <pre className="max-h-64 overflow-auto rounded-xl bg-neutral-50 p-3 text-xs">{JSON.stringify(data, null, 2)}</pre>;
}

function DateRangeFields({ from, to, onFrom, onTo }: { from: string; to: string; onFrom: (v: string) => void; onTo: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-3">
      <input type="date" className="rounded-xl border border-line px-3 py-2" value={from} onChange={(e) => onFrom(e.target.value)} />
      <input type="date" className="rounded-xl border border-line px-3 py-2" value={to} onChange={(e) => onTo(e.target.value)} />
    </div>
  );
}