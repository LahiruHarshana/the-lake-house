import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { StaffAdminPanel } from "@/components/admin/staff-admin-panel";
import { isDatabaseConfigured } from "@/config/env";
import { listStaffUsers } from "@/server/services/user-admin-service";

export default async function StaffUsersPage() {
  await connection();
  const initialRows = isDatabaseConfigured() ? (await listStaffUsers({ page: 1, limit: 100 })).items : [];
  return (
    <div>
      <AdminHeading eyebrow="Administration" title="Staff users" description="Create and manage staff accounts. Super administrator accounts are protected." />
      <StaffAdminPanel initialRows={initialRows} />
    </div>
  );
}