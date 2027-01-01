import Link from "next/link";
import { policies } from "@/content/property";
import { splitParagraphs } from "@/lib/text";
import type { PublishedRoom } from "@/types/published-room";
import { roomDisplayImage, verifiedGalleryImages } from "@/lib/public-room-display";
import { PropertyImage } from "@/components/public/home/sections/creative-02/property-image";
import {
  CinematicImageExpand,
  EditorialHeading,
  MediaBadge,
  PrimaryButton,
  SecondaryButton,
  SectionLabel,
} from "@/components/public/openbrief";
import { RoomGalleryCreative } from "./room-gallery-creative";
import { RoomRelated } from "./room-related";
import styles from "./rooms.module.css";

export function RoomDetailCreative({
  room,
  related,
  bookingEngineActive,
}: {
  room: PublishedRoom;
  related: PublishedRoom[];
  bookingEngineActive: boolean;
}) {
  const gallery = verifiedGalleryImages(room);
  const heroImage = roomDisplayImage(room);
  const expandPhoto = gallery.length >= 2 ? gallery[1] : null;

  return (
    <article className={styles.detail}>
      {/* Section A: Split-Screen Room Introduction */}
      <header className={styles.detailHero}>
        <div className={styles.shell}>
          <div className="grid gap-4 lg:grid-cols-[52fr_48fr] lg:items-stretch">
            <div className="flex flex-col justify-between gap-8 rounded-[var(--lh-radius-media)] bg-[var(--lh-surface-soft)] p-6 md:p-10 lg:p-14">
              <div>
                <nav aria-label="Breadcrumb" className={styles.detailBreadcrumb}>
                  <Link href="/">Home</Link>
                  <span aria-hidden="true">/</span>
                  <Link href="/rooms">Stay</Link>
                  <span aria-hidden="true">/</span>
                  <span aria-current="page">{room.name}</span>
                </nav>
                <p className={`${styles.eyebrow} mt-6`}>{room.viewType}</p>
                <EditorialHeading as="h1" size="h1" text={room.name} className="mt-3 max-w-[16ch]" />
                <p className={`${styles.lead} mt-5`}>{room.summary}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <PrimaryButton href={`/booking?room=${encodeURIComponent(room.slug)}`} variant="dark">
                    {bookingEngineActive ? "Check availability" : "Request this stay"}
                  </PrimaryButton>
                  <SecondaryButton href="/contact" variant="outline">
                    Ask the villa
                  </SecondaryButton>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-4 border-t border-[var(--r-border)] pt-5 text-sm sm:grid-cols-3">
                <div>
                  <dt className={styles.eyebrow}>Beds</dt>
                  <dd className="mt-1 font-medium text-[var(--lh-ink)]">{room.bedConfiguration}</dd>
                </div>
                <div>
                  <dt className={styles.eyebrow}>Bathroom</dt>
                  <dd className="mt-1 font-medium text-[var(--lh-ink)]">{room.bathroom}</dd>
                </div>
                {room.maxGuests ? (
                  <div>
                    <dt className={styles.eyebrow}>Guests</dt>
                    <dd className="mt-1 font-medium text-[var(--lh-ink)]">Up to {room.maxGuests}</dd>
                  </div>
                ) : null}
              </dl>
            </div>

            <div className="relative min-h-[22rem] overflow-hidden rounded-[var(--lh-radius-media)] bg-[var(--lh-forest-dark)] lg:min-h-[34rem]">
              <PropertyImage
                photo={{
                  src: heroImage.src,
                  alt: heroImage.alt,
                  caption: heroImage.caption,
                  category: "Rooms",
                }}
                className="object-cover"
                sizes="(max-width: 1023px) 100vw, 48vw"
                priority
                loading="eager"
              />
              <div className="absolute bottom-4 left-4 z-10">
                <MediaBadge>
                  {heroImage.verifiedRoomMedia
                    ? `${gallery.length} verified ${gallery.length === 1 ? "photograph" : "photographs"}`
                    : "Shared property atmosphere"}
                </MediaBadge>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Section B: Signature Expanding Photograph (only when verified room imagery exists) */}
      {expandPhoto ? (
        <section className="py-8 md:py-14">
          <div className={styles.shell}>
            <CinematicImageExpand className="relative aspect-[16/9] min-h-[20rem] w-full">
              <PropertyImage
                photo={{
                  src: expandPhoto.src,
                  alt: expandPhoto.alt,
                  caption: expandPhoto.caption,
                  category: "Rooms",
                }}
                className="object-cover"
                sizes="100vw"
                loading="lazy"
              />
            </CinematicImageExpand>
          </div>
        </section>
      ) : null}

      {/* Section C & D & E: Room Narrative, Gallery, & Forest Enquiry Panel */}
      <div className={styles.shell}>
        {gallery.length > 0 ? (
          <div className="overflow-hidden rounded-[var(--lh-radius-media)] py-6">
            <RoomGalleryCreative images={gallery} />
          </div>
        ) : null}

        <div className={`${styles.detailGrid} py-8 md:py-12`}>
          <RoomDetailBody room={room} />
          <RoomBookingAside room={room} bookingEngineActive={bookingEngineActive} />
        </div>

        <section className="mt-6 rounded-[var(--lh-radius-card)] bg-[var(--lh-surface-soft)] p-6 md:p-8">
          <SectionLabel dot className="text-[var(--lh-text-muted)]">
            Stay information
          </SectionLabel>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--r-muted)]">{policies.bookingMode}</p>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-[var(--r-muted)]">{policies.arrival}</p>
        </section>
      </div>

      {related.length ? <RoomRelated rooms={related} currentSlug={room.slug} /> : null}
    </article>
  );
}

