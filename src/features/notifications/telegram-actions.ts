"use server";

import { revalidatePath } from "next/cache";

import { formText } from "@/lib/form-text";
import { dashboard } from "@/messages/es-MX/dashboard";
import { requireStaff, StaffAccessError } from "@/server/auth/guards";
import { db } from "@/server/db";
import { getRateLimiter } from "@/server/security/rate-limit";
import { isTelegramConfigured, sendReportsTelegramMessage } from "@/server/telegram/send";

import { TELEGRAM_MESSAGE_MAX_LENGTH } from "./telegram-message";
import { deliverTelegramBroadcast, TelegramBroadcastError } from "./telegram-repository";

export type TelegramBroadcastState = { ok?: true; error?: string };

const copy = dashboard.telegram;

function failure(error: unknown): TelegramBroadcastState {
  if (error instanceof StaffAccessError) {
    return {
      error: error.status === 401 ? dashboard.staff.signInAgain : dashboard.staff.forbidden,
    };
  }
  if (error instanceof TelegramBroadcastError) {
    if (error.detail) {
      console.error("[telegram] admin broadcast failed", error.detail);
    }
    if (error.reason === "too_long") {
      return { error: copy.failures.too_long(TELEGRAM_MESSAGE_MAX_LENGTH) };
    }
    return { error: copy.failures[error.reason] };
  }
  console.error(
    "[telegram] unexpected broadcast error",
    error instanceof Error ? error.message : error,
  );
  return { error: dashboard.login.unavailable };
}

export async function sendTelegramBroadcast(
  _: TelegramBroadcastState,
  form: FormData,
): Promise<TelegramBroadcastState> {
  try {
    const actor = await requireStaff({ telegram: ["send"] });
    await deliverTelegramBroadcast(
      {
        database: db,
        rateLimiter: getRateLimiter(),
        configured: isTelegramConfigured(),
        send: sendReportsTelegramMessage,
      },
      {
        message: formText(form, "message"),
        silent: form.get("silent") === "on",
      },
      actor.id,
    );
    revalidatePath("/dashboard/telegram");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}
