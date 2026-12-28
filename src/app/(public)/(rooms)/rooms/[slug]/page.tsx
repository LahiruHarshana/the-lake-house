import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { RoomDetailCreative } from "@/components/public/rooms/creative-03/room-detail-creative";
import { isPublicBookingEngineActive } from "@/config/booking";
import { createPublicMetadata } from "@/lib/public-metadata";
import { getPublicRoom, listPublicRooms } from "@/server/services/content-service";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const { room } = await getPublicRoom(slug);
  if (!room) return { title: "Room" };
  return createPublicMetadata({
    title: room.name,
    description: room.summary,
    path: `/rooms/${slug}`,
  });
}

export default async function RoomPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const [{ room }, { rooms }, bookingEngineActive] = await Promise.all([
    getPublicRoom(slug),
    listPublicRooms(),
    isPublicBookingEngineActive(),
  ]);
  if (!room) notFound();
  const related = rooms.filter((item) => item.slug !== room.slug);
  return <RoomDetailCreative room={room} related={related} bookingEngineActive={bookingEngineActive} />;
}