function RoomDetailBody({ room }: { room: PublishedRoom }) {
  const paragraphs = splitParagraphs(room.description);

  return (
    <div>
      <SectionLabel number="01" dot className="text-[var(--lh-text-muted)]">
        Room Overview
      </SectionLabel>
      {paragraphs.length > 0 ? (
        <div className="mt-5 space-y-4">
          {paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className="whitespace-pre-line text-[1.125rem] leading-[1.7] text-[var(--r-muted)]"
            >
              {paragraph}
            </p>
          ))}
        </div>
      ) : null}
      {room.facilities.length ? (
        <ul className="mt-8 grid gap-2.5 border-t border-[var(--r-border)] pt-8 text-sm sm:grid-cols-2">
          {room.facilities.map((facility) => (
            <li
              key={facility}
              className="flex items-center gap-2.5 rounded-full bg-[var(--lh-surface-soft)] px-4 py-2.5 font-medium text-[var(--lh-text)]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--lh-forest)]" aria-hidden="true" />
              <span>{facility}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function RoomBookingAside({ room, bookingEngineActive }: { room: PublishedRoom; bookingEngineActive: boolean }) {
  return (
    <aside
      className="rounded-[var(--lh-radius-card)] border border-[#9FC3B2] p-6 text-[#022E24] md:p-8"
      style={{
        background:
          "linear-gradient(145deg, #E7F1EC 0%, rgba(159, 195, 178, 0.42) 100%)",
      }}
    >
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#4F8F75]">
        Stay Details
      </p>
      <dl className="mt-5 grid gap-4 text-sm">
        <Field label="Beds" value={room.bedConfiguration} />
        <Field label="Bathroom" value={room.bathroom} />
        {room.maxGuests ? <Field label="Guests" value={`Up to ${room.maxGuests}`} /> : null}
        <Field label="Rate" value={room.rateLabel ?? "Not published. Ask the villa for a quote."} />
      </dl>
      <div className="mt-8 flex flex-col gap-3">
        <PrimaryButton href={`/booking?room=${encodeURIComponent(room.slug)}`} variant="lime" className="w-full">
          {bookingEngineActive ? "Check availability" : "Request this stay"}
        </PrimaryButton>
        <SecondaryButton href="/contact" variant="outline" className="w-full">
          Contact the villa
        </SecondaryButton>
      </div>
      {!bookingEngineActive ? (
        <p className="mt-4 text-xs leading-6 text-[#1F4D3A]">
          This form does not reserve a room or take payment. The villa confirms availability manually.
        </p>
      ) : null}
    </aside>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-[rgba(255,255,255,0.14)] pb-3 last:border-b-0 last:pb-0">
      <dt className="text-[0.72rem] font-medium uppercase tracking-[0.08em] text-[rgba(255,255,255,0.62)]">
        {label}
      </dt>
      <dd className="mt-1 text-base font-medium text-white">{value}</dd>
    </div>
  );
}
