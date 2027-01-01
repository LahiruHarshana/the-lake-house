"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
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
  const [showPassword, setShowPassword] = useState(false);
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
    <form className="grid gap-4" method="post" onSubmit={form.handleSubmit(onSubmit)} noValidate>
      {!configured ? (
        <p className="rounded-2xl border border-line bg-[#f4f3ee] px-4 py-3 text-xs leading-relaxed text-muted" role="status">
          Authentication is not configured. Add MONGODB_URI, AUTH_SECRET, INITIAL_ADMIN_EMAIL, and INITIAL_ADMIN_PASSWORD, then run <code className="font-mono">pnpm admin:init</code>.
        </p>
      ) : null}

      <label className="grid gap-1.5 text-sm font-medium text-charcoal">
        <span>Email</span>
        <div className="relative">
          <Mail
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            className="h-11 w-full rounded-xl border border-line bg-[#faf9f6] pr-3.5 pl-10 text-sm font-normal text-charcoal placeholder:text-muted/60 transition focus:border-forest focus:bg-white focus:ring-2 focus:ring-forest/15 focus:outline-none"
            type="email"
            placeholder="name@thelakehousekoggala.com"
            autoComplete="username"
            {...form.register("email")}
          />
        </div>
        {form.formState.errors.email?.message ? (
          <span className="text-xs font-normal text-danger">{form.formState.errors.email.message}</span>
        ) : null}
      </label>

      <label className="grid gap-1.5 text-sm font-medium text-charcoal">
        <span>Password</span>
        <div className="relative">
          <Lock
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            className="h-11 w-full rounded-xl border border-line bg-[#faf9f6] pr-11 pl-10 text-sm font-normal text-charcoal placeholder:text-muted/60 transition focus:border-forest focus:bg-white focus:ring-2 focus:ring-forest/15 focus:outline-none"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            autoComplete="current-password"
            {...form.register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition hover:bg-black/5 hover:text-charcoal"
          >
            {showPassword ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
          </button>
        </div>
        {form.formState.errors.password?.message ? (
          <span className="text-xs font-normal text-danger">{form.formState.errors.password.message}</span>
        ) : null}
      </label>

      {error ? (
        <p className="rounded-xl border border-danger/25 bg-danger/5 px-3.5 py-2.5 text-sm text-danger" role="alert">
          {error}
        </p>
      ) : null}

      <button
        className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 text-sm font-medium text-white transition hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-50"
        type="submit"
        disabled={!configured || form.formState.isSubmitting}
      >
        {form.formState.isSubmitting ? (
          <>
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            <span>Signing in…</span>
          </>
        ) : (
          <span>Sign in</span>
        )}
      </button>
    </form>
  );
}
