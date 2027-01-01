import { Suspense } from "react";
import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { AuditLogsPanel } from "@/components/admin/audit-logs-panel";
import { isDatabaseConfigured } from "@/config/env";
import { listAuditLogs } from "@/server/services/audit-service";

export default function AuditLogsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <AuditLogsPageContent />
    </Suspense>
  );
}

async function AuditLogsPageContent() {
  await connection();
  const initial = isDatabaseConfigured() ? await listAuditLogs({ page: 1, limit: 50 }) : { items: [] };
  return (
    <div>
      <AdminHeading eyebrow="Administration" title="Audit logs" description="Sensitive administration actions. Logs are read-only." />
      <AuditLogsPanel initialRows={initial.items} />
    </div>
  );
}