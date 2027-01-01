import { Suspense } from "react";
import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { DiningAdminPanel } from "@/components/admin/dining-admin-panel";
import { ensureDefaultDining } from "@/server/services/dining-admin-service";

export default function DiningAdminPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <DiningAdminPageContent />
    </Suspense>
  );
}

async function DiningAdminPageContent() {
  await connection();
  const record = await ensureDefaultDining().catch(() => null);
  return (
    <div>
      <AdminHeading eyebrow="Website" title="Dining" description="Verified dining copy only — no invented menus or pricing." />
      {record ? <DiningAdminPanel record={record} /> : <p className="text-sm text-muted">Dining record unavailable until MongoDB connects.</p>}
    </div>
  );
}