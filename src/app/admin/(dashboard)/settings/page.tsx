import { Suspense } from "react";
import { connection } from "next/server";
import { AdminHeading } from "@/components/admin/admin-heading";
import { SiteSettingsPanel } from "@/components/admin/site-settings-panel";
import { emailStatus } from "@/server/services/email-service";
import { integrationSnapshot, isDatabaseConfigured } from "@/config/env";
import { getSiteSettings } from "@/server/services/settings-service";
import { propertyProfile } from "@/content/property";

export default function SettingsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <SettingsPageContent />
    </Suspense>
  );
}

async function SettingsPageContent() {
  await connection();
  const integrations = integrationSnapshot();
  const smtp = emailStatus();
  const settings = isDatabaseConfigured() ? await getSiteSettings().catch(() => null) : null;
  return (
    <div>
      <AdminHeading
        eyebrow="Administration"
        title="Site settings"
        description="Integration status and editable website contact settings. SMTP passwords are never displayed."
      />
      <ul className="mt-8 grid gap-3">
        {Object.entries(integrations).map(([key, value]) => (
          <li key={key} className="flex items-center justify-between rounded-2xl border border-line bg-white px-4 py-3 text-sm">
            <span className="capitalize">{key}</span>
            <span>{value}</span>
          </li>
        ))}
      </ul>
      <h2 className="mt-10 text-2xl">Email delivery</h2>
      <ul className="mt-4 grid gap-2 text-sm">
        <li className="rounded-2xl border border-line bg-white px-4 py-3">SMTP configured: {smtp.configured ? "yes" : "no"}</li>
        <li className="rounded-2xl border border-line bg-white px-4 py-3">Host: {smtp.host || "—"} · Port: {smtp.port || "—"}</li>
        <li className="rounded-2xl border border-line bg-white px-4 py-3">Sender: {smtp.from || "—"}</li>
      </ul>
      {settings ? <SiteSettingsPanel settings={settings} /> : null}
      <h2 className="mt-10 text-2xl">Fallback public contact</h2>
      <p className="mt-3 text-sm leading-6 text-muted">
        Used when database settings are empty: {propertyProfile.email}. Phones {propertyProfile.phones.map((phone) => phone.display).join(" and ")}.
      </p>
    </div>
  );
}
