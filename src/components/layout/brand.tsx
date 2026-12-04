import { Leaf } from "lucide-react";
import Link from "next/link";

import { common } from "@/messages/es-MX";

export function Brand({ inverted = false }: { inverted?: boolean } = {}) {
  return (
    <Link
      href="/"
      className={
        inverted
          ? "inline-flex min-h-11 items-center gap-2.5 rounded-full font-semibold tracking-tight text-[oklch(0.98_0_0)]"
          : "inline-flex min-h-11 items-center gap-2.5 rounded-full font-semibold tracking-tight"
      }
    >
      <span
        className={
          inverted
            ? "grid size-8 place-items-center rounded-full bg-hero-accent text-[oklch(0.17_0_0)]"
            : "grid size-8 place-items-center rounded-full bg-accent text-accent-foreground"
        }
      >
        <Leaf aria-hidden="true" size={17} strokeWidth={2.1} />
      </span>
      <span>{common.appName}</span>
    </Link>
  );
}
