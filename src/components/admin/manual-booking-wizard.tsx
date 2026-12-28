"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { formatMinorUnits } from "@/lib/money";
import type { SupportedCurrency } from "@/lib/money";

type Step = "stay" | "rooms" | "guest" | "review" | "done";
type RoomTypeResult = {
  roomTypeId: string;
  name: string;
  availableUnits: number;
  quotationTotalMinor: number | null;
  currency: string;
};
type AssignableRoom = { id: string; code: string; roomTypeId: string; housekeepingStatus: string };

export function ManualBookingWizard() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("stay");
  const [busy, setBusy] = useState(false);
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [roomCount, setRoomCount] = useState(1);
  const [availability, setAvailability] = useState<RoomTypeResult[]>([]);
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState("");
  const [assignableRooms, setAssignableRooms] = useState<AssignableRoom[]>([]);
  const [physicalRoomIds, setPhysicalRoomIds] = useState<string[]>([]);
  const [quote, setQuote] = useState<{ totalMinor: number; currency: string; nightCount: number } | null>(null);
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestCountry] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [source, setSource] = useState<"ADMIN" | "PHONE" | "WHATSAPP">("ADMIN");
  const [guestSearch, setGuestSearch] = useState("");
  const [guestHits, setGuestHits] = useState<{ id: string; label: string }[]>([]);
  const [result, setResult] = useState<{ id: string; reference: string } | null>(null);

  const nightsLabel = useMemo(() => (checkIn && checkOut ? `${checkIn} → ${checkOut}` : ""), [checkIn, checkOut]);

  useEffect(() => {
    if (step !== "rooms" || !selectedRoomTypeId || !checkIn || !checkOut) return;
    const params = new URLSearchParams({
      checkIn,
      checkOut,
      assignable: "true",
      adults: "2",
      children: "0",
      rooms: "1",
      roomTypeId: selectedRoomTypeId,
    });
    void fetch(`/api/v1/admin/availability?${params}`)
      .then((res) => res.json())
      .then((payload) => {
        if (payload?.ok) setAssignableRooms(payload.data as AssignableRoom[]);
      });
  }, [step, selectedRoomTypeId, checkIn, checkOut]);

  async function searchStay() {
    setBusy(true);
    try {
      const params = new URLSearchParams({
        checkIn,
        checkOut,
        adults: String(adults),
        children: String(children),
        rooms: String(roomCount),
      });
      const res = await fetch(`/api/v1/admin/availability?${params}`);
      const payload = await res.json();
      if (!res.ok || !payload?.ok) {
        toast.error(payload?.error?.message ?? "Availability search failed.");
        return;
      }
      const types = (payload.data.roomTypes as RoomTypeResult[]).filter((row) => row.quotationTotalMinor != null);
      if (!types.length) {
        toast.error("No priced room types available for these dates.");
        return;
      }
      setAvailability(types);
      setSelectedRoomTypeId(types[0]?.roomTypeId ?? "");
      setStep("rooms");
    } finally {
      setBusy(false);
    }
  }

  async function loadAssignableAndQuote() {
    setBusy(true);
    try {
      const assignParams = new URLSearchParams({
        checkIn,
        checkOut,
        assignable: "true",
        adults: "2",
        children: "0",
        rooms: "1",
        roomTypeId: selectedRoomTypeId,
      });
      const quoteRes = await fetch("/api/v1/admin/rates/quote-preview", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          checkIn,
          checkOut,
          currency: "LKR",
          rooms: [{ roomTypeId: selectedRoomTypeId, quantity: roomCount }],
        }),
      });
      const quotePayload = await quoteRes.json();
      const assignRes = await fetch(`/api/v1/admin/availability?${assignParams}`);
      const assignPayload = await assignRes.json();
      if (!quoteRes.ok || !quotePayload?.ok) {
        toast.error(quotePayload?.error?.message ?? "Quotation failed.");
        return;
      }
      setQuote({
        totalMinor: quotePayload.data.totalMinor,
        currency: quotePayload.data.currency,
        nightCount: quotePayload.data.nightCount,
      });
      if (assignRes.ok && assignPayload?.ok) {
        setAssignableRooms(assignPayload.data as AssignableRoom[]);
      }
      setStep("guest");
    } finally {
      setBusy(false);
    }
  }

  async function searchGuests() {
    if (!guestSearch.trim()) return;
    const res = await fetch(`/api/v1/admin/guests?search=${encodeURIComponent(guestSearch)}&limit=8`);
    const payload = await res.json();
    if (res.ok && payload?.ok) {
      const items = payload.data.items as { _id: string; firstName: string; lastName: string; email: string }[];
      setGuestHits(
        items.map((g) => ({
          id: String(g._id),
          label: `${g.firstName} ${g.lastName} · ${g.email}`,
        })),
      );
    }
  }

  function applyGuest(hit: { id: string; label: string }) {
    const [name] = hit.label.split("·");
    setGuestName(name.trim());
    const email = hit.label.split("·")[1]?.trim();
    if (email) setGuestEmail(email);
  }

  async function submit(confirm: boolean) {
    if (confirm && physicalRoomIds.length !== roomCount) {
      toast.error(`Select ${roomCount} physical room(s) to confirm.`);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/v1/admin/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          checkIn,
          checkOut,
          adults,
          children,
          rooms: [{ roomTypeId: selectedRoomTypeId, quantity: roomCount }],
          guestName,
          guestEmail,
          guestPhone,
          guestCountry,
          specialRequests,
          source,
          confirm,
          physicalRoomIds: confirm ? physicalRoomIds : undefined,
        }),
      });
      const payload = await res.json();
      if (!res.ok || !payload?.ok) {
        toast.error(payload?.error?.message ?? "Booking could not be saved.");
        return;
      }
      const booking = payload.data as { _id: string; reference: string };
      setResult({ id: String(booking._id), reference: booking.reference });
      setStep("done");
      toast.success(confirm ? "Reservation confirmed." : "Pending request saved.");
    } finally {
      setBusy(false);
    }
  }

  if (step === "done" && result) {
    return (
      <div className="rounded-2xl border border-line bg-white p-6">
        <p className="font-medium">Booking saved — {result.reference}</p>
        <div className="mt-4 flex gap-3">
          <Link href={`/admin/bookings/${result.id}`} className="btn btn-primary">
            Open booking
          </Link>
          <button type="button" className="btn btn-line" onClick={() => router.refresh()}>
            Create another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 rounded-2xl border border-line bg-white p-6 text-sm">
      {step === "stay" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1">Check-in<input type="date" className="rounded-xl border border-line px-3 py-2" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} /></label>
          <label className="grid gap-1">Check-out<input type="date" className="rounded-xl border border-line px-3 py-2" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} /></label>
          <label className="grid gap-1">Adults<input type="number" min={1} className="rounded-xl border border-line px-3 py-2" value={adults} onChange={(e) => setAdults(Number(e.target.value))} /></label>
          <label className="grid gap-1">Children<input type="number" min={0} className="rounded-xl border border-line px-3 py-2" value={children} onChange={(e) => setChildren(Number(e.target.value))} /></label>
          <label className="grid gap-1 sm:col-span-2">Rooms<input type="number" min={1} max={6} className="rounded-xl border border-line px-3 py-2" value={roomCount} onChange={(e) => setRoomCount(Number(e.target.value))} /></label>
          <button type="button" className="btn btn-primary sm:col-span-2" disabled={busy} onClick={() => void searchStay()}>
            Search availability
          </button>
        </div>
      ) : null}

      {step === "rooms" ? (
        <div className="space-y-3">
          <p className="text-muted">{nightsLabel}</p>
          {availability.map((row) => (
            <label key={row.roomTypeId} className="flex cursor-pointer justify-between rounded-xl border border-line px-4 py-3">
              <span>
                <input type="radio" name="rt" checked={selectedRoomTypeId === row.roomTypeId} onChange={() => setSelectedRoomTypeId(row.roomTypeId)} className="mr-2" />
                {row.name} · {row.availableUnits} available
              </span>
              <span>{row.quotationTotalMinor != null ? formatMinorUnits(row.quotationTotalMinor, row.currency as SupportedCurrency) : "—"}</span>
            </label>
          ))}
          <label className="grid gap-1">
            Physical rooms (required to confirm)
            <select
              multiple
              className="min-h-24 rounded-xl border border-line px-3 py-2"
              value={physicalRoomIds}
              onChange={(e) => setPhysicalRoomIds(Array.from(e.target.selectedOptions).map((o) => o.value))}
            >
              {assignableRooms
                .filter((room) => room.roomTypeId === selectedRoomTypeId)
                .map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.code} · HK {room.housekeepingStatus}
                  </option>
                ))}
            </select>
          </label>
          <div className="flex gap-2">
            <button type="button" className="btn btn-line" onClick={() => setStep("stay")}>Back</button>
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void loadAssignableAndQuote()}>
              Continue
            </button>
          </div>
        </div>
      ) : null}

      {step === "guest" ? (
        <div className="grid gap-3">
          <div className="flex gap-2">
            <input className="flex-1 rounded-xl border border-line px-3 py-2" placeholder="Search guests" value={guestSearch} onChange={(e) => setGuestSearch(e.target.value)} />
            <button type="button" className="btn btn-line" onClick={() => void searchGuests()}>Search</button>
          </div>
          {guestHits.map((hit) => (
            <button key={hit.id} type="button" className="text-left underline" onClick={() => applyGuest(hit)}>
              {hit.label}
            </button>
          ))}
          <input className="rounded-xl border border-line px-3 py-2" placeholder="Guest name" value={guestName} onChange={(e) => setGuestName(e.target.value)} />
          <input className="rounded-xl border border-line px-3 py-2" placeholder="Email" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)} />
          <input className="rounded-xl border border-line px-3 py-2" placeholder="Phone" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} />
          <select className="rounded-xl border border-line px-3 py-2" value={source} onChange={(e) => setSource(e.target.value as typeof source)}>
            <option value="ADMIN">Admin desk</option>
            <option value="PHONE">Phone</option>
            <option value="WHATSAPP">WhatsApp</option>
          </select>
          <textarea className="rounded-xl border border-line px-3 py-2" placeholder="Special requests" value={specialRequests} onChange={(e) => setSpecialRequests(e.target.value)} />
          <button type="button" className="btn btn-primary" disabled={!guestName || !guestEmail || !guestPhone} onClick={() => setStep("review")}>
            Review
          </button>
        </div>
      ) : null}

      {step === "review" && quote ? (
        <div className="space-y-3">
          <p>{nightsLabel} · {quote.nightCount} nights · Pay at property</p>
          <p className="text-lg font-medium">{formatMinorUnits(quote.totalMinor, quote.currency as SupportedCurrency)}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-line" disabled={busy} onClick={() => void submit(false)}>
              Save pending
            </button>
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void submit(true)}>
              Confirm reservation
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}