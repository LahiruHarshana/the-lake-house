"use client";

import { useState } from "react";

type Diagnostics = {
  mongodb: { configured: boolean; connected: boolean; databaseName?: string };
  cloudinary: {
    configured: boolean;
    connected?: boolean;
    verified?: boolean;
    failed?: boolean;
    lastVerifiedAt?: string | null;
    message?: string;
  };
  smtp: {
    configured: boolean;
    connected?: boolean;
    verified?: boolean;
    failed?: boolean;
    lastVerifiedAt?: string | null;
    message?: string;
  };
  authentication: { configured: boolean; verified: boolean; reason?: string };
  booking: Record<string, unknown>;
  deployment?: {
    nodeEnv: string;
    siteIndexingEnabled: boolean;
    bookingEngineEnabled: boolean;
    bookingIntegrationTestsVerified: boolean;
    e2eEmailMockActive: boolean;
  };
};

function StatusPill({ label }: { label: string }) {
  return <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide">{label}</span>;
}

function IntegrationCard({
  title,
  configured,
  connected,
  verified,
  failed,
  lastVerifiedAt,
  message,
  children,
}: {
  title: string;
  configured: boolean;
  connected?: boolean;
  verified?: boolean;
  failed?: boolean;
  lastVerifiedAt?: string | null;
  message?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-white p-5 text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-base font-medium">{title}</h2>
        <StatusPill label={configured ? "Configured" : "Not configured"} />
        {connected !== undefined ? <StatusPill label={connected ? "Connected" : "Not connected"} /> : null}
        {verified ? <StatusPill label="Verified" /> : failed ? <StatusPill label="Failed" /> : <StatusPill label="Not tested" />}
      </div>
      {lastVerifiedAt ? <p className="mt-2 text-xs text-muted">Last verified: {new Date(lastVerifiedAt).toLocaleString()}</p> : null}
      {message ? <p className="mt-2 text-xs leading-6 text-muted">{message}</p> : null}
      {children ? <div className="mt-4">{children}</div> : null}
    </section>
  );
}

export function SystemHealthPanel({ diagnostics }: { diagnostics: Diagnostics }) {
  const [smtpTo, setSmtpTo] = useState("");
  const [busy, setBusy] = useState<"cloudinary" | "smtp" | null>(null);
  const [feedback, setFeedback] = useState("");

  async function runCloudinaryVerify() {
    setBusy("cloudinary");
    setFeedback("");
    const res = await fetch("/api/v1/admin/system-health/verify/cloudinary", { method: "POST" });
    const body = await res.json().catch(() => null);
    setFeedback(body?.data?.message ?? body?.error?.message ?? (res.ok ? "Cloudinary verification complete." : "Verification failed."));
    setBusy(null);
    if (res.ok) window.location.reload();
  }

  async function runSmtpVerify() {
    setBusy("smtp");
    setFeedback("");
    const res = await fetch("/api/v1/admin/system-health/verify/smtp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to: smtpTo }),
    });
    const body = await res.json().catch(() => null);
    setFeedback(body?.data?.message ?? body?.error?.message ?? (res.ok ? "SMTP verification complete." : "Verification failed."));
    setBusy(null);
    if (res.ok) window.location.reload();
  }

  const d = diagnostics;

  return (
    <div className="space-y-4">
      <IntegrationCard
        title="MongoDB"
        configured={d.mongodb.configured}
        connected={d.mongodb.connected}
        message={d.mongodb.databaseName ? `Database: ${d.mongodb.databaseName}` : undefined}
      />
      <IntegrationCard
        title="Cloudinary"
        configured={d.cloudinary.configured}
        connected={d.cloudinary.connected}
        verified={d.cloudinary.verified}
        failed={d.cloudinary.failed}
        lastVerifiedAt={d.cloudinary.lastVerifiedAt}
        message={d.cloudinary.message}
      >
        <button type="button" className="btn btn-primary text-xs" disabled={!d.cloudinary.configured || busy === "cloudinary"} onClick={() => void runCloudinaryVerify()}>
          {busy === "cloudinary" ? "Verifying upload…" : "Run live upload verification"}
        </button>
      </IntegrationCard>
      <IntegrationCard
        title="SMTP email"
        configured={d.smtp.configured}
        connected={d.smtp.connected}
        verified={d.smtp.verified}
        failed={d.smtp.failed}
        lastVerifiedAt={d.smtp.lastVerifiedAt}
        message={d.smtp.message}
      >
        <div className="flex flex-wrap gap-2">
          <input
            type="email"
            className="min-w-[14rem] flex-1 rounded-xl border border-line px-3 py-2 text-xs"
            placeholder="Approved test recipient"
            value={smtpTo}
            onChange={(e) => setSmtpTo(e.target.value)}
          />
          <button type="button" className="btn btn-primary text-xs" disabled={!d.smtp.configured || !smtpTo || busy === "smtp"} onClick={() => void runSmtpVerify()}>
            {busy === "smtp" ? "Sending test…" : "Verify SMTP delivery"}
          </button>
        </div>
        <p className="mt-2 text-[11px] text-muted">Sends one real message only to the address you enter. Do not use guest addresses for testing.</p>
      </IntegrationCard>
      <IntegrationCard
        title="Administrator authentication"
        configured={d.authentication.configured}
        connected={d.authentication.configured}
        verified={d.authentication.verified}
        failed={d.authentication.configured && !d.authentication.verified}
        message={d.authentication.reason}
      />
      {d.deployment ? (
        <section className="rounded-2xl border border-line bg-white p-5 text-sm">
          <h2 className="text-base font-medium">Deployment flags</h2>
          <ul className="mt-2 list-disc pl-5 text-xs leading-6">
            <li>NODE_ENV: {d.deployment.nodeEnv}</li>
            <li>Site indexing: {d.deployment.siteIndexingEnabled ? "enabled" : "disabled"}</li>
            <li>Booking engine env flag: {d.deployment.bookingEngineEnabled ? "enabled" : "disabled"}</li>
            <li>Integration tests verified flag: {d.deployment.bookingIntegrationTestsVerified ? "true" : "false"}</li>
            <li>E2E email mock active: {d.deployment.e2eEmailMockActive ? "yes (non-production only)" : "no"}</li>
          </ul>
        </section>
      ) : null}
      <section className="rounded-2xl border border-line bg-white p-5 text-sm">
        <h2 className="text-base font-medium">Booking readiness</h2>
        <pre className="mt-3 max-h-80 overflow-auto rounded-xl bg-neutral-50 p-3 text-xs">{JSON.stringify(d.booking, null, 2)}</pre>
      </section>
      {feedback ? <p className="text-xs text-muted">{feedback}</p> : null}
    </div>
  );
}