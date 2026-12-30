"use client";

import { Menu, Moon, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { navigationForRole } from "@/lib/admin-nav-access";
import type { SessionUser } from "@/types/session";
import { isRole } from "@/server/permissions/matrix";

function readDarkTheme() {
  return window.localStorage.getItem("lhk-admin-theme") === "dark";
}

function subscribeTheme(onStoreChange: () => void) {
  window.addEventListener("lhk-theme", onStoreChange);
  return () => window.removeEventListener("lhk-theme", onStoreChange);
}

export function AdminShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const dark = useSyncExternalStore(subscribeTheme, readDarkTheme, () => false);
  const navGroups = isRole(user.role) ? navigationForRole(user.role) : [];

  function toggleTheme() {
    window.localStorage.setItem("lhk-admin-theme", dark ? "light" : "dark");
    window.dispatchEvent(new Event("lhk-theme"));
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className={`admin ${dark ? "dark" : ""} min-h-screen bg-ivory text-charcoal`}>
      <div className="flex min-h-screen">
        <aside className={`${open ? "translate-x-0" : "-translate-x-full"} fixed inset-y-0 z-30 w-72 bg-[var(--admin-sidebar)] p-5 text-[var(--admin-sidebar-text)] transition-transform lg:static lg:translate-x-0`}>
          <p className="font-heading text-lg">Lake House</p>
          <p className="mt-1 text-xs tracking-[0.16em] uppercase opacity-70">Administration</p>
          <nav className="mt-8 grid gap-6" aria-label="Administration">
            {navGroups.map((group) => (
              <div key={group.title}>
                <p className="px-3 text-[10px] tracking-[0.18em] uppercase opacity-50">{group.title}</p>
                <div className="mt-2 grid gap-1">
                  {group.items.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={pathname === item.href || pathname.startsWith(`${item.href}/`) ? "page" : undefined}
                      className={`rounded-xl px-3 py-2 text-sm ${pathname === item.href || pathname.startsWith(`${item.href}/`) ? "bg-[rgba(255,255,255,0.15)]" : "opacity-80 hover:bg-[rgba(255,255,255,0.1)]"}`}
                      onClick={() => setOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </nav>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="flex h-16 items-center justify-between border-b border-line bg-white px-4">
            <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line lg:hidden" onClick={() => setOpen((value) => !value)} aria-label="Open administration menu">
              <Menu size={18} />
            </button>
            <p className="text-sm text-muted">Signed in as {user.name} · {user.role.replaceAll("_", " ").toLowerCase()}</p>
            <div className="flex items-center gap-2">
              <Link href="/admin/account" className="hidden text-sm underline sm:inline">
                Account
              </Link>
              <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line" onClick={toggleTheme} aria-label={dark ? "Use light theme" : "Use dark theme"}>
                {dark ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <button type="button" className="btn btn-line" onClick={() => void logout()}>
                Sign out
              </button>
            </div>
          </header>
          <div className="px-4 py-8 sm:px-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
