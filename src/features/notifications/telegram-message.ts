import { common } from "@/messages/es-MX/common";
import { reportPriorityLabels } from "@/messages/es-MX/enums";
import { escapeTelegramHtml, isTelegramButtonUrl } from "@/server/telegram/client";

import type { ReportPriority } from "@/features/reports/enums";
import type { TelegramButton } from "@/server/telegram/client";

export type NewReportTelegramInput = {
  reportId: string;
  number: number;
  category: string;
  building: string;
  locationReference: string;
  description: string;
  priority: ReportPriority;
  photoCount: number;
  origin: string;
};

/**
 * Builds the HTML body and optional inline button for a new campus report alert.
 * Excludes reporter contact details and private media URLs; staff open the dashboard link instead.
 */
export function formatNewReportTelegramMessage(input: NewReportTelegramInput): {
  html: string;
  button?: TelegramButton;
} {
  const copy = common.telegram;
  const reportUrl = new URL(`/dashboard/reports/${input.reportId}`, input.origin).href;
  const useButton = isTelegramButtonUrl(reportUrl);
  const location = `${input.building}${common.separator}${input.locationReference}`;

  const lines = [
    `<b>${escapeTelegramHtml(copy.newReportHeading(input.number))}</b>`,
    "",
    `<b>${copy.categoryLabel}:</b> ${escapeTelegramHtml(input.category)}`,
    `<b>${copy.priorityLabel}:</b> ${escapeTelegramHtml(reportPriorityLabels[input.priority])}`,
    `<b>${copy.locationLabel}:</b> ${escapeTelegramHtml(location)}`,
    ...(input.photoCount > 0
      ? [`<b>${copy.photosLabel}:</b> ${escapeTelegramHtml(copy.photosCount(input.photoCount))}`]
      : []),
    "",
    `<b>${copy.descriptionLabel}:</b>`,
    escapeTelegramHtml(input.description.trim()),
    ...(!useButton ? ["", `<b>${copy.linkLabel}:</b> ${escapeTelegramHtml(reportUrl)}`] : []),
  ];

  return {
    html: lines.join("\n"),
    ...(useButton ? { button: { label: copy.openReport, url: reportUrl } } : {}),
  };
}
