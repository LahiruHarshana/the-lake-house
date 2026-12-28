"use client";

import { useState } from "react";
import { toast } from "sonner";
import { formatMinorUnits } from "@/lib/money";

type Payment = { _id: string; reference: string; bookingId: string; amountMinor: number; currency: string; status: string; method: string };

export function PaymentRecordsPanel({ initial }: { initial: Payment[] }) {
  const [rows] = useState(initial);
  const [form, setForm] = useState({ bookingId: "", amountMinor: "", method: "CASH" });

  async function record() {
    const res = await fetch("/api/v1/admin/payments", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ bookingId: form.bookingId, amountMinor: Number(form.amountMinor), method: form.method }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Payment not recorded.");
      return;
    }
    toast.success("Payment recorded.");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <ul className="space-y-2 text-sm">
        {rows.map((row) => (
          <li key={String(row._id)} className="rounded-xl border border-line bg-white px-4 py-3">
            {row.reference} · booking {String(row.bookingId).slice(-6)} · {formatMinorUnits(row.amountMinor, row.currency as "LKR")} · {row.method}
          </li>
        ))}
      </ul>
      <div className="space-y-2 rounded-2xl border border-line bg-white p-4 text-sm">
        <input className="w-full rounded-xl border border-line px-3 py-2" placeholder="Booking ID" value={form.bookingId} onChange={(e) => setForm({ ...form, bookingId: e.target.value })} />
        <input className="w-full rounded-xl border border-line px-3 py-2" placeholder="Amount (minor units)" value={form.amountMinor} onChange={(e) => setForm({ ...form, amountMinor: e.target.value })} />
        <input className="w-full rounded-xl border border-line px-3 py-2" placeholder="Method" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} />
        <button type="button" className="btn btn-primary w-full" onClick={() => void record()}>
          Record payment
        </button>
      </div>
    </div>
  );
}