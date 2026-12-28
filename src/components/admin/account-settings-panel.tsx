"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Account = {
  email: string;
  name: string;
  role: string;
  lastLoginAt: string | null;
  sessions: { id: string; userAgent: string; createdAt: string; expiresAt: string }[];
};

export function AccountSettingsPanel() {
  const router = useRouter();
  const [account, setAccount] = useState<Account | null>(null);
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    void fetch("/api/v1/admin/account")
      .then((res) => res.json())
      .then((json) => {
        if (json.ok) {
          setAccount(json.data);
          setName(json.data.name);
        }
      });
  }, []);

  async function saveName() {
    const res = await fetch("/api/v1/admin/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setMessage((await res.json()).ok ? "Profile updated." : "Update failed.");
  }

  async function changePassword() {
    const res = await fetch("/api/v1/admin/account/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const json = await res.json();
    if (!json.ok) {
      setMessage(json.error?.message ?? "Password change failed.");
      return;
    }
    setMessage("Password updated. Sign in again.");
    setCurrentPassword("");
    setNewPassword("");
    router.push("/admin/login");
  }

  async function revokeSessions() {
    await fetch("/api/v1/admin/account/sessions", { method: "POST" });
    setMessage("Other sessions revoked.");
  }

  if (!account) return <p>Loading account…</p>;

  return (
    <div className="max-w-xl space-y-6 text-sm">
      <div className="rounded-2xl border border-line bg-white p-5">
        <p className="text-muted">Email</p>
        <p>{account.email}</p>
        <p className="mt-3 text-muted">Role</p>
        <p>{account.role}</p>
        <label className="mt-4 block">
          Display name
          <input className="mt-1 w-full rounded-xl border border-line px-3 py-2" value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <button type="button" className="btn btn-primary mt-3" onClick={() => void saveName()}>
          Save profile
        </button>
      </div>
      <div className="rounded-2xl border border-line bg-white p-5">
        <h2 className="font-medium">Change password</h2>
        <input className="mt-2 w-full rounded-xl border border-line px-3 py-2" type="password" placeholder="Current password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
        <input className="mt-2 w-full rounded-xl border border-line px-3 py-2" type="password" placeholder="New password (12+ characters)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        <button type="button" className="btn btn-line mt-3" onClick={() => void changePassword()}>
          Update password
        </button>
      </div>
      <div className="rounded-2xl border border-line bg-white p-5">
        <h2 className="font-medium">Active sessions</h2>
        <ul className="mt-2 space-y-2 text-xs text-muted">
          {account.sessions.map((session) => (
            <li key={session.id}>
              {session.userAgent || "Unknown device"} · expires {new Date(session.expiresAt).toLocaleString()}
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-line mt-3" onClick={() => void revokeSessions()}>
          Sign out other sessions
        </button>
      </div>
      {message ? <p>{message}</p> : null}
    </div>
  );
}