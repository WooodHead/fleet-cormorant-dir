import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { bySlug, commercialItems, estimateMonthlyCost, items, ossItems } from "../src/lib/catalog";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../src/data/collections";

test("catalog has 1:1 local logos and previews with zero orphans", () => {
  const root = process.cwd();
  const logoFiles = fs.readdirSync(path.join(root, "public/media/logos")).sort();
  const prevFiles = fs.readdirSync(path.join(root, "public/media/previews")).sort();
  const expectedLogos = items.map((x) => `${x.slug}.png`).sort();
  const expectedPrevs = items.map((x) => `${x.slug}.jpg`).sort();
  assert.deepEqual(logoFiles, expectedLogos);
  assert.deepEqual(prevFiles, expectedPrevs);
  assert.equal(new Set(items.map((x) => x.slug)).size, items.length);
  assert.ok(commercialItems.length >= 40);
  assert.ok(ossItems.length >= 25);
});

test("all compare pairs and guides resolve to valid slugs and files", () => {
  assert.ok(COMPARE_PAIRS.length >= 24);
  for (const p of COMPARE_PAIRS) {
    assert.ok(bySlug.has(p.leftSlug), `Missing leftSlug: ${p.leftSlug}`);
    assert.ok(bySlug.has(p.rightSlug), `Missing rightSlug: ${p.rightSlug}`);
  }
  assert.ok(BUDGET_SCENARIOS.length >= 20);
  assert.equal(GUIDES.length, 4);
  for (const g of GUIDES) {
    assert.ok(fs.existsSync(path.join(process.cwd(), `src/data/guides/${g.slug}.en.json`)));
    assert.ok(fs.existsSync(path.join(process.cwd(), `src/data/guides/${g.slug}.zh.json`)));
  }
});

test("pricing estimator handles free thresholds, minimums, and zero-cost OSS", () => {
  const cf = bySlug.get("cloudflare-zt");
  assert.ok(cf);
  assert.equal(estimateMonthlyCost(cf, { devices: 40, techs: 2, employees: 40, cycle: "annual" }), 0);
  assert.equal(estimateMonthlyCost(cf, { devices: 60, techs: 2, employees: 60, cycle: "annual" }), 70);

  const jamf = bySlug.get("jamf-pro");
  assert.ok(jamf);
  assert.equal(estimateMonthlyCost(jamf, { devices: 10, techs: 1, employees: 10, cycle: "annual" }), 331.25);

  const rustdesk = bySlug.get("rustdesk");
  assert.ok(rustdesk);
  assert.equal(estimateMonthlyCost(rustdesk, { devices: 100, techs: 5, employees: 100, cycle: "annual" }), 0);
});
