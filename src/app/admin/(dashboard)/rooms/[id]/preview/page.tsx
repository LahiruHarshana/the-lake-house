import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { getRoomTypeById } from "@/server/services/room-type-service";

type Params = { params: Promise<{ id: string }> };

export default function RoomDraftPreviewPage(props: Parameters<typeof RoomDraftPreviewPageContent>[0]) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <RoomDraftPreviewPageContent {...props} />
    </Suspense>
  );
}

async function RoomDraftPreviewPageContent({ params }: Params) {
  await connection();
  const { id } = await params;
  const room = await getRoomTypeById(id);
  if (!room) notFound();
  return (
    <div>
      <AdminHeading eyebrow="Preview" title={room.name || "Room draft"} description={`Draft preview for /${room.slug} — not indexed.`} />
      <article className="rounded-3xl border border-line bg-white p-8">
        <p className="eyebrow">Draft content</p>
        <h1 className="mt-2 text-3xl">{room.name}</h1>
        <p className="mt-4 text-muted">{room.shortDescription}</p>
        <div className="mt-6 whitespace-pre-wrap leading-7">{room.description}</div>
        <p className="mt-6 text-sm text-muted">Publication status: {room.publicationStatus}</p>
      </article>
    </div>
  );
}
