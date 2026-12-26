(function () {
  "use strict";
  var T = window.BenthosTaxa, I = window.BenthosIndices, C = window.BenthosCSV, X = window.BenthosInterpret, R = window.BenthosReport, D = window.BenthosDemo;
  var state = {samples: [], selected: 0, lang: "en", demo: true, log: []};
  var map = null, layer = null, mapKey = "";
  function $(id) { return document.getElementById(id); }
  function all(sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); }
  function t(en, zh) { return state.lang === "zh" ? zh : en; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function f(x, d) { return x == null ? "–" : x.toFixed(d); }
  function color(b) { return "var(--b" + (b ? I.BANDS.indexOf(b) + 1 : 0) + ")"; }
  function bandText(b) { return b ? b[state.lang] : t("Not scored", "不评分"); }
  function bandHtml(b) { return '<span class="band" style="--c:' + color(b) + '">' + esc(bandText(b)) + "</span>"; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function reportText() { return R.report(state.samples, state.lang, {date: today(), demo: state.demo}); }

  function render() {
    var ms = state.samples.map(function (s) { return I.metrics(s.counts); });
    var dates = state.samples.some(function (s) { return s.date; });
    $("metricTbl").innerHTML = "<tr><th>#</th><th>" + t("Sample", "样本") + "</th>" + (dates ? "<th>" + t("Date", "日期") + "</th>" : "")
      + '<th class="num">N</th><th class="num">' + t("Taxa", "分类单元") + '</th><th class="num">FBI</th><th>' + t("Band", "等级")
      + '</th><th class="num">%EPT</th><th class="num">' + t("EPT families", "EPT 科数") + '</th><th class="num">H′</th></tr>'
      + state.samples.map(function (s, i) {
        var m = ms[i];
        return "<tr" + (i === state.selected ? ' class="sel"' : "") + '><td class="mono">' + (i + 1) + '</td><td><button type="button" class="pick" data-i="' + i + '" aria-pressed="' + (i === state.selected) + '">' + esc(s.name) + "</button></td>"
          + (dates ? '<td class="mono">' + esc(s.date) + "</td>" : "")
          + '<td class="num">' + m.N + '</td><td class="num">' + m.S + '</td><td class="num"><b>' + f(m.fbi, 2) + "</b></td><td>" + bandHtml(m.band)
          + '</td><td class="num">' + f(m.pctEPT, 1) + '</td><td class="num">' + (m.eptFamilies == null ? "–" : m.eptFamilies) + '</td><td class="num">' + f(m.shannon, 2) + "</td></tr>";
      }).join("");
    all(".pick").forEach(function (b) {
      b.onclick = function () { state.selected = +b.dataset.i; render(); var again = document.querySelector('.pick[data-i="' + state.selected + '"]'); if (again) again.focus({preventScroll: true}); };
    });
    function bars(id, fill, label) {
      $(id).innerHTML = state.samples.map(function (s, i) {
        return '<div class="bar"><span class="nm" title="' + esc(s.name) + '">' + (i + 1) + " " + esc(s.name) + '</span><span class="track">' + fill(ms[i]) + '</span><span class="num">' + label(ms[i]) + "</span></div>";
      }).join("");
    }
    bars("fbiBars", function (m) { return m.fbi == null ? "" : '<i style="width:' + m.fbi * 10 + "%;background:" + color(m.band) + '"></i>'; }, function (m) { return f(m.fbi, 2); });
    bars("stacks", function (m) {
      return [["pctSensitive", "sens"], ["pctModerate", "mod"], ["pctTolerant", "tol"], ["pctUnscored", "none"]].map(function (k) {
        return '<i style="width:' + (m[k[0]] || 0) + "%;background:var(--" + k[1] + ')"></i>';
      }).join("");
    }, function (m) { return "N " + m.N; });
    renderMap(ms);
    renderDetail(ms[state.selected]);
    $("report").textContent = reportText();
  }

  function renderMap(ms) {
    var pts = state.samples.map(function (s, i) { return {s: s, i: i, m: ms[i]}; }).filter(function (p) { return p.s.lat != null && p.s.lng != null; });
    $("mapCard").hidden = !pts.length || !window.L;
    if ($("mapCard").hidden) return;
    $("bandLegend").innerHTML = I.BANDS.concat([null]).map(bandHtml).join("");
    if (!map) {
      map = L.map("map", {scrollWheelZoom: false});
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
      layer = L.layerGroup().addTo(map);
    }
    layer.clearLayers();
    pts.forEach(function (p) {
      L.marker([p.s.lat, p.s.lng], {
        title: (p.i + 1) + " " + p.s.name + ", FBI " + f(p.m.fbi, 2), keyboard: true, zIndexOffset: p.i === state.selected ? 1000 : 0,
        icon: L.divIcon({className: "", iconSize: [30, 30], html: '<div class="pin' + (p.i === state.selected ? " on" : "") + '" style="background:' + color(p.m.band) + '">' + (p.i + 1) + "</div>"})
      }).on("click", function () { state.selected = p.i; render(); }).addTo(layer);
    });
    var key = pts.map(function (p) { return p.s.lat + "," + p.s.lng; }).join(";");
    if (key !== mapKey) {
      mapKey = key;
      map.invalidateSize();
      map.fitBounds(pts.map(function (p) { return [p.s.lat, p.s.lng]; }), {padding: [40, 40], maxZoom: 13, animate: false});
    }
  }

  function basisText(i) {
    var src = {table: "Mandaville 2002", parent: "Mandaville 2002", rbp: "EPA RBP App. B", none: t("no value", "无耐污值"), coarse: t("order level", "目级，不评分")}[i.basis];
    return esc(src) + (i.note ? '<br><small style="color:var(--muted)">' + esc(i.note) + "</small>" : "");
  }

  function renderDetail(m) {
    var s = state.samples[state.selected];
    $("detailTitle").textContent = (state.selected + 1) + " " + s.name + (s.date ? ", " + s.date : "");
    $("tiles").innerHTML = [
      [f(m.fbi, 2), "FBI"], [m.pctEPT == null ? "–" : f(m.pctEPT, 1) + "%", "%EPT"], [m.eptFamilies == null ? "–" : m.eptFamilies, t("EPT families", "EPT 科数")],
      [f(m.shannon, 2), "Shannon H′"], [f(m.evenness, 2), t("Evenness J′", "均匀度 J′")], [m.N, t("Individuals", "个体数")]
    ].map(function (x) { return "<div><b>" + x[0] + "</b><span>" + x[1] + "</span></div>"; }).join("");
    $("summary").innerHTML = X.summary(m).map(function (p) { return "<p>" + esc(p[state.lang]) + "</p>"; }).join("");
    $("checks").innerHTML = X.checks(m).map(function (n) { return '<li class="' + n.level + '">' + esc(n[state.lang]) + "</li>"; }).join("");
    $("taxonTbl").innerHTML = "<tr><th>" + t("Taxon", "类群") + "</th><th>" + t("Order or group", "目或类") + '</th><th class="num">' + t("Tolerance", "耐污值")
      + "</th><th>" + t("Source", "出处") + '</th><th class="num">%</th><th class="num">' + t("Count", "数量") + "</th><th></th></tr>"
      + m.entries.map(function (e) {
        var i = e.info, n = esc(e.taxon);
        return "<tr><td><b>" + n + "</b></td><td>" + (i ? esc(i.order) : "–") + '</td><td class="num">' + (i && i.tol != null ? i.tol : "–") + "</td><td>"
          + (i ? basisText(i) : t("name not recognised", "名称无法识别")) + '</td><td class="num">' + f(100 * e.n / m.N, 1)
          + '</td><td class="num"><input class="count mono" type="number" min="0" step="any" value="' + e.n + '" data-taxon="' + n + '" aria-label="' + n + '"></td>'
          + '<td><button type="button" class="rm" data-taxon="' + n + '" aria-label="' + t("Remove ", "删除 ") + n + '">×</button></td></tr>';
      }).join("");
    all("input.count").forEach(function (inp) {
      inp.onchange = function () {
        var v = Number(inp.value);
        if (inp.value !== "" && isFinite(v) && v >= 0) { if (v === 0) delete s.counts[inp.dataset.taxon]; else s.counts[inp.dataset.taxon] = v; }
        render();
      };
    });
    all(".rm").forEach(function (b) { b.onclick = function () { delete s.counts[b.dataset.taxon]; render(); }; });
  }

  function renderTable() {
    var q = $("tolSearch").value.trim().toLowerCase();
    $("tolTbl").innerHTML = "<tr><th>" + t("Taxon", "类群") + '</th><th class="num">' + t("Value", "值") + "</th><th>" + t("Source", "出处") + "</th></tr>"
      + Object.keys(T.TAXA).sort().filter(function (k) { var i = T.TAXA[k]; return (k + " " + i.order + " " + i.common).toLowerCase().indexOf(q) >= 0; })
        .map(function (k) { var i = T.TAXA[k]; return "<tr><td>" + esc(k) + '<br><small style="color:var(--muted)">' + esc(i.order === k ? i.common : i.order + ", " + i.common.toLowerCase()) + '</small></td><td class="num"><b>' + (i.tol == null ? "–" : i.tol) + "</b></td><td>" + basisText(i) + "</td></tr>"; }).join("");
  }

  function renderLog() {
    $("log").innerHTML = state.log.map(function (l) { return '<li class="' + (l[0] ? "warn" : "") + '">' + esc(t(l[1], l[2])) + "</li>"; }).join("");
  }

  function load(text, label, demo) {
    var r = C.readSamples(text);
    if (r.error) {
      state.log = [r.error === "columns"
        ? [1, "This file needs a taxon column and a count column in its first row.", "文件第一行需要有 taxon 列和 count 列。"]
        : [1, "No usable rows found. The file needs a header row and at least one row of data.", "没有找到可用的数据行。文件需要一行表头和至少一行数据。"]];
      renderLog(); return;
    }
    var log = [[0, label + ": " + r.rows + " rows, " + r.samples.length + " samples.", label + "：" + r.rows + " 行，" + r.samples.length + " 个样本。"]];
    if (r.merged) log.push([0, r.merged + " repeated taxon rows were added together.", r.merged + " 行重复类群已相加。"]);
    if (r.renamed.length) { var rn = r.renamed.map(function (x) { return x[0] + " → " + x[1]; }).join(", "); log.push([0, "Read as: " + rn + ".", "名称对应：" + rn + "。"]); }
    if (r.skipped.length) { var sk = r.skipped.slice(0, 12).join(", ") + (r.skipped.length > 12 ? "…" : ""); log.push([1, "Skipped rows with no taxon or no valid count: " + sk + ".", "跳过缺少类群或计数无效的行：" + sk + "。"]); }
    if (r.unknown.length) { var u = r.unknown.join(", "); log.push([1, "Names not recognised, left out of the FBI: " + u + ".", "无法识别、未计入 FBI 的名称：" + u + "。"]); }
    state.samples = r.samples; state.selected = 0; state.demo = !!demo; state.log = log;
    renderLog(); render();
  }

  function setLang(l) {
    state.lang = l;
    document.body.dataset.lang = l;
    document.documentElement.lang = l === "zh" ? "zh-Hans" : "en";
    all("[data-set-lang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.setLang === l)); });
    renderLog(); renderTable(); render();
  }

  var toastTimer;
  function toast(msg) { $("toast").textContent = msg; $("toast").className = "show"; clearTimeout(toastTimer); toastTimer = setTimeout(function () { $("toast").className = ""; }, 2400); }
  function download(name, text) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\uFEFF" + text], {type: "text/plain;charset=utf-8"}));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function openFile(file) { if (file) file.text().then(function (x) { load(x, file.name); }); }

  all("[data-set-lang]").forEach(function (b) { b.onclick = function () { setLang(b.dataset.setLang); }; });
  all("[data-demo]").forEach(function (b) { b.onclick = function () { loadDemo(b.dataset.demo); }; });
  $("btnUpload").onclick = function () { $("fileIn").click(); };
  $("fileIn").onchange = function () { openFile(this.files[0]); this.value = ""; };
  $("btnPaste").onclick = function () { var b = $("pasteBox"); b.hidden = !b.hidden; this.setAttribute("aria-expanded", String(!b.hidden)); if (!b.hidden) $("pasteArea").focus(); };
  $("btnParse").onclick = function () { load($("pasteArea").value, t("Pasted data", "粘贴内容")); };
  $("btnTemplate").onclick = function () { download("benthos_template.csv", "site,date,lat,lng,taxon,count\nSite A,2026-06-14,43.85,-80.05,Baetidae,42\nSite A,2026-06-14,43.85,-80.05,Chironomidae,18\n"); };
  $("btnReport").onclick = function () { download("benthos_report.md", reportText()); };
  $("btnMetrics").onclick = function () { download("benthos_metrics.csv", C.write(R.metricsRows(state.samples))); };
  $("btnCopy").onclick = function () {
    var no = function () { toast(t("Copy blocked. Select the text instead.", "无法复制，请手动选取文字。")); };
    if (navigator.clipboard) navigator.clipboard.writeText(reportText()).then(function () { toast(t("Report copied", "报告已复制")); }, no); else no();
  };
  $("btnAdd").onclick = function () {
    var s = state.samples[state.selected], k = $("addTaxon").value, v = Number($("addCount").value);
    if (!(v > 0) || !isFinite(v)) { toast(t("Enter a count above 0", "请输入大于 0 的数量")); return; }
    s.counts[k] = (s.counts[k] || 0) + v; $("addCount").value = ""; render();
  };
  $("tolSearch").oninput = renderTable;
  var drop = $("drop");
  ["dragenter", "dragover"].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.add("over"); }); });
  ["dragleave", "drop"].forEach(function (e) { drop.addEventListener(e, function (ev) { ev.preventDefault(); drop.classList.remove("over"); }); });
  drop.addEventListener("drop", function (ev) { openFile(ev.dataTransfer.files[0]); });
  $("addTaxon").innerHTML = Object.keys(T.TAXA).sort().map(function (k) { return '<option value="' + esc(k) + '">' + esc(k) + "</option>"; }).join("");

  function loadDemo(k) {
    load(D[k], k === "order" ? "examples/order-level.csv" : "sample-data.csv", true);
  }
  renderTable();
  loadDemo("family");
})();
