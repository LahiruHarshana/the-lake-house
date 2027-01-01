import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { AdminHeading } from "@/components/admin/admin-heading";
import { isDatabaseConfigured } from "@/config/env";
import { listGuests } from "@/server/services/guest-admin-service";

export default function GuestsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <GuestsPageContent />
    </Suspense>
  );
}

async function GuestsPageContent() {
  await connection();
  const data = isDatabaseConfigured() ? await listGuests({ limit: 50 }) : { items: [] };
  return (
    <div>
      <AdminHeading eyebrow="Guests" title="Guest directory" description="Guest profiles and reservation history." />
      <div className="grid gap-2">
        {data.items.map((guest) => (
          <Link key={String(guest._id)} href={`/admin/guests/${String(guest._id)}`} className="rounded-xl border border-line bg-white px-4 py-3 text-sm">
            {guest.firstName} {guest.lastName} · {guest.email}
          </Link>
        ))}
      </div>
    </div>
  );
}