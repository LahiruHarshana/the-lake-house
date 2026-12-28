"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { loginSchema } from "@/features/auth/schema";
import type { z } from "zod";

type LoginValues = z.infer<typeof loginSchema>;

export function LoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const search = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    setError(null);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const payload = (await response.json()) as { ok: boolean; error?: { message: string } };
    if (!response.ok || !payload.ok) {
      setError(payload.error?.message ?? "Sign-in failed.");
      return;
    }
    const next = search.get("next");
    router.push(next && next.startsWith("/admin") ? next : "/admin");
    router.refresh();
  }

  return (
    <form className="grid gap-4" method="post" onSubmit={form.handleSubmit(onSubmit)}>
      {!configured ? (
        <p className="rounded-2xl bg-ivory px-4 py-3 text-sm" role="status">
          Authentication is not configured. Add MONGODB_URI, AUTH_SECRET, INITIAL_ADMIN_EMAIL, and INITIAL_ADMIN_PASSWORD, then run pnpm admin:init.
        </p>
      ) : null}
      <label className="grid gap-2 text-sm">
        Email
        <input className="rounded-2xl border border-line bg-white px-4 py-3" type="email" autoComplete="username" {...form.register("email")} />
      </label>
      <label className="grid gap-2 text-sm">
        Password
        <input className="rounded-2xl border border-line bg-white px-4 py-3" type="password" autoComplete="current-password" {...form.register("password")} />
      </label>
      {error ? <p className="text-sm text-danger" role="alert">{error}</p> : null}
      <button className="btn btn-forest" type="submit" disabled={!configured || form.formState.isSubmitting}>
        Sign in
      </button>
    </form>
  );
}
