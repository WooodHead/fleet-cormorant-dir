import type { RateUnit } from "./catalog";
import type { Messages } from "./i18n/en";

export function formatCurrency(amount: number): string {
  if (!Number.isFinite(amount)) return "—";
  if (amount === 0) return "$0";
  if (amount < 10) return `$${amount.toFixed(2)}`;
  return `$${Math.round(amount).toLocaleString("en-US")}`;
}

export function formatUnitLabel(unit: RateUnit, m: Messages): string {
  switch (unit) {
    case "per_device": return m.unitPerDevice;
    case "per_tech": return m.unitPerTech;
    case "per_user": return m.unitPerUser;
    case "flat_tier": return m.unitFlatTier;
    case "open_source": return m.unitOpenSource;
  }
}

export function formatFleetScale(devices: number, techs: number, employees: number, locale: string): string {
  if (locale === "zh") return `${devices} 台设备 · ${techs} 名技师 · ${employees} 名员工`;
  if (locale === "zh-tw") return `${devices} 台裝置 · ${techs} 名技師 · ${employees} 名員工`;
  return `${devices} devices · ${techs} ${techs === 1 ? "tech" : "techs"} · ${employees} users`;
}
