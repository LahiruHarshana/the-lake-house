import { AdminHeading } from "@/components/admin/admin-heading";
import { EmailNotificationsPanel } from "@/components/admin/email-notifications-panel";
import { isDatabaseConfigured } from "@/config/env";
import { listEmailNotifications } from "@/server/services/email-notification-admin-service";

export default async function EmailNotificationsPage() {
  const data = isDatabaseConfigured() ? await listEmailNotifications({ page: 1, limit: 50 }).catch(() => ({ items: [] })) : { items: [] };
  return (
    <div>
      <AdminHeading eyebrow="Administration" title="Email notifications" description="Delivery states for enquiry and booking acknowledgement messages." />
      <EmailNotificationsPanel initial={data.items} />
    </div>
  );
}