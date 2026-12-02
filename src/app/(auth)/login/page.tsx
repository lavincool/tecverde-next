import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SkeletonCard } from "@/components/feedback/skeleton-card";
import { PageHeader } from "@/components/ui/page-header";
import { LoginForm } from "@/features/staff/components/login-form";
import { dashboard } from "@/messages/es-MX";
import { getStaffSession } from "@/server/auth/guards";

import type { Metadata } from "next";

export const metadata: Metadata = { title: dashboard.login.title, robots: { index: false } };

async function StaffLogin() {
  if (await getStaffSession(await headers())) redirect("/dashboard");
  return (
    <div className="grid gap-7">
      <PageHeader title={dashboard.login.title} description={dashboard.login.description} />
      <LoginForm />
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
