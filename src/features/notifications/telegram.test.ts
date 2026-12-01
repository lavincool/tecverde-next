import { describe, expect, test } from "bun:test";
import { v7 as uuidv7 } from "uuid";

import { hasStaffPermission } from "@/server/auth/permissions";
import { connectDatabase } from "@/server/db/connection";
import { auditLog, user } from "@/server/db/schema";
import { createRateLimiter } from "@/server/security/rate-limit";
import {
  buildTelegramPayload,
  escapeTelegramHtml,
  isTelegramButtonUrl,
  postTelegramMessage,
  readTelegramConfig,
} from "@/server/telegram/client";

import { migrateDatabase } from "../../../scripts/db-migrate";
import {
  formatNewReportTelegramMessage,
  formatTelegramBroadcastMessage,
  TELEGRAM_MESSAGE_MAX_LENGTH,
} from "./telegram-message";
import {
  deliverTelegramBroadcast,
  listRecentTelegramBroadcasts,
  TELEGRAM_AUDIT_ACTION,
  TELEGRAM_BROADCAST_LIMIT,
  TelegramBroadcastError,
} from "./telegram-repository";

describe("telegram config and helpers", () => {
  test("reads config only when both variables are non-empty", () => {
    expect(readTelegramConfig({})).toBeUndefined();
    expect(readTelegramConfig({ TELEGRAM_BOT_TOKEN: "123:abc" })).toBeUndefined();
    expect(readTelegramConfig({ TELEGRAM_REPORTS_CHAT_ID: "-100123" })).toBeUndefined();
    expect(
      readTelegramConfig({ TELEGRAM_BOT_TOKEN: "  ", TELEGRAM_REPORTS_CHAT_ID: "-100123" }),
    ).toBeUndefined();
    expect(
      readTelegramConfig({
        TELEGRAM_BOT_TOKEN: " 123:abc ",
        TELEGRAM_REPORTS_CHAT_ID: " -100123 ",
      }),
    ).toEqual({ botToken: "123:abc", reportsChatId: "-100123" });
  });

  test("escapes html entities for telegram parse mode", () => {
    expect(escapeTelegramHtml("Baño <norte> & lavabo > 2")).toBe(
      "Baño &lt;norte&gt; &amp; lavabo &gt; 2",
    );
  });

  test("allows inline buttons only for public https urls", () => {
    expect(isTelegramButtonUrl("https://tecverde.lat/dashboard/reports/1")).toBe(true);
    expect(isTelegramButtonUrl("http://localhost:3000/dashboard/reports/1")).toBe(false);
    expect(isTelegramButtonUrl("https://localhost:3000/dashboard/reports/1")).toBe(false);
    expect(isTelegramButtonUrl("http://tecverde.lat/dashboard/reports/1")).toBe(false);
    expect(isTelegramButtonUrl("not-a-url")).toBe(false);
  });
});

describe("telegram new report formatting", () => {
  test("formats spanish html with inline button on https origins and escapes user input", () => {
    const formatted = formatNewReportTelegramMessage({
      reportId: "rep-1",
      number: 42,
      category: "Fuga de agua",
      building: "Edificio A",
      locationReference: "Baño <planta baja> & pasillo",
      description: "Llave rota > fuga constante.",
      priority: "urgent",
      photoCount: 2,
      origin: "https://tecverde.lat",
    });

    expect(formatted.button).toEqual({
      label: "Abrir reporte",
      url: "https://tecverde.lat/dashboard/reports/rep-1",
    });
    expect(formatted.html).toContain("<b>Nuevo reporte #42</b>");
    expect(formatted.html).toContain("<b>Categoría:</b> Fuga de agua");
    expect(formatted.html).toContain("<b>Prioridad:</b> Urgente");
    expect(formatted.html).toContain(
      "<b>Ubicación:</b> Edificio A · Baño &lt;planta baja&gt; &amp; pasillo",
    );
    expect(formatted.html).toContain("<b>Fotos:</b> 2 fotos adjuntas");
    expect(formatted.html).toContain("Llave rota &gt; fuga constante.");
    expect(formatted.html).not.toContain("<b>Enlace:</b>");
  });

  test("falls back to plain link without inline button on localhost and handles 0 or 1 photo", () => {
    const withoutPhotos = formatNewReportTelegramMessage({
      reportId: "rep-2",
      number: 7,
      category: "Botes llenos",
      building: "Biblioteca",
      locationReference: "Entrada",
      description: "Bote lleno.",
      priority: "normal",
      photoCount: 0,
      origin: "http://localhost:3000",
    });

    expect(withoutPhotos.button).toBeUndefined();
    expect(withoutPhotos.html).not.toContain("<b>Fotos:</b>");
    expect(withoutPhotos.html).toContain(
      "<b>Enlace:</b> http://localhost:3000/dashboard/reports/rep-2",
    );

    const onePhoto = formatNewReportTelegramMessage({
      reportId: "rep-3",
      number: 8,
      category: "Botes llenos",
      building: "Biblioteca",
      locationReference: "Entrada",
      description: "Bote lleno.",
      priority: "low",
      photoCount: 1,
      origin: "http://localhost:3000",
    });

    expect(onePhoto.html).toContain("<b>Fotos:</b> 1 foto adjunta");
  });
});

