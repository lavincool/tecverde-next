import { PublicFooter } from "@/components/layout/public-footer";
import { PublicNavigation } from "@/components/layout/public-navigation";
import { common } from "@/messages/es-MX";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a href="#main-content" className="skip-link">
        {common.skipLink}
      </a>
      <div className="public-shell">
        <PublicNavigation />
        <div className="public-column">
          <main id="main-content" tabIndex={-1} className="public-content">
            {children}
          </main>
          <PublicFooter />
        </div>
      </div>
    </>
  );
}
