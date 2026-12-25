import { createFileRoute } from "@tanstack/react-router";
import { DirectoryPage } from "../components/directory";
import { SiteShell } from "../components/shell";
import { buildMultilingualHeadLinks } from "../lib/i18n-prefix-seo";
import { getSyncMessages, loadMessages } from "../lib/i18n";

const PROD_ORIGIN = "https://fleetcormorant.windseed.app";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const locale = context.getLocale();
    const messages = await loadMessages(locale);
    return { locale, messages };
  },
  head: ({ loaderData }) => {
    const locale = loaderData?.locale || "en";
    const m = loaderData?.messages || getSyncMessages("en");
    return {
      meta: [
        { title: m.metaTitle },
        { name: "description", content: m.metaDesc },
        { property: "og:title", content: m.metaTitle },
        { property: "og:description", content: m.metaDesc },
      ],
      links: buildMultilingualHeadLinks(PROD_ORIGIN, "/", locale),
    };
  },
  component: IndexPage,
});

function IndexPage() {
  const { locale, messages } = Route.useLoaderData();
  return (
    <SiteShell locale={locale} barePath="/" m={messages}>
      <DirectoryPage locale={locale} m={messages} />
    </SiteShell>
  );
}
