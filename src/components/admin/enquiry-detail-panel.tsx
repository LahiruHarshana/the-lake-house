"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/admin/status-badge";
import { formatMinorUnits } from "@/lib/money";
import type { SupportedCurrency } from "@/lib/money";

type Enquiry = {
  id: string;
  reference: string;
  type: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: string;
  internalNotes: string;
  checkIn?: string | null;
  checkOut?: string | null;
  guests?: number | null;
  convertedBookingId?: string | null;
};

export function EnquiryDetailPanel({ enquiry }: { enquiry: Enquiry }) {
  const router = useRouter();
  const [status, setStatus] = useState(enquiry.status);
  const [notes, setNotes] = useState(enquiry.internalNotes);
  const [convertOpen, setConvertOpen] = useState(false);
  const [roomTypes, setRoomTypes] = useState<
    { roomTypeId: string; name: string; availableUnits: number; quotationTotalMinor: number | null; currency: string }[]
  >([]);
  const [roomTypeId, setRoomTypeId] = useState("");
  const [physicalRoomIds, setPhysicalRoomIds] = useState<string[]>([]);
  const [assignable, setAssignable] = useState<{ id: string; code: string; housekeepingStatus: string }[]>([]);
  const [quote, setQuote] = useState<{ totalMinor: number; currency: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [convertedRef, setConvertedRef] = useState<string | null>(null);

  const canConvert = useMemo(
    () =>
      enquiry.type === "BOOKING_REQUEST" &&
      !enquiry.convertedBookingId &&
      enquiry.checkIn &&
      enquiry.checkOut,
    [enquiry],
  );

  async function save() {
    const response = await fetch(`/api/v1/admin/enquiries/${enquiry.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status, internalNotes: notes }),
    });
    const payload = await response.json();
    if (!response.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Enquiry could not be updated.");
      return;
    }
    toast.success("Enquiry updated.");
    router.refresh();
  }

  async function loadConvertData() {
    if (!enquiry.checkIn || !enquiry.checkOut) return;
    setBusy(true);
    try {
      const params = new URLSearchParams({
        checkIn: enquiry.checkIn,
        checkOut: enquiry.checkOut,
        adults: String(enquiry.guests ?? 2),
        children: "0",
        rooms: "1",
      });
      const res = await fetch(`/api/v1/admin/availability?${params}`);
      const payload = await res.json();
      if (!res.ok || !payload?.ok) {
        toast.error(payload?.error?.message ?? "Availability check failed.");
        return;
      }
      const types = payload.data.roomTypes.filter((row: { quotationTotalMinor: number | null }) => row.quotationTotalMinor != null);
      setRoomTypes(types);
      const first = types[0]?.roomTypeId ?? "";
      setRoomTypeId(first);
      setConvertOpen(true);
      if (first) await loadAssignable(first);
    } finally {
      setBusy(false);
    }
  }

  async function loadAssignable(typeId: string) {
    if (!enquiry.checkIn || !enquiry.checkOut) return;
    const params = new URLSearchParams({
      checkIn: enquiry.checkIn,
      checkOut: enquiry.checkOut,
      assignable: "true",
      roomTypeId: typeId,
      adults: "2",
      children: "0",
      rooms: "1",
    });
    const quoteRes = await fetch("/api/v1/admin/rates/quote-preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        checkIn: enquiry.checkIn,
        checkOut: enquiry.checkOut,
        currency: "LKR",
        rooms: [{ roomTypeId: typeId, quantity: 1 }],
      }),
    });
    const assignRes = await fetch(`/api/v1/admin/availability?${params}`);
    const quotePayload = await quoteRes.json();
    const assignPayload = await assignRes.json();
    if (quoteRes.ok && quotePayload?.ok) {
      setQuote({ totalMinor: quotePayload.data.totalMinor, currency: quotePayload.data.currency });
    }
    if (assignRes.ok && assignPayload?.ok) {
      setAssignable(assignPayload.data);
    }
  }

  async function submitConversion(confirm: boolean) {
    if (confirm && physicalRoomIds.length !== 1) {
      toast.error("Select one physical room to confirm.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/v1/admin/enquiries/${enquiry.id}/convert-booking`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          roomTypeId,
          roomQuantity: 1,
          confirm,
          physicalRoomIds: confirm ? physicalRoomIds : undefined,
        }),
      });
      const payload = await res.json();
      if (!res.ok || !payload?.ok) {
        toast.error(payload?.error?.message ?? "Conversion failed.");
        return;
      }
      const booking = payload.data as { _id: string; reference: string };
      setConvertedRef(booking.reference);
      toast.success(confirm ? "Reservation confirmed." : "Pending booking created.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-6 rounded-3xl border border-line bg-white p-6 text-sm">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge value={status} />
          <p>
            {enquiry.name} · {enquiry.email}
            {enquiry.phone ? ` · ${enquiry.phone}` : ""}
          </p>
        </div>
        {enquiry.checkIn ? (
          <p>
            Requested stay: {enquiry.checkIn} → {enquiry.checkOut} · Guests {enquiry.guests ?? "—"}
          </p>
        ) : null}
        <p className="leading-7 whitespace-pre-wrap">{enquiry.message}</p>
        {enquiry.convertedBookingId ? (
          <p>
            Linked reservation:{" "}
            <Link href={`/admin/bookings/${enquiry.convertedBookingId}`} className="underline">
              Open booking
            </Link>
          </p>
        ) : null}
        {convertedRef ? <p className="text-muted">Created booking {convertedRef}</p> : null}
        <label className="grid gap-2">
          <span>Status</span>
          <select className="rounded-xl border border-line px-3 py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
            {["NEW", "IN_PROGRESS", "RESPONDED", "CLOSED", "SPAM"].map((value) => (
              <option key={value} value={value}>
                {value.replaceAll("_", " ").toLowerCase()}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-2">
          <span>Internal notes</span>
          <textarea className="min-h-28 rounded-xl border border-line px-3 py-2" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
        <button type="button" className="btn btn-forest w-fit" onClick={() => void save()}>
          Save changes
        </button>
      </div>

      {canConvert ? (
        <div className="rounded-3xl border border-line bg-white p-6 text-sm">
          <p className="font-medium">Convert to booking</p>
          <p className="mt-2 text-muted">Guest details and stay dates will be copied from this enquiry.</p>
          {!convertOpen ? (
            <button type="button" className="btn btn-primary mt-4" disabled={busy} onClick={() => void loadConvertData()}>
              Start conversion
            </button>
          ) : (
            <div className="mt-4 space-y-3">
              <select
                className="w-full rounded-xl border border-line px-3 py-2"
                value={roomTypeId}
                onChange={(e) => {
                  setRoomTypeId(e.target.value);
                  void loadAssignable(e.target.value);
                }}
              >
                {roomTypes.map((row) => (
                  <option key={row.roomTypeId} value={row.roomTypeId}>
                    {row.name} · {row.availableUnits} available
                  </option>
                ))}
              </select>
              {quote ? (
                <p className="text-base font-medium">
                  {formatMinorUnits(quote.totalMinor, quote.currency as SupportedCurrency)} · Pay at property
                </p>
              ) : null}
              <select
                multiple
                className="min-h-24 w-full rounded-xl border border-line px-3 py-2"
                value={physicalRoomIds}
                onChange={(e) => setPhysicalRoomIds(Array.from(e.target.selectedOptions).map((o) => o.value))}
              >
                {assignable.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.code} · HK {room.housekeepingStatus}
                  </option>
                ))}
              </select>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-line" disabled={busy} onClick={() => void submitConversion(false)}>
                  Save pending
                </button>
                <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void submitConversion(true)}>
                  Confirm reservation
                </button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}