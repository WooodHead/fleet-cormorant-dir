import { useEffect, useMemo, useState } from "react";
import {
  CATEGORIES,
  categoryCounts,
  commercialItems,
  computeMedianMonthly,
  DEFAULT_INPUTS,
  estimateMonthlyCost,
  items,
  ossItems,
  safeExternalHref,
  type CatalogItem,
  type CategorySlug,
  type FleetInputs,
  type PricingModel,
} from "../lib/catalog";
import { localizePath, type SiteLocale } from "../lib/i18n-prefix-seo";
import { interpolate } from "../lib/i18n";
import type { Messages } from "../lib/i18n/en";
import { formatCurrency, formatUnitLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

interface DiscoveryItem {
  slug: string;
  name: string;
  website: string;
  githubUrl: string;
  description: string;
  topic: string;
  stars: number;
  license: string;
  sourceUpdatedAt: string;
}

const PRESET_KEY = "fc_fleet_inputs_v1";

export function DirectoryPage({ locale, m }: { locale: SiteLocale; m: Messages }) {

  const [inputs, setInputs] = useState<FleetInputs>(DEFAULT_INPUTS);
  const [activeCat, setActiveCat] = useState<CategorySlug | "all">("all");
  const [modelFilter, setModelFilter] = useState<PricingModel | "all">("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "low" | "high" | "stars" | "name">("featured");
  const [view, setView] = useState<"cards" | "table">("cards");
  const [visible, setVisible] = useState(24);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [presetSaved, setPresetSaved] = useState(false);
  const [discovery, setDiscovery] = useState<DiscoveryItem[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PRESET_KEY);
      if (raw) {
        const p = JSON.parse(raw) as Partial<FleetInputs>;
        setInputs({
          devices: Number(p.devices) > 0 ? Math.min(50000, Math.round(Number(p.devices))) : DEFAULT_INPUTS.devices,
          techs: Number(p.techs) > 0 ? Math.min(500, Math.round(Number(p.techs))) : DEFAULT_INPUTS.techs,
          employees: Number(p.employees) > 0 ? Math.min(50000, Math.round(Number(p.employees))) : DEFAULT_INPUTS.employees,
          cycle: p.cycle === "monthly" ? "monthly" : "annual",
        });
      }
    } catch {
      // ignore storage errors
    }
    trackEvent("directory_visit", { locale });
    fetch("/api/discovery/items")
      .then((r) => (r.ok ? r.json() : null))
      .then((raw) => {
        const d = raw as { items?: DiscoveryItem[] } | null;
        if (d?.items) setDiscovery(d.items);
      })
      .catch(() => {});
  }, [locale]);

  const counts = useMemo(() => categoryCounts(), []);

  const catLabels: Record<CategorySlug, string> = {
    "mdm-uem": m.catMdm,
    "rmm-patching": m.catRmm,
    "remote-support": m.catRemote,
    "zero-trust-access": m.catZtna,
    "password-managers": m.catPassword,
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((it) => {
      if (activeCat !== "all" && it.cat !== activeCat) return false;
      if (modelFilter !== "all" && it.model !== modelFilter) return false;
      if (q) {
        const hay = `${it.name} ${it.slug} ${it.desc} ${it.license || ""} ${it.rate?.planName || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    const out = [...list];
    out.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "stars") return (b.stars || 0) - (a.stars || 0);
      if (sortBy === "low") {
        const ca = estimateMonthlyCost(a, inputs) ?? Number.POSITIVE_INFINITY;
        const cb = estimateMonthlyCost(b, inputs) ?? Number.POSITIVE_INFINITY;
        return ca - cb;
      }
      if (sortBy === "high") {
        const ca = estimateMonthlyCost(a, inputs) ?? -1;
        const cb = estimateMonthlyCost(b, inputs) ?? -1;
        return cb - ca;
      }
      // featured: priced commercial first, then OSS by stars, then quote
      const ra = a.model !== "oss" && a.rate ? 0 : a.model === "oss" ? 1 : 2;
      const rb = b.model !== "oss" && b.rate ? 0 : b.model === "oss" ? 1 : 2;
      if (ra !== rb) return ra - rb;
      if (ra === 1) return (b.stars || 0) - (a.stars || 0);
      return a.name.localeCompare(b.name);
    });
    return out;
  }, [activeCat, modelFilter, search, sortBy, inputs]);

  const stats = useMemo(
    () => computeMedianMonthly(filtered.length ? filtered : items, inputs),
    [filtered, inputs],
  );

  function toggleCompare(slug: string) {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 4) return prev;
      trackEvent("compare_added", { slug });
      return [...prev, slug];
    });
  }

  function savePreset() {
    try {
      localStorage.setItem(PRESET_KEY, JSON.stringify(inputs));
      setPresetSaved(true);
      trackEvent("budget_saved", { devices: inputs.devices, techs: inputs.techs });
      setTimeout(() => setPresetSaved(false), 1800);
    } catch {
      // ignore
    }
  }

  function openCompare() {
    if (!compareSlugs.length) return;
    trackEvent("compare_opened", { count: compareSlugs.length });
    const qs = `?tools=${encodeURIComponent(compareSlugs.join(","))}&devices=${inputs.devices}&techs=${inputs.techs}&users=${inputs.employees}&cycle=${inputs.cycle}`;
    window.location.href = `${localizePath("/compare", locale)}${qs}`;
  }

  const shown = filtered.slice(0, visible);

  return (
    <main className="fc-main">
      <section className="fc-hero">
        <span className="fc-eyebrow">{m.heroEyebrow}</span>
        <h1>
          {m.heroTitle} <span className="fc-hero-accent">{m.heroTitleAccent}</span>
        </h1>
        <p className="fc-hero-sub">{m.heroSubtitle}</p>
        <p className="fc-hero-note">
          {locale === "zh"
            ? `${items.length} 款工具 · ${commercialItems.length} 份美元价目 · ${ossItems.length} 个活跃开源 · ${m.heroDisclaimer}`
            : locale === "zh-tw"
              ? `${items.length} 款工具 · ${commercialItems.length} 份美元價目 · ${ossItems.length} 個活躍開源 · ${m.heroDisclaimer}`
              : `${items.length} tools · ${commercialItems.length} USD rate cards · ${ossItems.length} active OSS · ${m.heroDisclaimer}`}
        </p>

        <div className="fc-pills" role="group" aria-label={m.catAll}>
          <button
            type="button"
            className="fc-pill"
            aria-pressed={activeCat === "all"}
            onClick={() => { setActiveCat("all"); setVisible(24); }}
          >
            {m.catAll} <span className="fc-pill-count">{items.length}</span>
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.slug}
              type="button"
              className="fc-pill"
              aria-pressed={activeCat === c.slug}
              onClick={() => { setActiveCat(c.slug); setVisible(24); }}
            >
              {catLabels[c.slug]} <span className="fc-pill-count">{counts[c.slug]}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="fc-fleet-bar" aria-label="Fleet sizing calculator">
        <div className="fc-field">
          <label htmlFor="fc-devices">{m.fleetDevices}</label>
          <input
            id="fc-devices"
            className="fc-input fc-input-num"
            type="number"
            min={1}
            max={50000}
            value={inputs.devices}
            onChange={(e) => setInputs((p) => ({ ...p, devices: Math.max(1, Math.min(50000, Number(e.target.value) || 1)) }))}
          />
        </div>
        <div className="fc-field">
          <label htmlFor="fc-techs">{m.fleetTechs}</label>
          <input
            id="fc-techs"
            className="fc-input fc-input-num"
            type="number"
            min={1}
            max={500}
            value={inputs.techs}
            onChange={(e) => setInputs((p) => ({ ...p, techs: Math.max(1, Math.min(500, Number(e.target.value) || 1)) }))}
          />
        </div>
        <div className="fc-field">
          <label htmlFor="fc-employees">{m.fleetEmployees}</label>
          <input
            id="fc-employees"
            className="fc-input fc-input-num"
            type="number"
            min={1}
            max={50000}
            value={inputs.employees}
            onChange={(e) => setInputs((p) => ({ ...p, employees: Math.max(1, Math.min(50000, Number(e.target.value) || 1)) }))}
          />
        </div>
        <div className="fc-field">
          <label>{m.fleetCycle}</label>
          <div className="fc-seg" role="group" aria-label={m.fleetCycle}>
            <button type="button" aria-pressed={inputs.cycle === "annual"} onClick={() => setInputs((p) => ({ ...p, cycle: "annual" }))}>
              {m.cycleAnnual}
            </button>
            <button type="button" aria-pressed={inputs.cycle === "monthly"} onClick={() => setInputs((p) => ({ ...p, cycle: "monthly" }))}>
              {m.cycleMonthly}
            </button>
          </div>
        </div>
        <div className="fc-fleet-save-wrap" style={{ display: "flex", gap: 6 }}>
          <button type="button" className="fc-btn" onClick={savePreset}>
            {presetSaved ? m.presetSaved : m.savePreset}
          </button>
        </div>
        <div className="fc-readout">
          <span className="fc-readout-label">{m.metricMedian}</span>
          <span className="fc-readout-val">{stats.median ? formatCurrency(stats.median) : "—"}</span>
          <span className="fc-readout-sub">{m.metricPriced}: {commercialItems.length}</span>
        </div>
        <div className="fc-readout">
          <span className="fc-readout-label">{m.metricLowest}</span>
          <span className="fc-readout-val">{stats.lowest ? formatCurrency(stats.lowest.cost) : "—"}</span>
          <span className="fc-readout-sub">{stats.lowest?.name || "—"}</span>
        </div>
      </section>

      <div className="fc-toolbar">
        <div className="fc-toolbar-left">
          <input
            type="search"
            className="fc-input fc-search"
            placeholder={m.searchPlaceholder}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setVisible(24);
              if (e.target.value.length === 3) trackEvent("search_used", { q: e.target.value });
            }}
          />
          <select
            className="fc-select"
            style={{ width: "auto", minWidth: 150 }}
            aria-label={m.filterAllModels}
            value={modelFilter}
            onChange={(e) => { setModelFilter(e.target.value as PricingModel | "all"); setVisible(24); }}
          >
            <option value="all">{m.filterAllModels}</option>
            <option value="commercial">{m.filterCommercial}</option>
            <option value="freemium">{m.filterFreemium}</option>
            <option value="oss">{m.filterOss}</option>
            <option value="quote">{m.filterQuote}</option>
          </select>
          <select
            className="fc-select"
            style={{ width: "auto", minWidth: 160 }}
            aria-label="Sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          >
            <option value="featured">{m.sortRecommended}</option>
            <option value="low">{m.sortLowest}</option>
            <option value="high">{m.sortHighest}</option>
            <option value="stars">{m.sortStars}</option>
            <option value="name">{m.sortName}</option>
          </select>
        </div>
        <div className="fc-toolbar-right">
          <span className="fc-count">{interpolate(m.showingCount, { count: filtered.length })}</span>
          <div className="fc-seg" role="group" aria-label="View mode">
            <button type="button" aria-pressed={view === "cards"} onClick={() => setView("cards")}>{m.viewCards}</button>
            <button type="button" aria-pressed={view === "table"} onClick={() => setView("table")}>{m.viewTable}</button>
          </div>
        </div>
      </div>

      {!shown.length ? (
        <div className="fc-empty">
          <h2 style={{ fontSize: 20, marginBottom: 8 }}>{m.emptyTitle}</h2>
          <p style={{ color: "var(--fc-ink-muted)", marginBottom: 18 }}>{m.emptyBody}</p>
          <button
            type="button"
            className="fc-btn fc-btn-primary"
            onClick={() => { setSearch(""); setActiveCat("all"); setModelFilter("all"); }}
          >
            {m.clearSearch}
          </button>
        </div>
      ) : view === "cards" ? (
        <div className="fc-grid">
          {shown.map((it) => (
            <ToolCard
              key={it.slug}
              item={it}
              inputs={inputs}
              catLabel={catLabels[it.cat]}
              locale={locale}
              m={m}
              compared={compareSlugs.includes(it.slug)}
              onCompare={() => toggleCompare(it.slug)}
            />
          ))}
        </div>
      ) : (
        <div className="fc-table-wrap">
          <table className="fc-table">
            <thead>
              <tr>
                <th>{m.tableTool}</th>
                <th>{m.tableCategory}</th>
                <th>{m.tableModel}</th>
                <th>{m.tableUnit}</th>
                <th>{m.tableEstMonthly}</th>
                <th>{m.tableEstAnnual}</th>
                <th>{m.tableDetails}</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((it) => {
                const mo = estimateMonthlyCost(it, inputs);
                return (
                  <tr key={it.slug}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <img className="fc-logo" src={`/media/logos/${it.slug}.png`} alt="" loading="eager" decoding="async" />
                        <a href={localizePath(`/tools/${it.slug}`, locale)} style={{ fontWeight: 600, color: "var(--fc-ink)" }}>{it.name}</a>
                      </div>
                    </td>
                    <td>{catLabels[it.cat]}</td>
                    <td>{it.model === "oss" ? m.badgeOss : it.model === "freemium" ? m.badgeFreemium : it.model === "commercial" ? m.badgeCommercial : m.badgeQuote}</td>
                    <td className="fc-mono">{it.rate ? formatUnitLabel(it.rate.unit, m) : "—"}</td>
                    <td className="fc-mono" style={{ fontWeight: 600 }}>{mo === null ? m.quoteOnly : formatCurrency(mo)}</td>
                    <td className="fc-mono">{mo === null ? "—" : formatCurrency(mo * 12)}</td>
                    <td>
                      <button type="button" className="fc-btn fc-btn-sm" aria-pressed={compareSlugs.includes(it.slug)} onClick={() => toggleCompare(it.slug)}>
                        {compareSlugs.includes(it.slug) ? m.btnCompared : m.btnCompare}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {visible < filtered.length && (
        <div className="fc-load-more">
          <button type="button" className="fc-btn fc-btn-primary" onClick={() => setVisible((v) => v + 24)}>
            {m.loadMore} ({filtered.length - visible})
          </button>
        </div>
      )}

      <section className="fc-section">
        <div className="fc-section-head">
          <div>
            <h2>{m.discoveryTitle}</h2>
            <p className="fc-section-sub">{m.discoverySubtitle}</p>
          </div>
          <a className="fc-btn fc-btn-sm" href={localizePath("/export", locale)}>{m.navExport}</a>
        </div>
        {discovery.length === 0 ? (
          <div className="fc-panel" style={{ color: "var(--fc-ink-muted)", fontSize: 14 }}>{m.discoveryEmpty}</div>
        ) : (
          <div className="fc-discovery-grid">
            {discovery.slice(0, 6).map((d) => (
              <div key={d.slug} className="fc-discovery-item">
                <h3><a href={safeExternalHref(d.githubUrl || d.website)} target="_blank" rel="noopener noreferrer">{d.name}</a></h3>
                <p>{d.description}</p>
                <div className="fc-badges">
                  <span className="fc-tag fc-tag-oss">{d.license || "OSS"}</span>
                  <span className="fc-tag">★ {Number(d.stars || 0).toLocaleString("en-US")}</span>
                  <span className="fc-tag">{d.sourceUpdatedAt}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {compareSlugs.length > 0 && (
        <div className="fc-compare-bar" role="region" aria-label={m.compareBarOpen}>
          <span>{interpolate(m.compareBarLabel, { count: compareSlugs.length })}</span>
          <button type="button" className="fc-btn fc-btn-sm fc-btn-cta" onClick={openCompare}>
            {m.compareBarOpen}
          </button>
          <button type="button" className="fc-btn fc-btn-sm" onClick={() => setCompareSlugs([])}>
            {m.compareBarClear}
          </button>
        </div>
      )}
    </main>
  );
}

function ToolCard({
  item,
  inputs,
  catLabel,
  locale,
  m,
  compared,
  onCompare,
}: {
  item: CatalogItem;
  inputs: FleetInputs;
  catLabel: string;
  locale: string;
  m: Messages;
  compared: boolean;
  onCompare: () => void;
}) {
  const est = estimateMonthlyCost(item, inputs);
  const detailHref = localizePath(`/tools/${item.slug}`, locale);

  return (
    <article className="fc-card">
      <div className="fc-card-top">
        <a className="fc-thumb" href={detailHref} aria-label={item.name}>
          <img src={`/media/previews/${item.slug}.jpg`} alt={item.name} loading="eager" decoding="async" />
        </a>
        <div className="fc-card-id">
          <div className="fc-card-title-row">
            <img className="fc-logo" src={`/media/logos/${item.slug}.png`} alt="" loading="eager" decoding="async" />
            <h2 className="fc-card-title">
              <a href={detailHref}>{item.name}</a>
            </h2>
          </div>
          <p className="fc-card-desc">{item.desc}</p>
        </div>
        <div className="fc-price-col">
          <div className="fc-price-main">{est === null ? m.quoteOnly : formatCurrency(est)}</div>
          <div className="fc-price-sub">
            {est === null ? item.cat : item.model === "oss" ? m.unitOpenSource : `${m.perMonthEst} · ${formatUnitLabel(item.rate!.unit, m)}`}
          </div>
        </div>
      </div>

      <div className="fc-card-meta">
        <div className="fc-badges">
          <span className={`fc-tag ${item.model === "oss" ? "fc-tag-oss" : item.model === "freemium" ? "fc-tag-accent" : item.model === "commercial" ? "fc-tag-cta" : ""}`}>
            {item.model === "oss" ? m.badgeOss : item.model === "freemium" ? m.badgeFreemium : item.model === "commercial" ? m.badgeCommercial : m.badgeQuote}
          </span>
          <span className="fc-tag">{catLabel}</span>
          {item.model === "oss" && item.stars ? (
            <span className="fc-tag">★ {item.stars.toLocaleString("en-US")}</span>
          ) : null}
          {item.rate?.freeTier && item.model !== "oss" ? (
            <span className="fc-tag fc-tag-accent">{m.badgeFreeTier}</span>
          ) : null}
        </div>
        <div className="fc-card-actions">
          <button type="button" className="fc-btn fc-btn-sm" aria-pressed={compared} onClick={onCompare}>
            {compared ? m.btnCompared : m.btnCompare}
          </button>
          <a className="fc-btn fc-btn-sm fc-btn-primary" href={detailHref} onClick={() => trackEvent("tool_opened", { slug: item.slug })}>
            {m.btnDetails}
          </a>
        </div>
      </div>
    </article>
  );
}
