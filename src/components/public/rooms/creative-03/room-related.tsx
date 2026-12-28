import Link from "next/link";
import type { PublishedRoom } from "@/types/published-room";
import { roomDisplayImage } from "@/lib/public-room-display";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import type { PropertyPhotograph } from "@/content/property";
import { EditorialHeading } from "@/components/public/openbrief";
import styles from "./rooms.module.css";

function asPhoto(image: ReturnType<typeof roomDisplayImage>): PropertyPhotograph {
  return { src: image.src, alt: image.alt, caption: image.caption, category: "Rooms" };
}

export function RoomRelated({ rooms, currentSlug }: { rooms: PublishedRoom[]; currentSlug: string }) {
  const items = rooms.filter((room) => room.slug !== currentSlug).slice(0, 4);
  if (!items.length) return null;
  return (
    <section className={styles.related}>
      <div className={styles.shell}>
        <p className={styles.eyebrow}>Continue exploring</p>
        <EditorialHeading as="h2" size="h3" text="Other accommodation." className="mt-2" />
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((room) => {
            const img = roomDisplayImage(room);
            return (
              <li key={room.slug}>
                <Link
                  href={`/rooms/${room.slug}`}
                  className="group block rounded-[var(--lh-radius-card)] bg-[var(--lh-surface-soft)] p-3 transition hover:-translate-y-1"
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[18px]">
                    <PropertyImage
                      photo={asPhoto(img)}
                      className="object-cover transition duration-500 group-hover:scale-[1.035]"
                      sizes="(max-width:768px) 50vw, 25vw"
                      loading="lazy"
                    />
                  </div>
                  <p className="mt-3.5 px-1 text-lg font-medium tracking-[-0.02em] text-[var(--lh-text)]">
                    {room.name}
                  </p>
                  <p className="mt-1 px-1 pb-2 text-sm text-[var(--r-muted)]">{room.summary}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
