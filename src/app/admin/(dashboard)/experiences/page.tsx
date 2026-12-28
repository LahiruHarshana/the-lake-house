import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { ExperienceAdminPanel } from "@/components/admin/experience-admin-panel";
import { isDatabaseConfigured } from "@/config/env";
import { listExperiencesAdmin } from "@/server/services/experience-admin-service";

export default async function ExperiencesAdminPage() {
  await connection();
  const items = isDatabaseConfigured() ? await listExperiencesAdmin().catch(() => []) : [];
  return (
    <div>
      <AdminHeading eyebrow="Website" title="Experiences" description="Distinguish property-operated experiences from nearby attractions." />
      <ExperienceAdminPanel initial={items} />
    </div>
  );
}