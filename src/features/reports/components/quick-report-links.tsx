import { AirVent, Droplets, LayoutGrid, Toilet, Trash2 } from "lucide-react";
import Link from "next/link";

import { navForward } from "@/lib/navigation";
import { common } from "@/messages/es-MX/common";
import { reports } from "@/messages/es-MX/reports";

import { reportTopicKeys } from "../topics";

import type { ReportTopicKey } from "../topics";
import type { LucideIcon } from "lucide-react";
import type { Route } from "next";

const topicIcons = {
  restroom: Toilet,
  trash: Trash2,
  water: Droplets,
  air: AirVent,
} as const satisfies Record<ReportTopicKey, LucideIcon>;

type Tile = { key: string; href: Route; label: string; hint: string; icon: LucideIcon };

const tiles: Tile[] = [
  ...reportTopicKeys.map((topic) => ({
    key: topic,
    href: `/reports/new?topic=${topic}` as Route,
    label: reports.topics[topic].label,
    hint: reports.topics[topic].hint,
    icon: topicIcons[topic],
  })),
  {
    key: "other",
    href: "/reports/new",
    label: common.home.quickOther.label,
    hint: common.home.quickOther.hint,
    icon: LayoutGrid,
  },
];

/** One-tap entry points into the report form, narrowed to the most common campus problems. */
export function QuickReportLinks() {
  return (
    <ul className="quick-report-grid">
      {tiles.map(({ key, href, label, hint, icon: Icon }) => (
        <li key={key}>
          <Link
            className="quick-report-tile"
            data-wide={key === "other" ? true : undefined}
            href={href}
            transitionTypes={navForward}
          >
            <span aria-hidden="true" className="quick-report-icon">
              <Icon size={22} strokeWidth={1.8} />
            </span>
            <span className="grid gap-0.5">
              <span className="leading-tight font-semibold">{label}</span>
              <span className="text-sm leading-snug text-muted">{hint}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
