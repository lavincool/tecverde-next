import { z } from "zod";

import { common } from "@/messages/es-MX/common";
import { reportPriorityLabels } from "@/messages/es-MX/enums";
import { escapeTelegramHtml, isTelegramButtonUrl } from "@/server/telegram/client";

import type { ReportPriority } from "@/features/reports/enums";
import type { TelegramButton } from "@/server/telegram/client";

export const TELEGRAM_MESSAGE_MAX_LENGTH = 4000;

export function normalizeTelegramBroadcastText(value: string): string {
  return value.replaceAll("\r\n", "\n").trim();
}

export const telegramBroadcastSchema = z.object({
  message: z
    .string()
    .transform(normalizeTelegramBroadcastText)
    .pipe(z.string().min(1).max(TELEGRAM_MESSAGE_MAX_LENGTH)),
  silent: z.boolean().default(false),
});

export type TelegramBroadcastInput = z.output<typeof telegramBroadcastSchema>;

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
 * Escapes an admin-authored message so Telegram renders it verbatim as a plain bot message
 * without triggering HTML entity parsing errors.
 */
export function formatTelegramBroadcastMessage(input: TelegramBroadcastInput): {
  html: string;
  disableNotification?: boolean;
} {
  return {
    html: escapeTelegramHtml(normalizeTelegramBroadcastText(input.message)),
    ...(input.silent ? { disableNotification: true } : {}),
  };
}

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
