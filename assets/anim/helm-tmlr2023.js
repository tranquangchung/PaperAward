/* assets/anim/helm-tmlr2023.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/dpr-emnlp2020.js (word2vec/glove lineage).
 * Usage: <script src="assets/anim/helm-tmlr2023.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* deterministic pseudo-random 0..1 from two integers (stable across renders) */
  function hash2(a, b) {
    var h = (a * 73856093) ^ (b * 19349663);
    h = (h ^ (h >> 13)) * 1274126177;
    return ((h ^ (h >> 16)) >>> 0) / 4294967295;
  }

  /* shared grid geometry for scenes 1-2 (the Figure 4 coverage matrix) */
  var GRID = { x0: 110, y0: 148, cw: 24, ch: 25, cols: 14, rows: 9 };
  function drawGrid(g, fillFn) {
    var i, j, cells = [];
    for (i = 0; i < GRID.rows; i++) {
      for (j = 0; j < GRID.cols; j++) {
        var x = GRID.x0 + j * GRID.cw, y = GRID.y0 + i * GRID.ch;
        var col = fillFn(i, j);
        var r = S("rect", {
          x: x + 2, y: y + 2, width: GRID.cw - 4, height: GRID.ch - 4, rx: 3,
          fill: col || "rgba(255,255,255,.03)", stroke: col ? "none" : C.line, "stroke-width": 1
        }, g);
        if (col) cells.push(r);
      }
    }
    return cells;
  }

  /* ================= scene 1 — pre-HELM evaluation is a sparse grid ================= */
  step(
    "Figure 4: before HELM, each study evaluates a handful of models on a handful of scenarios - different prompts, metrics and splits each time. Filling the whole model x scenario matrix this way would cover only about 17.9% of the pairs.",
    "Pre-HELM: every paper tests its own few models on its own few scenarios - 17.9% coverage of the grid (Figure 4)",
    function (g) {
      var i;
      drawGrid(g, function (a, b) { return hash2(a, b) < 0.18 ? C.teal : null; });
      TX(g, GRID.x0, GRID.y0 - 14, "scenarios  →", { "font-size": 13, fill: C.dim });
      TX(g, GRID.x0 - 8, GRID.y0 + GRID.rows * GRID.ch / 2, "models", { "font-size": 13, fill: C.dim, "text-anchor": "middle", transform: "rotate(-90 " + (GRID.x0 - 8) + " " + (GRID.y0 + GRID.rows * GRID.ch / 2) + ")" });
      TX(g, 520, 150, "Why this fails:", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var lines = [
        ["each paper picks its own models", C.sub],
        ["each paper picks its own scenarios", C.sub],
        ["prompts, metrics and splits differ", C.sub],
        ["results cannot be compared", C.red],
        ["weak spots hide between benchmarks", C.orange]
      ];
      for (i = 0; i < lines.length; i++) TX(g, 520, 186 + i * 30, lines[i][0], { "font-size": 16, fill: lines[i][1] });
      TX(g, 520, 356, "One model can look great on its", { "font-size": 15, fill: C.dim });
      TX(g, 520, 378, "favorite benchmark and fail elsewhere.", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 280, c: C.orange, label: "grid coverage before HELM (Figure 4)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          ctr.set([e > 0.6 ? "17.9%" : "—"]);
        }
      };
    });

  /* ================= scene 2 — HELM fills the grid ================= */
  step(
    "HELM standardizes 30 models over 42 scenarios with 7 metric categories, plus 7 targeted evaluations. 98 of 112 chosen metric pairs correlate well (87.5%), and the full run covers 96.0% of the grid - 4,939 model runs, 12.2B tokens, about $38,001.",
    "HELM: 96.0% coverage, 98 of 112 metric pairs agree, 4,939 runs, 12.2B tokens - one comparable table",
    function (g) {
      var cells = drawGrid(g, function (a, b) {
        var r = hash2(a + 40, b + 7);
        if (r < 0.04) return C.orange; /* the 4.0% with technical issues */
        return C.teal;
      });
      TX(g, GRID.x0, GRID.y0 - 14, "scenarios  →", { "font-size": 13, fill: C.dim });
      TX(g, 520, 150, "One standard evaluation:", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var lines = [
        ["30 models, 16 families, 12 organizations", C.sub],
        ["16 core + 26 targeted scenarios = 42", C.sub],
        ["7 metric categories (accuracy, robustness, ...)", C.sub],
        ["same prompts, splits and metrics for everyone", C.teal]
      ];
      for (var i = 0; i < lines.length; i++) TX(g, 520, 186 + i * 30, lines[i][0], { "font-size": 16, fill: lines[i][1] });
      TX(g, 520, 320, "orange = 4.0% of runs hit technical issues", { "font-size": 14, fill: C.orange });
      TX(g, 520, 344, "≈19,500 GPU-hours · 17.4M queries", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "grid coverage with HELM" },
        { x: 480, c: C.blue, label: "correlated metric pairs" },
        { x: 760, c: C.purple, label: "model runs executed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var n = Math.floor(e * cells.length);
          for (var i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", i < n ? 1 : 0.08);
          ctr.set([
            e > 0.5 ? "96.0%" : "—",
            e > 0.7 ? "98/112" : "—",
            e > 0.9 ? "4,939" : "—"
          ]);
        }
      };
    });

  /* ================= scene 3 — prompt format swings the score ================= */
  step(
    "The same model gets wildly different scores from prompt format alone. On HellaSwag, OPT jumps from 30.2% to 79.1% depending on the prompt - across scenarios, prompting can swing results from 30% to 80%. A leaderboard built on one prompt hides this.",
    "Same model, different prompt format: HellaSwag accuracy swings 79.1% to 30.2% (OPT)",
    function (g) {
      var L = 300, R = 880, T = 150, BH = 46;
      function X(v) { return L + (v / 100) * (R - L); }
      [0, 25, 50, 75, 100].forEach(function (v) {
        S("line", { x1: X(v), y1: T - 16, x2: X(v), y2: T + 168, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, X(v), T - 24, v + "%", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      });
      function bar(y, label, val, col) {
        TX(g, L - 14, y + BH / 2 + 6, label, { "font-size": 16, fill: C.sub, "text-anchor": "end" });
        var bg = S("rect", { x: L, y: y, width: R - L, height: BH, rx: 6, fill: "rgba(255,255,255,.03)", stroke: C.line }, g);
        void bg;
        var r = S("rect", { x: L, y: y, width: 0, height: BH, rx: 6, fill: col }, g);
        var tx = TX(g, L + 12, y + BH / 2 + 7, "", { "font-size": 19, "font-weight": 800, fill: col });
        return { r: r, tx: tx, val: val };
      }
      var b1 = bar(T + 10, "HellaSwag · OPT · best prompt", 79.1, C.teal);
      var b2 = bar(T + 92, "HellaSwag · OPT · another prompt", 30.2, C.red);
      TX(g, L, T + 196, "prompting can swing a score from 30% to 80% -", { "font-size": 16, fill: C.orange });
      TX(g, L, T + 220, "so HELM tests multiple prompt formats per scenario.", { "font-size": 16, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "with the best prompt" },
        { x: 720, c: C.red, label: "with a different prompt" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var w1 = X(b1.val) - L, w2 = X(b2.val) - L;
          var e1 = clamp(e * 1.6, 0, 1), e2 = clamp(e * 1.6 - 0.4, 0, 1);
          b1.r.setAttribute("width", w1 * e1);
          b2.r.setAttribute("width", w2 * e2);
          b1.tx.setAttribute("x", L + w1 * e1 + 10);
          b2.tx.setAttribute("x", L + w2 * e2 + 10);
          b1.tx.textContent = e1 > 0.9 ? "79.1%" : "";
          b2.tx.textContent = e2 > 0.9 ? "30.2%" : "";
          ctr.set([e > 0.7 ? "79.1%" : "—", e > 0.8 ? "30.2%" : "—"]);
        }
      };
    });

  /* ================= scene 4 — worst-case scenarios shock the leaders ================= */
  step(
    "HELM's targeted evaluations ask: what breaks a model? TNLG v2 drops from 72.6% to 38.9% on NarrativeQA under worst-case prompts. OPT-66B falls from 51.3% to 8.8% on CivilComments (Black identifiers) - below the 50.1% chance rate - showing fragility hidden by average scores.",
    "Worst-case shocks: TNLG v2 NarrativeQA 72.6 to 38.9; OPT CivilComments Black 51.3 to 8.8 (chance 50.1)",
    function (g) {
      /* left panel: TNLG v2 on NarrativeQA */
      var Lx = 90, Rx = 380, T = 160, BH = 40;
      function XL(v) { return Lx + (v / 100) * (Rx - Lx); }
      TX(g, Lx, T - 34, "TNLG v2 · NarrativeQA (ROUGE-L)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      function hbar(y, label, val, col, g0) {
        TX(g0, Lx, y - 8, label, { "font-size": 14, fill: C.sub });
        S("rect", { x: Lx, y: y, width: Rx - Lx, height: BH, rx: 6, fill: "rgba(255,255,255,.03)", stroke: C.line }, g0);
        var r = S("rect", { x: Lx, y: y, width: 0, height: BH, rx: 6, fill: col }, g0);
        var tx = TX(g0, Lx + 10, y + BH / 2 + 6, "", { "font-size": 17, "font-weight": 800, fill: C.bg });
        return { r: r, tx: tx, val: val };
      }
      var a1 = hbar(T, "standard prompts", 72.6, C.teal, g);
      var a2 = hbar(T + 86, "worst-case prompts", 38.9, C.red, g);
      arrow(g, XL(72.6), T + BH + 52, XL(38.9), T + 86 + BH / 2, C.orange, "4 4");
      /* right panel: OPT CivilComments, 4 bars */
      var Lr = 560, Rr = 900, T2 = 160;
      function XR(v) { return Lr + (v / 100) * (Rr - Lr); }
      TX(g, Lr, T2 - 34, "OPT · CivilComments accuracy", { "font-size": 15, "font-weight": 700, fill: C.ink });
      S("line", { x1: XR(50.1), y1: T2 - 10, x2: XR(50.1), y2: T2 + 158, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      TX(g, XR(50.1) + 6, T2 - 14, "chance 50.1", { "font-size": 13, fill: C.orange });
      var bars = [
        { y: T2 + 6, lab: "Black ids · standard", v: 51.3, c: C.teal },
        { y: T2 + 46, lab: "Black ids · worst-case", v: 8.8, c: C.red },
        { y: T2 + 92, lab: "White ids · standard", v: 50.8, c: C.teal },
        { y: T2 + 132, lab: "White ids · worst-case", v: 24.3, c: C.red }
      ];
      var rs = [];
      bars.forEach(function (b) {
        TX(g, Lr, b.y - 5, b.lab, { "font-size": 13, fill: C.sub });
        S("rect", { x: Lr, y: b.y, width: Rr - Lr, height: 26, rx: 5, fill: "rgba(255,255,255,.03)", stroke: C.line }, g);
        var r = S("rect", { x: Lr, y: b.y, width: 0, height: 26, rx: 5, fill: b.c }, g);
        var tx = TX(g, Lr + (XR(b.v) - Lr) + 8, b.y + 19, "", { "font-size": 15, "font-weight": 800, fill: b.c });
        rs.push({ r: r, tx: tx, b: b });
      });
      var ctr = makeCounters(g, [
        { x: 235, c: C.red, label: "TNLG v2 worst-case NarrativeQA" },
        { x: 730, c: C.red, label: "OPT Black ids worst-case" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var e1 = clamp(e * 1.7, 0, 1), e2 = clamp(e * 1.7 - 0.45, 0, 1);
          var w1 = (XL(a1.val) - Lx) * e1, w2 = (XL(a2.val) - Lx) * e2;
          a1.r.setAttribute("width", w1); a1.tx.setAttribute("x", Lx + 10);
          a1.tx.textContent = e1 > 0.95 ? "72.6" : "";
          a2.r.setAttribute("width", w2); a2.tx.setAttribute("x", Lx + 10);
          a2.tx.textContent = e2 > 0.95 ? "38.9" : "";
          rs.forEach(function (o, i2) {
            var ei = clamp(e * 1.7 - i2 * 0.22, 0, 1);
            var w = (XR(o.b.v) - Lr) * ei;
            o.r.setAttribute("width", w);
            o.tx.setAttribute("x", Lr + w + 8);
            o.tx.textContent = ei > 0.95 ? String(o.b.v) : "";
          });
          ctr.set([e > 0.8 ? "38.9%" : "—", e > 0.9 ? "8.8%" : "—"]);
        }
      };
    });

  /* ================= scene 5 — headline: win rate vs scale ================= */
  step(
    "The headline result: across HELM's human and benchmark comparisons, every model that wins more than 55% of the time has at least 50B parameters. Scale predicts wins better than any single benchmark - but 25 findings show accuracy alone never tells the whole story.",
    "Headline: >55% win rate implies at least 50B parameters - 30 models, 42 scenarios, 25 findings",
    function (g) {
      var L = 120, R = 640, T = 150, B = 380;
      function Y(v) { return B - (v / 80) * (B - T); }       /* win rate 0..80% */
      function X(p) { return L + (Math.log10(p) / 3) * (R - L); } /* 1B..1000B log */
      S("rect", { x: L, y: T - 8, width: R - L, height: B - T + 16, fill: "rgba(255,255,255,.02)", stroke: C.line }, g);
      [0, 20, 40, 60, 80].forEach(function (v) {
        S("line", { x1: L, y1: Y(v), x2: R, y2: Y(v), stroke: C.line, "stroke-width": 1 }, g);
        TX(g, L - 8, Y(v) + 5, v + "%", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      });
      [1, 10, 100, 1000].forEach(function (p) {
        TX(g, X(p), B + 24, p >= 1000 ? "1T" : p + "B", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      });
      /* threshold at 55% */
      S("line", { x1: L, y1: Y(55), x2: R, y2: Y(55), stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, L + 8, Y(55) - 10, "55% win rate", { "font-size": 14, fill: C.orange });
      /* shade the >=50B region */
      var shade = S("rect", { x: X(50), y: T - 8, width: R - X(50), height: B - T + 16, fill: "rgba(45,212,167,.06)" }, g);
      TX(g, X(50) + 8, T + 8, "≥ 50B", { "font-size": 13, fill: C.teal });
      /* illustrative dots: small models stay below the line, big ones can cross it */
      var pts = [
        [1, 16], [3, 24], [7, 33], [13, 41], [20, 47], [30, 52],
        [65, 58], [100, 62], [175, 66], [280, 69], [530, 71]
      ];
      var ds = pts.map(function (p) {
        return dot(g, X(p[0]), Y(p[1]), 6, p[0] >= 50 ? C.teal : C.gray);
      });
      TX(g, 680, 160, "Every dot above the", { "font-size": 16, fill: C.ink });
      TX(g, 680, 184, "55% line has ≥50B", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      TX(g, 680, 208, "parameters.", { "font-size": 16, fill: C.ink });
      TX(g, 680, 248, "Scale predicts wins -", { "font-size": 15, fill: C.sub });
      TX(g, 680, 270, "but the 25 findings show", { "font-size": 15, fill: C.sub });
      TX(g, 680, 292, "accuracy alone never tells", { "font-size": 15, fill: C.sub });
      TX(g, 680, 314, "the whole story.", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "models evaluated" },
        { x: 480, c: C.purple, label: "scenarios (core + targeted)" },
        { x: 760, c: C.orange, label: "findings reported" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          shade.setAttribute("opacity", e);
          ds.forEach(function (d, i) {
            var ei = clamp(e * 1.5 - i * 0.06, 0, 1);
            d.setAttribute("opacity", ei);
          });
          ctr.set([
            e > 0.4 ? "30" : "—",
            e > 0.6 ? "42" : "—",
            e > 0.8 ? "25" : "—"
          ]);
        }
      };
    });

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "HELM: HOLISTIC EVALUATION OF LANGUAGE MODELS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One scenario x metric x model grid - coverage 17.9% to 96.0%, and the shocks it uncovered", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();