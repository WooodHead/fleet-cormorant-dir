import assert from "node:assert/strict";
import { test } from "node:test";
import { unzipSync } from "fflate";
import { buildProcurementWorkbook } from "../src/lib/workbook";

test("sample workbook generates 5 valid worksheets", () => {
  const bytes = buildProcurementWorkbook({
    mode: "sample",
    inputs: { devices: 50, techs: 3, employees: 50, cycle: "annual" },
  });
  assert.ok(bytes.byteLength > 2000);
  const files = unzipSync(bytes);
  assert.ok(files["xl/workbook.xml"]);
  const wbXml = new TextDecoder().decode(files["xl/workbook.xml"]);
  assert.ok(wbXml.includes("Inputs &amp; KPI"));
  assert.ok(wbXml.includes("Rate Matrix"));
  assert.ok(wbXml.includes("Scaling Scenarios"));
  assert.ok(wbXml.includes("OSS IT Ops"));
  assert.ok(wbXml.includes("Full Catalog"));
});

test("pro workbook includes full commercial matrix and formula tags", () => {
  const bytes = buildProcurementWorkbook({
    mode: "pro",
    inputs: { devices: 100, techs: 5, employees: 120, cycle: "monthly" },
  });
  const files = unzipSync(bytes);
  const s2 = new TextDecoder().decode(files["xl/worksheets/sheet2.xml"]);
  assert.ok(s2.includes("<f>"));
  assert.ok(s2.includes("Inputs &amp; KPI"));
  assert.ok(bytes.byteLength > 8000);
});

test("workbook contains informational disclaimer", () => {
  const bytes = buildProcurementWorkbook({
    mode: "sample",
    inputs: { devices: 25, techs: 2, employees: 25, cycle: "annual" },
  });
  const files = unzipSync(bytes);
  const s1 = new TextDecoder().decode(files["xl/worksheets/sheet1.xml"]);
  assert.ok(s1.includes("Not cybersecurity audit"));
});
