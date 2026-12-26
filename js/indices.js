/* Index calculations. No page code here, so the tests run the same file the page loads. */
(function (root) {
  "use strict";
  var T = typeof module !== "undefined" && module.exports ? require("./taxa.js") : root.BenthosTaxa;
  var TAXA = T.TAXA;
  var EPT = {Ephemeroptera: 1, Plecoptera: 1, Trichoptera: 1};

  /* FBI needs at least this share of individuals to have a tolerance value
     (the inclusion rule of McGauley, Tregunno & Jones 2018). */
  var MIN_SCORED_PCT = 80;
  /* OBBN sample target: at least 100 animals (Jones et al. 2007). */
  var MIN_COUNT = 100;

  /* Hilsenhoff (1988) family-level bands. */
  var BANDS = [
    {max: 3.75, key: "excellent", en: "Excellent", zh: "优", organic: "organic pollution unlikely", organicZh: "不太可能有有机污染"},
    {max: 4.25, key: "verygood", en: "Very good", zh: "很好", organic: "possible slight organic pollution", organicZh: "可能有轻微有机污染"},
    {max: 5.00, key: "good", en: "Good", zh: "良好", organic: "some organic pollution probable", organicZh: "很可能有一定有机污染"},
    {max: 5.75, key: "fair", en: "Fair", zh: "一般", organic: "fairly substantial organic pollution likely", organicZh: "可能有较明显的有机污染"},
    {max: 6.50, key: "fairlypoor", en: "Fairly poor", zh: "较差", organic: "substantial organic pollution likely", organicZh: "可能有明显的有机污染"},
    {max: 7.25, key: "poor", en: "Poor", zh: "差", organic: "very substantial organic pollution likely", organicZh: "可能有非常明显的有机污染"},
    {max: 10, key: "verypoor", en: "Very poor", zh: "很差", organic: "severe organic pollution likely", organicZh: "可能有严重有机污染"}
  ];

  /* The bands are printed to two decimals, so the score is rounded the same way first. */
  function band(fbi) {
    if (fbi == null || !isFinite(fbi)) return null;
    var f = Math.round((fbi + 1e-9) * 100) / 100;
    for (var i = 0; i < BANDS.length; i++) if (f <= BANDS[i].max) return BANDS[i];
    return null;
  }

  function metrics(counts) {
    var entries = Object.keys(counts)
      .map(function (t) { return {taxon: t, n: +counts[t] || 0, info: TAXA[t] || null}; })
      .filter(function (e) { return e.n > 0; })
      .sort(function (a, b) { return b.n - a.n || (a.taxon < b.taxon ? -1 : 1); });
    var N = 0, H = 0, eptN = 0, eptFamilies = 0, coarseEpt = false, scoredN = 0, weighted = 0;
    var sens = 0, mod = 0, tol = 0, coarseN = 0, unknownN = 0, midgeN = 0, unsplitMidgeN = 0;
    entries.forEach(function (e) { N += e.n; });
    entries.forEach(function (e) {
      var p = e.n / N, i = e.info;
      H -= p * Math.log(p);
      if (!i) { unknownN += e.n; return; }
      if (i.basis === "coarse") coarseN += e.n;
      if (EPT[i.order]) {
        eptN += e.n;
        if (i.basis === "coarse") coarseEpt = true; else eptFamilies++;
      }
      if (e.taxon.indexOf("Chironomidae") === 0) midgeN += e.n;
      if (e.taxon === "Chironomidae") unsplitMidgeN = e.n;
      if (i.tol == null) return;
      scoredN += e.n; weighted += e.n * i.tol;
      if (i.tol <= 3) sens += e.n; else if (i.tol <= 6) mod += e.n; else tol += e.n;
    });
    function pct(x) { return N ? 100 * x / N : null; }
    var scoredPct = pct(scoredN);
    var enough = N > 0 && scoredPct >= MIN_SCORED_PCT;
    var fbi = enough ? weighted / scoredN : null;
    return {
      N: N, S: entries.length, entries: entries,
      fbi: fbi, band: band(fbi), scoredPct: scoredPct,
      /* FBI if every unsplit midge were a blood-red one (tolerance 8 instead of 6) */
      fbiIfRedMidges: enough && unsplitMidgeN ? (weighted + 2 * unsplitMidgeN) / scoredN : null,
      pctEPT: pct(eptN),
      /* a family count is meaningless once some EPT were left at order level */
      eptFamilies: coarseEpt ? null : eptFamilies,
      shannon: N ? H : null, evenness: entries.length > 1 ? H / Math.log(entries.length) : null,
      pctSensitive: pct(sens), pctModerate: pct(mod), pctTolerant: pct(tol),
      pctUnscored: N ? 100 - scoredPct : null, pctCoarse: pct(coarseN), pctUnknown: pct(unknownN),
      pctChironomidae: pct(midgeN),
      dominant: entries[0] ? entries[0].taxon : null, pctDominant: entries[0] ? pct(entries[0].n) : null
    };
  }

  var api = {metrics: metrics, band: band, BANDS: BANDS, MIN_SCORED_PCT: MIN_SCORED_PCT, MIN_COUNT: MIN_COUNT};
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.BenthosIndices = api;
})(typeof self !== "undefined" ? self : this);
