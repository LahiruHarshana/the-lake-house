"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { formatMinorUnits } from "@/lib/money";
import type { SupportedCurrency } from "@/lib/money";

type AvailabilityRoom = {
  roomTypeId: string;
  slug: string;
  name: string;
  availableUnits: number;
  quotationTotalMinor: number | null;
  currency: string;
};

type Step = "dates" | "rooms" | "guest" | "review" | "done";

export function BookingRequestFlow() {
  const [step, setStep] = useState<Step>("dates");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [roomCount, setRoomCount] = useState(1);
  const [available, setAvailable] = useState<AvailabilityRoom[]>([]);
  const [selectedRoomTypeId, setSelectedRoomTypeId] = useState("");
  const [quoteVersion, setQuoteVersion] = useState("");
  const [totalMinor, setTotalMinor] = useState(0);
  const [currency, setCurrency] = useState<SupportedCurrency>("LKR");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestCountry, setGuestCountry] = useState("");
  const [specialRequests, setSpecialRequests] = useState("");
  const [consent, setConsent] = useState(false);
  const [reference, setReference] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [busy, setBusy] = useState(false);

  const nightsLabel = useMemo(() => {
    if (!checkIn || !checkOut) return "";
    return `${checkIn} → ${checkOut}`;
  }, [checkIn, checkOut]);

  async function search() {
    setBusy(true);
    try {
      const params = new URLSearchParams({
        checkIn,
        checkOut,
        adults: String(adults),
        children: String(children),
        rooms: String(roomCount),
      });
      const response = await fetch(`/api/v1/public/availability?${params}`);
      const payload = await response.json();
      if (!response.ok) {
        toast.error(payload?.error?.message ?? "Availability could not be checked.");
        return;
      }
      const priced = (payload.data.roomTypes as AvailabilityRoom[]).filter((room) => room.quotationTotalMinor != null);
      if (!priced.length) {
        toast.error("No published rooms with approved rates match those dates.");
        return;
      }
      setAvailable(priced);
      setSelectedRoomTypeId(priced[0]?.roomTypeId ?? "");
      setStep("rooms");
    } finally {
      setBusy(false);
    }
  }

  async function loadQuote(roomTypeId: string) {
    const response = await fetch("/api/v1/public/booking-quote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        checkIn,
        checkOut,
        rooms: [{ roomTypeId, quantity: roomCount }],
      }),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload?.error?.message ?? "Quote failed.");
    setQuoteVersion(payload.data.version);
    setTotalMinor(payload.data.totalMinor);
    setCurrency(payload.data.currency);
  }

  async function continueToGuest() {
    if (!selectedRoomTypeId) return;
    setBusy(true);
    try {
      await loadQuote(selectedRoomTypeId);
      setStep("guest");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Quote failed.");
    } finally {
      setBusy(false);
    }
  }

  async function submitRequest() {
    setBusy(true);
    try {
      await loadQuote(selectedRoomTypeId);
      const response = await fetch("/api/v1/public/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
          quotationVersion: quoteVersion,
          totalMinor,
          consent,
          website: "",
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        toast.error(payload?.error?.message ?? "Request failed.");
        return;
      }
      setReference(payload.data.reference);
      setAccessToken(payload.data.publicAccessToken);
      setStep("done");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Request failed.");
    } finally {
      setBusy(false);
    }
  }

  if (step === "done") {
    return (
      <div className="rounded-[2rem] border border-line bg-white p-8">
        <h2 className="font-display text-3xl text-charcoal">Your booking request has been received.</h2>
        <p className="mt-4 text-sm leading-7 text-muted">
          Our team will review your request and contact you once your reservation is confirmed. This is not a confirmed
          booking yet.
        </p>
        <dl className="mt-6 grid gap-3 text-sm">
          <div>
            <dt className="text-muted">Reference</dt>
            <dd className="font-medium">{reference}</dd>
          </div>
          <div>
            <dt className="text-muted">Dates</dt>
            <dd>{nightsLabel}</dd>
          </div>
          <div>
            <dt className="text-muted">Quoted total</dt>
            <dd>{formatMinorUnits(totalMinor, currency)}</dd>
          </div>
          <div>
            <dt className="text-muted">Status</dt>
            <dd>Pending confirmation · Pay at property</dd>
          </div>
        </dl>
        <Link
          href={`/booking/request?reference=${encodeURIComponent(reference)}&token=${encodeURIComponent(accessToken)}`}
          className="btn btn-line mt-8 inline-flex"
        >
          View request details
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-[2rem] border border-line bg-ivory p-8">
      {step === "dates" ? (
        <StayDatesStep
          checkIn={checkIn}
          checkOut={checkOut}
          adults={adults}
          childCount={children}
          roomCount={roomCount}
          onCheckIn={setCheckIn}
          onCheckOut={setCheckOut}
          onAdults={setAdults}
          onChildren={setChildren}
          onRoomCount={setRoomCount}
          onSearch={search}
          busy={busy}
        />
      ) : null}
      {step === "rooms" ? (
        <div className="space-y-4">
          <p className="text-sm text-muted">Available for {nightsLabel}</p>
          {available.map((room) => (
            <label
              key={room.roomTypeId}
              className={`flex cursor-pointer items-center justify-between gap-4 rounded-2xl border px-4 py-4 ${
                selectedRoomTypeId === room.roomTypeId ? "border-forest bg-white" : "border-line bg-white/60"
              }`}
            >
              <span>
                <span className="block font-medium">{room.name}</span>
                <span className="text-sm text-muted">{room.availableUnits} room(s) available</span>
              </span>
              <span className="text-sm font-medium">
                {room.quotationTotalMinor != null
                  ? formatMinorUnits(room.quotationTotalMinor, room.currency as SupportedCurrency)
                  : "Rate on request"}
              </span>
              <input
                type="radio"
                name="roomType"
                checked={selectedRoomTypeId === room.roomTypeId}
                onChange={() => setSelectedRoomTypeId(room.roomTypeId)}
                className="sr-only"
              />
            </label>
          ))}
          <div className="flex gap-3">
            <button type="button" className="btn btn-line" onClick={() => setStep("dates")}>
              Back
            </button>
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void continueToGuest()}>
              Continue
            </button>
          </div>
        </div>
      ) : null}
      {step === "guest" ? (
        <GuestDetailsStep
          guestName={guestName}
          guestEmail={guestEmail}
          guestPhone={guestPhone}
          guestCountry={guestCountry}
          specialRequests={specialRequests}
          onGuestName={setGuestName}
          onGuestEmail={setGuestEmail}
          onGuestPhone={setGuestPhone}
          onGuestCountry={setGuestCountry}
          onSpecialRequests={setSpecialRequests}
          onBack={() => setStep("rooms")}
          onContinue={() => setStep("review")}
        />
      ) : null}
      {step === "review" ? (
        <div className="space-y-4 text-sm leading-7">
          <p className="font-medium text-charcoal">Review your request</p>
          <p>
            {nightsLabel} · {adults + children} guests · {roomCount} room(s)
          </p>
          <p>Total accommodation: {formatMinorUnits(totalMinor, currency)}</p>
          <p className="text-muted">Payment is due at the property. Submission does not confirm a reservation.</p>
          <label className="flex items-start gap-2.5 text-sm">
            <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
            <span className="min-w-0 leading-relaxed">I understand this is a booking request pending villa confirmation.</span>
          </label>
          <div className="flex gap-3">
            <button type="button" className="btn btn-line" onClick={() => setStep("guest")}>
              Back
            </button>
            <button type="button" className="btn btn-primary" disabled={busy || !consent} onClick={() => void submitRequest()}>
              Submit booking request
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StayDatesStep(props: {
  checkIn: string;
  checkOut: string;
  adults: number;
  childCount: number;
  roomCount: number;
  onCheckIn: (v: string) => void;
  onCheckOut: (v: string) => void;
  onAdults: (v: number) => void;
  onChildren: (v: number) => void;
  onRoomCount: (v: number) => void;
  onSearch: () => void;
  busy: boolean;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="grid gap-2 text-sm">
        Check-in
        <input
          type="date"
          className="rounded-2xl border border-line bg-white px-4 py-3"
          value={props.checkIn}
          onChange={(event) => props.onCheckIn(event.target.value)}
        />
      </label>
      <label className="grid gap-2 text-sm">
        Check-out
        <input
          type="date"
          className="rounded-2xl border border-line bg-white px-4 py-3"
          value={props.checkOut}
          onChange={(event) => props.onCheckOut(event.target.value)}
        />
      </label>
      <label className="grid gap-2 text-sm">
        Adults
        <input
          type="number"
          min={1}
          className="rounded-2xl border border-line bg-white px-4 py-3"
          value={props.adults}
          onChange={(event) => props.onAdults(Number(event.target.value))}
        />
      </label>
      <label className="grid gap-2 text-sm">
        Children
        <input
          type="number"
          min={0}
          className="rounded-2xl border border-line bg-white px-4 py-3"
          value={props.childCount}
          onChange={(event) => props.onChildren(Number(event.target.value))}
        />
      </label>
      <label className="grid gap-2 text-sm sm:col-span-2">
        Rooms
        <input
          type="number"
          min={1}
          max={6}
          className="rounded-2xl border border-line bg-white px-4 py-3"
          value={props.roomCount}
          onChange={(event) => props.onRoomCount(Number(event.target.value))}
        />
      </label>
      <button
        type="button"
        className="btn btn-primary sm:col-span-2"
        disabled={props.busy || !props.checkIn || !props.checkOut}
        onClick={() => props.onSearch()}
      >
        Check availability
      </button>
    </div>
  );
}

function GuestDetailsStep(props: {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  guestCountry: string;
  specialRequests: string;
  onGuestName: (v: string) => void;
  onGuestEmail: (v: string) => void;
  onGuestPhone: (v: string) => void;
  onGuestCountry: (v: string) => void;
  onSpecialRequests: (v: string) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  return (
    <div className="grid gap-4">
      <label className="grid gap-2 text-sm">
        Full name
        <input className="rounded-2xl border border-line bg-white px-4 py-3" value={props.guestName} onChange={(e) => props.onGuestName(e.target.value)} />
      </label>
      <label className="grid gap-2 text-sm">
        Email
        <input type="email" className="rounded-2xl border border-line bg-white px-4 py-3" value={props.guestEmail} onChange={(e) => props.onGuestEmail(e.target.value)} />
      </label>
      <label className="grid gap-2 text-sm">
        Phone
        <input className="rounded-2xl border border-line bg-white px-4 py-3" value={props.guestPhone} onChange={(e) => props.onGuestPhone(e.target.value)} />
      </label>
      <label className="grid gap-2 text-sm">
        Country (optional)
        <input className="rounded-2xl border border-line bg-white px-4 py-3" value={props.guestCountry} onChange={(e) => props.onGuestCountry(e.target.value)} />
      </label>
      <label className="grid gap-2 text-sm">
        Special requests
        <textarea className="min-h-28 rounded-2xl border border-line bg-white px-4 py-3" value={props.specialRequests} onChange={(e) => props.onSpecialRequests(e.target.value)} />
      </label>
      <div className="flex gap-3">
        <button type="button" className="btn btn-line" onClick={props.onBack}>
          Back
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!props.guestName || !props.guestEmail || !props.guestPhone}
          onClick={props.onContinue}
        >
          Continue
        </button>
      </div>
    </div>
  );
}