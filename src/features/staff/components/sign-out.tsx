"use client";

import { LogOut } from "lucide-react";
import { useState } from "react";

import { dashboard } from "@/messages/es-MX/dashboard";

import { authClient } from "../auth-client";

export function SignOut() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  async function signOut() {
    setPending(true);
    setError(undefined);
    try {
      const { error: signOutError } = await authClient.signOut();
      if (!signOutError) {
        window.location.replace("/login");
        return;
      }
      setError(dashboard.login.unavailable);
      setPending(false);
    } catch {
      setError(dashboard.login.unavailable);
      setPending(false);
    }
  }

  return (
    <div className="grid justify-items-start gap-1">
      <button
        type="button"
        className="button button--secondary"
        disabled={pending}
        onClick={signOut}
      >
        <LogOut aria-hidden="true" size={16} />
        {pending ? dashboard.settings.signingOut : dashboard.nav.exit}
      </button>
      <output className="text-sm text-muted empty:hidden">{error}</output>
    </div>
  );
}
