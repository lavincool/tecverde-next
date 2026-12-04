import { ArrowLeft, BarChart3, Inbox, PawPrint } from "lucide-react";
import Link from "next/link";

import { Brand } from "@/components/layout/brand";
import { StockImage } from "@/components/media/stock-image";
import { navBack } from "@/lib/navigation";
import { common, dashboard } from "@/messages/es-MX";

const aside = dashboard.login.aside;
const highlightIcons = [Inbox, PawPrint, BarChart3] as const;

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="auth-shell">
      <a href="#main-content" className="skip-link">
        {common.skipLink}
      </a>

      <div className="auth-aside-wrap">
        <aside aria-label={common.campus} className="auth-aside">
          <div aria-hidden="true" className="auth-aside-photo">
            <StockImage decorative eager photo="campus" sizes="45vw" />
          </div>
          <div aria-hidden="true" className="auth-aside-shade" />

          <div className="relative flex items-center justify-between gap-4">
            <Brand inverted />
            <span className="font-mono text-xs font-medium tracking-wide text-hero-accent">
              {common.campus}
            </span>
          </div>

          <div className="relative grid gap-5">
            <div className="grid gap-3">
              <p className="max-w-[16ch] text-3xl leading-[1.08] font-semibold tracking-tight xl:text-4xl">
                {aside.title}
              </p>
              <p className="max-w-md text-base leading-relaxed text-hero-muted">
                {aside.description}
              </p>
            </div>
            <ul aria-label={aside.highlightsLabel} className="auth-aside-highlights">
              {aside.highlights.map((item, index) => {
                const Icon = highlightIcons[index] ?? Inbox;
                return (
                  <li key={item}>
                    <Icon aria-hidden="true" size={17} strokeWidth={1.9} />
                    <span>{item}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </aside>
      </div>

      <div className="auth-stage">
        <header className="auth-topbar">
          <div className="lg:hidden">
            <Brand />
          </div>
          <Link className="auth-back-link ms-auto" href="/" transitionTypes={navBack}>
            <ArrowLeft aria-hidden="true" size={16} strokeWidth={1.9} />
            <span>{common.goHome}</span>
          </Link>
        </header>

        <main id="main-content" tabIndex={-1} className="auth-center">
          {children}
        </main>

        <footer className="auth-footer">
          <span>{common.footer.tagline}</span>
          <Link
            className="underline-offset-4 hover:text-foreground hover:underline"
            href="/privacy"
          >
            {common.footer.privacy}
          </Link>
        </footer>
      </div>
    </div>
  );
}
