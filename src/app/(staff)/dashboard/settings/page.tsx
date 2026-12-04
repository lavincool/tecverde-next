import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { SkeletonCard } from "@/components/feedback/skeleton-card";
import { PageHeader } from "@/components/ui/page-header";
import { PushToggle } from "@/features/notifications/components/push-toggle";
import { AccountSettings } from "@/features/staff/components/account-settings";
import { SignOut } from "@/features/staff/components/sign-out";
import { navBack } from "@/lib/navigation";
import { common } from "@/messages/es-MX/common";
import { dashboard } from "@/messages/es-MX/dashboard";
import { staffRoleLabels } from "@/messages/es-MX/enums";
import { requireStaffPage } from "@/server/auth/guards";

async function Settings() {
  const staff = await requireStaffPage();
  return (
    <div className="grid gap-6">
      <section aria-labelledby="account-profile" className="staff-panel">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold" id="account-profile">
            {dashboard.settings.accountTitle}
          </h2>
          <span className="inline-flex items-center rounded-full border border-line bg-background px-2.5 py-0.5 text-xs font-medium text-muted">
            {staffRoleLabels[staff.role]}
          </span>
        </div>
        <div className="grid gap-0.5">
          <p className="text-base font-semibold">{staff.name}</p>
          <p className="text-sm text-muted">{staff.email}</p>
        </div>
        <div className="flex flex-wrap items-start gap-3">
          <SignOut />
          <Link className="button button--ghost" href="/" transitionTypes={navBack}>
            <ArrowLeft aria-hidden="true" size={16} />
            {dashboard.settings.publicSite}
          </Link>
        </div>
      </section>
      <AccountSettings enabled={staff.twoFactorEnabled} />
      <section aria-labelledby="push-settings" className="staff-panel">
        <h2 className="text-xl font-semibold" id="push-settings">
          {common.push.staffTitle}
        </h2>
        <PushToggle audience="staff" hint={common.push.staffHint} />
      </section>
    </div>
  );
}

const loading = <SkeletonCard />;

export default function SettingsPage() {
  return (
    <div className="grid gap-7">
      <PageHeader title={dashboard.settings.title} description={dashboard.settings.description} />
      <Suspense fallback={loading}>
        <Settings />
      </Suspense>
    </div>
  );
}
