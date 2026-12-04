"use client";

import {
  BarChart3,
  CircleUserRound,
  FolderCog,
  Inbox,
  LayoutDashboard,
  PawPrint,
  Send,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Brand } from "@/components/layout/brand";

import type { Route } from "next";

const icons = {
  home: LayoutDashboard,
  reports: Inbox,
  adoption: PawPrint,
  metrics: BarChart3,
  telegram: Send,
  catalog: FolderCog,
  staff: Users,
  profile: CircleUserRound,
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
export function StaffNavigation({
  label,
  links,
  roleLabel,
}: {
  label: string;
  links: StaffNavigationLink[];
  roleLabel: string;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="staff-nav">
      <div className="nav-brand">
        <Brand />
        <span className="text-xs text-muted">{roleLabel}</span>
      </div>
      {links.map(({ href, label: text, icon }) => {
        const Icon = icons[icon];
        return (
          <Link
            aria-current={isCurrent(pathname, href) ? "page" : undefined}
            className="staff-nav-link"
            data-profile={icon === "profile" ? "true" : undefined}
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
