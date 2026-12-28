import Link from "next/link";
import { propertyPhotographs } from "@/content/property";
import { RoomGallery } from "@/components/public/room-gallery";
import type { PublishedRoom } from "@/server/services/content-service";

export function RoomDetailView({ room, related }: { room: PublishedRoom; related: PublishedRoom[] }) {
  const publishedRoomPhoto = propertyPhotographs.find((photo) => photo.category === "Rooms");

  return (
    <article className="bg-ivory">
      <div className="border-b border-line bg-white">
        <nav aria-label="Breadcrumb" className="mx-auto max-w-[1440px] px-6 pt-24 text-sm text-muted">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link href="/">Home</Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href="/rooms">Stay</Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="text-charcoal">
              {room.name}
            </li>
          </ol>
        </nav>
        <div className="mx-auto grid max-w-[1440px] gap-10 px-6 pb-14 pt-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:items-end">
          <div>
            <p className="eyebrow">{room.viewType}</p>
            <h1 className="headline mt-4">{room.name}</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted">{room.summary}</p>
          </div>
          {publishedRoomPhoto ? <RoomGallery photographs={[publishedRoomPhoto]} /> : null}
        </div>
      </div>
      <div className="mx-auto grid max-w-[1440px] gap-12 px-6 py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <RoomBody room={room} />
        <BookingAside room={room} />
      </div>
      {related.length > 0 ? (
        <section className="border-t border-line bg-white py-16">
          <div className="mx-auto max-w-[1440px] px-6">
            <h2 className="text-2xl">Other rooms</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {related.map((item) => (
                <li key={item.slug}>
                  <Link href={`/rooms/${item.slug}`} className="block rounded-3xl border border-line p-5 transition hover:border-forest/30">
                    <p className="font-medium">{item.name}</p>
                    <p className="mt-2 text-sm text-muted">{item.summary}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </article>
  );
}

function RoomBody({ room }: { room: PublishedRoom }) {
  return (
    <div>
      <p className="leading-8 text-muted">{room.description}</p>
      <ul className="mt-8 space-y-2 border-t border-line pt-8 text-sm">
        {room.facilities.map((facility) => (
          <li key={facility}>{facility}</li>
        ))}
      </ul>
    </div>
  );
}

function BookingAside({ room }: { room: PublishedRoom }) {
  return (
    <aside className="rounded-[2rem] border border-line bg-white p-8">
      <dl className="grid gap-5 text-sm">
        <Field label="Beds" value={room.bedConfiguration} />
        <Field label="Bathroom" value={room.bathroom} />
        <Field label="Guests" value={room.maxGuests ? `Up to ${room.maxGuests}` : "Not published for this room."} />
        <Field label="Rate" value={room.rateLabel ?? "Not published. Ask the villa for a quote."} />
      </dl>
      <div className="mt-8 flex flex-col gap-3">
        <Link href={`/booking?room=${encodeURIComponent(room.slug)}`} className="btn btn-forest">
          Request this stay
        </Link>
        <Link href="/contact" className="btn btn-line">
          Contact the villa
        </Link>
      </div>
    </aside>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="eyebrow">{label}</dt>
      <dd className="mt-1 text-base">{value}</dd>
    </div>
  );
}