import { Suspense } from "react";

import { SkeletonCard } from "@/components/feedback/skeleton-card";
import { PageHeader } from "@/components/ui/page-header";
import { TelegramBroadcastForm } from "@/features/notifications/components/telegram-broadcast-form";
import { getTelegramBroadcastOverview } from "@/features/notifications/telegram-queries";
import { common, dashboard } from "@/messages/es-MX";
import { handleStaffPageError } from "@/server/auth/guards";

import type { Metadata } from "next";

export const metadata: Metadata = { title: dashboard.telegram.title };

const copy = dashboard.telegram;
const loading = <SkeletonCard />;
const formatDate = new Intl.DateTimeFormat("es-MX", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Matamoros",
});

async function TelegramBroadcast() {
  const { configured, history } = await getTelegramBroadcastOverview().catch(handleStaffPageError);

  return (
    <div className="grid gap-6">
      <TelegramBroadcastForm configured={configured} />
      <section aria-labelledby="telegram-history" className="staff-panel">
        <h2 className="text-xl font-semibold" id="telegram-history">
          {copy.historyTitle}
        </h2>
        {history.length ? (
          <ul className="grid divide-y divide-line">
            {history.map((entry) => (
              <li className="grid gap-2 py-3" key={entry.id}>
                <p className="text-sm break-words whitespace-pre-wrap">{entry.message}</p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                  <span className="font-medium">{entry.actorName ?? dashboard.staff.deleted}</span>
                  <span aria-hidden="true">{common.separator}</span>
                  <time className="font-mono" dateTime={entry.createdAt.toISOString()}>
                    {formatDate.format(entry.createdAt)}
                  </time>
                  {entry.silent && (
                    <>
                      <span aria-hidden="true">{common.separator}</span>
                      <span>{copy.silentBadge}</span>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">{copy.historyEmpty}</p>
        )}
      </section>
    </div>
  );
}

export default function TelegramPage() {
  return (
    <div className="grid gap-6">
      <PageHeader title={copy.title} description={copy.description} />
      <Suspense fallback={loading}>
        <TelegramBroadcast />
      </Suspense>
    </div>
  );
}
