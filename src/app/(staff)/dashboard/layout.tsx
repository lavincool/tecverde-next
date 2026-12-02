import { Suspense } from "react";

import { SkeletonCard } from "@/components/feedback/skeleton-card";
import { Brand } from "@/components/layout/brand";
import { StaffNavigation } from "@/components/layout/staff-navigation";
import { SessionKeepAlive } from "@/features/staff/components/session-keep-alive";
import { SignOut } from "@/features/staff/components/sign-out";
import { common, dashboard } from "@/messages/es-MX";
import { staffRoleLabels } from "@/messages/es-MX/enums";
import { requireStaffPage } from "@/server/auth/guards";
import { hasStaffPermission } from "@/server/auth/permissions";

import type { StaffNavigationLink } from "@/components/layout/staff-navigation";
import type { StaffRole } from "@/features/staff/enums";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { robots: { index: false, follow: false } };

function staffLinks(role: StaffRole): StaffNavigationLink[] {
  const links: StaffNavigationLink[] = [
    { href: "/dashboard", label: dashboard.nav.home, icon: "home" },
  ];
  if (hasStaffPermission(role, { report: ["read"] })) {
    links.push({ href: "/dashboard/reports", label: dashboard.nav.reports, icon: "reports" });
  }
  if (hasStaffPermission(role, { pet: ["moderate"] })) {
    links.push({ href: "/dashboard/adoption", label: dashboard.nav.adoption, icon: "adoption" });
  }
  if (hasStaffPermission(role, { metrics: ["read"] })) {
    links.push({ href: "/dashboard/metrics", label: dashboard.nav.metrics, icon: "metrics" });
  }
  if (hasStaffPermission(role, { telegram: ["send"] })) {
    links.push({ href: "/dashboard/telegram", label: dashboard.nav.telegram, icon: "telegram" });
  }
  if (role === "admin") {
    links.push({ href: "/dashboard/catalog", label: dashboard.nav.catalog, icon: "catalog" });
    links.push({ href: "/dashboard/staff", label: dashboard.nav.staff, icon: "staff" });
  }
  links.push({ href: "/dashboard/settings", label: dashboard.nav.settings, icon: "settings" });
  return links;
}

async function DashboardFrame({ children }: { children: ReactNode }) {
  const staff = await requireStaffPage();
  const links = staffLinks(staff.role);

  return (
    <>
      <SessionKeepAlive />
      <a href="#main-content" className="skip-link">
        {common.skipLink}
      </a>
      <header className="public-header">
        <Brand />
        <span className="hidden text-sm text-muted sm:inline">{staffRoleLabels[staff.role]}</span>
        <SignOut />
      </header>
      <div className="staff-shell">
        <StaffNavigation label={dashboard.nav.label} links={links} />
        <main id="main-content" tabIndex={-1} className="public-content">
          {children}
        </main>
      </div>
    </>
  );
}

const loading = (
  <div className="p-6">
    <SkeletonCard />
  </div>
);

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <Suspense fallback={loading}>
      <DashboardFrame>{children}</DashboardFrame>
    </Suspense>
  );
}
