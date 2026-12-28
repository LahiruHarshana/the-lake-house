"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import type { PublishedRoom } from "@/server/services/content-service";

export function RoomRail({ rooms }: { rooms: PublishedRoom[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const move = (direction: number) => {
    scroller.current?.scrollBy({ left: direction * 360, behavior: "smooth" });
  };

  return (
    <div>
      <div className="mb-6 flex justify-end gap-2">
        <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line" onClick={() => move(-1)} aria-label="Previous rooms">
          <ChevronLeft />
        </button>
        <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-charcoal text-white" onClick={() => move(1)} aria-label="Next rooms">
          <ChevronRight />
        </button>
      </div>
      <div ref={scroller} className="flex snap-x gap-4 overflow-x-auto overflow-y-hidden pb-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {rooms.map((room, index) => (
          <article
            key={room.slug}
            className={`w-[78vw] max-w-sm shrink-0 snap-start rounded-[1.7rem] border border-line bg-white p-6 ${index % 2 === 1 ? "mt-10" : ""}`}
          >
            <p className="text-sm text-sand">0{index + 1}</p>
            <h3 className="mt-6 text-2xl">{room.name}</h3>
            <p className="mt-3 text-sm leading-6 text-muted">{room.summary}</p>
            <p className="mt-4 text-sm">{room.bedConfiguration}</p>
            <p className="text-sm text-muted">{room.bathroom}</p>
            <ul className="mt-4 space-y-1 text-sm">
              {room.facilities.map((facility) => (
                <li key={facility}>{facility}</li>
              ))}
            </ul>
            {room.maxGuests ? <p className="mt-3 text-sm">Up to {room.maxGuests} guests</p> : null}
            <Link href={`/rooms/${room.slug}`} className="btn btn-line mt-6">
              View Room
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
