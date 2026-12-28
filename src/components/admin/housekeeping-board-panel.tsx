"use client";

import { useMemo, useState } from "react";

type BoardRoom = {
  id: string;
  code: string;
  name: string;
  roomType: { name: string };
  operationalStatus: string;
  housekeepingStatus: string;
  occupancy: { guestName: string; status: string } | null;
  nextArrival: { guestName: string; checkIn: string } | null;
  blockedToday: boolean;
  statusUpdatedAt?: string;
};

const filters = ["ALL", "CLEAN", "DIRTY", "INSPECTING", "OUT_OF_SERVICE"] as const;

export function HousekeepingBoardPanel({
  initialFilter,
  initialRooms,
}: {
  initialFilter?: string;
  initialRooms: BoardRoom[];
}) {
  const [rooms, setRooms] = useState<BoardRoom[]>(initialRooms);
  const [filter, setFilter] = useState<(typeof filters)[number]>(
    filters.includes(initialFilter as (typeof filters)[number]) ? (initialFilter as (typeof filters)[number]) : "ALL",
  );

  async function load() {
    const res = await fetch("/api/v1/admin/housekeeping/board");
    const json = await res.json();
    if (json.ok) setRooms(json.data);
  }

  const visible = useMemo(() => {
    return rooms.filter((room) => {
      if (filter === "ALL") return true;
      if (filter === "OUT_OF_SERVICE") return room.operationalStatus !== "ACTIVE" || room.blockedToday;
      return room.housekeepingStatus === filter;
    });
  }, [rooms, filter]);

  async function updateStatus(id: string, housekeepingStatus: string) {
    await fetch(`/api/v1/admin/room-inventory/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ housekeepingStatus }),
    });
    await load();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <button key={item} type="button" className={`btn ${filter === item ? "btn-primary" : "btn-line"}`} onClick={() => setFilter(item)}>
            {item.replaceAll("_", " ")}
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((room) => (
          <article key={room.id} className="rounded-2xl border border-line bg-white p-4 text-sm">
            <p className="text-xs uppercase tracking-wide text-muted">{room.roomType.name}</p>
            <h2 className="text-lg font-medium">
              {room.code} · {room.name}
            </h2>
            <p className="mt-2">
              HK <strong>{room.housekeepingStatus}</strong> · Ops {room.operationalStatus}
            </p>
            {room.occupancy ? <p className="mt-2 text-muted">In house: {room.occupancy.guestName}</p> : <p className="mt-2 text-muted">Vacant</p>}
            {room.nextArrival ? <p className="text-muted">Next arrival {room.nextArrival.checkIn}: {room.nextArrival.guestName}</p> : null}
            <div className="mt-3 flex flex-wrap gap-2">
              {(["CLEAN", "DIRTY", "INSPECTING"] as const).map((status) => (
                <button key={status} type="button" className="btn btn-line text-xs" onClick={() => void updateStatus(room.id, status)}>
                  Mark {status.toLowerCase()}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}