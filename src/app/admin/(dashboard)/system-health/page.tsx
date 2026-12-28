import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { SystemHealthPanel } from "@/components/admin/system-health-panel";
import { getSystemHealthDiagnostics } from "@/server/services/system-health-service";

export default async function SystemHealthPage() {
  await connection();
  const diagnostics = await getSystemHealthDiagnostics();
  return (
    <div>
      <AdminHeading eyebrow="Administration" title="System health" description="Configuration versus live integration checks. No secret values are shown." />
      <SystemHealthPanel diagnostics={diagnostics} />
    </div>
  );
}