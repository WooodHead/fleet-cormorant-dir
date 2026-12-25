import rawCatalog from "../data/catalog.json";

export type CategorySlug =
  | "mdm-uem"
  | "rmm-patching"
  | "remote-support"
  | "zero-trust-access"
  | "password-managers";

export type PricingModel = "commercial" | "freemium" | "oss" | "quote";

export type RateUnit =
  | "per_device"
  | "per_tech"
  | "per_user"
  | "flat_tier"
  | "open_source";

export interface RateBand {
  upTo: number;
  annualMonthly: number;
  monthlyRate: number;
}

export interface RateCard {
  unit: RateUnit;
  planName: string;
  annualMonthly: number;
  monthlyRate: number;
  minDevices?: number;
  minUsers?: number;
  freeUpTo?: number;
  freeTier?: boolean;
  bands?: RateBand[];
  note: string;
  sourceUrl: string;
  verifiedDate: string;
}

export interface CatalogItem {
  slug: string;
  name: string;
  url: string;
  pricingUrl: string;
  cat: CategorySlug;
  desc: string;
  model: PricingModel;
  rate?: RateCard;
  repo?: string;
  stars?: number;
  license?: string;
  pushedAt?: string;
}

export interface FleetInputs {
  devices: number;
  techs: number;
  employees: number;
  cycle: "annual" | "monthly";
}

export const DEFAULT_INPUTS: FleetInputs = {
  devices: 50,
  techs: 3,
  employees: 50,
  cycle: "annual",
};

export const CATEGORIES: Array<{ slug: CategorySlug; en: string; zh: string }> = [
  { slug: "mdm-uem", en: "MDM / UEM", zh: "终端设备管理" },
  { slug: "rmm-patching", en: "RMM & Patching", zh: "远程运维与补丁" },
  { slug: "remote-support", en: "Remote Support", zh: "远程桌面支持" },
  { slug: "zero-trust-access", en: "Zero-Trust Access", zh: "零信任接入" },
  { slug: "password-managers", en: "Team Passwords", zh: "团队密码管理" },
];

export const items: CatalogItem[] = (rawCatalog as { items: CatalogItem[] }).items;
export const bySlug = new Map<string, CatalogItem>(items.map((x) => [x.slug, x]));
export const pricedItems = items.filter((x) => Boolean(x.rate));
export const commercialItems = items.filter((x) => x.model !== "oss" && Boolean(x.rate));
export const ossItems = items.filter((x) => x.model === "oss");

export function safeExternalHref(url: string | undefined): string {
  if (!url) return "#";
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "#";
  } catch {
    return "#";
  }
}

export function estimateMonthlyCost(item: CatalogItem, inputs: FleetInputs): number | null {
  const r = item.rate;
  if (!r) return null;
  if (r.unit === "open_source") return 0;
  const pick = (b: { annualMonthly: number; monthlyRate: number }) =>
    inputs.cycle === "annual" ? b.annualMonthly : b.monthlyRate;

  if (r.unit === "per_device") {
    const billable = r.freeUpTo ? Math.max(0, inputs.devices - r.freeUpTo) : inputs.devices;
    const qty = billable > 0 ? Math.max(billable, r.minDevices || 1) : 0;
    return Math.round(qty * pick(r) * 100) / 100;
  }
  if (r.unit === "per_tech") {
    const qty = Math.max(inputs.techs, r.minUsers || 1);
    return Math.round(qty * pick(r) * 100) / 100;
  }
  if (r.unit === "per_user") {
    const billable = r.freeUpTo ? Math.max(0, inputs.employees - r.freeUpTo) : inputs.employees;
    const qty = billable > 0 ? Math.max(billable, r.minUsers || 1) : 0;
    return Math.round(qty * pick(r) * 100) / 100;
  }
  if (r.unit === "flat_tier") {
    const bands = r.bands || [];
    if (bands.length) {
      const matched = bands.find((b) => inputs.devices <= b.upTo) || bands[bands.length - 1];
      return Math.round(pick(matched) * 100) / 100;
    }
    return Math.round(pick(r) * 100) / 100;
  }
  return pick(r);
}

export function computeMedianMonthly(list: CatalogItem[], inputs: FleetInputs): {
  median: number;
  lowest: { name: string; cost: number } | null;
} {
  const vals = list
    .filter((x) => x.model !== "oss" && x.rate)
    .map((x) => ({ name: x.name, cost: estimateMonthlyCost(x, inputs) }))
    .filter((x): x is { name: string; cost: number } => x.cost !== null && x.cost > 0)
    .sort((a, b) => a.cost - b.cost);
  if (!vals.length) return { median: 0, lowest: null };
  const mid = Math.floor(vals.length / 2);
  const median = vals.length % 2 === 1 ? vals[mid].cost : (vals[mid - 1].cost + vals[mid].cost) / 2;
  return { median: Math.round(median), lowest: vals[0] };
}

export function categoryCounts(): Record<CategorySlug, number> {
  const out: Record<CategorySlug, number> = {
    "mdm-uem": 0,
    "rmm-patching": 0,
    "remote-support": 0,
    "zero-trust-access": 0,
    "password-managers": 0,
  };
  for (const it of items) out[it.cat] = (out[it.cat] || 0) + 1;
  return out;
}
