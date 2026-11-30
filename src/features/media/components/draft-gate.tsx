"use client";

import { useEffect, useRef, useState, useTransition } from "react";

import { startDraft } from "../draft-actions";

/** Requests a signed draft token bound to this device on mount. */
export function DraftGate({
  scope,
  onDraft,
}: {
  scope: "report" | "pet" | "request";
  onDraft: (draft: { draftId: string; draftToken: string } | undefined) => void;
}) {
  const [error, setError] = useState<string>();
  const [, startTransition] = useTransition();
  const requested = useRef(false);

  useEffect(() => {
    if (requested.current) return;
    requested.current = true;
    startTransition(async () => {
      const result = await startDraft({ scope });
      if (result.ok) {
        setError(undefined);
        onDraft({ draftId: result.draftId, draftToken: result.draftToken });
      } else {
        setError(result.error);
        onDraft(undefined);
      }
    });
  }, [onDraft, scope]);

  if (!error) return null;

  return (
    <output aria-live="polite" className="report-error text-sm">
      {error}
    </output>
  );
}
