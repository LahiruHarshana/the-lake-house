import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { RateAdminPanel } from "@/components/admin/rate-admin-panel";
import { isDatabaseConfigured } from "@/config/env";
import { connectToDatabase } from "@/server/db/mongoose";
import { RoomTypeModel } from "@/server/models/hospitality";
import { listRateOverrides, listRatePlans, listSeasonalRates } from "@/server/services/rate-admin-service";

export default async function RatesPage() {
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
        initialPlans={plans as never[]}
        initialSeasonal={seasonal as never[]}
        initialOverrides={overrides as never[]}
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