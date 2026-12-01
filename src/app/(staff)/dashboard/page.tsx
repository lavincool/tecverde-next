import { ArrowRight, BarChart3, Inbox, PawPrint, Send } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { SkeletonCard } from "@/components/feedback/skeleton-card";
import { PageHeader } from "@/components/ui/page-header";
import { StatTile } from "@/components/ui/stat-tile";
import { StatusChip } from "@/components/ui/status-chip";
import { getModerationOverview, getOpenRequests } from "@/features/adoption/queries";
import { CategoryIcon } from "@/features/catalog/category-icon";
import { loadReportMetrics } from "@/features/metrics/repository";
import { getReportInbox } from "@/features/reports/staff-queries";
import { navForward } from "@/lib/navigation";
import { common, reports } from "@/messages/es-MX";
import { dashboard } from "@/messages/es-MX/dashboard";
import { reportPriorityLabels } from "@/messages/es-MX/enums";
import { requireStaffPage } from "@/server/auth/guards";
import { hasStaffPermission } from "@/server/auth/permissions";
import { db } from "@/server/db";

const copy = dashboard.home;
const RECENT_REPORTS = 5;
const loading = <SkeletonCard />;
const formatDate = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Matamoros",
});

async function NewReports() {
  const inbox = await getReportInbox({ tab: "new" });
  const recent = inbox.reports.slice(0, RECENT_REPORTS);
  return (
    <section aria-labelledby="new-reports" className="grid gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight" id="new-reports">
          {copy.newReports}
        </h2>
        <Link className="text-sm underline" href="/dashboard/reports" transitionTypes={navForward}>
          {copy.seeInbox}
        </Link>
      </div>
      {recent.length === 0 ? (
        <EmptyState icon={Inbox} title={copy.newReportsEmpty} />
      ) : (
        <ul className="grid gap-2">
          {recent.map((item) => (
            <li key={item.id}>
              <Link
                className="report-card sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center"
                href={`/dashboard/reports/${item.id}`}
                transitionTypes={navForward}
              >
                <span className="grid gap-1">
                  <span className="flex items-center gap-2 font-semibold">
                    <CategoryIcon iconKey={item.categoryIconKey} size={17} strokeWidth={1.8} />
                    {item.categoryName}
                  </span>
                  <span className="text-sm text-muted">
                    {reports.detail.locationSummary(item.buildingShortName, item.locationReference)}
                  </span>
                  <span className="font-mono text-xs text-muted">
                    {reports.formatNumber(item.number)}
                    {common.separator}
                    {formatDate.format(item.createdAt)}
                  </span>
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-sm text-muted">{reportPriorityLabels[item.priority]}</span>
                  <StatusChip domain="report" status={item.status} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

async function AdoptionSummary({ canReadRequests }: { canReadRequests: boolean }) {
  const [overview, requests] = await Promise.all([
    getModerationOverview(),
    canReadRequests ? getOpenRequests() : Promise.resolve([]),
  ]);
  return (
    <section aria-labelledby="adoption-summary" className="grid gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight" id="adoption-summary">
          {copy.adoptionTitle}
        </h2>
        <Link className="text-sm underline" href="/dashboard/adoption" transitionTypes={navForward}>
          {copy.goToAdoption}
        </Link>
      </div>
      <dl className="grid gap-3 sm:grid-cols-2">
        <StatTile label={copy.pendingPosts} value={overview.queue.length} />
        {canReadRequests && <StatTile label={copy.openRequests} value={requests.length} />}
      </dl>
    </section>
  );
}

async function Dashboard() {
  const staff = await requireStaffPage();
  const canReports = hasStaffPermission(staff.role, { report: ["read"] });
  const canMetrics = hasStaffPermission(staff.role, { metrics: ["read"] });
  const canAdoption = hasStaffPermission(staff.role, { pet: ["moderate"] });
  const canReadRequests = hasStaffPermission(staff.role, { adoption_request: ["read"] });
  const canTelegram = hasStaffPermission(staff.role, { telegram: ["send"] });
  const metrics = canMetrics ? await loadReportMetrics(db) : undefined;

  const tools = [
    canReports && { href: "/dashboard/reports" as const, label: copy.goToReports, icon: Inbox },
    canAdoption && {
      href: "/dashboard/adoption" as const,
      label: copy.goToAdoption,
      icon: PawPrint,
    },
    canMetrics && { href: "/dashboard/metrics" as const, label: copy.goToMetrics, icon: BarChart3 },
    canTelegram && {
      href: "/dashboard/telegram" as const,
      label: copy.goToTelegram,
      icon: Send,
    },
  ].filter((tool) => tool !== false);

  return (
    <div className="grid gap-8">
      <PageHeader title={copy.title} description={copy.description} />
      {metrics && (
        <dl className="grid gap-3 sm:grid-cols-3">
          <StatTile label={dashboard.metrics.openBacklog} value={metrics.openBacklog} />
          <StatTile label={dashboard.metrics.createdToday} value={metrics.createdToday} />
          <StatTile label={dashboard.metrics.resolvedRecent} value={metrics.resolvedLast30Days} />
        </dl>
      )}
      {canReports && (
        <Suspense fallback={loading}>
          <NewReports />
        </Suspense>
      )}
      {canAdoption && (
        <Suspense fallback={loading}>
          <AdoptionSummary canReadRequests={canReadRequests} />
        </Suspense>
      )}
      {tools.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {tools.map(({ href, label, icon: Icon }) => (
            <Link className="home-action" href={href} key={href} transitionTypes={navForward}>
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-panel text-foreground">
                <Icon aria-hidden="true" size={21} strokeWidth={1.8} />
              </span>
              <span className="text-lg font-semibold tracking-tight">{label}</span>
              <ArrowRight aria-hidden="true" className="ms-auto text-muted" size={18} />
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title={copy.empty} />
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={loading}>
      <Dashboard />
    </Suspense>
  );
}
