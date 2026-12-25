import { createFileRoute } from "@tanstack/react-router";
import { DirectoryPage } from "../components/directory";
import { MissingPage } from "../components/missing";
import { BudgetPage, ComparePage, GuideDetailPage, GuidesPage, ToolDetailPage } from "../components/pages";
import { SiteShell } from "../components/shell";
import { AccountPage, ExportPage, LegalPage, PricingPage, SubmitPage } from "../components/subpages";
import { loadGuideDoc } from "../lib/guides";
import {
  BILINGUAL_ONLY_LOCALES,
  buildMultilingualHeadLinks,
  stripLocalePrefix,
} from "../lib/i18n-prefix-seo";
import { getSyncMessages, loadMessages } from "../lib/i18n";

const PROD_ORIGIN = "https://fleetcormorant.windseed.app";

export interface CatchAllSearch {
  tools?: string;
  devices?: string;
  techs?: string;
  users?: string;
  cycle?: string;
}

export const Route = createFileRoute("/$")({
  validateSearch: (s: Record<string, unknown>): CatchAllSearch => ({
    ...(typeof s.tools === "string" ? { tools: s.tools } : {}),
    ...(typeof s.devices === "string" ? { devices: s.devices } : {}),
    ...(typeof s.techs === "string" ? { techs: s.techs } : {}),
    ...(typeof s.users === "string" ? { users: s.users } : {}),
    ...(typeof s.cycle === "string" ? { cycle: s.cycle } : {}),
  }),
  loader: async ({ params, context }) => {
    const raw = `/${params._splat || ""}`;
    const barePath = stripLocalePrefix(raw);
    const locale = context.getLocale();
    const messages = await loadMessages(locale);
    const guideDoc = barePath.startsWith("/guides/")
      ? await loadGuideDoc(barePath.slice("/guides/".length), locale)
      : null;
    return { locale, barePath, messages, guideDoc };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale || "en";
    const bare = loaderData?.barePath || "/";
    const m = loaderData?.messages || getSyncMessages("en");
    const isGuide = bare === "/guides" || bare.startsWith("/guides/");
    let title = m.metaTitle;
    let description = m.metaDesc;
    if (bare.startsWith("/compare")) {
      title = `${m.comparePageTitle} | ${m.brand}`;
      description = m.comparePageDesc;
    } else if (bare.startsWith("/budget")) {
      title = `${m.budgetPageTitle} | ${m.brand}`;
      description = m.budgetPageDesc;
    } else if (bare === "/guides") {
      title = `${m.guidesPageTitle} | ${m.brand}`;
      description = m.guidesPageDesc;
    } else if (bare.startsWith("/guides/")) {
      title = `${loaderData?.guideDoc?.title || m.guidesPageTitle} | ${m.brand}`;
      description = loaderData?.guideDoc?.subtitle || m.guidesPageDesc;
    } else if (bare === "/pricing") {
      title = `${m.pricingTitle} | ${m.brand}`;
      description = m.pricingDesc;
    } else if (bare === "/export") {
      title = `${m.exportTitle} | ${m.brand}`;
      description = m.exportDesc;
    } else if (bare === "/submit") {
      title = `${m.submitTitle} | ${m.brand}`;
      description = m.submitDesc;
    } else if (bare === "/account") {
      title = `${m.accountTitle} | ${m.brand}`;
      description = m.accountDesc;
    } else if (bare.startsWith("/tools/")) {
      const slug = bare.slice("/tools/".length);
      const nice = slug.split("-").map((w) => (w ? w[0].toUpperCase() + w.slice(1) : "")).join(" ");
      title = `${nice} Pricing & Alternatives | ${m.brand}`;
      description = `Verified 2026 pricing, minimum thresholds, and IT operations alternatives for ${nice}.`;
    }
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
      links: buildMultilingualHeadLinks(PROD_ORIGIN, bare, locale, isGuide ? BILINGUAL_ONLY_LOCALES : undefined),
    };
  },
  component: CatchAllPage,
});

function CatchAllPage() {
  const { locale, barePath, messages: m, guideDoc } = Route.useLoaderData();
  const search = Route.useSearch();
  const qs = new URLSearchParams();
  if (search.tools) qs.set("tools", search.tools);
  if (search.devices) qs.set("devices", search.devices);
  if (search.techs) qs.set("techs", search.techs);
  if (search.users) qs.set("users", search.users);
  if (search.cycle) qs.set("cycle", search.cycle);
  const searchStr = qs.toString() ? `?${qs.toString()}` : "";

  let content = <MissingPage locale={locale} m={m} />;
  if (barePath === "/") content = <DirectoryPage locale={locale} m={m} />;
  else if (barePath === "/compare") content = <ComparePage locale={locale} m={m} searchParams={search} />;
  else if (barePath.startsWith("/compare/")) content = <ComparePage locale={locale} m={m} pairSlug={barePath.slice("/compare/".length)} searchParams={search} />;
  else if (barePath === "/budget") content = <BudgetPage locale={locale} m={m} />;
  else if (barePath.startsWith("/budget/")) content = <BudgetPage locale={locale} m={m} scenarioSlug={barePath.slice("/budget/".length)} />;
  else if (barePath === "/guides") content = <GuidesPage locale={locale} m={m} />;
  else if (barePath.startsWith("/guides/")) content = <GuideDetailPage locale={locale} m={m} slug={barePath.slice("/guides/".length)} initialDoc={guideDoc} />;
  else if (barePath.startsWith("/tools/")) content = <ToolDetailPage locale={locale} m={m} slug={barePath.slice("/tools/".length)} />;
  else if (barePath === "/pricing") content = <PricingPage locale={locale} m={m} />;
  else if (barePath === "/export") content = <ExportPage locale={locale} m={m} />;
  else if (barePath === "/submit") content = <SubmitPage locale={locale} m={m} />;
  else if (barePath === "/account") content = <AccountPage locale={locale} m={m} />;
  else if (barePath === "/privacy") content = <LegalPage locale={locale} m={m} kind="privacy" />;
  else if (barePath === "/terms") content = <LegalPage locale={locale} m={m} kind="terms" />;
  else if (barePath === "/refund") content = <LegalPage locale={locale} m={m} kind="refund" />;
  else if (barePath === "/media-credits") content = <LegalPage locale={locale} m={m} kind="media-credits" />;

  return (
    <SiteShell locale={locale} barePath={barePath} searchStr={searchStr} m={m}>
      {content}
    </SiteShell>
  );
}
