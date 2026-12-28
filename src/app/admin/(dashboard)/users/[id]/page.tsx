import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AdminHeading } from "@/components/admin/admin-heading";
import { StaffUserDetailPanel } from "@/components/admin/staff-user-detail-panel";
import { isDatabaseConfigured } from "@/config/env";
import { getStaffUser } from "@/server/services/user-admin-service";

type Props = { params: Promise<{ id: string }> };

export default async function StaffUserDetailPage({ params }: Props) {
  await connection();
  const { id } = await params;
  const user = isDatabaseConfigured() ? await getStaffUser(id) : null;
  if (!user) notFound();
  return (
    <div>
      <AdminHeading eyebrow="Administration" title="Staff account" description="View permissions, update status, and reset passwords." />
      <StaffUserDetailPanel userId={id} initialUser={user} />
    </div>
  );
}