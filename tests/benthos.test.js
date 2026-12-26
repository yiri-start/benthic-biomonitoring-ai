"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {TAXA, lookup} = require("../js/taxa.js");
const {metrics, band} = require("../js/indices.js");
const csv = require("../js/csv.js");
const {checks} = require("../js/interpret.js");
const {report, metricsRows} = require("../js/report.js");
const demo = require("../js/demo.js");
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");

test("FBI, %EPT, Shannon and evenness match a hand calculation", () => {
  // (10*1 + 20*4 + 10*8) / 40 = 4.25
  const m = metrics({Perlidae: 10, Baetidae: 20, Asellidae: 10});
  near(m.fbi, 4.25);
  assert.equal(m.band.en, "Very good");
  near(m.pctEPT, 75);
  assert.equal(m.eptFamilies, 2);
  near(m.shannon, 1.5 * Math.log(2)); // p = 1/4, 1/2, 1/4
  near(m.evenness, 1.5 * Math.log(2) / Math.log(3));
});

test("band edges follow the two-decimal limits of Hilsenhoff (1988)", () => {
  const edges = [[3.75, "Excellent"], [3.76, "Very good"], [4.25, "Very good"], [4.26, "Good"], [5, "Good"], [5.01, "Fair"], [5.75, "Fair"],
    [5.76, "Fairly poor"], [6.5, "Fairly poor"], [6.51, "Poor"], [7.25, "Poor"], [7.26, "Very poor"], [10, "Very poor"], [3.754, "Excellent"], [3.756, "Very good"]];
  for (const [x, name] of edges) assert.equal(band(x).en, name, String(x));
  assert.equal(band(null), null);
});

test("FBI is withheld below 80% scored individuals and given at 80%", () => {
  assert.equal(metrics({Baetidae: 79, Corixidae: 21}).fbi, null);
  near(metrics({Baetidae: 80, Corixidae: 20}).fbi, 4); // unscored animals do not dilute the score
});

test("order-level mayflies count toward %EPT but give no FBI and no family richness", () => {
  const m = metrics({Ephemeroptera: 50, Perlidae: 50});
  near(m.pctEPT, 100);
  assert.equal(m.eptFamilies, null);
  assert.equal(m.fbi, null);
  assert.ok(checks(m).some((n) => n.level === "warn" && /McGauley/.test(n.en)));
});

test("no order-level name carries a tolerance value; every other value is 0 to 10", () => {
  for (const [k, i] of Object.entries(TAXA)) {
    if (i.basis === "coarse" || i.basis === "none") assert.equal(i.tol, null, k);
    else assert.ok(Number.isInteger(i.tol) && i.tol >= 0 && i.tol <= 10, k);
    if (i.basis === "parent") assert.ok(i.note, `${k} must say whose value it carries`);
  }
});

test("unsplit midges are flagged only when the split could change the band", () => {
  assert.ok(checks(metrics({Baetidae: 50, Chironomidae: 100})).some((n) => /blood-red/.test(n.en)));
  assert.ok(!checks(metrics({Perlidae: 149, Chironomidae: 1})).some((n) => /blood-red/.test(n.en)));
});

test("empty samples and names that exist on Object.prototype are safe", () => {
  assert.equal(metrics({}).fbi, null);
  assert.equal(lookup("constructor"), null);
  const r = csv.readSamples("site,taxon,count\nA,constructor,5\nA,Baetidae,95\n");
  assert.deepEqual(r.unknown, ["constructor"]);
  near(metrics(r.samples[0].counts).fbi, 4);
});

test("two dates at one site stay two samples; repeated taxa add up", () => {
  const r = csv.readSamples("site,date,taxon,count\nA,2026-05-01,Baetidae,10\nA,2026-10-01,Baetidae,20\nA,2026-10-01,baetidae,5\n");
  assert.equal(r.samples.length, 2);
  assert.equal(r.samples[1].counts.Baetidae, 25);
  assert.equal(r.merged, 1);
});

test("CSV reading: BOM, quotes, CRLF, aliases, bad counts, missing coordinates", () => {
  const r = csv.readSamples('\uFEFFSite,Taxon,Count\r\n"Mill, lower",Pisidiidae,3\r\n"Mill, lower",Baetidae,12abc\r\n"Mill, lower",Baetidae,-1\r\n');
  assert.equal(r.samples[0].name, "Mill, lower");
  assert.equal(r.samples[0].counts.Sphaeriidae, 3);
  assert.deepEqual(r.skipped, [3, 4]);
  assert.equal(r.samples[0].lat, null);
  assert.equal(csv.readSamples("a,b\n1,2").error, "columns");
  assert.equal(csv.readSamples("").error, "empty");
});

test("coordinates outside the globe are ignored", () => {
  assert.equal(csv.readSamples("taxon,count,lat,lng\nBaetidae,1,143,-80").samples[0].lat, null);
});

test("exported cells cannot run as spreadsheet formulas", () => {
  assert.equal(csv.write([["=1+1", -2, 'a"b']]), '"\'=1+1","-2","a""b"\n');
});

test("the page's demo data is the same as the CSV files in the repository", () => {
  assert.equal(demo.family, read("sample-data.csv"));
  assert.equal(demo.order, read("examples/order-level.csv"));
});

test("demo: family sheet is fully scored, order sheet is not scored, %EPT agrees", () => {
  const fam = csv.readSamples(demo.family).samples, ord = csv.readSamples(demo.order).samples;
  assert.equal(fam.length, 4);
  fam.forEach((s, i) => {
    const a = metrics(s.counts), b = metrics(ord[i].counts);
    near(a.scoredPct, 100);
    assert.equal(b.fbi, null);
    assert.equal(a.N, b.N);
    near(a.pctEPT, b.pctEPT);
  });
});

test("reports and the metrics table have no gaps in either language", () => {
  for (const text of [demo.family, demo.order]) {
    const s = csv.readSamples(text).samples;
    for (const lang of ["en", "zh"]) assert.doesNotMatch(report(s, lang, {date: "2026-01-01", demo: true}), /undefined|NaN|null/);
    const rows = metricsRows(s);
    rows.forEach((r) => assert.equal(r.length, rows[0].length));
  }
});

test("group names exported by the OBBN database are recognised", () => {
  const pairs = {"Oligochaetous Clitellata": "Oligochaeta", "Pisidiidae/Sphaeriidae": "Sphaeriidae", "Hydrachnidia/Acari": "Acariformes",
    Nemata: "Nematoda", Platyhelminthes: "Turbellaria", Hygrobatidae: "Acariformes"};
  for (const [name, expected] of Object.entries(pairs)) assert.equal(lookup(name), expected);
});
