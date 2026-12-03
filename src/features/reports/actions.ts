"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";

import { consumeDraftForDevice, DraftError, readDraftForDevice } from "@/features/media/drafts";
import { verifiedDraftMedia } from "@/features/media/uploads";
import { notifyNewReport, sendReportConfirmation } from "@/features/notifications/report-updates";
import { formText } from "@/lib/form-text";
import { errors } from "@/messages/es-MX/errors";
import { reports } from "@/messages/es-MX/reports";
import { db } from "@/server/db";
import {
  ensureDeviceHash,
  getAppOrigin,
  getRequestIpHash,
  requireHashSecret,
} from "@/server/security/device";
import { getRateLimiter } from "@/server/security/rate-limit";
import { publicSubmissionsEnabled } from "@/server/security/submissions";

import { createReportRecord, ReportMutationError } from "./mutations";
import { createReportInputSchema, reportFieldNames } from "./schema";

import type { ReportFieldName } from "./schema";

export type CreateReportActionState = {
  ok?: true;
  error?: string;
  draftExpired?: true;
  fieldErrors?: Partial<Record<ReportFieldName, string>>;
  values?: Partial<Record<ReportFieldName, string>>;
  report?: {
    id: string;
    number: number;
    trackingToken: string;
    trackingUrl: string;
    confirmationEmailSent: boolean;
  };
};

const REPORT_RATE_WINDOW_SECONDS = 600;
const REPORT_DEVICE_LIMIT = 5;
const REPORT_IP_LIMIT = 10;

function isReportFieldName(value: unknown): value is ReportFieldName {
  return typeof value === "string" && reportFieldNames.some((field) => field === value);
}

export async function createReport(
  _: CreateReportActionState,
  form: FormData,
): Promise<CreateReportActionState> {
  const raw: Record<ReportFieldName, string> = {
    categoryId: formText(form, "categoryId"),
    buildingId: formText(form, "buildingId"),
    locationReference: formText(form, "locationReference"),
    description: formText(form, "description"),
    reporterName: formText(form, "reporterName"),
    reporterEmail: formText(form, "reporterEmail"),
  };

  if (!publicSubmissionsEnabled()) {
    return { error: errors.submissions.disabled, values: raw };
  }
  const draftToken = formText(form, "draftToken");

  const parsed = createReportInputSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<ReportFieldName, string>> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (isReportFieldName(field) && !fieldErrors[field]) {
        fieldErrors[field] = reports.form.fieldErrors[field];
      }
    }
    return {
      error: reports.form.invalidForm,
      fieldErrors,
      values: raw,
    };
  }

  try {
    const secret = requireHashSecret();
    const draft = await readDraftForDevice("report", draftToken);
    const [deviceHash, ipHash] = await Promise.all([ensureDeviceHash(), getRequestIpHash()]);

    const limiter = getRateLimiter();
    const [deviceLimit, ipLimit] = await Promise.all([
      limiter.consume(
        `tecverde:report:device:${deviceHash}`,
        REPORT_DEVICE_LIMIT,
        REPORT_RATE_WINDOW_SECONDS,
      ),
      limiter.consume(`tecverde:report:ip:${ipHash}`, REPORT_IP_LIMIT, REPORT_RATE_WINDOW_SECONDS),
    ]);
    if (!deviceLimit.allowed || !ipLimit.allowed) {
      throw new ReportMutationError("rate_limited");
    }
    await consumeDraftForDevice("report", draftToken);
    const mediaIds = await verifiedDraftMedia({
      draftId: draft.draftId,
      kind: "report_before",
      ids: form.getAll("mediaIds").filter((value) => typeof value === "string"),
    });

    const created = await createReportRecord(
      db,
      { ...parsed.data, deviceHash, ipHash, id: draft.draftId, mediaIds },
      secret,
    );
    const origin = await getAppOrigin();
    const trackingUrl = new URL(`/reports/track/${created.trackingToken}`, origin).href;
    after(() => notifyNewReport(created.id, origin));
    const reporterEmail = parsed.data.reporterEmail;
    if (reporterEmail) {
      after(() =>
        sendReportConfirmation({
          reportId: created.id,
          number: created.number,
          email: reporterEmail,
          trackingUrl,
          origin,
        }),
      );
    }

    revalidatePath("/reports/mine");

    return {
      ok: true,
      report: {
        id: created.id,
        number: created.number,
        trackingToken: created.trackingToken,
        trackingUrl,
        confirmationEmailSent: Boolean(reporterEmail),
      },
    };
  } catch (error) {
    if (error instanceof DraftError) {
      return { error: errors.submissions[error.reason], values: raw, draftExpired: true };
    }
    if (error instanceof ReportMutationError) {
      return {
        error: reports.form.failures[error.reason],
        values: raw,
      };
    }
    return {
      error: reports.form.unavailable,
      values: raw,
    };
  }
}
