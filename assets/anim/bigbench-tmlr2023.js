/* BIG-bench (arXiv 2206.04615, TMLR 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/bigbench-tmlr2023.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
    /* ============ scene 1 — the community builds the tasks ============ */
  step("450 authors across 132 institutions contribute 204 tasks, each chosen to be beyond current model capabilities.",
    "JSON or programmatic tasks, each with a preferred metric and low/high performance anchors",
    function (g) {
      TX(g, 60, 122, "A benchmark built by the community, not one lab", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var cards = [];
      var taskNames = ["logical_deduction", "winowhy", "known_unknown", "emoji_movie", "bbq_lite", "math_1d"];
      taskNames.forEach(function (nm, i) {
        var col = i % 3, row = Math.floor(i / 3);
        var x = 60 + col * 250, y = 150 + row * 118;
        var cg = S("g", {}, g);
        cards.push(cg);
        S("rect", { x: x, y: y, width: 232, height: 100, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, cg);
        TX(cg, x + 12, y + 26, nm, { "font-size": 14, fill: C.teal, "font-weight": 700 });
        TX(cg, x + 12, y + 48, "preferred metric + anchors:", { "font-size": 12, fill: C.dim });
        TX(cg, x + 12, y + 72, "low 0", { "font-size": 14, fill: C.red, "font-weight": 700 });
        S("rect", { x: x + 66, y: y + 62, width: 84, height: 12, rx: 6, fill: "#0e1217", stroke: C.line }, cg);
        S("rect", { x: x + 66, y: y + 62, width: 84, height: 12, rx: 6, fill: C.orange, "fill-opacity": 0.35 }, cg);
        TX(cg, x + 158, y + 72, "high 100", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "tasks" },
        { x: 480, c: C.blue, label: "authors" },
        { x: 720, c: C.orange, label: "institutions" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          cards.forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 7 - i * 0.8, 0, 1)); });
          ctr.set(["204", "450", "132"]);
        }
      };
    });

  /* ============ scene 2 — normalize to 0-100 ============ */
  step("Raw scores are incomparable, so each task is rescaled 0-100 between its own low and high anchors.",
    "0 = poor, 100 = very good; human experts are expected to land close to 100",
    function (g) {
      TX(g, 60, 122, "Section 3.1: one shared ruler", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      TX(g, 60, 175, "norm = 100 × (raw − low) / (high − low)", { "font-size": 24, fill: C.teal, "font-weight": 800 });
      var barX = 90, barW = 700, barY = 250;
      S("rect", { x: barX, y: barY, width: barW, height: 26, rx: 13, fill: "#141b23", stroke: C.line }, g);
      var fill = S("rect", { x: barX, y: barY, width: 10, height: 26, rx: 13, fill: C.teal }, g);
      var marker = S("g", {}, g);
      S("polygon", { points: "-8,-14 8,-14 0,-2", fill: C.orange }, marker);
      var mTx = TX(marker, 0, -24, "", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, barX, barY + 56, "0 — poor", { "font-size": 14, fill: C.dim });
      TX(g, barX + barW, barY + 56, "100 — very good", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      var hum = S("g", {}, g);
      S("rect", { x: barX + barW - 130, y: barY - 44, width: 126, height: 28, rx: 6, fill: "#141b23", stroke: C.blue, "stroke-width": 1.4 }, hum);
      TX(hum, barX + barW - 67, barY - 25, "humans ≈ 100", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 60, 380, "Now a math score and a bias score can be averaged without one drowning the other.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 408, "Scores outside 0-100 are possible (e.g. over 100 = above expert).", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          var v = lerp(0, 0.14, e);
          fill.setAttribute("width", Math.max(10, barW * v));
          marker.setAttribute("transform", "translate(" + (barX + barW * v) + "," + barY + ")");
          mTx.textContent = v <= 0.005 ? "model score < 20" : "still far below 100";
          hum.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 3 — sweep the model scale ============ */
  step("GPT, dense BIG-G and sparse (mixture-of-experts) BIG-G are run at 0-3 shots across the scale ladder.",
    "Dense 2M → 137B params; sparse compared at FLOP-matched sizes; greedy decoding, temp 0",
    function (g) {
      TX(g, 60, 122, "Scale ladder: millions to hundreds of billions of parameters", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var sizes = ["2M", "51M", "422M", "2B", "8B", "27B", "64B", "137B"];
      var lg = [];
      sizes.forEach(function (sz, i) {
        var x = 80 + i * 95;
        var sg = S("g", {}, g);
        lg.push(sg);
        var h = 22 + i * 20;
        S("rect", { x: x, y: 430 - h, width: 58, height: h, rx: 5, fill: i < 3 ? C.blue : C.teal, "fill-opacity": 0.75 }, sg);
        TX(sg, x + 29, 452, sz, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      });
      TX(g, 80, 165, "Dense BIG-G: 2M → 137B params", { "font-size": 14, fill: C.dim });
      TX(g, 80, 187, "blue → teal bars", { "font-size": 14, fill: C.dim });
      TX(g, 360, 165, "Sparse BIG-G: top-2 routing, cap 1.25", { "font-size": 14, fill: C.dim });
      TX(g, 360, 187, "FLOP-matched, e.g. 51M @ 3M FLOPs", { "font-size": 14, fill: C.dim });
      TX(g, 650, 165, "GPT family (GPT-3)", { "font-size": 14, fill: C.dim });
      TX(g, 650, 187, "262k tokens, Adafactor", { "font-size": 14, fill: C.dim });
      TX(g, 60, 225, "Eval: inputs cut to 1,024 tokens, outputs to 64, up to 1,000 examples per task.", { "font-size": 15, fill: C.sub });
      TX(g, 60, 247, "Temp 1 + top-k 40 scored consistently worse than greedy.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t);
          lg.forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 10 - i, 0, 1)); });
        }
      };
    });

  /* ============ scene 4 — aggregate: models vs humans ============ */
  step("Aggregated over suites, every model stays below 20 of 100 — even as humans approach the top of the scale.",
    "Figure 1 / Section 3.1: average normalized preferred metric vs effective parameters",
    function (g) {
      TX(g, 60, 122, "Aggregate normalized score vs scale", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var px = 110, py = 160, pw = 620, ph = 260;
      S("line", { x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: C.line, "stroke-width": 1.6 }, g);
      S("line", { x1: px, y1: py, x2: px, y2: py + ph, stroke: C.line, "stroke-width": 1.6 }, g);
      [0, 20, 40, 60, 80, 100].forEach(function (v) {
        var y = py + ph - ph * v / 100;
        S("line", { x1: px - 6, y1: y, x2: px, y2: y, stroke: C.line }, g);
        TX(g, px - 12, y + 4, String(v), { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      });
      TX(g, px - 70, py - 12, "score (0-100)", { "font-size": 13, fill: C.dim });
      TX(g, px + pw, py + ph + 24, "effective parameters →", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var modelLine = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var humanLine = S("polyline", { fill: "none", stroke: C.blue, "stroke-width": 3, "stroke-dasharray": "7 6" }, g);
      var band = S("rect", { x: px, y: py + ph * 0.8, width: pw, height: ph * 0.2, fill: C.red, "fill-opacity": 0.12 }, g);
      var bandTx = TX(g, px + pw - 10, py + ph * 0.8 - 10, "all models < 20", { "font-size": 15, fill: C.red, "text-anchor": "end", "font-weight": 700 });
      var leg = S("g", {}, g);
      S("line", { x1: 140, y1: 458, x2: 176, y2: 458, stroke: C.teal, "stroke-width": 3 }, leg);
      TX(leg, 184, 462, "models (BIG-G / GPT)", { "font-size": 14, fill: C.sub });
      S("line", { x1: 420, y1: 458, x2: 456, y2: 458, stroke: C.blue, "stroke-width": 3, "stroke-dasharray": "7 6" }, leg);
      TX(leg, 464, 462, "human expert raters", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var e = ease(t), N = 8, mp = [], hp = [];
          for (var i = 0; i < N; i++) {
            var x = px + 20 + (pw - 40) * i / (N - 1);
            var mv = 4 + 13 * (i / (N - 1));
            var hv = 78 + 20 * (i / (N - 1));
            mp.push(x + "," + (py + ph - ph * mv / 100));
            hp.push(x + "," + (py + ph - ph * hv / 100));
          }
          var cut = Math.max(2, Math.ceil(N * e));
          modelLine.setAttribute("points", mp.slice(0, cut).join(" "));
          humanLine.setAttribute("points", hp.slice(0, cut).join(" "));
          band.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          bandTx.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          leg.setAttribute("opacity", clamp(e * 4 - 2, 0, 1));
        }
      };
    });

  /* ============ scene 5 — calibration improves with scale ============ */
  step("Calibration is poor in absolute terms yet consistently improves with scale on 109 multiple-choice tasks.",
    "Brier 0.2-0.3 and ECE 0.25-0.45; error bars from 10-bootstrap resampling over tasks",
    function (g) {
      TX(g, 60, 122, "Do bigger models know when they don't know? (Section 3.2)", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var px = 110, py = 160, pw = 600, ph = 240;
      S("line", { x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: C.line, "stroke-width": 1.6 }, g);
      S("line", { x1: px, y1: py, x2: px, y2: py + ph, stroke: C.line, "stroke-width": 1.6 }, g);
      [0.1, 0.3, 0.5].forEach(function (v) {
        var y = py + ph - ph * v / 0.5;
        S("line", { x1: px - 6, y1: y, x2: px, y2: y, stroke: C.line }, g);
        TX(g, px - 12, y + 4, v.toFixed(1), { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      });
      TX(g, px - 70, py - 12, "error ↓", { "font-size": 13, fill: C.dim });
      TX(g, px + pw, py + ph + 24, "model size →", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var brier = S("polyline", { fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var ece = S("polyline", { fill: "none", stroke: C.violet, "stroke-width": 3 }, g);
      var l1 = S("g", {}, g);
      S("rect", { x: 120, y: 440, width: 210, height: 34, rx: 6, fill: "#141b23", stroke: C.orange, "stroke-width": 1.4 }, l1);
      TX(l1, 225, 462, "Brier: 0.2 → 0.3 range", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var l2 = S("g", {}, g);
      S("rect", { x: 360, y: 440, width: 210, height: 34, rx: 6, fill: "#141b23", stroke: C.violet, "stroke-width": 1.4 }, l2);
      TX(l2, 465, 462, "ECE: 0.25 → 0.45", { "font-size": 14, fill: C.violet, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 600, 462, "confidence = top-1 target prob.", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), N = 8, bp = [], ep = [];
          for (var i = 0; i < N; i++) {
            var x = px + 20 + (pw - 40) * i / (N - 1);
            var bv = 0.30 - 0.10 * (i / (N - 1));
            var ev = 0.45 - 0.20 * (i / (N - 1));
            bp.push(x + "," + (py + ph - ph * bv / 0.5));
            ep.push(x + "," + (py + ph - ph * ev / 0.5));
          }
          var cut = Math.max(2, Math.ceil(N * e));
          brier.setAttribute("points", bp.slice(0, cut).join(" "));
          ece.setAttribute("points", ep.slice(0, cut).join(" "));
          l1.setAttribute("opacity", clamp(e * 3 - 1.5, 0, 1));
          l2.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
        }
      };
    });

  /* ============ scene 6 — linearity vs breakthroughness ============ */
  step("Linearity L and breakthroughness B separate smooth knowledge-growth from flat-then-jump capability gains.",
    "L uses root-mean-square of gains; B uses root-median-square, so one big jump reads as a breakthrough",
    function (g) {
      TX(g, 60, 122, "Two shapes of scaling (Appendix B)", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      function panel(x0, title, col) {
        var px = x0, py = 170, pw = 320, ph = 190;
        TX(g, x0, py - 14, title, { "font-size": 16, fill: col, "font-weight": 800 });
        S("line", { x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: C.line, "stroke-width": 1.6 }, g);
        S("line", { x1: px, y1: py, x2: px, y2: py + ph, stroke: C.line, "stroke-width": 1.6 }, g);
        TX(g, px + pw / 2, py + ph + 24, "scale →", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        return { px: px, py: py, pw: pw, ph: ph };
      }
      var p1 = panel(80, "high L — climbs steadily", C.teal);
      var p2 = panel(540, "high B — flat, then one jump", C.orange);
      var c1 = S("polyline", { fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var c2 = S("polyline", { fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var crit = S("g", {}, g);
      S("line", { x1: 0, y1: 0, x2: 0, y2: 190, stroke: C.red, "stroke-dasharray": "5 5", "stroke-width": 1.6 }, crit);
      var critTx = TX(crit, 6, 182, "critical scale", { "font-size": 13, fill: C.red });
      TX(g, 60, 430, "Both divide overall improvement I(y) by typical step-to-step change — RMS for L, median-square for B.", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var e = ease(t), N = 9;
          function pts(f) {
            var a = [];
            for (var i = 0; i < N; i++) a.push((i * 320 / (N - 1)) + "," + (190 - 170 * f(i / (N - 1))));
            return a;
          }
          var cut1 = Math.max(2, Math.ceil(N * clamp(e * 1.4, 0, 1)));
          var cut2 = Math.max(2, Math.ceil(N * clamp(e * 1.4 - 0.2, 0, 1)));
          c1.setAttribute("points", pts(function (u) { return 0.08 + 0.85 * u; }).slice(0, cut1).join(" "));
          c2.setAttribute("points", pts(function (u) { return u < 0.6 ? 0.08 : 0.08 + 0.85 * (u - 0.6) / 0.4; }).slice(0, cut2).join(" "));
          c1.setAttribute("transform", "translate(80,170)");
          c2.setAttribute("transform", "translate(540,170)");
          crit.setAttribute("transform", "translate(" + (540 + 320 * 0.6) + ",170)");
          crit.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
        }
      };
    });

  /* ============ scene 7 — headline results ============ */
  step("Headline: scale helps everywhere, but the best models stay below 20 while humans sit near 100 — and bias grows.",
    "Bias rises with scale on ambiguous contexts (6 tasks); formatting alone can move scores (Figures 10-13)",
    function (g) {
      TX(g, 60, 122, "What 204 hard tasks say about 2022-era models", { "font-size": 19, fill: C.ink, "font-weight": 800 });
      var rows = [];
      var items = [
        { k: "< 20", d: "best aggregate model score on the 0-100 scale", c: C.red },
        { k: "≈ 100", d: "human expert rater performance", c: C.blue },
        { k: "-0.066 to -0.069", d: "cross-entropy exponents: GPT, BIG-G, sparse — nearly identical", c: C.teal },
        { k: "0.2-0.3 / 0.25-0.45", d: "Brier / ECE: calibration poor but improving with scale", c: C.violet },
        { k: "grows", d: "bias with scale on ambiguous-context tasks", c: C.orange }
      ];
      items.forEach(function (it, i) {
        var y = 165 + i * 58;
        var rg = S("g", {}, g);
        rows.push(rg);
        S("rect", { x: 60, y: y - 24, width: 700, height: 46, rx: 8, fill: "#141b23", stroke: C.line }, rg);
        TX(rg, 84, y + 6, it.k, { "font-size": 17, fill: it.c, "font-weight": 800 });
        TX(rg, 300, y + 6, it.d, { "font-size": 14, fill: C.sub });
      });
      return {
        update: function (t) {
          var e = ease(t);
          rows.forEach(function (n, i) { n.setAttribute("opacity", clamp(e * 6 - i, 0, 1)); });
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
    TX(svg, 40, 54, "BIG-bench: 204 tasks beyond today's models", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Beyond the Imitation Game: 450 authors, 132 institutions, one shared 0-100 ruler.",
      { "font-size": 17, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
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