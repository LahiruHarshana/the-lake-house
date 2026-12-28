"use client";

import { useState } from "react";
import { ROLES } from "@/server/permissions/matrix";

type StaffDetail = {
  id: string;
  email: string;
  name: string;
  role: string;
  disabled: boolean;
  permissions: string[];
};

export function StaffUserDetailPanel({ userId, initialUser }: { userId: string; initialUser: StaffDetail }) {
  const [user, setUser] = useState<StaffDetail>(initialUser);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const res = await fetch(`/api/v1/admin/users/${userId}`);
    const json = await res.json();
    if (json.ok) setUser(json.data);
  }

  async function save(patch: Partial<{ name: string; role: string; disabled: boolean }>) {
    setMessage("");
    const res = await fetch(`/api/v1/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (!json.ok) setMessage(json.error?.message ?? "Update failed.");
    else await load();
  }

  async function resetPassword() {
    const res = await fetch(`/api/v1/admin/users/${userId}/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const json = await res.json();
    setMessage(json.ok ? "Password reset." : json.error?.message ?? "Reset failed.");
    setPassword("");
  }

  return (
    <div className="space-y-6 max-w-2xl text-sm">
      <div className="rounded-2xl border border-line bg-white p-5">
        <p className="text-muted">Email</p>
        <p className="text-lg">{user.email}</p>
        <label className="mt-4 block">
          Display name
          <input className="mt-1 w-full rounded-xl border border-line px-3 py-2" defaultValue={user.name} onBlur={(e) => void save({ name: e.target.value })} />
        </label>
        <label className="mt-4 block">
          Role
          <select className="mt-1 w-full rounded-xl border border-line px-3 py-2" value={user.role} onChange={(e) => void save({ role: e.target.value })}>
            {ROLES.filter((role) => role !== "SUPER_ADMIN").map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-4 flex items-center gap-2">
          <input type="checkbox" checked={user.disabled} onChange={(e) => void save({ disabled: e.target.checked })} />
          Account inactive
        </label>
      </div>
      <div className="rounded-2xl border border-line bg-white p-5">
        <h2 className="font-medium">Effective permissions</h2>
        <p className="mt-2 text-xs text-muted">{user.permissions.length} permissions assigned via role.</p>
        <ul className="mt-2 max-h-40 overflow-auto text-xs text-muted">
          {user.permissions.slice(0, 40).map((permission) => (
            <li key={permission}>{permission}</li>
          ))}
        </ul>
      </div>
      <div className="rounded-2xl border border-line bg-white p-5">
        <h2 className="font-medium">Authorized password reset</h2>
        <input className="mt-2 w-full rounded-xl border border-line px-3 py-2" type="password" placeholder="New password (12+ characters)" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="button" className="btn btn-line mt-3" onClick={() => void resetPassword()}>
          Reset password
        </button>
      </div>
      {message ? <p>{message}</p> : null}
    </div>
  );
}