import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { AdminHeading } from "@/components/admin/admin-heading";
import { StatusBadge } from "@/components/admin/status-badge";
import { isDatabaseConfigured } from "@/config/env";
import { listEnquiries } from "@/server/services/enquiry-admin-service";

export default function EnquiriesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <EnquiriesPageContent />
    </Suspense>
  );
}

async function EnquiriesPageContent() {
  await connection();
  const data = isDatabaseConfigured() ? await listEnquiries({ page: 1, limit: 30 }) : { items: [] };
  return (
    <div>
      <AdminHeading eyebrow="Guest relations" title="Enquiries" description="Contact and booking requests from the public website." />
      <div className="grid gap-3">
        {data.items.map((enquiry) => (
          <Link key={enquiry.id} href={`/admin/enquiries/${enquiry.id}`} className="rounded-2xl border border-line bg-white px-4 py-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">
                  {enquiry.reference || enquiry.id} · {enquiry.name}
                </p>
                <p className="text-sm text-muted">
                  {enquiry.type.replaceAll("_", " ").toLowerCase()} · {enquiry.email}
                </p>
              </div>
              <StatusBadge value={enquiry.status} />
            </div>
          </Link>
        ))}
        {data.items.length === 0 ? <p className="rounded-3xl bg-white p-5 text-sm text-muted">No enquiries stored yet.</p> : null}
      </div>
    </div>
  );
}