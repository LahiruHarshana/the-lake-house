import Link from "next/link";
import type { getDashboardSnapshot } from "@/server/services/dashboard-service";

type Snapshot = Awaited<ReturnType<typeof getDashboardSnapshot>>;

const tiles: Array<{
  key: keyof NonNullable<Snapshot["counts"]>;
  label: string;
  href: string;
}> = [
  { key: "arrivalsToday", label: "Arrivals today", href: "/admin/bookings/arrivals" },
  { key: "departuresToday", label: "Departures today", href: "/admin/bookings/departures" },
  { key: "checkedIn", label: "Checked in", href: "/admin/bookings?status=CHECKED_IN" },
  { key: "pendingBookings", label: "Pending requests", href: "/admin/bookings?status=PENDING" },
  { key: "dirtyRooms", label: "Rooms to clean", href: "/admin/housekeeping?filter=DIRTY" },
  { key: "readyRooms", label: "Ready for check-in", href: "/admin/housekeeping?filter=CLEAN" },
  { key: "maintenanceRooms", label: "Out of service / maintenance", href: "/admin/room-inventory" },
  { key: "blockedRooms", label: "Blocked rooms today", href: "/admin/availability/blocks" },
  { key: "outstandingMinor", label: "Outstanding balance (minor units)", href: "/admin/payments" },
  { key: "failedEmails", label: "Failed emails", href: "/admin/email/notifications" },
  { key: "enquiries", label: "Open enquiries", href: "/admin/enquiries" },
];

export function OperationsDashboard({ snapshot }: { snapshot: Snapshot }) {
  return (
    <div className="space-y-8">
      <p className="text-sm text-muted">
        Property date (Asia/Colombo): <strong>{snapshot.propertyDate ?? "—"}</strong>
      </p>
      {snapshot.counts ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map((tile) => (
            <Link key={tile.key} href={tile.href} className="rounded-3xl border border-line bg-white p-5 transition hover:border-forest/40">
              <p className="text-sm text-muted">{tile.label}</p>
              <p className="mt-2 text-3xl">{snapshot.counts![tile.key] ?? 0}</p>
            </Link>
          ))}
        </div>
      ) : (
        <p className="rounded-3xl bg-white p-5 text-sm" role="status">
          Database status: {snapshot.database.status}
        </p>
      )}
      <section>
        <h2 className="text-xl">Recent activity</h2>
        <ol className="mt-3 grid gap-2">
          {snapshot.activity.map((log) => (
            <li key={log.id} className="rounded-2xl border border-line bg-white px-4 py-3 text-sm">
              <p className="font-medium">{log.action}</p>
              <p className="text-muted">
                {log.entityType}
                {log.entityId ? ` · ${log.entityId}` : ""} · {log.createdAt ? new Date(log.createdAt).toLocaleString() : ""}
              </p>
            </li>
          ))}
          {snapshot.activity.length === 0 ? <p className="text-sm text-muted">No recent audit entries.</p> : null}
        </ol>
        <Link href="/admin/audit-logs" className="mt-3 inline-block text-sm underline">
          View audit logs
        </Link>
      </section>
    </div>
  );
}