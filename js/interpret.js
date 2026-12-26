/*
 * Rule-based draft text. It says what the numbers show and what they cannot show;
 * it never names a cause, because the counts alone do not identify one.
 * Each note: {level: "warn" | "info", en, zh}.
 */
(function (root) {
  "use strict";
  var I = typeof module !== "undefined" && module.exports ? require("./indices.js") : root.BenthosIndices;
  function f(x, d) { return x == null ? "n/a" : x.toFixed(d); }

  function summary(m) {
    var out = [];
    if (!m.N) return [{en: "No individuals counted.", zh: "没有计数数据。"}];
    if (m.fbi == null) {
      out.push({
        en: "FBI not reported: only " + f(m.scoredPct, 1) + "% of individuals have a family-level tolerance value, below the " + I.MIN_SCORED_PCT + "% needed.",
        zh: "不给出 FBI：只有 " + f(m.scoredPct, 1) + "% 的个体有科级耐污值，低于所需的 " + I.MIN_SCORED_PCT + "%。"
      });
    } else {
      out.push({
        en: "FBI " + f(m.fbi, 2) + ", band “" + m.band.en + "”: " + m.band.organic + " (Hilsenhoff 1988).",
        zh: "FBI " + f(m.fbi, 2) + "，等级“" + m.band.zh + "”：" + m.band.organicZh + "（Hilsenhoff 1988）。"
      });
    }
    out.push({
      en: "The sample holds " + m.N + " individuals in " + m.S + " taxa. Mayflies, stoneflies and caddisflies make up " + f(m.pctEPT, 1) + "%"
        + (m.eptFamilies == null ? "; EPT family richness cannot be given because some were identified only to order." : ", from " + m.eptFamilies + " EPT famil" + (m.eptFamilies === 1 ? "y" : "ies") + "."),
      zh: "样本共 " + m.N + " 个个体、" + m.S + " 个分类单元。蜉蝣、石蝇、石蛾合计占 " + f(m.pctEPT, 1) + "%"
        + (m.eptFamilies == null ? "；部分只鉴定到目，无法给出 EPT 科数。" : "，含 " + m.eptFamilies + " 个 EPT 科。")
    });
    out.push({
      en: "The most abundant taxon is " + m.dominant + " (" + f(m.pctDominant, 1) + "%). Shannon H′ is " + f(m.shannon, 2)
        + (m.evenness == null ? "." : " and Pielou evenness J′ is " + f(m.evenness, 2) + "."),
      zh: "数量最多的类群是 " + m.dominant + "（" + f(m.pctDominant, 1) + "%）。Shannon H′ 为 " + f(m.shannon, 2)
        + (m.evenness == null ? "。" : "，Pielou 均匀度 J′ 为 " + f(m.evenness, 2) + "。")
    });
    return out;
  }

  function checks(m) {
    var out = [];
    function add(level, en, zh) { out.push({level: level, en: en, zh: zh}); }
    if (!m.N) return out;
    if (m.N < I.MIN_COUNT) add("warn",
      "Only " + m.N + " individuals: below the " + I.MIN_COUNT + "-animal sample target used by OBBN. Every index here is less certain.",
      "只有 " + m.N + " 个个体，低于 OBBN 的 " + I.MIN_COUNT + " 个目标，所有指数的不确定性都更大。");
    if (m.pctCoarse > 0) add("warn",
      f(m.pctCoarse, 1) + "% of individuals were identified only to order or coarser. They are not given an averaged tolerance value: in Ontario stream data that practice misclassified water quality in 12 to 80% of cases (McGauley, Tregunno & Jones 2018).",
      f(m.pctCoarse, 1) + "% 的个体只鉴定到目或更粗。工具不给它们套用平均耐污值：在安大略溪流数据中，这种做法使 12% 到 80% 的水质等级判错（McGauley, Tregunno & Jones 2018）。");
    if (m.pctUnknown > 0) add("warn",
      f(m.pctUnknown, 1) + "% of individuals carry names this tool does not recognise. Check spelling; they are left out of the FBI and %EPT is a minimum.",
      f(m.pctUnknown, 1) + "% 的个体名称无法识别，请检查拼写；它们不计入 FBI，%EPT 只是下限。");
    if (m.fbi != null && m.pctUnscored > 0) add("info",
      "FBI rests on " + f(m.scoredPct, 1) + "% of individuals; the rest have no tolerance value.",
      "FBI 基于 " + f(m.scoredPct, 1) + "% 的个体，其余没有耐污值。");
    if (m.fbiIfRedMidges != null) {
      var alt = I.band(m.fbiIfRedMidges);
      if (alt !== m.band) add("warn",
        "Midges were not split. If they were all blood-red (tolerance 8, not 6), FBI would be " + f(m.fbiIfRedMidges, 2) + " (" + alt.en + "), so the band depends on that split.",
        "摇蚊没有细分。如果全是血红摇蚊（耐污值 8 而非 6），FBI 会是 " + f(m.fbiIfRedMidges, 2) + "（" + alt.zh + "），等级取决于这一步鉴定。");
    }
    add("info",
      "FBI was built in Wisconsin to detect organic pollution. It does not test for sediment, metals, road salt or flow change, and it does not replace comparison with reference sites.",
      "FBI 在威斯康星州建立，用来识别有机污染；它不检验泥沙、金属、道路盐或水文变化，也不能代替与参照站点的比较。");
    return out;
  }

  var api = {summary: summary, checks: checks};
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.BenthosInterpret = api;
})(typeof self !== "undefined" ? self : this);
