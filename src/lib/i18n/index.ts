import { useEffect, useState } from "react";
import type { SiteLocale } from "../i18n-prefix-seo";
import { en, type Messages } from "./en";
import { zh } from "./zh";

const cache: Partial<Record<SiteLocale, Messages>> = { en, zh };

const loaders: Partial<Record<SiteLocale, () => Promise<Messages>>> = {
  "zh-tw": () => import("./zh-tw").then((m) => m.zhTw),
  es: () => import("./es").then((m) => m.es),
  de: () => import("./de").then((m) => m.de),
  fr: () => import("./fr").then((m) => m.fr),
  ja: () => import("./ja").then((m) => m.ja),
  ko: () => import("./ko").then((m) => m.ko),
  pt: () => import("./pt").then((m) => m.pt),
  it: () => import("./it").then((m) => m.it),
  nl: () => import("./nl").then((m) => m.nl),
  ru: () => import("./ru").then((m) => m.ru),
  pl: () => import("./pl").then((m) => m.pl),
  tr: () => import("./tr").then((m) => m.tr),
  vi: () => import("./vi").then((m) => m.vi),
  id: () => import("./id").then((m) => m.id),
};

export function getSyncMessages(locale: SiteLocale): Messages {
  return cache[locale] || en;
}

export async function loadMessages(locale: SiteLocale): Promise<Messages> {
  if (cache[locale]) return cache[locale]!;
  const fn = loaders[locale];
  if (!fn) return en;
  try {
    const loaded = await fn();
    cache[locale] = loaded;
    return loaded;
  } catch {
    return en;
  }
}

export function useMessages(locale: SiteLocale): Messages {
  const [msgs, setMsgs] = useState<Messages>(() => getSyncMessages(locale));
  useEffect(() => {
    let alive = true;
    const sync = cache[locale];
    if (sync) {
      setMsgs(sync);
      return;
    }
    loadMessages(locale).then((loaded) => {
      if (alive) setMsgs(loaded);
    });
    return () => { alive = false; };
  }, [locale]);
  return msgs;
}

export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}
