import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { OfferEditor } from "@/components/admin/offer-editor";
import { getAdminOfferById } from "@/server/services/offer-admin-service";

type Params = { params: Promise<{ id: string }> };

export default function EditOfferPage(props: Parameters<typeof EditOfferPageContent>[0]) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <EditOfferPageContent {...props} />
    </Suspense>
  );
}

async function EditOfferPageContent({ params }: Params) {
  await connection();
  const { id } = await params;
  const offer = await getAdminOfferById(id);
  if (!offer) notFound();

  return (
    <div>
      <AdminHeading
        eyebrow="Website · Offers"
        title={offer.title}
        description={`Slug ${offer.slug} · ${offer.publicationStatus}`}
      />
      <OfferEditor initial={offer} />
    </div>
  );
}
