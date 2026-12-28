import { connection } from "next/server";
import Link from "next/link";
import { Suspense } from "react";
import { OperationsDashboard } from "@/components/admin/operations-dashboard";
import { getDashboardSnapshot } from "@/server/services/dashboard-service";

export default function DashboardPage() {
  return (
    <Suspense fallback={<p>Loading the desk…</p>}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  await connection();
  const snapshot = await getDashboardSnapshot();
  return (
    <div>
      <p className="text-sm tracking-[0.16em] text-sand uppercase">Overview</p>
      <h1 className="mt-2 text-4xl">Today at the property</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
        Operational counts from MongoDB. Figures update with real reservations, housekeeping status, payments, and email delivery records.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/admin/bookings/new" className="btn btn-forest">
          New booking
        </Link>
        <Link href="/admin/housekeeping" className="btn btn-line">
          Housekeeping board
        </Link>
        <Link href="/admin/notifications" className="btn btn-line">
          Notifications
        </Link>
      </div>
      <div className="mt-8">
        <OperationsDashboard snapshot={snapshot} />
      </div>
    </div>
  );
}