import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { getAdminOfferById } from "@/server/services/offer-admin-service";
import { resolveMediaAssetsMap } from "@/server/services/public-content-service";

type Params = { params: Promise<{ id: string }> };

export default function PreviewOfferPage(props: Parameters<typeof PreviewOfferPageContent>[0]) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <PreviewOfferPageContent {...props} />
    </Suspense>
  );
}

async function PreviewOfferPageContent({ params }: Params) {
  await connection();
  const { id } = await params;
  const offer = await getAdminOfferById(id);
  if (!offer) notFound();

  const mediaMap = await resolveMediaAssetsMap([offer.coverImageId]);
  const cover = offer.coverImageId ? mediaMap.get(offer.coverImageId) : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <AdminHeading
          eyebrow={`Offer Preview · ${offer.publicationStatus}`}
          title={offer.title}
          description={
            offer.startsOn || offer.endsOn
              ? `Valid ${offer.startsOn ?? "Open"} to ${offer.endsOn ?? "Open"} (Asia/Colombo)`
              : "Open validity"
          }
        />
        <Link href={`/admin/offers/${offer.id}/edit`} className="btn btn-forest">
          Back to editor
        </Link>
      </div>

      <article className="mx-auto max-w-3xl space-y-6 rounded-2xl border border-line bg-white p-8">
        {cover ? (
          <img
            src={cover.url}
            alt={cover.alt || offer.title}
            className="aspect-[16/9] w-full rounded-xl object-cover"
          />
        ) : null}
        {offer.summary ? <p className="text-lg text-moss">{offer.summary}</p> : null}
        {offer.description ? (
          <p className="whitespace-pre-line text-base leading-relaxed text-ink">{offer.description}</p>
        ) : null}
        {offer.terms ? (
          <div className="border-t border-line pt-4 text-sm text-moss">
            <p className="font-medium text-ink">Terms &amp; Conditions</p>
            <p className="mt-1 whitespace-pre-line">{offer.terms}</p>
          </div>
        ) : null}
      </article>
    </div>
  );
}
