/* Reads a long-format count sheet: one row per site, date and taxon. */
(function (root) {
  "use strict";
  var T = typeof module !== "undefined" && module.exports ? require("./taxa.js") : root.BenthosTaxa;

  var COLUMNS = {
    site: ["site", "station", "site_id", "site id", "site name", "站点"],
    taxon: ["taxon", "taxa", "family", "name", "类群", "科"],
    count: ["count", "n", "abundance", "individuals", "数量"],
    date: ["date", "sample_date", "sample date", "日期"],
    lat: ["lat", "latitude", "纬度"],
    lng: ["lng", "lon", "long", "longitude", "经度"]
  };

  function parseRows(text) {
    var rows = [], row = [], cur = "", quoted = false;
    text = String(text).replace(/^\uFEFF/, "");
    function endRow() { row.push(cur); cur = ""; if (row.join("").trim() !== "") rows.push(row); row = []; }
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (quoted) {
        if (c !== '"') cur += c;
        else if (text[i + 1] === '"') { cur += '"'; i++; }
        else quoted = false;
      } else if (c === '"') quoted = true;
      else if (c === ",") { row.push(cur); cur = ""; }
      else if (c === "\n") endRow();
      else if (c === "\r") { if (text[i + 1] === "\n") i++; endRow(); }
      else cur += c;
    }
    endRow();
    return rows;
  }

  function coord(value, limit) {
    var s = String(value == null ? "" : value).trim();
    if (s === "") return null;
    var x = Number(s);
    return isFinite(x) && Math.abs(x) <= limit ? x : null;
  }

  /* Returns {error} or {samples, rows, merged, skipped, renamed, unknown}. */
  function readSamples(text) {
    var rows = parseRows(text);
    if (rows.length < 2) return {error: "empty"};
    var head = rows[0].map(function (h) { return h.trim().toLowerCase(); });
    var at = {};
    Object.keys(COLUMNS).forEach(function (k) {
      at[k] = head.findIndex(function (h) { return COLUMNS[k].indexOf(h) >= 0; });
    });
    if (at.taxon < 0 || at.count < 0) return {error: "columns"};
    function cell(r, k) { return at[k] < 0 || r[at[k]] == null ? "" : r[at[k]].trim(); }

    var byKey = new Map(), merged = 0, skipped = [], unknown = new Set(), renamed = new Map();
    rows.slice(1).forEach(function (r, i) {
      var raw = cell(r, "taxon").replace(/\s+/g, " "), c = cell(r, "count"), n = Number(c);
      if (!raw || c === "" || !isFinite(n) || n < 0) { skipped.push(i + 2); return; }
      var site = cell(r, "site") || "Site 1", date = cell(r, "date");
      var taxon = T.lookup(raw);
      if (!taxon) { taxon = raw; unknown.add(raw); }
      else if (taxon.toLowerCase() !== raw.toLowerCase()) renamed.set(raw, taxon);
      /* Two visits to one site are two samples; pooling them would hide change over time. */
      var key = JSON.stringify([site, date]);
      if (!byKey.has(key)) byKey.set(key, {name: site, date: date, lat: null, lng: null, counts: Object.create(null)});
      var s = byKey.get(key);
      if (s.lat == null || s.lng == null) { s.lat = coord(cell(r, "lat"), 90); s.lng = coord(cell(r, "lng"), 180); }
      if (taxon in s.counts) merged++;
      s.counts[taxon] = (s.counts[taxon] || 0) + n;
    });
    if (!byKey.size) return {error: "empty"};
    return {samples: Array.from(byKey.values()), rows: rows.length - 1, merged: merged, skipped: skipped,
      renamed: Array.from(renamed), unknown: Array.from(unknown)};
  }

  /* Quotes every cell, and keeps spreadsheets from running a cell as a formula. */
  function write(rows) {
    return rows.map(function (r) {
      return r.map(function (c) {
        var s = c == null ? "" : String(c);
        if (typeof c === "string" && /^[=+\-@\t]/.test(s)) s = "'" + s;
        return '"' + s.replace(/"/g, '""') + '"';
      }).join(",");
    }).join("\n") + "\n";
  }

  var api = {parseRows: parseRows, readSamples: readSamples, write: write};
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.BenthosCSV = api;
})(typeof self !== "undefined" ? self : this);
