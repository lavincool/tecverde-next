"use client";

import { CircleUserRound, ClipboardList, House, PawPrint, Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";

import { Brand } from "@/components/layout/brand";
import { navBack, navForward } from "@/lib/navigation";
import { common, nav } from "@/messages/es-MX";

import type { LucideIcon } from "lucide-react";
import type { Route } from "next";

type PublicNavLink = {
  href: Route;
  label: string;
  icon: LucideIcon;
  prefetch?: false;
  primary?: true;
  profile?: true;
};

const links: readonly PublicNavLink[] = [
  { href: "/", label: nav.home, icon: House },
  { href: "/reports/new", label: nav.report, icon: Plus, primary: true },
  { href: "/adopt", label: nav.adopt, icon: PawPrint },
  { href: "/reports/mine", label: nav.mine, icon: ClipboardList },
  { href: "/dashboard", label: nav.profile, icon: CircleUserRound, prefetch: false, profile: true },
];

function NavigationLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav className="public-nav" aria-label={nav.main}>
      <div className="nav-brand">
        <Brand />
        <span className="text-xs text-muted">{common.campus}</span>
      </div>
      {links.map(({ href, label, icon: Icon, prefetch, primary, profile }) => {
        const current =
          pathname !== null &&
          (pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)));

        return (
          <Link
            aria-current={current ? "page" : undefined}
            className="public-nav-link"
            data-primary={primary ? "true" : undefined}
            data-profile={profile ? "true" : undefined}
            href={href}
            key={href}
            prefetch={prefetch ?? null}
            transitionTypes={href === "/" ? navBack : navForward}
          >
            <span className="public-nav-icon">
              <Icon aria-hidden="true" size={19} strokeWidth={1.8} />
            </span>
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function ActivePublicNavigation() {
  const pathname = usePathname();
  return <NavigationLinks pathname={pathname} />;
}

const fallbackNav = <NavigationLinks pathname={null} />;

export function PublicNavigation() {
  return (
    <Suspense fallback={fallbackNav}>
      <ActivePublicNavigation />
    </Suspense>
  );
}
