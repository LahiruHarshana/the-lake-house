import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";
import { isAuthConfigured } from "@/config/env";
import { localPhotographs } from "@/content/property";
import { getCurrentUser } from "@/server/services/auth-service";

export const metadata: Metadata = { title: "Admin sign in", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="grid min-h-screen bg-[#f4f3ee] text-charcoal lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-[#0f1e17] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Image
          src={localPhotographs.courtyard.src}
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-30"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(160deg, rgba(15,30,23,0.92) 0%, rgba(15,30,23,0.72) 55%, rgba(11,17,14,0.95) 100%)",
          }}
        />
        <div className="relative z-10 flex items-center gap-3">
          <Image
            src="/brand/mark.svg"
            alt=""
            width={36}
            height={18}
            className="brightness-0 invert"
          />
          <span className="text-xs font-medium tracking-[0.2em] uppercase text-white/90">
            The Lake House · Koggala
          </span>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium tracking-wide text-[#c8f169]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#c8f169]" />
            Property Operations Desk
          </p>
          <h2 className="font-heading text-4xl leading-[1.1] font-medium tracking-tight text-white">
            Reservations, guest notes, and daily villa care.
          </h2>
          <p className="text-sm leading-relaxed text-white/75">
            There is no public registration. Staff accounts are provisioned and managed by a super administrator.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-6 text-xs text-white/65">
          <span>Koggala Lake · Habaraduwa, Sri Lanka</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-medium text-white/85 transition hover:text-white"
          >
            <ArrowLeft size={14} />
            <span>Back to website</span>
          </Link>
        </div>
      </section>

      <section className="flex min-h-screen flex-col items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-2.5">
              <Image src="/brand/mark.svg" alt="" width={32} height={16} />
              <span className="text-xs font-medium tracking-[0.16em] uppercase text-charcoal">
                The Lake House
              </span>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-charcoal"
            >
              <ArrowLeft size={13} />
              <span>Website</span>
            </Link>
          </div>

          <div className="rounded-3xl border border-line bg-white p-7 shadow-[0_20px_50px_-15px_rgba(15,30,23,0.08)] sm:p-9">
            <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-sand">
              Administration
            </p>
            <h1 className="mt-2 font-heading text-3xl font-medium tracking-tight text-charcoal">
              Staff sign in.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Sign in with your assigned staff email and password.
            </p>

            <div className="mt-7">
              <Suspense fallback={<p className="text-sm text-muted">Loading sign in…</p>}>
                <LoginGate />
              </Suspense>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-muted lg:hidden">
            There is no public registration. Accounts are created by a super administrator.
          </p>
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
