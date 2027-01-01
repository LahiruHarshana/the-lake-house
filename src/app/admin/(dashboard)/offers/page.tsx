import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { AdminHeading } from "@/components/admin/admin-heading";
import { listAdminOffers } from "@/server/services/offer-admin-service";

export default function AdminOffersPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <AdminOffersPageContent />
    </Suspense>
  );
}

async function AdminOffersPageContent() {
  await connection();
  const offers = await listAdminOffers();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <AdminHeading
          eyebrow="Website · Offers"
          title="Seasonal Offers"
          description="Manage seasonal stay packages and validity windows for /offers."
        />
        <Link href="/admin/offers/new" className="btn btn-forest">
          New offer
        </Link>
      </div>

      <div className="mt-8 grid gap-4">
        {offers.length === 0 ? (
          <p className="rounded-2xl border border-line bg-white p-6 text-sm text-moss">
            No offers configured yet. The public /offers page displays the verified default notice until an offer is published.
          </p>
        ) : (
          offers.map((offer) => (
            <div
              key={offer.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-white p-6"
            >
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-moss">
                  {offer.publicationStatus}
                  {offer.startsOn || offer.endsOn
                    ? ` · ${offer.startsOn ?? "Open"} → ${offer.endsOn ?? "Open"}`
                    : ""}
                </p>
                <h2 className="mt-1 font-serif text-2xl text-ink">{offer.title}</h2>
                {offer.summary ? <p className="mt-1 text-sm text-moss">{offer.summary}</p> : null}
              </div>
              <div className="flex gap-2">
                <Link href={`/admin/offers/${offer.id}/preview`} className="btn btn-line">
                  Preview
                </Link>
                <Link href={`/admin/offers/${offer.id}/edit`} className="btn btn-forest">
                  Edit
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
