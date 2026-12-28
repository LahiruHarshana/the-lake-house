import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditorialHeading, PrimaryButton, PublicContainer, SectionLabel } from "@/components/public/openbrief";
import { formatMinorUnits } from "@/lib/money";
import type { SupportedCurrency } from "@/lib/money";
import { createPublicMetadata } from "@/lib/public-metadata";
import { isBookingReference } from "@/lib/booking-reference";
import { getPublicBookingByToken } from "@/server/services/booking-service";

export const instant = false;

export const metadata: Metadata = {
  ...createPublicMetadata({
    title: "Booking request",
    description: "View the status of your pending booking request at The Lake House Koggala.",
    path: "/booking/request",
  }),
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ reference?: string; token?: string }> };

export default async function BookingRequestStatusPage({ searchParams }: Props) {
  const params = await searchParams;
  const reference = params.reference?.trim() ?? "";
  const token = params.token?.trim() ?? "";
  if (!isBookingReference(reference) || token.length < 16) notFound();
  const booking = await getPublicBookingByToken(reference, token);
  if (!booking) notFound();

  const statusText = booking.status.replaceAll("_", " ");

  return (
    <section className="bg-[var(--lh-background)] pt-[calc(env(safe-area-inset-top,0px)+112px)] pb-20 text-[var(--lh-ink)]">
      <PublicContainer>
        <div className="mx-auto max-w-3xl rounded-[var(--lh-radius-media)] bg-[var(--lh-surface)] p-6 ring-1 ring-[var(--lh-border)] md:p-12">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--lh-border)] pb-6">
            <div>
              <SectionLabel dot className="text-[var(--lh-text-muted)]">
                Reference {booking.reference}
              </SectionLabel>
              <EditorialHeading as="h1" size="h2" text="Booking request." className="mt-3" />
            </div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--lh-surface-soft)] px-4 py-2 text-xs font-medium uppercase tracking-[0.06em] text-[var(--lh-forest-dark)]">
              <span className="h-2 w-2 rounded-full bg-[var(--lh-lime)]" aria-hidden="true" />
              <span>{statusText}</span>
            </span>
          </div>

          <dl className="mt-8 grid gap-6 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
                Guest
              </dt>
              <dd className="mt-1.5 text-base font-medium text-[var(--lh-ink)]">{booking.guestName}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
                Stay
              </dt>
              <dd className="mt-1.5 text-base font-medium text-[var(--lh-ink)]">
                {booking.checkIn} → {booking.checkOut}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
                Quoted total
              </dt>
              <dd className="mt-1.5 text-base font-medium text-[var(--lh-ink)]">
                {formatMinorUnits(booking.totalMinor, booking.currency as SupportedCurrency)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-[0.08em] text-[var(--lh-text-muted)]">
                Payment
              </dt>
              <dd className="mt-1.5 text-base font-medium text-[var(--lh-ink)]">
                Pay at property · {booking.paymentStatus.replaceAll("_", " ").toLowerCase()}
              </dd>
            </div>
          </dl>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[20px] bg-[var(--lh-surface-soft)] p-5">
            <p className="text-sm text-[var(--lh-text-muted)]">
              Need to update dates or ask a question about your request?
            </p>
            <PrimaryButton href="/contact" variant="dark">
              Contact the Villa
            </PrimaryButton>
          </div>
        </div>
      </PublicContainer>
    </section>
  );
}
