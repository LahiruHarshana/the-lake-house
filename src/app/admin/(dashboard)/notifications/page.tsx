import { Suspense } from "react";
import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { NotificationsPanel } from "@/components/admin/notifications-panel";
import { isDatabaseConfigured } from "@/config/env";
import { listAdminNotifications } from "@/server/services/admin-notification-service";

export default function NotificationsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <NotificationsPageContent />
    </Suspense>
  );
}

async function NotificationsPageContent() {
  await connection();
  const initial = isDatabaseConfigured()
    ? await listAdminNotifications({ page: 1, limit: 50 })
    : { items: [], unreadCount: 0 };
  return (
    <div>
      <AdminHeading eyebrow="Communications" title="Notifications" description="Operational events from bookings, enquiries, email failures, and housekeeping updates." />
      <NotificationsPanel initialItems={initial.items} initialUnreadCount={initial.unreadCount} />
    </div>
  );
}