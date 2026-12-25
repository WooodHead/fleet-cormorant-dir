import { commercialItems, estimateMonthlyCost, items, ossItems, type FleetInputs } from "./catalog";
import { buildXlsxBytes, type Cell, type Sheet } from "./xlsx";

const cText = (v: string, s?: number): Cell => (s ? { v, s } : { v });
const cNum = (v: number, s?: number): Cell => (s ? { v, s } : { v });
const cForm = (f: string, v: number, s = 0): Cell => (s ? { f, v, s } : { f, v });

export function buildProcurementWorkbook(opts: { mode: "sample" | "pro"; inputs: FleetInputs }): Uint8Array {
  const { mode, inputs } = opts;
  const isSample = mode === "sample";
  const commRows = isSample ? commercialItems.slice(0, 10) : commercialItems;
  const ossSlice = isSample ? ossItems.slice(0, 5) : ossItems;
  const catSlice = isSample ? items.slice(0, 15) : items;
  const firstDataRow = 7;
  const lastDataRow = firstDataRow + commRows.length - 1;

  const sheet1: Sheet = {
    name: "Inputs & KPI",
    widths: [34, 16, 42, 28, 18],
    rows: [
      [cText("FleetCormorant — 2026 MDM, RMM, Remote Support & Zero-Trust Budget Workbook", 1)],
      [cText(isSample ? "Edition: FREE 10-Plan Sample" : "Edition: FULL 5-Sheet Pro Procurement Workbook ($12 One-Time)")],
      [cText("Notice: Informational software pricing reference only. Not cybersecurity audit, compliance certification, or legal advice.")],
      [],
      [cText("Assumption Parameter", 2), cText("Value", 2), cText("Unit / Notes", 2), cText("Portfolio KPI", 2), cText("Formula Result", 2)],
      [cText("Managed Devices"), cNum(inputs.devices), cText("Laptops, desktops, mobile & kiosk endpoints"), cText("Commercial Rate Cards"), cForm(`COUNTA('Rate Matrix'!A${firstDataRow}:A${lastDataRow})`, commRows.length)],
      [cText("IT Technicians"), cNum(inputs.techs), cText("Admin / MSP technician seats"), cText("Median Monthly Cost ($)"), cForm(`MEDIAN('Rate Matrix'!I${firstDataRow}:I${lastDataRow})`, medianValue(commRows, inputs))],
      [cText("Total Employees / Users"), cNum(inputs.employees), cText("SSO / ZTNA / Password manager seats"), cText("Lowest Paid Cost ($)"), cForm(`MIN('Rate Matrix'!I${firstDataRow}:I${lastDataRow})`, minValue(commRows, inputs))],
      [cText("Billing Cycle (1=Annual, 0=Monthly)"), cNum(inputs.cycle === "annual" ? 1 : 0), cText("1 = Annual-billed, 0 = Month-to-month"), cText("Highest Monthly Cost ($)"), cForm(`MAX('Rate Matrix'!I${firstDataRow}:I${lastDataRow})`, maxValue(commRows, inputs))],
      [cText(""), cText(""), cText(""), cText("Active OSS Repos (Sheet 4)"), cForm(`COUNTA('OSS IT Ops'!A4:A${3 + ossSlice.length})`, ossSlice.length)],
      [cText(""), cText(""), cText(""), cText("Total Catalog Tools (Sheet 5)"), cForm(`COUNTA('Full Catalog'!A4:A${3 + catSlice.length})`, catSlice.length)],
    ],
  };

  const matrixRows: Cell[][] = [
    [cText("2026 Verified Commercial Rate Cards & Live Fleet Formulas", 1)],
    [cText("Edit Inputs & KPI!B6:B9 to recalculate every vendor total live in Excel or LibreOffice.")],
    [],
    [cText("Devices:"), cForm("'Inputs & KPI'!B6", inputs.devices), cText("Techs:"), cForm("'Inputs & KPI'!B7", inputs.techs), cText("Users:"), cForm("'Inputs & KPI'!B8", inputs.employees), cText("Annual=1:"), cForm("'Inputs & KPI'!B9", inputs.cycle === "annual" ? 1 : 0)],
    [],
    [
      cText("Tool", 2), cText("Category", 2), cText("Unit", 2), cText("Plan", 2), cText("Min Qty", 2), cText("Free Up To", 2),
      cText("Annual $/mo", 2), cText("Monthly $/mo", 2), cText("Est. Monthly ($)", 2), cText("Est. Annual ($)", 2), cText("Pricing Notes", 2), cText("Verified URL", 2),
    ],
  ];

  commRows.forEach((it, idx) => {
    const r = it.rate!;
    const rn = firstDataRow + idx;
    const est = estimateMonthlyCost(it, inputs) ?? 0;
    const minQ = r.minDevices || r.minUsers || 1;
    const freeUp = r.freeUpTo || 0;
    let formula = `IF('Inputs & KPI'!$B$9=1,G${rn},H${rn})`;
    if (r.unit === "per_device") {
      formula = `ROUND(IF(MAX(0,'Inputs & KPI'!$B$6-F${rn})>0,MAX(MAX(0,'Inputs & KPI'!$B$6-F${rn}),E${rn}),0)*IF('Inputs & KPI'!$B$9=1,G${rn},H${rn}),2)`;
    } else if (r.unit === "per_tech") {
      formula = `ROUND(MAX('Inputs & KPI'!$B$7,E${rn})*IF('Inputs & KPI'!$B$9=1,G${rn},H${rn}),2)`;
    } else if (r.unit === "per_user") {
      formula = `ROUND(IF(MAX(0,'Inputs & KPI'!$B$8-F${rn})>0,MAX(MAX(0,'Inputs & KPI'!$B$8-F${rn}),E${rn}),0)*IF('Inputs & KPI'!$B$9=1,G${rn},H${rn}),2)`;
    } else if (r.unit === "flat_tier" && r.bands && r.bands.length) {
      formula = buildBandFormula("'Inputs & KPI'!$B$6", r.bands);
    }
    matrixRows.push([
      cText(it.name), cText(it.cat), cText(r.unit), cText(r.planName), cNum(minQ), cNum(freeUp),
      cNum(r.annualMonthly), cNum(r.monthlyRate),
      cForm(formula, est),
      cForm(`ROUND(I${rn}*12,2)`, Math.round(est * 12 * 100) / 100),
      cText(r.note), cText(r.sourceUrl),
    ]);
  });

  const sheet2: Sheet = {
    name: "Rate Matrix",
    widths: [22, 16, 13, 18, 9, 10, 12, 13, 15, 15, 42, 34],
    rows: matrixRows,
  };

  const stages: Array<[string, number, number, number]> = [
    ["Micro · 10 dev · 1 tech · 10 users", 10, 1, 10],
    ["Small · 25 dev · 2 tech · 25 users", 25, 2, 25],
    ["Growing · 50 dev · 3 tech · 50 users", 50, 3, 50],
    ["Mid · 100 dev · 5 tech · 100 users", 100, 5, 100],
    ["Scale · 250 dev · 10 tech · 250 users", 250, 10, 250],
    ["Fleet · 500 dev · 20 tech · 500 users", 500, 20, 500],
  ];
  const scSlice = commRows.slice(0, isSample ? 5 : 24);
  const scenarioRows: Cell[][] = [
    [cText("Annualized Fleet Scaling Scenarios", 1)],
    [cText("Modeled on published annual-billed rates, minimum counts, and free thresholds.")],
    [],
    [cText("Tool", 2), ...stages.map((s) => cText(s[0], 2))],
    ...scSlice.map((it) => [
      cText(it.name),
      ...stages.map(([, devices, techs, employees]) => cNum(Math.round((estimateMonthlyCost(it, { devices, techs, employees, cycle: "annual" }) ?? 0) * 12))),
    ]),
  ];
  const lastSc = scenarioRows.length;
  scenarioRows.push([
    cText("Median Annual ($)", 2),
    ...stages.map((_, i) => {
      const col = String.fromCharCode(66 + i);
      const vals = scSlice.map((it) => Math.round((estimateMonthlyCost(it, { devices: stages[i][1], techs: stages[i][2], employees: stages[i][3], cycle: "annual" }) ?? 0) * 12)).sort((a, b) => a - b);
      const m = vals.length ? (vals.length % 2 ? vals[Math.floor(vals.length / 2)] : (vals[vals.length / 2 - 1] + vals[vals.length / 2]) / 2) : 0;
      return cForm(`MEDIAN(${col}5:${col}${lastSc})`, m);
    }),
  ]);
  const sheet3: Sheet = { name: "Scaling Scenarios", widths: [22, 22, 22, 22, 22, 22, 22], rows: scenarioRows };

  const sheet4: Sheet = {
    name: "OSS IT Ops",
    widths: [20, 16, 32, 14, 10, 12, 48],
    rows: [
      [cText("Verified Active Open-Source MDM, RMM, Remote & Access Repositories", 1)],
      [cText("Software license is $0; hosting, backups, certificates, and engineering maintenance are billed separately.")],
      [cText("Project", 2), cText("Category", 2), cText("GitHub Repo", 2), cText("License", 2), cText("Stars", 2), cText("Last Push", 2), cText("Summary", 2)],
      ...ossSlice.map((o) => [cText(o.name), cText(o.cat), cText(o.repo || ""), cText(o.license || ""), cNum(o.stars || 0), cText(o.pushedAt || ""), cText(o.desc)]),
    ],
  };

  const sheet5: Sheet = {
    name: "Full Catalog",
    widths: [22, 20, 16, 12, 32, 36, 52],
    rows: [
      [cText("FleetCormorant Complete Verified Catalog", 1)],
      [cText(`Total included in this sheet: ${catSlice.length} of ${items.length} verified tools (informational reference only).`)],
      [cText("Name", 2), cText("Slug", 2), cText("Category", 2), cText("Model", 2), cText("Website", 2), cText("Pricing / Repo URL", 2), cText("Description", 2)],
      ...catSlice.map((x) => [cText(x.name), cText(x.slug), cText(x.cat), cText(x.model), cText(x.url), cText(x.pricingUrl), cText(x.desc)]),
    ],
  };

  return buildXlsxBytes([sheet1, sheet2, sheet3, sheet4, sheet5]);
}

