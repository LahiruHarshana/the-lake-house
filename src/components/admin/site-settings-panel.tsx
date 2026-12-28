"use client";

import { useState } from "react";
import { toast } from "sonner";
import { MediaPickerDialog } from "@/components/admin/media-picker-dialog";

export function SiteSettingsPanel({
  settings,
}: {
  settings: {
    propertyName: string;
    tagline?: string;
    contactEmail: string;
    enquiryEmail: string;
    address: string;
    mapsUrl: string;
    bookingExplanation: string;
    footerBackgroundMediaId?: string | null;
    footerHeading?: string;
    footerDescription?: string;
    footerCtaLabel?: string;
    footerCtaHref?: string;
  };
}) {
  const [form, setForm] = useState({
    propertyName: settings.propertyName,
    tagline: settings.tagline ?? "",
    contactEmail: settings.contactEmail,
    enquiryEmail: settings.enquiryEmail,
    address: settings.address,
    mapsUrl: settings.mapsUrl,
    bookingExplanation: settings.bookingExplanation,
    footerBackgroundMediaId: settings.footerBackgroundMediaId ?? null,
    footerHeading: settings.footerHeading ?? "",
    footerDescription: settings.footerDescription ?? "",
    footerCtaLabel: settings.footerCtaLabel ?? "",
    footerCtaHref: settings.footerCtaHref ?? "",
  });
  const [testTo, setTestTo] = useState(settings.contactEmail);
  const [pickerOpen, setPickerOpen] = useState(false);

  async function save() {
    const response = await fetch("/api/v1/admin/settings", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(form),
    });
    const payload = await response.json();
    if (!response.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Settings could not be saved.");
      return;
    }
    toast.success("Settings saved.");
  }

  async function sendTest() {
    const response = await fetch("/api/v1/admin/email/test", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ to: testTo }),
    });
    const payload = await response.json();
    if (!response.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Test email failed.");
      return;
    }
    toast.success("Test email sent.");
  }

  return (
    <div className="mt-8 rounded-3xl border border-line bg-white p-6">
      <div className="grid gap-4 text-sm">
        <label className="grid gap-2">
          Property name
          <input className="rounded-xl border border-line px-3 py-2" value={form.propertyName} onChange={(e) => setForm({ ...form, propertyName: e.target.value })} />
        </label>
        <label className="grid gap-2">
          Footer tagline
          <input className="rounded-xl border border-line px-3 py-2" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} placeholder="Private lakeside villa on Koggala Lake." />
        </label>
        <label className="grid gap-2">
          Public contact email
          <input className="rounded-xl border border-line px-3 py-2" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} />
        </label>
        <label className="grid gap-2">
          Address
          <textarea className="min-h-20 rounded-xl border border-line px-3 py-2" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </label>
        <label className="grid gap-2">
          Google Maps URL
          <input className="rounded-xl border border-line px-3 py-2" value={form.mapsUrl} onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })} />
        </label>
        <label className="grid gap-2">
          Booking explanation
          <textarea className="min-h-20 rounded-xl border border-line px-3 py-2" value={form.bookingExplanation} onChange={(e) => setForm({ ...form, bookingExplanation: e.target.value })} />
        </label>

        <div className="mt-4 border-t border-line pt-4">
          <p className="font-medium text-charcoal">Global Footer Invitation (saved directly)</p>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            <label className="grid gap-2">
              Invitation heading
              <input className="rounded-xl border border-line px-3 py-2" value={form.footerHeading} onChange={(e) => setForm({ ...form, footerHeading: e.target.value })} placeholder="Your lakeside escape awaits." />
            </label>
            <label className="grid gap-2">
              Primary CTA label
              <input className="rounded-xl border border-line px-3 py-2" value={form.footerCtaLabel} onChange={(e) => setForm({ ...form, footerCtaLabel: e.target.value })} placeholder="Enquire About Dates" />
            </label>
            <label className="grid gap-2">
              Primary CTA destination
              <input className="rounded-xl border border-line px-3 py-2" value={form.footerCtaHref} onChange={(e) => setForm({ ...form, footerCtaHref: e.target.value })} placeholder="/booking" />
            </label>
            <div className="grid gap-2">
              <span>Footer background media</span>
              <div className="flex items-center gap-2">
                <button type="button" className="btn btn-line" onClick={() => setPickerOpen(true)}>
                  {form.footerBackgroundMediaId ? "Change background" : "Select background"}
                </button>
                {form.footerBackgroundMediaId ? (
                  <button
                    type="button"
                    className="text-xs text-muted underline"
                    onClick={() => setForm({ ...form, footerBackgroundMediaId: null })}
                  >
                    Clear
                  </button>
                ) : null}
              </div>
            </div>
          </div>
          <label className="mt-4 grid gap-2">
            Invitation description
            <textarea className="min-h-20 rounded-xl border border-line px-3 py-2" value={form.footerDescription} onChange={(e) => setForm({ ...form, footerDescription: e.target.value })} />
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-forest" onClick={() => void save()}>
            Save settings
          </button>
        </div>
      </div>

      <div className="mt-8 border-t border-line pt-6">
        <label className="grid gap-2 text-sm">
          Send SMTP test to
          <input className="rounded-xl border border-line px-3 py-2" value={testTo} onChange={(e) => setTestTo(e.target.value)} />
        </label>
        <button type="button" className="btn btn-line mt-3" onClick={() => void sendTest()}>
          Send test email
        </button>
      </div>

      <MediaPickerDialog
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(asset) => {
          setForm((prev) => ({ ...prev, footerBackgroundMediaId: asset.id }));
          setPickerOpen(false);
        }}
      />
    </div>
  );
}
