export type TelegramConfig = {
  botToken: string;
  reportsChatId: string;
};

export type TelegramButton = {
  label: string;
  url: string;
};

export type TelegramMessageInput = {
  chatId: string;
  html: string;
  button?: TelegramButton;
  disableNotification?: boolean;
};

export type TelegramPhotoAttachment = {
  bytes: Uint8Array;
  contentType: string;
  filename: string;
};

export type TelegramPhotoInput = {
  chatId: string;
  photo: TelegramPhotoAttachment;
  captionHtml: string;
  button?: TelegramButton;
  disableNotification?: boolean;
};

export type TelegramSendResult =
  | { ok: true; messageId?: number }
  | { ok: false; status?: number; description: string };

type Environment = Readonly<Record<string, string | undefined>>;
type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

const TELEGRAM_API_BASE = "https://api.telegram.org";
const REQUEST_TIMEOUT_MS = 8_000;
const PHOTO_REQUEST_TIMEOUT_MS = 15_000;

/** Reads Telegram credentials from env. Returns undefined when either variable is unset. */
export function readTelegramConfig(
  environment: Environment = process.env,
): TelegramConfig | undefined {
  const botToken = environment.TELEGRAM_BOT_TOKEN?.trim();
  const reportsChatId = environment.TELEGRAM_REPORTS_CHAT_ID?.trim();
  if (!botToken || !reportsChatId) return undefined;
  return { botToken, reportsChatId };
}

/** Escapes dynamic text for Telegram's HTML parse mode. */
export function escapeTelegramHtml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

/**
 * Telegram rejects localhost and non-HTTPS URLs inside inline keyboard buttons (`BUTTON_URL_INVALID`).
 * Only attach an inline button when the URL uses HTTPS on a public hostname.
 */
export function isTelegramButtonUrl(candidate: string): boolean {
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (!host || host === "localhost" || host.endsWith(".localhost") || host === "127.0.0.1") {
      return false;
    }
    return host.includes(".");
  } catch {
    return false;
  }
}

function buildReplyMarkup(button?: TelegramButton) {
  if (!button || !isTelegramButtonUrl(button.url)) return undefined;
  return {
    inline_keyboard: [[{ text: button.label, url: button.url }]],
  };
}

export function buildTelegramPayload(message: TelegramMessageInput) {
  const replyMarkup = buildReplyMarkup(message.button);
  return {
    chat_id: message.chatId,
    text: message.html,
    parse_mode: "HTML" as const,
    link_preview_options: { is_disabled: true },
    ...(message.disableNotification ? { disable_notification: true } : {}),
    ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
  };
}

/** Builds multipart form data for Telegram's sendPhoto endpoint with HTML caption and optional button. */
export function buildTelegramPhotoFormData(message: TelegramPhotoInput): FormData {
  const form = new FormData();
  const bytes = new Uint8Array(message.photo.bytes);
  form.set("chat_id", message.chatId);
  form.set("photo", new Blob([bytes], { type: message.photo.contentType }), message.photo.filename);
  form.set("caption", message.captionHtml);
  form.set("parse_mode", "HTML");
  if (message.disableNotification) {
    form.set("disable_notification", "true");
  }
  const replyMarkup = buildReplyMarkup(message.button);
  if (replyMarkup) {
    form.set("reply_markup", JSON.stringify(replyMarkup));
  }
  return form;
}

function sanitizeError(error: unknown, botToken: string): string {
  const raw = error instanceof Error ? error.message : String(error);
  return raw.replaceAll(botToken, "[redacted]");
}

async function parseTelegramResponse(response: Response): Promise<TelegramSendResult> {
  if (response.ok) {
    let messageId: number | undefined;
    try {
      const body: unknown = await response.json();
      if (typeof body === "object" && body !== null) {
        if ("ok" in body && body.ok === false) {
          const description =
            "description" in body && typeof body.description === "string" && body.description.trim()
              ? body.description.trim()
              : "Request failed";
          return { ok: false, status: response.status, description };
        }
        if (
          "result" in body &&
          typeof body.result === "object" &&
          body.result !== null &&
          "message_id" in body.result &&
          typeof body.result.message_id === "number"
        ) {
          messageId = body.result.message_id;
        }
      }
    } catch {
      // Ignore empty or non-JSON success bodies.
    }
    return messageId === undefined ? { ok: true } : { ok: true, messageId };
  }

  let description = response.statusText || "Request failed";
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "description" in body &&
      typeof body.description === "string" &&
      body.description.trim()
    ) {
      description = body.description.trim();
    }
  } catch {
    // Ignore non-JSON error bodies from upstream proxies.
  }
  return { ok: false, status: response.status, description };
}

/** Sends an HTML message through the Telegram Bot API without leaking the bot token on failure. */
export async function postTelegramMessage(
  botToken: string,
  message: TelegramMessageInput,
  fetchImpl: FetchLike = fetch,
): Promise<TelegramSendResult> {
  try {
    const response = await fetchImpl(`${TELEGRAM_API_BASE}/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildTelegramPayload(message)),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    return await parseTelegramResponse(response);
  } catch (error) {
    return { ok: false, description: sanitizeError(error, botToken) };
  }
}

/** Sends a photo with an HTML caption through the Telegram Bot API without leaking the bot token. */
export async function postTelegramPhoto(
  botToken: string,
  message: TelegramPhotoInput,
  fetchImpl: FetchLike = fetch,
): Promise<TelegramSendResult> {
  try {
    const response = await fetchImpl(`${TELEGRAM_API_BASE}/bot${botToken}/sendPhoto`, {
      method: "POST",
      body: buildTelegramPhotoFormData(message),
      signal: AbortSignal.timeout(PHOTO_REQUEST_TIMEOUT_MS),
    });
    return await parseTelegramResponse(response);
  } catch (error) {
    return { ok: false, description: sanitizeError(error, botToken) };
  }
}
