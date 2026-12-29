// WILDS: a benchmark of in-the-wild distribution shifts (Koh et al., ICML 2021).
// Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
// Usage: PaperAnim.mount(document.getElementById("stage"))
// Optional: append ?step=N to the page URL to jump to scene N (1-indexed).
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) { var n = document.createElementNS(NS, tag); if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function TX(parent, x, y, str, attrs) { var a = { x: x, y: y, fill: C.sub, "font-size": 16 }; if (attrs) for (var k in attrs) a[k] = attrs[k]; var n = S("text", a, parent); n.textContent = str; return n; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa" };
  var TITLE = "WILDS: distribution shift, benchmarked for real";
  var SUBTITLE = "10 deployment datasets, 3 shift settings, one protocol — and the verdict that nobody has fixed the gaps yet.";
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  // ── Scene 1 — Every dataset is a mixture of domains ──────────────────────
  step("Train and test data are different mixtures of the same domains — a shift just changes the recipe.",
    "P_train and P_test are weighted mixtures over domains d; training sees the domain labels, test time may not.",
    function (g) {
      // stacked bars: train vs test
      var bars = [
        { x: 200, label: "P train", parts: [["Domain A", 0.9, C.blue], ["Domain B", 0.1, C.orange]], note: "90% / 10%" },
        { x: 560, label: "P test", parts: [["Domain A", 0.5, C.blue], ["Domain B", 0.5, C.orange]], note: "50% / 50%" }
      ];
      var y0 = 430, H = 230;
      bars.forEach(function (b, bi) {
        TX(g, b.x, y0 - H - 22, b.label, { "font-size": 19, "font-weight": 700, fill: C.ink });
        var acc = 0;
        b.parts.forEach(function (p, pi) {
          var h = p[1] * H;
          var r = S("rect", { x: b.x, y: y0, width: 150, height: 0, fill: p[2], opacity: 0.9 }, g);
          var tx = TX(g, b.x + 168, y0 - h / 2 + 5, p[0] + "  " + Math.round(p[1] * 100) + "%", { "font-size": 15, fill: C.sub, opacity: 0 });
          b.parts[pi]._rect = r; b.parts[pi]._txt = tx;
          b.parts[pi]._y = y0 - acc - h; b.parts[pi]._h = h;
          acc += h;
        });
      });
      var shift = TX(g, 400, 300, "shift", { "font-size": 20, "font-weight": 800, fill: C.red });
      var ar = S("line", { x1: 372, y1: 310, x2: 540, y2: 310, stroke: C.red, "stroke-width": 3 }, g);
      ar.setAttribute("marker-end", "url(#wildsArrow)");
      var defs = S("defs", null, g);
      var mk = S("marker", { id: "wildsArrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
      S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.red }, mk);
      var note = TX(g, 150, 470, "Toy weights: at test time the small domain grows from 10% to 50% of the data.", { "font-size": 15, fill: C.dim, opacity: 0 });
      var eq = TX(g, 150, 150, "P train = Σ q_d train · P_d      P test = Σ q_d test · P_d", { "font-size": 17, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        bars.forEach(function (b, bi) {
          b.parts.forEach(function (p, pi) {
            var pr = ease(clamp((t - bi * 0.12 - pi * 0.08) / 0.22, 0, 1));
            p._rect.setAttribute("height", p._h * pr);
            p._rect.setAttribute("y", y0 - p._h * pr - (y0 - p._y - p._h));
            p._rect.setAttribute("y", p._y + p._h * (1 - pr));
            p._txt.setAttribute("opacity", pr);
          });
        });
        var pa = ease(clamp((t - 0.5) / 0.2, 0, 1));
        shift.setAttribute("opacity", pa); ar.setAttribute("opacity", pa);
        note.setAttribute("opacity", ease(clamp((t - 0.7) / 0.15, 0, 1)));
        eq.setAttribute("opacity", ease(clamp((t - 0.82) / 0.15, 0, 1)));
      } };
    });

  // ── Scene 2 — Three shift settings ───────────────────────────────────────
  step("Three settings: unseen domains (average error), reweighted groups (worst-group error), or both at once.",
    "Domain generalization: train and test domains are disjoint. Subpopulation shift: same domains, new proportions.",
    function (g) {
      function card(x, title, trD, teD, metric, color, badge) {
        S("rect", { x: x, y: 130, width: 280, height: 320, rx: 12, fill: "#131a22", stroke: C.line }, g);
        TX(g, x + 18, 162, title, { "font-size": 18, "font-weight": 800, fill: color });
        S("line", { x1: x + 18, y1: 176, x2: x + 262, y2: 176, stroke: C.line }, g);
        TX(g, x + 18, 202, "train domains", { "font-size": 13, fill: C.dim });
        trD.forEach(function (d, i) { S("rect", { x: x + 18 + i * 58, y: 212, width: 48, height: 34, rx: 7, fill: "#0f1520", stroke: color, "stroke-width": 1.5 }, g); TX(g, x + 30 + i * 58, 234, "d" + d, { "font-size": 15, fill: C.ink }); });
        TX(g, x + 18, 272, "test domains", { "font-size": 13, fill: C.dim });
        teD.forEach(function (d, i) { var seen = trD.indexOf(d) >= 0; S("rect", { x: x + 18 + i * 58, y: 282, width: 48, height: 34, rx: 7, fill: "#0f1520", stroke: seen ? color : C.red, "stroke-width": 1.5, "stroke-dasharray": seen ? null : "5 4" }, g); TX(g, x + 30 + i * 58, 304, "d" + d, { "font-size": 15, fill: seen ? C.ink : C.red }); });
        S("rect", { x: x + 18, y: 344, width: 244, height: 62, rx: 9, fill: "#0f1520", stroke: C.line }, g);
        TX(g, x + 34, 370, metric[0], { "font-size": 15, "font-weight": 700, fill: color });
        TX(g, x + 34, 392, metric[1], { "font-size": 13, fill: C.sub });
        TX(g, x + 18, 430, badge, { "font-size": 13, fill: C.dim });
      }
      card(50, "1 · Domain generalization", [1, 2, 3], [4, 5], ["min average error", "on unseen test domains"], C.blue, "e.g. hospitals, camera traps");
      card(345, "2 · Subpopulation shift", [1, 2, 3], [2, 3], ["min worst-group error", "proportions shift at test"], C.orange, "e.g. CivilComments demographics");
      card(640, "3 · Hybrid", [2010, 2011], [2016, 2017], ["worst-region accuracy", "+ unseen test years"], C.purple, "e.g. FMoW: time + region");
      var link = TX(g, 50, 480, "Red dashed domain = not seen in training. The setting decides the metric.", { "font-size": 15, fill: C.dim });
      return { update: function (t) {
        var p = ease(clamp(t / 0.9, 0, 1));
        link.setAttribute("opacity", p);
      } };
    });

  // ── Scene 3 — The ten datasets ───────────────────────────────────────────
  step("Ten datasets: images, text, graphs, detections, and code — each with domain labels and a shift-targeted metric.",
    "Chosen with domain experts: camera traps, hospitals, microscopy, molecules, wheat, satellites, reviews, code.",
    function (g) {
      var ds = [
        ["iWildCam2020", "camera traps · 182 species", "macro F1", C.teal],
        ["Camelyon17", "tissue · 5 hospitals", "avg accuracy", C.teal],
        ["RxRx1", "microscopy · 1,139 treatments", "avg accuracy", C.teal],
        ["OGB-MolPCBA", "molecules · 128 assays", "avg AP", C.teal],
        ["GlobalWheat", "wheat fields · 12 countries", "avg domain acc.", C.teal],
        ["CivilComments", "comments · 8 demographics", "worst-group acc.", C.orange],
        ["FMoW", "satellites · years + regions", "worst-region acc.", C.purple],
        ["PovertyMap", "multispectral · wealth", "min urban/rural R", C.purple],
        ["Amazon", "reviews · 1-5 stars", "10th-pct. user acc.", C.purple],
        ["Py150", "code · repositories", "token acc. (methods)", C.purple]
      ];
      var chips = [];
      ds.forEach(function (d, i) {
        var col = i % 2, row = Math.floor(i / 2);
        var x = 50 + col * 450, y = 118 + row * 70;
        var r = S("rect", { x: x, y: y, width: 430, height: 58, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g);
        S("rect", { x: x, y: y, width: 6, height: 58, rx: 3, fill: d[3], opacity: 0 }, g);
        var t1 = TX(g, x + 20, y + 25, d[0], { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 });
        var t2 = TX(g, x + 20, y + 46, d[1], { "font-size": 13, fill: C.sub, opacity: 0 });
        var t3 = TX(g, x + 285, y + 36, d[2], { "font-size": 13, fill: d[3], opacity: 0 });
        chips.push([r, t1, t2, t3]);
      });
      var cnt = TX(g, 50, 490, "10 datasets · 5 modalities · shift types: domain gen. (teal), subpop. (orange), hybrid (purple)", { "font-size": 15, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        chips.forEach(function (c, i) {
          var p = ease(clamp((t - i * 0.055) / 0.12, 0, 1));
          c.forEach(function (n) { n.setAttribute("opacity", p); });
        });
        cnt.setAttribute("opacity", ease(clamp((t - 0.65) / 0.15, 0, 1)));
      } };
    });
  // ── Scene 4 — The ID-OOD cliff (Table 1) ─────────────────────────────────
  step("Plain ERM loses 7–36 points going from in-distribution to out-of-distribution — on all ten datasets.",
    "Camelyon17: 93.2 → 70.3. CivilComments worst-group accuracy: 92.2 → 56.0. FMoW worst-region: 48.6 → 32.3.",
    function (g) {
      var rows = [
        ["CivilComments", 92.2, 56.0, "worst-group acc."],
        ["Camelyon17", 93.2, 70.3, "avg accuracy"],
        ["Amazon", 71.9, 53.8, "10th-pct. user acc."],
        ["GlobalWheat", 63.3, 49.6, "avg domain acc."],
        ["FMoW", 48.6, 32.3, "worst-region acc."],
        ["iWildCam2020", 47.0, 31.0, "macro F1"]
      ];
      var x0 = 250, W = 560, yTop = 130, rh = 52;
      var gEls = [];
      rows.forEach(function (r, i) {
        var y = yTop + i * rh;
        TX(g, 45, y + 22, r[0], { "font-size": 16, "font-weight": 700, fill: C.ink });
        TX(g, 45, y + 40, r[3], { "font-size": 12, fill: C.dim });
        var idW = W * r[1] / 100;
        var oodW = W * r[2] / 100;
        var idB = S("rect", { x: x0, y: y + 4, width: 0, height: 15, rx: 4, fill: C.blue, opacity: 0.85 }, g);
        var odB = S("rect", { x: x0, y: y + 24, width: 0, height: 15, rx: 4, fill: C.red, opacity: 0.9 }, g);
        var gap = S("rect", { x: x0 + oodW, y: y + 4, width: 0, height: 35, rx: 4, fill: "none", stroke: C.red, "stroke-dasharray": "4 4", opacity: 0 }, g);
        var gL = TX(g, x0 + idW + 10, y + 26, "−" + (r[1] - r[2]).toFixed(1), { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
        var iL = TX(g, x0 + idW - 52, y + 16, r[1].toFixed(1), { "font-size": 13, fill: C.ink, opacity: 0 });
        var oL = TX(g, x0 + oodW - 52, y + 36, r[2].toFixed(1), { "font-size": 13, fill: C.ink, opacity: 0 });
        gEls.push({ idB: idB, odB: odB, gap: gap, gL: gL, iL: iL, oL: oL, idW: idW, oodW: oodW, y: y });
      });
      TX(g, x0, yTop - 12, "ID (blue)  vs  OOD (red) — Table 1, ERM", { "font-size": 15, fill: C.dim });
      var note = TX(g, 45, 475, "Gap = the price of domain-specific luck. PovertyMap gap: 0.15 R; MolPCBA gap: 7.2 — every dataset shows one.", { "font-size": 15, fill: C.dim, opacity: 0 });
      return { update: function (t) {
        gEls.forEach(function (e, i) {
          var p = ease(clamp((t - i * 0.09) / 0.2, 0, 1));
          e.idB.setAttribute("width", e.idW * p);
          e.odB.setAttribute("width", e.oodW * p);
          e.iL.setAttribute("opacity", ease(clamp((t - i * 0.09 - 0.12) / 0.06, 0, 1)));
          e.oL.setAttribute("opacity", ease(clamp((t - i * 0.09 - 0.14) / 0.06, 0, 1)));
          var pg = ease(clamp((t - i * 0.09 - 0.18) / 0.1, 0, 1));
          e.gap.setAttribute("opacity", pg); e.gL.setAttribute("opacity", pg);
          e.gap.setAttribute("width", (e.idW - e.oodW) * pg);
        });
        note.setAttribute("opacity", ease(clamp((t - 0.75) / 0.15, 0, 1)));
      } };
    });

  // ── Scene 5 — Robust baselines mostly fail (Table 2) ─────────────────────
  step("Four canonical baselines: CORAL, IRM, and Group DRO rarely beat plain ERM out-of-distribution.",
    "Only Group DRO wins anywhere: CivilComments 56.0 → 70.0. IRM collapses on Camelyon17 (64.2) and RxRx1 (8.2).",
    function (g) {
      var methods = ["ERM", "CORAL", "IRM", "Group DRO"];
      var mc = [C.blue, C.teal, C.red, C.purple];
      var cols = [
        ["Camelyon17", [70.3, 59.5, 64.2, 68.4], null],
        ["CivilComments", [56.0, 65.6, 66.3, 70.0], 3],
        ["FMoW", [32.3, 31.7, 30.0, 30.8], null],
        ["RxRx1", [29.9, 28.4, 8.2, 23.0], null],
        ["iWildCam", [31.0, 32.8, 15.1, 23.9], 1]
      ];
      var x0 = 200, yTop = 150, ch = 52, cw = 150, maxV = 100;
      methods.forEach(function (m, j) {
        TX(g, x0 + j * cw + 20, yTop - 16, m, { "font-size": 16, "font-weight": 700, fill: mc[j] });
      });
      var bars = [];
      cols.forEach(function (c, i) {
        var y = yTop + i * ch;
        TX(g, 40, y + 26, c[0], { "font-size": 15, "font-weight": 700, fill: C.ink });
        c[1].forEach(function (v, j) {
          var h = 34 * v / maxV;
          var win = c[2] === j;
          var b = S("rect", { x: x0 + j * cw + 20, y: y + 34, width: 86, height: 0, rx: 4, fill: win ? C.teal : "#33404d", opacity: win ? 1 : 0.85 }, g);
          var l = TX(g, x0 + j * cw + 34, y + 26, v.toFixed(1), { "font-size": 13, fill: win ? "#eafff8" : C.sub, opacity: 0 });
          bars.push({ b: b, l: l, h: h, y: y, i: i, j: j });
        });
      });
      var verdict = S("rect", { x: 40, y: 435, width: 880, height: 44, rx: 10, fill: "#1a1016", stroke: C.red, opacity: 0 }, g);
      var vTx = TX(g, 60, 463, "Verdict: no baseline consistently beats ERM. Green = the rare win (CivilComments, Group DRO).", { "font-size": 15, "font-weight": 700, fill: C.red, opacity: 0 });
      return { update: function (t) {
        bars.forEach(function (b) {
          var p = ease(clamp((t - (b.i * 0.06 + b.j * 0.04)) / 0.25, 0, 1));
          b.b.setAttribute("height", b.h * p);
          b.b.setAttribute("y", b.y + 34 - b.h * p);
          b.l.setAttribute("opacity", ease(clamp((t - (b.i * 0.06 + b.j * 0.04) - 0.15) / 0.08, 0, 1)));
        });
        var pv = ease(clamp((t - 0.8) / 0.15, 0, 1));
        verdict.setAttribute("opacity", pv); vTx.setAttribute("opacity", pv);
      } };
    });

  // ── Scene 6 — Headline result ──────────────────────────────────────────────
  step("The benchmark's verdict, in one number pair: 92.2 → 56.0 on CivilComments.",
    "Best published fix (Group DRO): 70.0 — still 22 points below the ID score. Ten datasets, no consistent winner.",
    function (g) {
      var big = TX(g, 480, 200, "", { "font-size": 78, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var sub = TX(g, 480, 246, "CivilComments worst-group accuracy: in-distribution → out-of-distribution", { "font-size": 18, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var idB = S("rect", { x: 180, y: 290, width: 0, height: 52, rx: 8, fill: C.blue, opacity: 0.9 }, g);
      var odB = S("rect", { x: 180, y: 358, width: 0, height: 52, rx: 8, fill: C.red, opacity: 0.9 }, g);
      var idT = TX(g, 168, 324, "ID  92.2", { "font-size": 22, "font-weight": 700, fill: C.ink, "text-anchor": "end", opacity: 0 });
      var odT = TX(g, 168, 392, "OOD  56.0", { "font-size": 22, "font-weight": 700, fill: C.ink, "text-anchor": "end", opacity: 0 });
      var idV = TX(g, 196, 324, "ERM on test = train mixture", { "font-size": 17, fill: "#0b1526", opacity: 0 });
      var odV = TX(g, 196, 392, "ERM on shifted groups", { "font-size": 17, fill: "#2b0b14", opacity: 0 });
      var fixTx = TX(g, 480, 448, "", { "font-size": 18, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var take = TX(g, 480, 486, "Ten datasets keep this gap alive: distribution shift is real, standard methods, and not yet solved.", { "font-size": 15, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var maxW = 520;
      return { update: function (t) {
        var p1 = ease(clamp(t / 0.2, 0, 1));
        big.setAttribute("opacity", p1);
        big.textContent = "92.2 → 56.0";
        big.setAttribute("fill", t < 0.2 ? C.sub : C.ink);
        var p2 = ease(clamp((t - 0.15) / 0.15, 0, 1));
        sub.setAttribute("opacity", p2);
        var p3 = ease(clamp((t - 0.3) / 0.25, 0, 1));
        idB.setAttribute("width", maxW * 0.922 * p3); idT.setAttribute("opacity", p3); idV.setAttribute("opacity", p3);
        var p4 = ease(clamp((t - 0.42) / 0.25, 0, 1));
        odB.setAttribute("width", maxW * 0.56 * p4); odT.setAttribute("opacity", p4); odV.setAttribute("opacity", p4);
        var p5 = ease(clamp((t - 0.68) / 0.18, 0, 1));
        fixTx.setAttribute("opacity", p5);
        fixTx.textContent = "Best published fix — Group DRO reaches 70.0, still 22.2 below ID.";
        var p6 = ease(clamp((t - 0.85) / 0.12, 0, 1));
        take.setAttribute("opacity", p6);
      } };
    });

  // ── Mount / controls (shared boilerplate) ──────────────────────────────────
  var DUR = 2600, HOLD = 500;
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, TITLE, { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, SUBTITLE, { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) { var g = S("g", { display: "none" }, svg); var api = st.build(g); return { g: g, api: api, caption: st.caption, footer: st.footer }; });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(style);
    var bar = document.createElement("div"); bar.className = "pwa-ctl"; root.appendChild(bar);
    function btn(label, cls, title) { var b = document.createElement("button"); b.textContent = label; b.title = title; b.className = cls; bar.appendChild(b); return b; }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div"); capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;"; bar.appendChild(capTx);
    var indTx = document.createElement("div"); indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;"; bar.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();