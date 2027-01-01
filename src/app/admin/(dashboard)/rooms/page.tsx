import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { AdminHeading } from "@/components/admin/admin-heading";
import { StatusBadge } from "@/components/admin/status-badge";
import { isDatabaseConfigured } from "@/config/env";
import { listRoomTypes } from "@/server/services/room-type-service";

export default function AdminRoomsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <AdminRoomsPageContent />
    </Suspense>
  );
}

async function AdminRoomsPageContent() {
  await connection();
  const data = isDatabaseConfigured()
    ? await listRoomTypes({ page: 1, limit: 50 })
    : { items: [], total: 0, page: 1, limit: 50 };

  return (
    <div>
      <AdminHeading
        eyebrow="Accommodation"
        title="Room types"
        description="Published room types appear on the public Stay pages. Draft records stay internal."
        actions={
          <Link href="/admin/rooms/new" className="btn btn-forest">
            Add room type
          </Link>
        }
      />
      {!isDatabaseConfigured() ? (
        <p className="rounded-3xl bg-white p-5 text-sm" role="status">
          MongoDB is not configured. Room management needs a database connection.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-line bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Units</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((room) => (
                <tr key={room.id} className="border-b border-line/70">
                  <td className="px-4 py-3 font-medium">{room.name}</td>
                  <td className="px-4 py-3 text-muted">{room.slug}</td>
                  <td className="px-4 py-3">
                    <StatusBadge value={room.publicationStatus} />
                  </td>
                  <td className="px-4 py-3">{room.physicalUnits}</td>
                  <td className="px-4 py-3 text-muted">{room.updatedAt ? new Date(room.updatedAt).toLocaleString() : "—"}</td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/rooms/${room.id}/edit`} className="text-forest underline-offset-2 hover:underline">
                      Edit
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}