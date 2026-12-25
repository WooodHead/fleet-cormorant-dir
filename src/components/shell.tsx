import type { ReactNode } from "react";
import { FeedbackWidget } from "./feedback";
import type { Messages } from "../lib/i18n/en";
import {
  buildLocaleSwitchHref,
  LOCALE_DESCRIPTORS,
  localizePath,
  SUPPORTED_LOCALES,
  type SiteLocale,
} from "../lib/i18n-prefix-seo";

export function SiteShell({
  locale,
  barePath,
  searchStr = "",
  m,
  children,
}: {
  locale: SiteLocale;
  barePath: string;
  searchStr?: string;
  m: Messages;
  children: ReactNode;
}) {
  const currentPath = localizePath(barePath, locale);
  const navLinks: Array<{ href: string; label: string; key: string }> = [
    { href: "/", label: m.navCatalog, key: "/" },
    { href: "/compare", label: m.navCompare, key: "/compare" },
    { href: "/budget", label: m.navBudget, key: "/budget" },
    { href: "/guides", label: m.navGuides, key: "/guides" },
    { href: "/pricing", label: m.navPricing, key: "/pricing" },
    { href: "/export", label: m.navExport, key: "/export" },
    { href: "/submit", label: m.navSubmit, key: "/submit" },
  ];

  return (
    <div className="fc-shell">
      <a className="fc-skip" href="#main-content">{m.skipToContent}</a>
      <header className="fc-topbar">
        <div className="fc-topbar-inner">
          <a className="fc-brand" href={localizePath("/", locale)}>
            <span className="fc-monogram" aria-hidden="true">FC</span>
            <span>{m.brand}</span>
          </a>
          <nav className="fc-nav" aria-label="Primary">
            {navLinks.map((lnk) => {
              const active = barePath === lnk.key || (lnk.key !== "/" && barePath.startsWith(`${lnk.key}/`));
              return (
                <a
                  key={lnk.key}
                  href={localizePath(lnk.href, locale)}
                  aria-current={active ? "page" : undefined}
                >
                  {lnk.label}
                </a>
              );
            })}
          </nav>
          <div className="fc-topbar-actions">
            <label
              htmlFor="fc-lang-switch"
              style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}
            >
              Language
            </label>
            <select
              id="fc-lang-switch"
              className="fc-locale-select"
              value={locale}
              onChange={(e) => {
                const nextLoc = e.target.value as SiteLocale;
                const href = buildLocaleSwitchHref(currentPath, searchStr, nextLoc);
                window.location.href = href;
              }}
            >
              {SUPPORTED_LOCALES.map((loc) => (
                <option key={loc} value={loc}>
                  {LOCALE_DESCRIPTORS[loc].nativeLabel}
                </option>
              ))}
            </select>
            <a className="fc-account-link" href={localizePath("/account", locale)}>
              {m.navAccount}
            </a>
          </div>
        </div>
      </header>

      <div id="main-content" style={{ flex: 1 }}>
        {children}
      </div>

      <footer className="fc-footer">
        <div className="fc-footer-inner">
          <div>
            <a className="fc-brand" href={localizePath("/", locale)} style={{ color: "var(--fc-ink)" }}>
              <span className="fc-monogram" aria-hidden="true">FC</span>
              <span>{m.brand}</span>
            </a>
            <p className="fc-footer-note">{m.footerNotice}</p>
          </div>
          <div>
            <h4>{m.footerDirectory}</h4>
            <ul>
              <li><a href={localizePath("/", locale)}>{m.navCatalog}</a></li>
              <li><a href={localizePath("/compare", locale)}>{m.navCompare}</a></li>
              <li><a href={localizePath("/budget", locale)}>{m.navBudget}</a></li>
              <li><a href={localizePath("/guides", locale)}>{m.navGuides}</a></li>
            </ul>
          </div>
          <div>
            <h4>{m.footerResources}</h4>
            <ul>
              <li><a href={localizePath("/pricing", locale)}>{m.navPricing}</a></li>
              <li><a href={localizePath("/export", locale)}>{m.navExport}</a></li>
              <li><a href={localizePath("/submit", locale)}>{m.navSubmit}</a></li>
              <li><a href={localizePath("/account", locale)}>{m.navAccount}</a></li>
            </ul>
          </div>
          <div>
            <h4>{m.footerLegal}</h4>
            <ul>
              <li><a href={localizePath("/privacy", locale)}>{m.linkPrivacy}</a></li>
              <li><a href={localizePath("/terms", locale)}>{m.linkTerms}</a></li>
              <li><a href={localizePath("/refund", locale)}>{m.linkRefund}</a></li>
              <li><a href={localizePath("/media-credits", locale)}>{m.linkMediaCredits}</a></li>
            </ul>
          </div>
        </div>
      </footer>
      <FeedbackWidget m={m} locale={locale} />
    </div>
  );
}