function buildBandFormula(cellRef: string, bands: Array<{ upTo: number; annualMonthly: number; monthlyRate: number }>): string {
  const last = bands[bands.length - 1];
  let expr = `IF('Inputs & KPI'!$B$9=1,${last.annualMonthly},${last.monthlyRate})`;
  for (let i = bands.length - 2; i >= 0; i--) {
    expr = `IF(${cellRef}<=${bands[i].upTo},IF('Inputs & KPI'!$B$9=1,${bands[i].annualMonthly},${bands[i].monthlyRate}),${expr})`;
  }
  return expr;
}
function sortedCosts(list: typeof commercialItems, inputs: FleetInputs): number[] {
  return list.map((it) => estimateMonthlyCost(it, inputs) ?? 0).sort((a, b) => a - b);
}
function medianValue(list: typeof commercialItems, inputs: FleetInputs): number {
  const v = sortedCosts(list, inputs); if (!v.length) return 0;
  const m = Math.floor(v.length / 2); return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
}
function minValue(list: typeof commercialItems, inputs: FleetInputs): number {
  const v = sortedCosts(list, inputs); return v.length ? v[0] : 0;
}
function maxValue(list: typeof commercialItems, inputs: FleetInputs): number {
  const v = sortedCosts(list, inputs); return v.length ? v[v.length - 1] : 0;
}
