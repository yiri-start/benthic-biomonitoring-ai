/* Markdown report and metrics table. */
(function (root) {
  "use strict";
  var node = typeof module !== "undefined" && module.exports;
  var I = node ? require("./indices.js") : root.BenthosIndices;
  var X = node ? require("./interpret.js") : root.BenthosInterpret;
  function f(x, d) { return x == null ? "–" : x.toFixed(d); }
  function title(s) { return s.name + (s.date ? " (" + s.date + ")" : ""); }
  function md(s) { return String(s).replace(/[\r\n]+/g, " ").replace(/\|/g, "\\|"); }

  function report(samples, lang, opts) {
    var zh = lang === "zh", L = [];
    L.push("# " + (zh ? "底栖生物监测报告（草稿）" : "Benthic biomonitoring report (draft)"), "");
    L.push((zh ? "生成日期：" : "Generated: ") + opts.date + "  ");
    L.push((zh ? "数据：" : "Data: ") + (opts.demo ? (zh ? "编造的演示数据，非实测" : "invented demo data, not field records") : (zh ? "用户提供的计数表" : "count sheet supplied by the user")), "");
    L.push(zh ? "| 样本 | N | 分类单元 | FBI | 等级 | %EPT | EPT 科数 | H′ |" : "| Sample | N | Taxa | FBI | Band | %EPT | EPT families | H′ |");
    L.push("|---|---:|---:|---:|---|---:|---:|---:|");
    var ms = samples.map(function (s) { return I.metrics(s.counts); });
    samples.forEach(function (s, i) {
      var m = ms[i];
      L.push("| " + [md(title(s)), m.N, m.S, f(m.fbi, 2), m.band ? m.band[zh ? "zh" : "en"] : (zh ? "不评分" : "Not scored"),
        f(m.pctEPT, 1), m.eptFamilies == null ? "–" : m.eptFamilies, f(m.shannon, 2)].join(" | ") + " |");
    });
    var shared = null;
    samples.forEach(function (s, i) {
      L.push("", "## " + md(title(s)), "");
      X.summary(ms[i]).forEach(function (p) { L.push(p[lang]); });
      var notes = X.checks(ms[i]);
      /* the last note is the same scope statement for every sample: print it once, below */
      if (notes.length) shared = notes.pop();
      if (notes.length) { L.push(""); notes.forEach(function (n) { L.push("- " + n[lang]); }); }
    });
    L.push("", zh ? "## 方法" : "## Methods", "");
    if (shared) L.push(shared[lang]);
    L.push(zh
      ? "科级耐污值取自 Mandaville（2002）表 2，少数取自 US EPA RBP 附录 B（Barbour 等 1999）；等级取自 Hilsenhoff（1988）。文字由固定规则生成，须经专业人员审核。"
      : "Family tolerance values: Mandaville (2002) Table 2, with a few from US EPA RBP Appendix B (Barbour et al. 1999). Bands: Hilsenhoff (1988). Fixed rules wrote this text; a practitioner should review it.");
    return L.join("\n") + "\n";
  }

  function metricsRows(samples) {
    var rows = [["site", "date", "n", "taxa", "fbi", "fbi_band", "pct_individuals_scored", "pct_ept", "ept_families", "shannon_h", "evenness_j",
      "pct_tolerance_0_3", "pct_tolerance_4_6", "pct_tolerance_7_10", "pct_chironomidae", "dominant_taxon", "pct_dominant"]];
    function r(x, d) { return x == null ? "" : +x.toFixed(d); }
    samples.forEach(function (s) {
      var m = I.metrics(s.counts);
      rows.push([s.name, s.date, m.N, m.S, r(m.fbi, 3), m.band ? m.band.en : "Not scored", r(m.scoredPct, 1), r(m.pctEPT, 1),
        m.eptFamilies == null ? "" : m.eptFamilies, r(m.shannon, 3), r(m.evenness, 3), r(m.pctSensitive, 1), r(m.pctModerate, 1),
        r(m.pctTolerant, 1), r(m.pctChironomidae, 1), m.dominant || "", r(m.pctDominant, 1)]);
    });
    return rows;
  }

  var api = {report: report, metricsRows: metricsRows};
  if (node) module.exports = api; else root.BenthosReport = api;
})(typeof self !== "undefined" ? self : this);
