import { Suspense } from "react";
import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { RateAdminPanel } from "@/components/admin/rate-admin-panel";
import { isDatabaseConfigured } from "@/config/env";
import { connectToDatabase } from "@/server/db/mongoose";
import { RoomTypeModel } from "@/server/models/hospitality";
import { listRateOverrides, listRatePlans, listSeasonalRates } from "@/server/services/rate-admin-service";

export default function RatesPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <RatesPageContent />
    </Suspense>
  );
}

async function RatesPageContent() {
  await connection();
  if (!isDatabaseConfigured()) {
    return (
      <RatesEmpty />
    );
  }
  await connectToDatabase();
  const [roomTypes, plans, seasonal, overrides] = await Promise.all([
    RoomTypeModel.find().sort({ name: 1 }).lean(),
    listRatePlans(),
    listSeasonalRates(),
    listRateOverrides(),
  ]);
  return (
    <div>
      <AdminHeading
        eyebrow="Rates & pricing"
        title="Rate management"
        description="Owner-approved nightly amounts in integer minor units. Inactive or archived rates are excluded from public quotation."
      />
      <RateAdminPanel
        roomTypes={roomTypes.map((row) => ({ id: String(row._id), name: row.name }))}
        initialPlans={plans.map((plan) => ({
          id: String(plan._id),
          name: plan.name,
          code: plan.code,
          roomTypeId: plan.roomTypeId ? String(plan.roomTypeId) : "",
          nightlyAmountMinor: plan.nightlyAmountMinor,
          currency: plan.currency,
          active: Boolean(plan.active),
          archivedAt: plan.archivedAt ? new Date(plan.archivedAt).toISOString() : null,
        }))}
        initialSeasonal={seasonal.map((row) => ({
          id: String(row._id),
          name: row.name,
          ratePlanId: String(row.ratePlanId),
          startsOn: row.startsOn,
          endsOn: row.endsOn,
          nightlyAmountMinor: row.nightlyAmountMinor,
          priority: row.priority,
          active: Boolean(row.active),
        }))}
        initialOverrides={overrides.map((row) => ({
          id: String(row._id),
          roomTypeId: String(row.roomTypeId),
          night: row.night,
          nightlyAmountMinor: row.nightlyAmountMinor,
          reason: row.reason ?? "",
          active: Boolean(row.active),
        }))}
      />
    </div>
  );
}

function RatesEmpty() {
  return (
    <div>
      <AdminHeading eyebrow="Rates & pricing" title="Rate management" description="Connect MongoDB to manage rates." />
      <p className="text-sm text-muted">Database is not configured in this environment.</p>
    </div>
  );
}