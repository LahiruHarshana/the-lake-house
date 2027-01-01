import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { EnquiryDetailPanel } from "@/components/admin/enquiry-detail-panel";
import { getEnquiry } from "@/server/services/enquiry-admin-service";

type Params = { params: Promise<{ id: string }> };

export default function EnquiryDetailPage(props: Parameters<typeof EnquiryDetailPageContent>[0]) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <EnquiryDetailPageContent {...props} />
    </Suspense>
  );
}

async function EnquiryDetailPageContent({ params }: Params) {
  await connection();
  const { id } = await params;
  const enquiry = await getEnquiry(id);
  if (!enquiry) notFound();
  return (
    <div>
      <AdminHeading eyebrow="Guest relations" title={enquiry.reference || "Enquiry"} description={`${enquiry.type.replaceAll("_", " ").toLowerCase()} · ${enquiry.email}`} />
      <EnquiryDetailPanel enquiry={enquiry} />
    </div>
  );
}