import { describe, expect, test } from "bun:test";

import {
  buildTelegramPayload,
  escapeTelegramHtml,
  isTelegramButtonUrl,
  postTelegramMessage,
  readTelegramConfig,
} from "@/server/telegram/client";

import { formatNewReportTelegramMessage } from "./telegram-message";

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
});
