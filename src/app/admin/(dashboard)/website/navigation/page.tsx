import { Suspense } from "react";
import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { NavigationEditorPanel } from "@/components/admin/navigation-editor-panel";
import { getAdminNavigation } from "@/server/services/navigation-admin-service";

export default function NavigationAdminPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <NavigationAdminPageContent />
    </Suspense>
  );
}

async function NavigationAdminPageContent() {
  await connection();
  const navigation = await getAdminNavigation().catch(() => ({ items: [] }));
  return (
    <div>
      <AdminHeading eyebrow="Website" title="Navigation" description="Header links remain compatible with the cinematic hero. Saving updates the public navigation." />
      <NavigationEditorPanel initialItems={navigation.items} />
    </div>
  );
}