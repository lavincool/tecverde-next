import { and, desc, eq } from "drizzle-orm";

import { user } from "@/server/db/schema/auth";
import { auditLog } from "@/server/db/schema/staff";

import {
  formatTelegramBroadcastMessage,
  normalizeTelegramBroadcastText,
  TELEGRAM_MESSAGE_MAX_LENGTH,
  telegramBroadcastSchema,
} from "./telegram-message";

import type { connectDatabase } from "@/server/db/connection";
import type { RateLimiter } from "@/server/security/rate-limit";
import type { TelegramSendResult } from "@/server/telegram/client";

type Database = ReturnType<typeof connectDatabase>;

export const TELEGRAM_AUDIT_ACTION = "telegram.send_message";
export const TELEGRAM_AUDIT_ENTITY_TYPE = "telegram";
export const TELEGRAM_AUDIT_ENTITY_ID = "reports_group";
export const TELEGRAM_HISTORY_LIMIT = 20;
export const TELEGRAM_BROADCAST_LIMIT = 10;
export const TELEGRAM_BROADCAST_WINDOW_SECONDS = 300;

export type TelegramBroadcastFailureReason =
  | "empty"
  | "too_long"
  | "unconfigured"
  | "rate_limited"
  | "send_failed";

export class TelegramBroadcastError extends Error {
  constructor(
    readonly reason: TelegramBroadcastFailureReason,
    readonly detail?: string,
  ) {
    super(reason);
  }
}

export type TelegramBroadcastRecord = {
  id: string;
  message: string;
  silent: boolean;
  actorName: string | null;
  createdAt: Date;
};

export async function recordTelegramBroadcast(
  database: Database,
  input: {
    actorId: string;
    message: string;
    silent: boolean;
    messageId?: number;
  },
) {
  await database.insert(auditLog).values({
    actorUserId: input.actorId,
    action: TELEGRAM_AUDIT_ACTION,
    entityType: TELEGRAM_AUDIT_ENTITY_TYPE,
    entityId: TELEGRAM_AUDIT_ENTITY_ID,
    metadata: {
      message: input.message,
      silent: input.silent,
      ...(input.messageId === undefined ? {} : { messageId: input.messageId }),
    },
  });
}

export async function listRecentTelegramBroadcasts(
  database: Database,
  limit = TELEGRAM_HISTORY_LIMIT,
): Promise<TelegramBroadcastRecord[]> {
  const rows = await database
    .select({
      id: auditLog.id,
      metadata: auditLog.metadata,
      actorName: user.name,
      createdAt: auditLog.createdAt,
    })
    .from(auditLog)
    .leftJoin(user, eq(user.id, auditLog.actorUserId))
    .where(
      and(
        eq(auditLog.entityType, TELEGRAM_AUDIT_ENTITY_TYPE),
        eq(auditLog.entityId, TELEGRAM_AUDIT_ENTITY_ID),
        eq(auditLog.action, TELEGRAM_AUDIT_ACTION),
      ),
    )
    .orderBy(desc(auditLog.createdAt), desc(auditLog.id))
    .limit(limit);

  return rows.flatMap((row) => {
    const message = typeof row.metadata?.message === "string" ? row.metadata.message : "";
    if (!message) return [];
    return [
      {
        id: row.id,
        message,
        silent: row.metadata?.silent === true,
        actorName: row.actorName,
        createdAt: row.createdAt,
      },
    ];
  });
}

/**
 * Validates, rate-limits, delivers and audits an admin broadcast sent as the Telegram bot.
 */
export async function deliverTelegramBroadcast(
  deps: {
    database: Database;
    rateLimiter: RateLimiter;
    configured: boolean;
    send: (input: {
      html: string;
      disableNotification?: boolean;
    }) => Promise<TelegramSendResult | { ok: true; skipped: true }>;
  },
  raw: { message: string; silent: boolean },
  actorId: string,
): Promise<{ messageId?: number }> {
  const normalized = normalizeTelegramBroadcastText(raw.message);
  if (normalized.length === 0) throw new TelegramBroadcastError("empty");
  if (normalized.length > TELEGRAM_MESSAGE_MAX_LENGTH) {
    throw new TelegramBroadcastError("too_long");
  }
  const parsed = telegramBroadcastSchema.parse({ message: normalized, silent: raw.silent });
  if (!deps.configured) throw new TelegramBroadcastError("unconfigured");

  const limit = await deps.rateLimiter.consume(
    `tecverde:telegram:${actorId}`,
    TELEGRAM_BROADCAST_LIMIT,
    TELEGRAM_BROADCAST_WINDOW_SECONDS,
  );
  if (!limit.allowed) throw new TelegramBroadcastError("rate_limited");

  const result = await deps.send(formatTelegramBroadcastMessage(parsed));
  if ("skipped" in result) throw new TelegramBroadcastError("unconfigured");
  if (!result.ok) {
    const detail = result.status ? `${result.status}: ${result.description}` : result.description;
    if (result.status === 429) throw new TelegramBroadcastError("rate_limited", detail);
    throw new TelegramBroadcastError("send_failed", detail);
  }

  try {
    await recordTelegramBroadcast(deps.database, {
      actorId,
      message: parsed.message,
      silent: parsed.silent,
      ...(result.messageId === undefined ? {} : { messageId: result.messageId }),
    });
  } catch (error) {
    console.error(
      "[telegram] failed to record broadcast audit entry",
      error instanceof Error ? error.message : error,
    );
  }

  return result.messageId === undefined ? {} : { messageId: result.messageId };
}
