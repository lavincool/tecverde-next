import "server-only";

import { postTelegramMessage, readTelegramConfig } from "./client";

import type { TelegramButton, TelegramSendResult } from "./client";

export function isTelegramConfigured(): boolean {
  return readTelegramConfig() !== undefined;
}

/** Sends a Telegram message to the configured reports group. Skips silently when unconfigured. */
export async function sendReportsTelegramMessage(input: {
  html: string;
  button?: TelegramButton;
  disableNotification?: boolean;
}): Promise<TelegramSendResult | { ok: true; skipped: true }> {
  const config = readTelegramConfig();
  if (!config) return { ok: true, skipped: true };
  return postTelegramMessage(config.botToken, {
    chatId: config.reportsChatId,
    html: input.html,
    ...(input.button ? { button: input.button } : {}),
    ...(input.disableNotification ? { disableNotification: true } : {}),
  });
}
