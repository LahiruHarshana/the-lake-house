import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { isAuthConfigured } from "@/config/env";
import { getCurrentUser } from "@/server/services/auth-service";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="grid min-h-screen bg-ivory lg:grid-cols-2">
      <section className="hidden bg-forest p-12 text-white lg:block">
        <p className="text-sm tracking-[0.18em] uppercase">The Lake House</p>
        <h1 className="mt-8 max-w-sm text-5xl leading-none tracking-tight">Staff sign in.</h1>
        <p className="mt-6 max-w-sm text-white/75">There is no public registration. Accounts are created by a super administrator.</p>
      </section>
      <section className="flex items-center px-6 py-16">
        <div className="mx-auto w-full max-w-md">
          <h1 className="text-4xl lg:hidden">Staff sign in.</h1>
          <Suspense fallback={<p className="text-sm text-muted">Loading sign in…</p>}>
            <LoginGate />
          </Suspense>
        </div>
      </section>
    </main>
  );
}

async function LoginGate() {
  await connection();
  const user = await getCurrentUser();
  if (user) redirect("/admin");
  return <LoginForm configured={isAuthConfigured()} />;
}
