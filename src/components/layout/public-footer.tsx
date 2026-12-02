import { LogIn, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { stockPhotos } from "@/lib/stock-photos";
import { common } from "@/messages/es-MX";
import { media } from "@/messages/es-MX/media";

const credits = Object.values(stockPhotos);

export function PublicFooter() {
  return (
    <footer className="public-footer">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className="text-sm text-muted">{common.footer.tagline}</p>
        <nav aria-label={common.footer.label} className="flex flex-wrap gap-x-5 gap-y-1">
          <Link className="footer-link" href="/privacy">
            <ShieldCheck aria-hidden="true" size={16} />
            {common.footer.privacy}
          </Link>
          <Link className="footer-link" href="/dashboard" prefetch={false}>
            <LogIn aria-hidden="true" size={16} />
            {common.footer.staff}
          </Link>
        </nav>
      </div>
      <details className="text-xs text-muted">
        <summary className="inline-flex min-h-6 cursor-pointer items-center underline-offset-4 hover:underline">
          {media.stock.creditsTitle}
        </summary>
        <div className="mt-2 grid max-w-prose gap-1 leading-relaxed">
          <p>{media.stock.creditsNote}</p>
          <ul className="credit-list">
            {credits.map((photo) => (
              <li key={photo.src}>
                <a className="underline underline-offset-2" href={photo.profile} rel="noreferrer">
                  {photo.author}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </details>
    </footer>
  );
}
