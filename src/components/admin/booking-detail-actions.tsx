"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type Props = {
  bookingId: string;
  status: string;
  checkInDate?: string;
  propertyToday?: string;
  roomOptions: { id: string; label: string; housekeepingStatus?: string }[];
  assignedRooms: { code: string; housekeepingStatus: string }[];
  roomCount: number;
  canHousekeepingOverride: boolean;
};

export function BookingDetailActions({
  bookingId,
  status,
  checkInDate,
  propertyToday,
  roomOptions,
  assignedRooms,
  roomCount,
  canHousekeepingOverride,
}: Props) {
  const router = useRouter();
  const [roomIds, setRoomIds] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [hkOverride, setHkOverride] = useState(false);
  const [overrideNote, setOverrideNote] = useState("");
  const [earlyArrivalConfirmed, setEarlyArrivalConfirmed] = useState(false);

  const roomsNotClean = assignedRooms.some((room) => room.housekeepingStatus !== "CLEAN");
  const isBeforeArrival = Boolean(checkInDate && propertyToday && checkInDate > propertyToday);

  async function post(path: string, body: unknown) {
    setBusy(true);
    setMessage("");
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok) {
      setMessage(payload?.error?.message ?? "Action failed.");
      return;
    }
    setMessage("Saved.");
    router.refresh();
  }

  if (status === "PENDING") {
    return (
      <div className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <p className="text-sm font-medium text-charcoal">Confirm or decline</p>
        <div className="space-y-2">
          <p className="text-xs text-muted">Assign {roomCount} physical room(s)</p>
          <select
            multiple
            className="min-h-28 w-full rounded-xl border border-line px-3 py-2 text-sm"
            value={roomIds}
            onChange={(event) =>
              setRoomIds(Array.from(event.target.selectedOptions).map((option) => option.value))
            }
          >
            {roomOptions.map((room) => (
              <option key={room.id} value={room.id}>
                {room.label}
                {room.housekeepingStatus ? ` · HK ${room.housekeepingStatus}` : ""}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          disabled={busy || roomIds.length !== roomCount}
          className="btn btn-primary"
          onClick={() => post(`/api/v1/admin/bookings/${bookingId}/confirm`, { physicalRoomIds: roomIds })}
        >
          Confirm booking
        </button>
        <div className="space-y-2 border-t border-line pt-4">
          <textarea
            className="w-full rounded-xl border border-line px-3 py-2 text-sm"
            placeholder="Decline reason"
            rows={3}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
          <button
            type="button"
            disabled={busy || reason.trim().length < 3}
            className="btn btn-line"
            onClick={() => post(`/api/v1/admin/bookings/${bookingId}/decline`, { reason })}
          >
            Decline request
          </button>
        </div>
        {message ? <p className="text-sm text-muted">{message}</p> : null}
      </div>
    );
  }

  if (status === "CONFIRMED") {
    return (
      <div className="space-y-3 rounded-2xl border border-line bg-white p-5 text-sm">
        {assignedRooms.length ? (
          <ul className="text-xs text-muted">
            {assignedRooms.map((room) => (
              <li key={room.code}>
                {room.code}: housekeeping {room.housekeepingStatus}
              </li>
            ))}
          </ul>
        ) : null}
        {roomsNotClean ? (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-amber-900">
            One or more assigned rooms are not marked CLEAN. Check-in is blocked unless an authorized override is recorded.
          </p>
        ) : null}
        {roomsNotClean && canHousekeepingOverride ? (
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={hkOverride} onChange={(e) => setHkOverride(e.target.checked)} />
            Override housekeeping readiness
          </label>
        ) : null}
        {hkOverride ? (
          <textarea
            className="w-full rounded-xl border border-line px-3 py-2"
            placeholder="Override note (required)"
            value={overrideNote}
            onChange={(e) => setOverrideNote(e.target.value)}
          />
        ) : null}
        {isBeforeArrival ? (
          <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-amber-900">
            <p>
              Scheduled arrival is {checkInDate} (today is {propertyToday}). Check-in is blocked before arrival unless you confirm an early arrival.
            </p>
            <label className="flex items-center gap-2 font-medium">
              <input
                type="checkbox"
                checked={earlyArrivalConfirmed}
                onChange={(e) => setEarlyArrivalConfirmed(e.target.checked)}
              />
              Confirm early arrival
            </label>
          </div>
        ) : null}
        <button
          type="button"
          className="btn btn-primary w-full"
          disabled={
            busy ||
            (hkOverride && overrideNote.trim().length < 3) ||
            (isBeforeArrival && !earlyArrivalConfirmed)
          }
          onClick={() =>
            post(`/api/v1/admin/bookings/${bookingId}/check-in`, {
              housekeepingOverride: hkOverride || undefined,
              overrideNote: hkOverride ? overrideNote : undefined,
              earlyArrivalConfirmed: isBeforeArrival ? earlyArrivalConfirmed : undefined,
            })
          }
        >
          Check in
        </button>
        <button
          type="button"
          className="btn btn-line w-full"
          disabled={busy}
          onClick={() => post(`/api/v1/admin/bookings/${bookingId}/cancel`, { reason: reason || "Cancelled by property" })}
        >
          Cancel booking
        </button>
        <textarea
          className="w-full rounded-xl border border-line px-3 py-2"
          placeholder="Cancellation reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        {message ? <p className="text-muted">{message}</p> : null}
      </div>
    );
  }

  if (status === "CHECKED_IN") {
    return (
      <div className="space-y-3 rounded-2xl border border-line bg-white p-5 text-sm">
        <p className="text-xs text-muted">Checkout marks assigned rooms as DIRTY for housekeeping turnover.</p>
        <button
          type="button"
          className="btn btn-primary w-full"
          disabled={busy}
          onClick={() => post(`/api/v1/admin/bookings/${bookingId}/check-out`, {})}
        >
          Check out
        </button>
        {message ? <p className="text-muted">{message}</p> : null}
      </div>
    );
  }

  return message ? <p className="text-sm text-muted">{message}</p> : null;
}