"use client";

import {
  BarChart3,
  FolderCog,
  Inbox,
  LayoutDashboard,
  PawPrint,
  Send,
  Settings,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import type { Route } from "next";

const icons = {
  home: LayoutDashboard,
  reports: Inbox,
  adoption: PawPrint,
  metrics: BarChart3,
  telegram: Send,
  catalog: FolderCog,
  staff: Users,
  settings: Settings,
} as const;

export type StaffNavigationLink = { href: Route; label: string; icon: keyof typeof icons };

function isCurrent(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Staff sections; a bottom bar that scrolls sideways on phones and a sidebar on desktop. The
 * dashboard layout already renders inside a Suspense boundary, so reading the path is safe.
 */
export function StaffNavigation({ label, links }: { label: string; links: StaffNavigationLink[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="staff-nav">
      {links.map(({ href, label: text, icon }) => {
        const Icon = icons[icon];
        return (
          <Link
            aria-current={isCurrent(pathname, href) ? "page" : undefined}
            className="staff-nav-link"
            href={href}
            key={href}
          >
            <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
            <span>{text}</span>
          </Link>
        );
      })}
    </nav>
  );
}