describe("telegram bot api delivery", () => {
  test("posts expected json payload to telegram sendMessage", async () => {
    let calledUrl = "";
    let calledBody = "";
    const fakeFetch = (url: string, init?: RequestInit) => {
      calledUrl = url;
      calledBody = typeof init?.body === "string" ? init.body : "";
      return Promise.resolve(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    };

    const result = await postTelegramMessage(
      "999:secret-token",
      {
        chatId: "-100123456",
        html: "<b>Nuevo reporte #1</b>",
        button: { label: "Abrir reporte", url: "https://tecverde.lat/dashboard/reports/1" },
      },
      fakeFetch,
    );

    expect(result).toEqual({ ok: true });
    expect(calledUrl).toBe("https://api.telegram.org/bot999:secret-token/sendMessage");
    expect(JSON.parse(calledBody)).toEqual(
      buildTelegramPayload({
        chatId: "-100123456",
        html: "<b>Nuevo reporte #1</b>",
        button: { label: "Abrir reporte", url: "https://tecverde.lat/dashboard/reports/1" },
      }),
    );
  });

  test("returns telegram api error details without throwing", async () => {
    const result = await postTelegramMessage(
      "999:secret-token",
      { chatId: "-100123456", html: "Hola" },
      () =>
        Promise.resolve(
          new Response(JSON.stringify({ ok: false, description: "Bad Request: chat not found" }), {
            status: 400,
          }),
        ),
    );

    expect(result).toEqual({
      ok: false,
      status: 400,
      description: "Bad Request: chat not found",
    });
  });

  test("redacts the bot token when network errors include the request url", async () => {
    const token = "999:super-secret-token";
    const fakeFetch = () =>
      Promise.reject(
        new Error(`fetch failed for https://api.telegram.org/bot${token}/sendMessage`),
      );

    const result = await postTelegramMessage(
      token,
      { chatId: "-100123456", html: "Hola" },
      fakeFetch,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.description).not.toContain(token);
      expect(result.description).toContain("[redacted]");
    }
  });

  test("extracts messageId on success and includes disable_notification when silent", async () => {
    let calledBody = "";
    const result = await postTelegramMessage(
      "999:secret-token",
      { chatId: "-100123456", html: "Aviso general", disableNotification: true },
      (_url, init) => {
        calledBody = typeof init?.body === "string" ? init.body : "";
        return Promise.resolve(
          new Response(JSON.stringify({ ok: true, result: { message_id: 77 } }), { status: 200 }),
        );
      },
    );

    expect(result).toEqual({ ok: true, messageId: 77 });
    expect(JSON.parse(calledBody)).toMatchObject({
      chat_id: "-100123456",
      text: "Aviso general",
      disable_notification: true,
    });
  });

  test("treats ok:false in a 200 response body as a delivery error", async () => {
    const result = await postTelegramMessage(
      "999:secret-token",
      {
        chatId: "-100123456",
        html: "Hola",
      },
      () =>
        Promise.resolve(
          new Response(JSON.stringify({ ok: false, description: "Forbidden: bot was kicked" }), {
            status: 200,
          }),
        ),
    );

    expect(result).toEqual({
      ok: false,
      status: 200,
      description: "Forbidden: bot was kicked",
    });
  });
});

async function withDatabase(run: (database: ReturnType<typeof connectDatabase>) => Promise<void>) {
  const database = connectDatabase({ url: "file::memory:" });
  try {
    await migrateDatabase(database);
    await run(database);
  } finally {
    database.$client.close();
  }
}

async function insertAdmin(database: ReturnType<typeof connectDatabase>, name = "Administradora") {
  const id = uuidv7();
  const now = new Date();
  await database.insert(user).values({
    id,
    name,
    email: `${id}@example.test`,
    emailVerified: true,
    role: "admin",
    createdAt: now,
    updatedAt: now,
  });
  return id;
}

