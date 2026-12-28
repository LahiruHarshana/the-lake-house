"use client";

import Link from "next/link";
import { useState } from "react";
import { ROLES } from "@/server/permissions/matrix";

type StaffRow = {
  id: string;
  email: string;
  name: string;
  role: string;
  disabled: boolean;
  lastLoginAt: string | null;
};

export function StaffAdminPanel({ initialRows }: { initialRows: StaffRow[] }) {
  const [rows, setRows] = useState<StaffRow[]>(initialRows);
  const [form, setForm] = useState({ email: "", name: "", role: "RESERVATION_STAFF", password: "" });
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch("/api/v1/admin/users");
    const json = await res.json();
    if (json.ok) setRows(json.data.items);
  }

  async function createUser(event: React.FormEvent) {
    event.preventDefault();
    setMessage("");
    const res = await fetch("/api/v1/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    if (!json.ok) {
      setMessage(json.error?.message ?? "Could not create staff account.");
      return;
    }
    setForm({ email: "", name: "", role: "RESERVATION_STAFF", password: "" });
    await load();
  }

  return (
    <div className="space-y-8">
      <form onSubmit={createUser} className="max-w-xl space-y-3 rounded-2xl border border-line bg-white p-5 text-sm">
        <h2 className="text-lg font-medium">Create staff account</h2>
        <input className="w-full rounded-xl border border-line px-3 py-2" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="w-full rounded-xl border border-line px-3 py-2" placeholder="Display name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <select className="w-full rounded-xl border border-line px-3 py-2" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          {ROLES.filter((role) => role !== "SUPER_ADMIN").map((role) => (
            <option key={role} value={role}>
              {role.replaceAll("_", " ")}
            </option>
          ))}
        </select>
        <input className="w-full rounded-xl border border-line px-3 py-2" type="password" placeholder="Temporary password (12+ characters)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        {message ? <p className="text-red-700">{message}</p> : null}
        <button type="submit" className="btn btn-primary">
          Create account
        </button>
      </form>
      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-muted">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last login</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-line/60">
                <td className="px-4 py-3">
                  <Link href={`/admin/users/${row.id}`} className="underline">
                    {row.name}
                  </Link>
                </td>
                <td className="px-4 py-3">{row.email}</td>
                <td className="px-4 py-3">{row.role}</td>
                <td className="px-4 py-3">{row.disabled ? "Inactive" : "Active"}</td>
                <td className="px-4 py-3">{row.lastLoginAt ? new Date(row.lastLoginAt).toLocaleString() : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}