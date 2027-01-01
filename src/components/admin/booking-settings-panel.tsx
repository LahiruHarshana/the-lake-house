"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Settings = {
  engineOperational?: boolean;
  minimumStayNights?: number;
  maximumStayNights?: number | null;
  guestInstructions?: string;
  notificationRecipients?: string[];
};

type Readiness = {
  deploymentFlagEnabled: boolean;
  databaseConfigured: boolean;
  mongoConnected: boolean;
  uniqueInventoryIndex: boolean;
  transactionCapability: string;
  integrationTestEnvConfigured: boolean;
  integrationTestEnvMessage: string;
  mongoConcurrencyTestsVerified: boolean;
  physicalRoomCount: number;
  sixRoomsConfigured: boolean;
  publishedRoomTypes: number;
  roomsWithCapacity: number;
  activeRatePlans: number;
  approvedRatesConfigured: boolean;
  smtpConfigured: boolean;
  commercialPoliciesApproved: boolean;
  ownerActivationApproved: boolean;
  canEnableOperationalToggle: boolean;
};

function ReadinessRow({ label, ok, detail }: { label: string; ok: boolean; detail?: string }) {
  return (
    <li className="flex min-w-0 items-start justify-between gap-4 border-b border-line py-2 last:border-0">
      <span className="min-w-0">{label}</span>
      <span className={`min-w-0 break-words text-right ${ok ? "text-emerald-700" : "text-amber-800"}`}>
        {ok ? "OK" : detail ?? "Pending"}
      </span>
    </li>
  );
}

export function BookingSettingsPanel({
  initialSettings,
  deploymentFlagEnabled,
  readiness,
}: {
  initialSettings: Settings | null;
  deploymentFlagEnabled: boolean;
  readiness: Readiness | null;
}) {
  const router = useRouter();
  const [engineOperational, setEngineOperational] = useState(Boolean(initialSettings?.engineOperational));
  const [minimumStayNights, setMinimumStayNights] = useState(initialSettings?.minimumStayNights ?? 1);
  const [guestInstructions, setGuestInstructions] = useState(initialSettings?.guestInstructions ?? "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    setMessage("");
    const response = await fetch("/api/v1/admin/settings/booking", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ engineOperational, minimumStayNights, guestInstructions }),
    });
    const payload = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok) {
      setMessage(payload?.error?.message ?? "Could not save settings.");
      return;
    }
    setMessage("Saved.");
    router.refresh();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
    <div className="max-w-xl space-y-4 rounded-2xl border border-line bg-white p-5 text-sm">
      <p className="text-muted">
        Deployment flag: <strong>{deploymentFlagEnabled ? "BOOKING_ENGINE_ENABLED=true" : "false (locked)"}</strong>
      </p>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={engineOperational}
          disabled={!deploymentFlagEnabled}
          onChange={(event) => setEngineOperational(event.target.checked)}
        />
        <span>Engine operational (public availability and requests)</span>
      </label>
      <label className="grid gap-2">
        Minimum stay (nights)
        <input
          type="number"
          min={1}
          className="rounded-xl border border-line px-3 py-2"
          value={minimumStayNights}
          onChange={(event) => setMinimumStayNights(Number(event.target.value))}
        />
      </label>
      <label className="grid gap-2">
        Guest instructions
        <textarea
          className="min-h-28 rounded-xl border border-line px-3 py-2"
          value={guestInstructions}
          onChange={(event) => setGuestInstructions(event.target.value)}
        />
      </label>
      <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void save()}>
        Save booking settings
      </button>
      {message ? <p className="text-muted">{message}</p> : null}
    </div>
    {readiness ? (
      <div className="min-w-0 rounded-2xl border border-line bg-white p-5 text-sm">
        <p className="font-medium">Release readiness</p>
        <ul className="mt-3">
          <ReadinessRow label="Database configured" ok={readiness.databaseConfigured} />
          <ReadinessRow label="MongoDB connected" ok={readiness.mongoConnected} />
          <ReadinessRow label="Inventory unique index" ok={readiness.uniqueInventoryIndex} />
          <ReadinessRow
            label="Transactions"
            ok={readiness.transactionCapability === "supported"}
            detail={readiness.transactionCapability}
          />
          <ReadinessRow label="Six physical rooms" ok={readiness.sixRoomsConfigured} detail={`${readiness.physicalRoomCount} found`} />
          <ReadinessRow label="Published capacities" ok={readiness.roomsWithCapacity > 0} detail={`${readiness.roomsWithCapacity} types`} />
          <ReadinessRow label="Active rate plans" ok={readiness.approvedRatesConfigured} detail={`${readiness.activeRatePlans}`} />
          <ReadinessRow label="SMTP configured" ok={readiness.smtpConfigured} />
          <ReadinessRow
            label="Integration test env"
            ok={readiness.integrationTestEnvConfigured}
            detail={readiness.integrationTestEnvMessage || undefined}
          />
          <ReadinessRow label="Concurrency tests verified" ok={readiness.mongoConcurrencyTestsVerified} detail="Pending verification after live run" />
          <ReadinessRow label="Owner activation" ok={readiness.ownerActivationApproved} detail="Manual owner sign-off required" />
        </ul>
        <p className="mt-4 text-xs text-muted">
          Deployment flag remains independent. Operational toggle:{" "}
          {readiness.canEnableOperationalToggle ? "prerequisites met" : "blocked until checks pass"}.
        </p>
      </div>
    ) : null}
    </div>
  );
}