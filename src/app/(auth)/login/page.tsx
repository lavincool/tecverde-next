import { ShieldCheck } from "lucide-react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SkeletonCard } from "@/components/feedback/skeleton-card";
import { LoginForm } from "@/features/staff/components/login-form";
import { dashboard } from "@/messages/es-MX";
import { getStaffSession } from "@/server/auth/guards";

import type { Metadata } from "next";

const copy = dashboard.login;

export const metadata: Metadata = { title: copy.title, robots: { index: false } };

async function StaffLogin() {
  if (await getStaffSession(await headers())) redirect("/dashboard");
  return (
    <div className="grid gap-5">
      <section aria-labelledby="login-heading" className="auth-card">
        <header className="grid gap-3">
          <span className="auth-badge">
            <ShieldCheck aria-hidden="true" size={14} strokeWidth={2.2} />
            <span>{copy.badge}</span>
          </span>
          <div className="grid gap-1.5">
            <h1 id="login-heading" className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {copy.title}
            </h1>
            <p className="text-sm leading-relaxed text-muted">{copy.description}</p>
          </div>
        </header>
        <LoginForm />
      </section>
      <p className="px-1 text-center text-sm leading-relaxed text-muted">{copy.inviteOnlyNote}</p>
    </div>
  );
}

const loading = <SkeletonCard />;

export default function LoginPage() {
  return (
    <Suspense fallback={loading}>
      <StaffLogin />
    </Suspense>
  );
}
