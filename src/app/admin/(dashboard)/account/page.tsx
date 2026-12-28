import { AdminHeading } from "@/components/admin/admin-heading";
import { AccountSettingsPanel } from "@/components/admin/account-settings-panel";

export default function AccountSettingsPage() {
  return (
    <div>
      <AdminHeading eyebrow="Administration" title="My account" description="Profile, password, and session security." />
      <AccountSettingsPanel />
    </div>
  );
}