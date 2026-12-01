import { z } from "zod";

import { MAX_MEDIA_BYTES } from "@/features/media/keys";
import { common } from "@/messages/es-MX/common";
import { reportPriorityLabels } from "@/messages/es-MX/enums";
import { escapeTelegramHtml, isTelegramButtonUrl } from "@/server/telegram/client";

import type { MediaBucket } from "@/features/media/keys";
import type { ReportPriority } from "@/features/reports/enums";
import type {
  TelegramButton,
  TelegramPhotoAttachment,
  TelegramSendResult,
} from "@/server/telegram/client";

export const TELEGRAM_MESSAGE_MAX_LENGTH = 4000;
export const TELEGRAM_CAPTION_MAX_LENGTH = 1024;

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
  /** True when the first report photo is attached directly to this Telegram message. */
  photoAttached?: boolean;
};

export type ReportTelegramPhotoSource = {
  bucket: MediaBucket;
  key: string;
  contentType: string;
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

type FormattedLine = {
  plain: string;
  html: string;
};

function labeledLine(label: string, value: string): FormattedLine {
  return {
    plain: `${label}: ${value}`,
    html: `<b>${escapeTelegramHtml(label)}:</b> ${escapeTelegramHtml(value)}`,
  };
}

function truncatePlainText(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  if (maxLength <= 0) return "";
  if (maxLength === 1) return "…";
  let end = maxLength - 1;
  const last = value.charCodeAt(end - 1);
  if (last >= 0xd800 && last <= 0xdbff) {
    end -= 1;
  }
  const trimmed = value.slice(0, end).trimEnd();
  return trimmed.length > 0 ? `${trimmed}…` : "…";
}

function formatNewReportTelegramLines(input: NewReportTelegramInput): {
  html: string;
  plainLength: number;
  button?: TelegramButton;
} {
  const copy = common.telegram;
  const reportUrl = new URL(`/dashboard/reports/${input.reportId}`, input.origin).href;
  const useButton = isTelegramButtonUrl(reportUrl);
  const location = `${input.building}${common.separator}${input.locationReference}`;
  const heading = copy.newReportHeading(input.number);

  const photoLines: FormattedLine[] = [];
  if (input.photoCount > 0) {
    if (input.photoAttached) {
      if (input.photoCount > 1) {
        photoLines.push(labeledLine(copy.photosLabel, copy.photosPreviewCount(input.photoCount)));
      }
    } else {
      photoLines.push(labeledLine(copy.photosLabel, copy.photosCount(input.photoCount)));
    }
  }

  const headerLines: FormattedLine[] = [
    { plain: heading, html: `<b>${escapeTelegramHtml(heading)}</b>` },
    { plain: "", html: "" },
    labeledLine(copy.categoryLabel, input.category),
    labeledLine(copy.priorityLabel, reportPriorityLabels[input.priority]),
    labeledLine(copy.locationLabel, location),
    ...photoLines,
  ];

  const suffixLines: FormattedLine[] = !useButton
    ? [{ plain: "", html: "" }, labeledLine(copy.linkLabel, reportUrl)]
    : [];

  const descriptionHeader: FormattedLine[] = [
    { plain: "", html: "" },
    {
      plain: `${copy.descriptionLabel}:`,
      html: `<b>${escapeTelegramHtml(copy.descriptionLabel)}:</b>`,
    },
  ];

  const rawDescription = input.description.trim();
  const prefixLines = [...headerLines, ...descriptionHeader];
  const prefixPlainLength = prefixLines.map((line) => line.plain).join("\n").length;
  const suffixPlainLength =
    suffixLines.length > 0 ? 1 + suffixLines.map((line) => line.plain).join("\n").length : 0;

  let lines: FormattedLine[];
  if (input.photoAttached) {
    const descriptionBudget =
      TELEGRAM_CAPTION_MAX_LENGTH - prefixPlainLength - 1 - suffixPlainLength;
    if (descriptionBudget > 0) {
      const fittedDescription = truncatePlainText(rawDescription, descriptionBudget);
      lines = [
        ...prefixLines,
        { plain: fittedDescription, html: escapeTelegramHtml(fittedDescription) },
        ...suffixLines,
      ];
    } else {
      lines = [...headerLines, ...suffixLines];
    }
  } else {
    lines = [
      ...prefixLines,
      { plain: rawDescription, html: escapeTelegramHtml(rawDescription) },
      ...suffixLines,
    ];
  }

  return {
    html: lines.map((line) => line.html).join("\n"),
    plainLength: lines.map((line) => line.plain).join("\n").length,
    ...(useButton ? { button: { label: copy.openReport, url: reportUrl } } : {}),
  };
}

/**
 * Builds the HTML body (or photo caption when `photoAttached` is true) and optional inline button
 * for a new campus report alert. Excludes reporter contact details and private media URLs.
 */
export function formatNewReportTelegramMessage(input: NewReportTelegramInput): {
  html: string;
  button?: TelegramButton;
} {
  const { html, button } = formatNewReportTelegramLines(input);
  return button ? { html, button } : { html };
}

function formatTelegramError(result: Extract<TelegramSendResult, { ok: false }>): string {
  return result.status ? `${result.status}: ${result.description}` : result.description;
}

function resolvePhotoContentType(declared: string, actual: string): string {
  if (declared === "image/jpeg" || declared === "image/webp") return declared;
  if (actual === "image/jpeg" || actual === "image/webp") return actual;
  return "image/jpeg";
}

/**
 * Delivers a new-report Telegram alert, attaching the first report photo via `sendPhoto` when
 * available and falling back to a text-only `sendMessage` if reading or sending the photo fails.
 */
export async function deliverNewReportTelegram(
  deps: {
    configured: boolean;
    storageConfigured: boolean;
    readPhoto: (
      photo: ReportTelegramPhotoSource,
    ) => Promise<{ bytes: Uint8Array; contentType: string } | undefined>;
    sendPhoto: (input: {
      photo: TelegramPhotoAttachment;
      captionHtml: string;
      button?: TelegramButton;
    }) => Promise<TelegramSendResult | { ok: true; skipped: true }>;
    sendMessage: (input: {
      html: string;
      button?: TelegramButton;
    }) => Promise<TelegramSendResult | { ok: true; skipped: true }>;
    onFailure?: (scope: "photo" | "message", detail: string) => void;
  },
  input: Omit<NewReportTelegramInput, "photoAttached"> & {
    firstPhoto?: ReportTelegramPhotoSource;
  },
): Promise<"skipped" | "photo" | "message" | "failed"> {
  if (!deps.configured) return "skipped";

  const { firstPhoto, ...reportInput } = input;
  if (firstPhoto && reportInput.photoCount > 0 && deps.storageConfigured) {
    const caption = formatNewReportTelegramLines({ ...reportInput, photoAttached: true });
    if (caption.plainLength <= TELEGRAM_CAPTION_MAX_LENGTH) {
      try {
        const loaded = await deps.readPhoto(firstPhoto);
        if (!loaded || loaded.bytes.byteLength === 0 || loaded.bytes.byteLength > MAX_MEDIA_BYTES) {
          deps.onFailure?.("photo", "Photo object missing or exceeds size limit");
        } else {
          const contentType = resolvePhotoContentType(firstPhoto.contentType, loaded.contentType);
          const extension = contentType === "image/webp" ? "webp" : "jpg";
          const result = await deps.sendPhoto({
            photo: {
              bytes: loaded.bytes,
              contentType,
              filename: `report-${reportInput.number}.${extension}`,
            },
            captionHtml: caption.html,
            ...(caption.button ? { button: caption.button } : {}),
          });
          if ("skipped" in result) return "skipped";
          if (result.ok) return "photo";
          deps.onFailure?.("photo", formatTelegramError(result));
        }
      } catch (error) {
        deps.onFailure?.("photo", error instanceof Error ? error.message : String(error));
      }
    } else {
      deps.onFailure?.("photo", "Formatted caption exceeds Telegram caption limit");
    }
  }

  const fallback = formatNewReportTelegramMessage({ ...reportInput, photoAttached: false });
  const result = await deps.sendMessage(fallback);
  if ("skipped" in result) return "skipped";
  if (result.ok) return "message";
  deps.onFailure?.("message", formatTelegramError(result));
  return "failed";
}
