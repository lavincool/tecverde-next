import "server-only";

import { requireStaff } from "@/server/auth/guards";
import { db } from "@/server/db";
import { isTelegramConfigured } from "@/server/telegram/send";

import { listRecentTelegramBroadcasts } from "./telegram-repository";

export async function getTelegramBroadcastOverview() {
  await requireStaff({ telegram: ["send"] });
  const history = await listRecentTelegramBroadcasts(db);
  return {
    configured: isTelegramConfigured(),
    history,
  };
}
