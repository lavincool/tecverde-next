"use client";

import { Send } from "lucide-react";
import { useActionState, useCallback, useId, useState } from "react";

import { dashboard } from "@/messages/es-MX/dashboard";

import { sendTelegramBroadcast } from "../telegram-actions";
import { TELEGRAM_MESSAGE_MAX_LENGTH } from "../telegram-message";

import type { TelegramBroadcastState } from "../telegram-actions";
import type { ChangeEvent } from "react";

const copy = dashboard.telegram;

function Feedback({ state, pending }: { state: TelegramBroadcastState; pending: boolean }) {
  let message: string | undefined;
  if (pending) message = copy.sending;
  else if (state.error) message = state.error;
  else if (state.ok) message = copy.sent;
  return (
    <output
      aria-live="polite"
      className={state.error ? "report-error text-sm" : "text-sm text-muted"}
    >
      {message}
    </output>
  );
}

export function TelegramBroadcastForm({ configured }: { configured: boolean }) {
  const fieldId = useId();
  const hintId = `${fieldId}-hint`;
  const [message, setMessage] = useState("");
  const [silent, setSilent] = useState(false);

  const [state, action, pending] = useActionState(
    async (previous: TelegramBroadcastState, form: FormData) => {
      const next = await sendTelegramBroadcast(previous, form);
      if (next.ok) {
        setMessage("");
        setSilent(false);
      }
      return next;
    },
    {},
  );

  const handleMessageChange = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(event.currentTarget.value);
  }, []);

  const handleSilentChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setSilent(event.currentTarget.checked);
  }, []);

  const showCharacterCount = message.length >= TELEGRAM_MESSAGE_MAX_LENGTH * 0.8;
  const canSubmit = configured && !pending && message.trim().length > 0;

  return (
    <section aria-labelledby="telegram-compose" className="staff-panel">
      <h2 className="text-xl font-semibold" id="telegram-compose">
        {copy.composeTitle}
      </h2>
      {!configured && <p className="report-error text-sm">{copy.unconfigured}</p>}
      <form action={action} className="grid gap-4">
        <div className="grid gap-1.5">
          <label className="staff-field" htmlFor={fieldId}>
            {copy.messageLabel}
          </label>
          <textarea
            aria-describedby={hintId}
            aria-invalid={state.error ? true : undefined}
            className="staff-input min-h-32 resize-y"
            disabled={!configured || pending}
            id={fieldId}
            maxLength={TELEGRAM_MESSAGE_MAX_LENGTH}
            name="message"
            onChange={handleMessageChange}
            placeholder={copy.messagePlaceholder}
            required
            rows={5}
            value={message}
          />
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm text-muted">
            <p id={hintId}>{copy.messageHint}</p>
            {showCharacterCount && (
              <span className="font-mono text-xs">
                {copy.characterCount(message.length, TELEGRAM_MESSAGE_MAX_LENGTH)}
              </span>
            )}
          </div>
        </div>
        <label className="inline-flex min-h-8 items-center gap-2 text-sm">
          <input
            checked={silent}
            disabled={!configured || pending}
            name="silent"
            onChange={handleSilentChange}
            type="checkbox"
          />
          {copy.silentLabel}
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button className="button button--primary" disabled={!canSubmit} type="submit">
            <Send aria-hidden="true" size={16} strokeWidth={1.9} />
            {pending ? copy.sending : copy.send}
          </button>
          <Feedback pending={pending} state={state} />
        </div>
      </form>
    </section>
  );
}