describe("telegram admin broadcast", () => {
  test("grants telegram send permission exclusively to administrators", () => {
    expect(hasStaffPermission("admin", { telegram: ["send"] })).toBe(true);
    expect(hasStaffPermission("maintenance", { telegram: ["send"] })).toBe(false);
    expect(hasStaffPermission("moderator", { telegram: ["send"] })).toBe(false);
  });

  test("formats admin message verbatim as bot text with escaped html and optional silence", () => {
    expect(
      formatTelegramBroadcastMessage({
        message: "  Aviso <importante> & seguimiento\r\nSegunda línea  ",
        silent: false,
      }),
    ).toEqual({
      html: "Aviso &lt;importante&gt; &amp; seguimiento\nSegunda línea",
    });

    expect(
      formatTelegramBroadcastMessage({
        message: "Mantenimiento nocturno",
        silent: true,
      }),
    ).toEqual({
      html: "Mantenimiento nocturno",
      disableNotification: true,
    });
  });

  test("validates message bounds and configuration before consuming rate limits", async () => {
    await withDatabase(async (database) => {
      const actorId = await insertAdmin(database);
      const rateLimiter = createRateLimiter();
      let sendCalls = 0;
      const send = () => {
        sendCalls += 1;
        return Promise.resolve({ ok: true as const, messageId: 1 });
      };

      const emptyError = await deliverTelegramBroadcast(
        { database, rateLimiter, configured: true, send },
        { message: "   \r\n  ", silent: false },
        actorId,
      ).catch((error: unknown) => error);
      expect(emptyError).toBeInstanceOf(TelegramBroadcastError);
      expect(emptyError).toHaveProperty("reason", "empty");

      const tooLongError = await deliverTelegramBroadcast(
        { database, rateLimiter, configured: true, send },
        { message: "a".repeat(TELEGRAM_MESSAGE_MAX_LENGTH + 1), silent: false },
        actorId,
      ).catch((error: unknown) => error);
      expect(tooLongError).toBeInstanceOf(TelegramBroadcastError);
      expect(tooLongError).toHaveProperty("reason", "too_long");

      const unconfiguredError = await deliverTelegramBroadcast(
        { database, rateLimiter, configured: false, send },
        { message: "Hola grupo", silent: false },
        actorId,
      ).catch((error: unknown) => error);
      expect(unconfiguredError).toBeInstanceOf(TelegramBroadcastError);
      expect(unconfiguredError).toHaveProperty("reason", "unconfigured");

      expect(sendCalls).toBe(0);
      expect(await database.select().from(auditLog)).toHaveLength(0);
    });
  });

  test("delivers as bot, records audit history, and enforces rate limits and upstream errors", async () => {
    await withDatabase(async (database) => {
      const actorId = await insertAdmin(database, "Ana Admin");
      const rateLimiter = createRateLimiter();
      const delivered: { html: string; disableNotification?: boolean }[] = [];

      const outcome = await deliverTelegramBroadcast(
        {
          database,
          rateLimiter,
          configured: true,
          send: (payload) => {
            delivered.push(payload);
            return Promise.resolve({ ok: true as const, messageId: 501 });
          },
        },
        { message: "Corte de agua en edificio B <14:00>\r\nGracias.", silent: true },
        actorId,
      );

      expect(outcome).toEqual({ messageId: 501 });
      expect(delivered).toEqual([
        {
          html: "Corte de agua en edificio B &lt;14:00&gt;\nGracias.",
          disableNotification: true,
        },
      ]);

      const history = await listRecentTelegramBroadcasts(database);
      expect(history).toHaveLength(1);
      expect(history[0]).toMatchObject({
        message: "Corte de agua en edificio B <14:00>\nGracias.",
        silent: true,
        actorName: "Ana Admin",
      });

      const [audit] = await database.select().from(auditLog);
      expect(audit?.action).toBe(TELEGRAM_AUDIT_ACTION);
      expect(audit?.metadata).toEqual({
        message: "Corte de agua en edificio B <14:00>\nGracias.",
        silent: true,
        messageId: 501,
      });

      const failed = await deliverTelegramBroadcast(
        {
          database,
          rateLimiter,
          configured: true,
          send: () =>
            Promise.resolve({ ok: false as const, status: 500, description: "Upstream error" }),
        },
        { message: "Fallo esperado", silent: false },
        actorId,
      ).catch((error: unknown) => error);
      expect(failed).toBeInstanceOf(TelegramBroadcastError);
      expect(failed).toHaveProperty("reason", "send_failed");
      expect(await listRecentTelegramBroadcasts(database)).toHaveLength(1);

      const upstreamRateLimited = await deliverTelegramBroadcast(
        {
          database,
          rateLimiter,
          configured: true,
          send: () =>
            Promise.resolve({ ok: false as const, status: 429, description: "Too Many Requests" }),
        },
        { message: "Límite Telegram", silent: false },
        actorId,
      ).catch((error: unknown) => error);
      expect(upstreamRateLimited).toBeInstanceOf(TelegramBroadcastError);
      expect(upstreamRateLimited).toHaveProperty("reason", "rate_limited");

      const strictLimiter = createRateLimiter();
      await Promise.all(
        Array.from({ length: TELEGRAM_BROADCAST_LIMIT }, (_, index) =>
          deliverTelegramBroadcast(
            {
              database,
              rateLimiter: strictLimiter,
              configured: true,
              send: () => Promise.resolve({ ok: true as const }),
            },
            { message: `Mensaje ${index + 1}`, silent: false },
            actorId,
          ),
        ),
      );
      const rateLimited = await deliverTelegramBroadcast(
        {
          database,
          rateLimiter: strictLimiter,
          configured: true,
          send: () => Promise.resolve({ ok: true as const }),
        },
        { message: "Excede límite", silent: false },
        actorId,
      ).catch((error: unknown) => error);
      expect(rateLimited).toBeInstanceOf(TelegramBroadcastError);
      expect(rateLimited).toHaveProperty("reason", "rate_limited");
    });
  });
});
