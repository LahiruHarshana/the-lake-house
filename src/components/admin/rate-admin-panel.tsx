"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { formatMinorUnits } from "@/lib/money";
import type { SupportedCurrency } from "@/lib/money";

type RoomType = { id: string; name: string };
type RatePlan = {
  id: string;
  name: string;
  code: string;
  roomTypeId: string;
  nightlyAmountMinor: number;
  currency: string;
  active: boolean;
  archivedAt?: string | null;
};
type Seasonal = {
  id: string;
  name: string;
  ratePlanId: string;
  startsOn: string;
  endsOn: string;
  nightlyAmountMinor: number;
  priority: number;
  active: boolean;
};
type Override = {
  id: string;
  roomTypeId: string;
  night: string;
  nightlyAmountMinor: number;
  reason: string;
  active: boolean;
};

type Tab = "plans" | "seasonal" | "overrides" | "preview";

export function RateAdminPanel({
  roomTypes,
  initialPlans,
  initialSeasonal,
  initialOverrides,
}: {
  roomTypes: RoomType[];
  initialPlans: RatePlan[];
  initialSeasonal: Seasonal[];
  initialOverrides: Override[];
}) {
  const [tab, setTab] = useState<Tab>("plans");
  const [plans, setPlans] = useState(initialPlans);
  const [seasonal, setSeasonal] = useState(initialSeasonal);
  const [overrides, setOverrides] = useState(initialOverrides);
  const [planForm, setPlanForm] = useState({
    name: "",
    roomTypeId: roomTypes[0]?.id ?? "",
    nightlyAmountMinor: "",
    active: false,
  });
  const [seasonForm, setSeasonForm] = useState({
    name: "",
    ratePlanId: initialPlans[0]?.id ?? "",
    startsOn: "",
    endsOn: "",
    nightlyAmountMinor: "",
    priority: "0",
  });
  const [overrideForm, setOverrideForm] = useState({
    roomTypeId: roomTypes[0]?.id ?? "",
    night: "",
    nightlyAmountMinor: "",
    reason: "",
  });
  const [preview, setPreview] = useState({
    checkIn: "",
    checkOut: "",
    roomTypeId: roomTypes[0]?.id ?? "",
    quantity: "1",
    result: null as null | { totalMinor: number; currency: string; nightCount: number },
  });

  const typeName = useMemo(() => new Map(roomTypes.map((row) => [row.id, row.name])), [roomTypes]);

  async function createPlan() {
    const nightlyAmountMinor = Number(planForm.nightlyAmountMinor);
    if (!planForm.name || !planForm.roomTypeId || !Number.isInteger(nightlyAmountMinor) || nightlyAmountMinor <= 0) {
      toast.error("Enter a name, room type, and whole-number nightly amount (minor units).");
      return;
    }
    const res = await fetch("/api/v1/admin/rates/plans", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...planForm, nightlyAmountMinor, currency: "LKR" }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Could not create rate plan.");
      return;
    }
    setPlans((rows) => [...rows, payload.data]);
    setPlanForm((prev) => ({ ...prev, name: "", nightlyAmountMinor: "" }));
    toast.success("Rate plan created.");
  }

  async function togglePlan(plan: RatePlan, active: boolean) {
    const res = await fetch(`/api/v1/admin/rates/plans/${plan.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ active }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Update failed.");
      return;
    }
    setPlans((rows) => rows.map((row) => (row.id === plan.id ? { ...row, active } : row)));
  }

  async function archivePlan(plan: RatePlan) {
    const res = await fetch(`/api/v1/admin/rates/plans/${plan.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ archive: true }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Archive failed.");
      return;
    }
    setPlans((rows) => rows.filter((row) => row.id !== plan.id));
    toast.success("Rate plan archived.");
  }

  async function createSeason() {
    const nightlyAmountMinor = Number(seasonForm.nightlyAmountMinor);
    const priority = Number(seasonForm.priority);
    const res = await fetch("/api/v1/admin/rates/seasonal", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...seasonForm, nightlyAmountMinor, priority, roomTypeId: null }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Could not create seasonal rate.");
      return;
    }
    setSeasonal((rows) => [...rows, payload.data]);
    toast.success("Seasonal rate created.");
  }

  async function createOverride() {
    const nightlyAmountMinor = Number(overrideForm.nightlyAmountMinor);
    const res = await fetch("/api/v1/admin/rates/overrides", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...overrideForm, nightlyAmountMinor }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Could not create override.");
      return;
    }
    setOverrides((rows) => [payload.data, ...rows]);
    toast.success("Date override created.");
  }

  async function runPreview() {
    const res = await fetch("/api/v1/admin/rates/quote-preview", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        checkIn: preview.checkIn,
        checkOut: preview.checkOut,
        currency: "LKR",
        rooms: [{ roomTypeId: preview.roomTypeId, quantity: Number(preview.quantity) || 1 }],
      }),
    });
    const payload = await res.json();
    if (!res.ok || !payload?.ok) {
      toast.error(payload?.error?.message ?? "Preview failed.");
      return;
    }
    setPreview((state) => ({
      ...state,
      result: { totalMinor: payload.data.totalMinor, currency: payload.data.currency, nightCount: payload.data.nightCount },
    }));
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(["plans", "seasonal", "overrides", "preview"] as Tab[]).map((key) => (
          <button
            key={key}
            type="button"
            className={`btn ${tab === key ? "btn-primary" : "btn-line"}`}
            onClick={() => setTab(key)}
          >
            {key === "plans" ? "Rate plans" : key === "seasonal" ? "Seasonal" : key === "overrides" ? "Overrides" : "Quotation preview"}
          </button>
        ))}
      </div>

      {tab === "plans" ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <RatePlanList rows={plans.filter((p) => !p.archivedAt)} typeName={typeName} onToggle={togglePlan} onArchive={archivePlan} />
          <div className="space-y-3 rounded-2xl border border-line bg-white p-4 text-sm">
            <p className="font-medium">New rate plan</p>
            <input className="w-full rounded-xl border border-line px-3 py-2" placeholder="Name" value={planForm.name} onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })} />
            <select className="w-full rounded-xl border border-line px-3 py-2" value={planForm.roomTypeId} onChange={(e) => setPlanForm({ ...planForm, roomTypeId: e.target.value })}>
              {roomTypes.map((rt) => (
                <option key={rt.id} value={rt.id}>
                  {rt.name}
                </option>
              ))}
            </select>
            <input className="w-full rounded-xl border border-line px-3 py-2" placeholder="Nightly amount (minor units)" value={planForm.nightlyAmountMinor} onChange={(e) => setPlanForm({ ...planForm, nightlyAmountMinor: e.target.value })} />
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={planForm.active} onChange={(e) => setPlanForm({ ...planForm, active: e.target.checked })} />
              Active for booking quotation
            </label>
            <button type="button" className="btn btn-primary w-full" onClick={() => void createPlan()}>
              Create plan
            </button>
          </div>
        </div>
      ) : null}

      {tab === "seasonal" ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <ul className="space-y-2 text-sm">
            {seasonal.map((row) => (
              <li key={row.id} className="rounded-xl border border-line bg-white px-4 py-3">
                {row.name} · {row.startsOn} → {row.endsOn} · priority {row.priority} ·{" "}
                {formatMinorUnits(row.nightlyAmountMinor, "LKR")}
              </li>
            ))}
          </ul>
          <div className="space-y-3 rounded-2xl border border-line bg-white p-4 text-sm">
            <select className="w-full rounded-xl border border-line px-3 py-2" value={seasonForm.ratePlanId} onChange={(e) => setSeasonForm({ ...seasonForm, ratePlanId: e.target.value })}>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <input className="w-full rounded-xl border border-line px-3 py-2" placeholder="Season name" value={seasonForm.name} onChange={(e) => setSeasonForm({ ...seasonForm, name: e.target.value })} />
            <input type="date" className="w-full rounded-xl border border-line px-3 py-2" value={seasonForm.startsOn} onChange={(e) => setSeasonForm({ ...seasonForm, startsOn: e.target.value })} />
            <input type="date" className="w-full rounded-xl border border-line px-3 py-2" value={seasonForm.endsOn} onChange={(e) => setSeasonForm({ ...seasonForm, endsOn: e.target.value })} />
            <input className="w-full rounded-xl border border-line px-3 py-2" placeholder="Nightly minor units" value={seasonForm.nightlyAmountMinor} onChange={(e) => setSeasonForm({ ...seasonForm, nightlyAmountMinor: e.target.value })} />
            <button type="button" className="btn btn-primary w-full" onClick={() => void createSeason()}>
              Add seasonal rate
            </button>
          </div>
        </div>
      ) : null}

      {tab === "overrides" ? (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <ul className="space-y-2 text-sm">
            {overrides.map((row) => (
              <li key={row.id} className="rounded-xl border border-line bg-white px-4 py-3">
                {typeName.get(row.roomTypeId) ?? "Room"} · {row.night} · {formatMinorUnits(row.nightlyAmountMinor, "LKR")}
                {row.reason ? ` · ${row.reason}` : ""}
              </li>
            ))}
          </ul>
          <div className="space-y-3 rounded-2xl border border-line bg-white p-4 text-sm">
            <select className="w-full rounded-xl border border-line px-3 py-2" value={overrideForm.roomTypeId} onChange={(e) => setOverrideForm({ ...overrideForm, roomTypeId: e.target.value })}>
              {roomTypes.map((rt) => (
                <option key={rt.id} value={rt.id}>
                  {rt.name}
                </option>
              ))}
            </select>
            <input type="date" className="w-full rounded-xl border border-line px-3 py-2" value={overrideForm.night} onChange={(e) => setOverrideForm({ ...overrideForm, night: e.target.value })} />
            <input className="w-full rounded-xl border border-line px-3 py-2" placeholder="Nightly minor units" value={overrideForm.nightlyAmountMinor} onChange={(e) => setOverrideForm({ ...overrideForm, nightlyAmountMinor: e.target.value })} />
            <input className="w-full rounded-xl border border-line px-3 py-2" placeholder="Reason" value={overrideForm.reason} onChange={(e) => setOverrideForm({ ...overrideForm, reason: e.target.value })} />
            <button type="button" className="btn btn-primary w-full" onClick={() => void createOverride()}>
              Add override
            </button>
          </div>
        </div>
      ) : null}

      {tab === "preview" ? (
        <div className="max-w-lg space-y-3 rounded-2xl border border-line bg-white p-4 text-sm">
          <input type="date" className="w-full rounded-xl border border-line px-3 py-2" value={preview.checkIn} onChange={(e) => setPreview({ ...preview, checkIn: e.target.value })} />
          <input type="date" className="w-full rounded-xl border border-line px-3 py-2" value={preview.checkOut} onChange={(e) => setPreview({ ...preview, checkOut: e.target.value })} />
          <select className="w-full rounded-xl border border-line px-3 py-2" value={preview.roomTypeId} onChange={(e) => setPreview({ ...preview, roomTypeId: e.target.value })}>
            {roomTypes.map((rt) => (
              <option key={rt.id} value={rt.id}>
                {rt.name}
              </option>
            ))}
          </select>
          <button type="button" className="btn btn-primary" onClick={() => void runPreview()}>
            Preview quotation
          </button>
          {preview.result ? (
            <p className="text-muted">
              {preview.result.nightCount} night(s) · {formatMinorUnits(preview.result.totalMinor, preview.result.currency as SupportedCurrency)}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function RatePlanList({
  rows,
  typeName,
  onToggle,
  onArchive,
}: {
  rows: RatePlan[];
  typeName: Map<string, string>;
  onToggle: (plan: RatePlan, active: boolean) => void;
  onArchive: (plan: RatePlan) => void;
}) {
  return (
    <ul className="space-y-2 text-sm">
      {rows.map((plan) => (
        <li key={plan.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3">
          <span>
            {plan.name} · {typeName.get(plan.roomTypeId) ?? "Room"} ·{" "}
            {formatMinorUnits(plan.nightlyAmountMinor, plan.currency as SupportedCurrency)} ·{" "}
            <span className={plan.active ? "font-medium text-forest" : "text-muted"}>
              {plan.active ? "Active" : "Inactive"}
            </span>
          </span>
          <div className="flex gap-2">
            <button type="button" className="btn btn-line" onClick={() => void onToggle(plan, !plan.active)}>
              {plan.active ? "Deactivate" : "Activate"}
            </button>
            <button type="button" className="btn btn-line" onClick={() => void onArchive(plan)}>
              Archive
            </button>
          </div>
        </li>
      ))}
      {rows.length === 0 ? <li className="text-muted">No rate plans yet. Owner-approved amounts only.</li> : null}
    </ul>
  );
}
