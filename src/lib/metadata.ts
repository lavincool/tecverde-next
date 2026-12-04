import { common, seo } from "@/messages/es-MX";

import type { Metadata } from "next";

/** Shared Open Graph fields; pages that set `openGraph` must spread this because Next replaces the whole object. */
export const baseOpenGraph = {
  type: "website",
  siteName: common.appName,
  locale: seo.locale,
} satisfies NonNullable<Metadata["openGraph"]>;
