import { useRouterState } from "@tanstack/react-router";
import { extractLocaleFromPathname, localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import { getSyncMessages } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";

export function MissingPage({ locale, m }: { locale?: SiteLocale; m?: Messages }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const loc = locale || extractLocaleFromPathname(pathname);
  const msgs = m || getSyncMessages(loc);

  return (
    <main className="fc-main" style={{ paddingTop: 72, maxWidth: 640 }}>
      <div className="fc-panel">
        <h1 style={{ fontSize: 28, marginBottom: 12 }}>{msgs.notFoundTitle}</h1>
        <p style={{ color: "var(--fc-ink-muted)", marginBottom: 20 }}>{msgs.notFoundBody}</p>
        <a className="fc-btn fc-btn-primary" href={localizePath("/", loc)}>
          {msgs.notFoundBack}
        </a>
      </div>
    </main>
  );
}
