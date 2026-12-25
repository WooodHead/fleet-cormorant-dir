import type { SiteLocale } from "./i18n-prefix-seo";

export interface GuideDoc {
  slug: string;
  title: string;
  subtitle?: string;
  publishedDate: string;
  disclaimer?: string;
  sections: Array<{
    heading: string;
    paragraphs?: string[];
    bullets?: string[];
    table?: { headers: string[]; rows: string[][] };
  }>;
  faqs?: Array<{ q: string; a: string }>;
  sources?: Array<{ label: string; url: string }>;
}

const guideLoaders: Record<string, () => Promise<GuideDoc>> = {
  "mdm-and-rmm-per-device-vs-per-tech-pricing-2026:en": () =>
    import("../data/guides/mdm-and-rmm-per-device-vs-per-tech-pricing-2026.en.json").then((m) => m.default as GuideDoc),
  "mdm-and-rmm-per-device-vs-per-tech-pricing-2026:zh": () =>
    import("../data/guides/mdm-and-rmm-per-device-vs-per-tech-pricing-2026.zh.json").then((m) => m.default as GuideDoc),
  "remote-desktop-and-support-software-budget-2026:en": () =>
    import("../data/guides/remote-desktop-and-support-software-budget-2026.en.json").then((m) => m.default as GuideDoc),
  "remote-desktop-and-support-software-budget-2026:zh": () =>
    import("../data/guides/remote-desktop-and-support-software-budget-2026.zh.json").then((m) => m.default as GuideDoc),
  "zero-trust-ztna-and-team-password-tco-2026:en": () =>
    import("../data/guides/zero-trust-ztna-and-team-password-tco-2026.en.json").then((m) => m.default as GuideDoc),
  "zero-trust-ztna-and-team-password-tco-2026:zh": () =>
    import("../data/guides/zero-trust-ztna-and-team-password-tco-2026.zh.json").then((m) => m.default as GuideDoc),
  "open-source-mdm-rmm-remote-and-vault-guide-2026:en": () =>
    import("../data/guides/open-source-mdm-rmm-remote-and-vault-guide-2026.en.json").then((m) => m.default as GuideDoc),
  "open-source-mdm-rmm-remote-and-vault-guide-2026:zh": () =>
    import("../data/guides/open-source-mdm-rmm-remote-and-vault-guide-2026.zh.json").then((m) => m.default as GuideDoc),
};

export async function loadGuideDoc(slug: string, locale: SiteLocale): Promise<GuideDoc | null> {
  const isZh = locale === "zh" || locale === "zh-tw";
  const loader = guideLoaders[`${slug}:${isZh ? "zh" : "en"}`] || guideLoaders[`${slug}:en`];
  if (!loader) return null;
  try {
    return await loader();
  } catch {
    return null;
  }
}
