"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { formatMinorUnits } from "@/lib/money";
import {
  formatRecordedPaymentMethod,
  RECORDED_PAYMENT_METHOD_OPTIONS,
} from "@/lib/payment-methods";

type Payment = { _id: string; reference: string; bookingId: string; amountMinor: number; currency: string; status: string; method: string };

export function PaymentRecordsPanel({ initial }: { initial: Payment[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [form, setForm] = useState({ bookingId: "", amountMinor: "", method: "CASH" });
  const [busy, setBusy] = useState(false);

  async function record() {
    setBusy(true);
    try {
      const res = await fetch("/api/v1/admin/payments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          bookingId: form.bookingId.trim(),
          amountMinor: Number(form.amountMinor),
          method: form.method.trim(),
        }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.ok) {
        toast.error(payload?.error?.message ?? "Payment could not be recorded.");
        return;
      }
      setRows((prev) => [payload.data as Payment, ...prev]);
      setForm({ bookingId: "", amountMinor: "", method: "CASH" });
      toast.success("Payment recorded.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <ul className="space-y-2 text-sm">
        {rows.map((row) => (
          <li key={String(row._id)} className="rounded-xl border border-line bg-white px-4 py-3">
            {row.reference} · booking {String(row.bookingId).slice(-6)} · {formatMinorUnits(row.amountMinor, row.currency as "LKR")} · {formatRecordedPaymentMethod(row.method)}
          </li>
        ))}
      </ul>
      <div className="space-y-2 rounded-2xl border border-line bg-white p-4 text-sm">
        <input
          className="w-full rounded-xl border border-line px-3 py-2"
          placeholder="Booking reference or ID (e.g. LHK-...)"
          value={form.bookingId}
          onChange={(e) => setForm({ ...form, bookingId: e.target.value })}
        />
        <input
          className="w-full rounded-xl border border-line px-3 py-2"
          placeholder="Amount (minor units)"
          value={form.amountMinor}
          onChange={(e) => setForm({ ...form, amountMinor: e.target.value })}
        />
        <select
          aria-label="Payment method"
          className="w-full rounded-xl border border-line bg-white px-3 py-2"
          value={form.method}
          onChange={(e) => setForm({ ...form, method: e.target.value })}
        >
          {RECORDED_PAYMENT_METHOD_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button type="button" className="btn btn-primary w-full" disabled={busy} onClick={() => void record()}>
          Record payment
        </button>
      </div>
    </div>
  );
}
