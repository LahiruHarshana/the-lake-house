import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { NavigationEditorPanel } from "@/components/admin/navigation-editor-panel";
import { getAdminNavigation } from "@/server/services/navigation-admin-service";

export default async function NavigationAdminPage() {
  await connection();
  const navigation = await getAdminNavigation().catch(() => ({ items: [] }));
  return (
    <div>
      <AdminHeading eyebrow="Website" title="Navigation" description="Header links remain compatible with the cinematic hero. Saving updates the public navigation." />
      <NavigationEditorPanel initialItems={navigation.items} />
    </div>
  );
}