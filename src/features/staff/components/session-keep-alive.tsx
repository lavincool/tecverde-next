"use client";

import { useEffect } from "react";

import { authClient } from "../auth-client";

const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000;

/**
 * Touches `/api/auth/get-session` from the client so Better Auth can slide both the stored
 * session expiration and the browser's `Set-Cookie` max-age once `updateAge` has elapsed.
 * Server Component renders cannot send `Set-Cookie` headers, so sliding refresh happens here.
 */
export function SessionKeepAlive() {
  useEffect(() => {
    let lastCheckedAt = 0;

    function refresh() {
      const now = Date.now();
      if (now - lastCheckedAt < CHECK_INTERVAL_MS) return;
      lastCheckedAt = now;
      void authClient.getSession().catch(() => {
        // Offline or transient network failures should not interrupt dashboard navigation.
      });
    }

    function onVisibilityChange() {
      if (document.visibilityState === "visible") refresh();
    }

    refresh();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return null;
}
