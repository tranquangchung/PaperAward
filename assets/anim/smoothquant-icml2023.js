/* SmoothQuant: Accurate and Efficient Post-Training Quantization for Large Language Models (Xiao et al., ICML 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/smoothquant-icml2023.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
  /* ============ scene 1 — the problem: a few activation channels are enormous ============ */
  step("In OPT-13B, a few activation channels reach magnitudes over 70 while most channels are far smaller - and they sit in the same channels on every token.",
    "Problem: activation outliers", function (g) {
      var vals = [6, 9, 7, 8, 72, 6, 8, 7, 9, 6, 7, 8, 7, 9, 8, 71, 6, 9, 7, 8];
      var bars = [], i, wbars = [];
      TX(g, 70, 140, "Activations - one layer, OPT-13B (Fig 4)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      for (i = 0; i < 20; i++) {
        var hot = vals[i] > 20;
        bars.push(S("rect", { x: 70 + i * 19, y: 370, width: 13, height: 0, fill: hot ? C.red : C.slate, rx: 2 }, g));
      }
      var ann = TX(g, 70, 120, "channel max > 70 - on every token", { "font-size": 14, fill: C.red, opacity: 0 });
      S("line", { x1: 40, y1: 370, x2: 460, y2: 370, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 540, 140, "Weights - flat and uniform", { "font-size": 17, "font-weight": 700, fill: C.ink });
      for (i = 0; i < 20; i++) wbars.push(S("rect", { x: 540 + i * 19, y: 370, width: 13, height: 0, fill: C.teal, rx: 2 }, g));
      S("line", { x1: 510, y1: 370, x2: 930, y2: 370, stroke: C.line, "stroke-width": 1.5 }, g);
      var note = TX(g, 70, 402, "One INT8 step size must span the biggest value: illustrative: normal channels keep only a few of the 256 levels.", { "font-size": 15, fill: C.sub, opacity: 0 });
      var ctrs = makeCounters(g, [
        { x: 200, c: C.red, label: "outliers vs the rest" }, { x: 520, c: C.orange, label: "levels a normal channel keeps" }, { x: 800, c: C.ink, label: "biggest activation (OPT-13B)" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          for (i = 0; i < 20; i++) {
            var e = ease(clamp((t - i * 0.02) / 0.4, 0, 1));
            var h = (vals[i] > 20 ? vals[i] * 2.6 : vals[i] * 2.6) * e;
            bars[i].setAttribute("height", h); bars[i].setAttribute("y", 370 - h);
            var h2 = 42 * ease(clamp((t - 0.1 - i * 0.02) / 0.4, 0, 1));
            wbars[i].setAttribute("height", h2); wbars[i].setAttribute("y", 370 - h2);
          }
          ann.setAttribute("opacity", ease(clamp((t - 0.55) / 0.2, 0, 1)));
          note.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
          ctrs.hide(ease(clamp((t - 0.7) / 0.25, 0, 1)));
          ctrs.set(["~100x", "2-3", "70+"]);
        }
      };
    });

  /* ============ scene 2 — why the obvious fixes fail ============ */
  step("Per-channel scales fix weights but not activations: input channels are the GEMM's inner dimension, where no scale can be applied. Baselines pay for it.",
    "Why naive fixes fail", function (g) {
      var i, j;
      TX(g, 60, 132, "The GEMM blocks inner-dimension scales", { "font-size": 17, "font-weight": 700, fill: C.ink });
      for (i = 0; i < 4; i++) for (j = 0; j < 6; j++)
        S("rect", { x: 70 + j * 24, y: 160 + i * 24, width: 22, height: 22, fill: j === 4 ? C.red : C.slate, rx: 2 }, g);
      TX(g, 60, 280, "X  (T x Ci)", { "font-size": 14, fill: C.sub });
      TX(g, 226, 200, "x", { "font-size": 26, fill: C.sub });
      for (i = 0; i < 6; i++) for (j = 0; j < 4; j++)
        S("rect", { x: 266 + j * 24, y: 160 + i * 24, width: 22, height: 22, fill: i === 4 ? C.red : C.slate, rx: 2 }, g);
      TX(g, 266, 330, "W  (Ci x Co)", { "font-size": 14, fill: C.sub });
      TX(g, 380, 200, "= Y", { "font-size": 22, fill: C.sub });
      var inner = TX(g, 70, 356, "Ci: partial sums share one accumulator - scales cannot live here", { "font-size": 14, fill: C.red, opacity: 0 });
      var outer = TX(g, 70, 382, "Tokens and output channels: rescaling before/after is fine", { "font-size": 14, fill: C.teal, opacity: 0 });
      var rows = [
        ["Naive W8A8: fast, accuracy collapses", "71.6 -> 32.3 (OPT-175B)"],
        ["LLM.int8(): keeps FP16 for outliers", "237ms vs FP16's 153ms (13B, bs4)"],
        ["Per-channel weights alone: not enough", "activations still carry the outliers"]
      ];
      for (i = 0; i < 3; i++) {
        TX(g, 560, 150 + i * 78, rows[i][0], { "font-size": 15, fill: C.ink });
        TX(g, 560, 172 + i * 78, rows[i][1], { "font-size": 14, fill: C.sub });
      }
      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "INT8 GEMM throughput" }, { x: 520, c: C.ink, label: "per-channel W8A8, OPT-175B" }, { x: 800, c: C.red, label: "naive W8A8, OPT-175B" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          inner.setAttribute("opacity", ease(clamp((t - 0.35) / 0.2, 0, 1)));
          outer.setAttribute("opacity", ease(clamp((t - 0.5) / 0.2, 0, 1)));
          ctrs.hide(ease(clamp((t - 0.7) / 0.25, 0, 1)));
          ctrs.set(["2x", "71.4", "32.3"]);
        }
      };
    });  /* ============ scene 3 — the fix: an exact rescale, done offline ============ */
  step("Divide each activation channel by s and multiply each weight row by the same s: the product is unchanged, and the whole transform runs offline.",
    "The fix: migrate the difficulty", function (g) {
      TX(g, 60, 134, "Y = X W   =   (X diag(s)^-1) (diag(s) W)      exact - nothing is lost", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var vals = [8, 64, 7, 9];
      var i, xb = [], xs = [], wb = [], ws = [];
      TX(g, 70, 172, "Activations before", { "font-size": 15, fill: C.sub });
      for (i = 0; i < 4; i++) xb.push(S("rect", { x: 70 + i * 34, y: 300, width: 26, height: 0, fill: vals[i] > 20 ? C.red : C.slate, rx: 2 }, g));
      TX(g, 250, 240, "divide by s", { "font-size": 15, fill: C.orange });
      arrow(g, 230, 248, 292, 248, C.orange);
      TX(g, 320, 172, "after: all similar", { "font-size": 15, fill: C.teal });
      for (i = 0; i < 4; i++) xs.push(S("rect", { x: 320 + i * 34, y: 300, width: 26, height: 0, fill: C.teal, rx: 2 }, g));
      TX(g, 500, 172, "Weights before", { "font-size": 15, fill: C.sub });
      for (i = 0; i < 4; i++) wb.push(S("rect", { x: 500 + i * 34, y: 300, width: 26, height: 0, fill: C.slate, rx: 2 }, g));
      TX(g, 680, 240, "times s", { "font-size": 15, fill: C.orange });
      arrow(g, 660, 248, 722, 248, C.orange);
      TX(g, 750, 172, "still flat", { "font-size": 15, fill: C.teal });
      for (i = 0; i < 4; i++) ws.push(S("rect", { x: 750 + i * 34, y: 300, width: 26, height: 0, fill: C.teal, rx: 2 }, g));
      S("line", { x1: 60, y1: 300, x2: 920, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g);
      var f1 = TX(g, 70, 344, "s_j = max|X_j|^alpha / max|W_j|^(1-alpha), measured on 512 Pile sentences", { "font-size": 15, fill: C.sub, opacity: 0 });
      var f2 = TX(g, 70, 372, "s folds into the previous layer offline: zero extra work at runtime", { "font-size": 15, fill: C.sub, opacity: 0 });
      var f3 = TX(g, 70, 400, "toy example: outlier channel max 64 -> 11.3, its weight max 2 -> 11.3", { "font-size": 15, fill: C.teal, opacity: 0 });
      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "the math is unchanged" }, { x: 520, c: C.orange, label: "calibration sentences" }, { x: 800, c: C.ink, label: "extra runtime work" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          for (i = 0; i < 4; i++) {
            var e = ease(clamp((t - i * 0.05) / 0.35, 0, 1));
            var hb = vals[i] * 1.9 * e, hs = (vals[i] > 20 ? 24 : 30) * e;
            xb[i].setAttribute("height", hb); xb[i].setAttribute("y", 300 - hb);
            xs[i].setAttribute("height", hs); xs[i].setAttribute("y", 300 - hs);
            var wbh = (vals[i] > 20 ? 20 : 26) * e, wsh = (vals[i] > 20 ? 38 : 24) * e;
            wb[i].setAttribute("height", wbh); wb[i].setAttribute("y", 300 - wbh);
            ws[i].setAttribute("height", wsh); ws[i].setAttribute("y", 300 - wsh);
          }
          f1.setAttribute("opacity", ease(clamp((t - 0.45) / 0.2, 0, 1)));
          f2.setAttribute("opacity", ease(clamp((t - 0.6) / 0.2, 0, 1)));
          f3.setAttribute("opacity", ease(clamp((t - 0.72) / 0.2, 0, 1)));
          ctrs.hide(ease(clamp((t - 0.75) / 0.25, 0, 1)));
          ctrs.set(["exact", "512", "0"]);
        }
      };
    });

  /* ============ scene 4 — the alpha dial ============ */
  step("alpha decides who absorbs the difficulty. Both extremes fail; the sweet spot is 0.4-0.6, with per-family optima measured on a small validation set.",
    "The alpha dial", function (g) {
      var ax0 = 110, ax1 = 870, ay = 250;
      function px(a) { return ax0 + (ax1 - ax0) * a; }
      S("rect", { x: px(0), y: ay - 14, width: px(0.4) - px(0), height: 28, fill: C.red, opacity: 0.35, rx: 6 }, g);
      S("rect", { x: px(0.4), y: ay - 14, width: px(0.6) - px(0.4), height: 28, fill: C.teal, opacity: 0.5, rx: 6 }, g);
      S("rect", { x: px(0.6), y: ay - 14, width: px(1) - px(0.6), height: 28, fill: C.orange, opacity: 0.35, rx: 6 }, g);
      S("line", { x1: ax0, y1: ay, x2: ax1, y2: ay, stroke: C.sub, "stroke-width": 1.5 }, g);
      var ticks = [0, 0.4, 0.5, 0.6, 0.8, 1], i;
      for (i = 0; i < ticks.length; i++) {
        S("line", { x1: px(ticks[i]), y1: ay - 20, x2: px(ticks[i]), y2: ay + 20, stroke: C.sub, "stroke-width": 1.5 }, g);
        TX(g, px(ticks[i]), ay + 44, String(ticks[i]), { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, px(0.2), ay + 74, "alpha < 0.4: activations suffer", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      TX(g, px(0.5), ay + 74, "0.4-0.6 sweet spot", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, px(0.8), ay + 74, "alpha > 0.6: weights suffer", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      var pins = [[0.5, "OPT / BLOOM", C.teal, 0], [0.75, "GLM-130B", C.blue, 0], [0.8, "LLaMA", C.violet, -42]];
      var pg = [];
      for (i = 0; i < pins.length; i++) {
        var p = S("g", { opacity: 0 }, g);
        S("circle", { cx: px(pins[i][0]), cy: ay - 64 + pins[i][3], r: 7, fill: pins[i][2] }, p);
        TX(p, px(pins[i][0]), ay - 82 + pins[i][3], pins[i][1], { "font-size": 14, fill: pins[i][2], "text-anchor": "middle" });
        pg.push(p);
      }
      var b1 = TX(g, 70, 372, "O3 = everything static per-tensor INT8: the fastest variant (112ms, OPT-13B bs4 @256)", { "font-size": 15, fill: C.sub, opacity: 0 });
      var b2 = TX(g, 70, 400, "No gradients, no retraining - just re-parameterized weights + 512 calibration sentences", { "font-size": 15, fill: C.sub, opacity: 0 });
      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "alpha: OPT / BLOOM" }, { x: 520, c: C.blue, label: "alpha: GLM-130B" }, { x: 800, c: C.violet, label: "alpha: LLaMA" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          for (i = 0; i < pg.length; i++) pg[i].setAttribute("opacity", ease(clamp((t - 0.3 - i * 0.15) / 0.2, 0, 1)));
          b1.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
          b2.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
          ctrs.hide(ease(clamp((t - 0.75) / 0.25, 0, 1)));
          ctrs.set(["0.5", "0.75", "0.8"]);
        }
      };
    });  /* ============ scene 5 — headline: INT8 serving wins ============ */
  step("SmoothQuant-O3 keeps FP16 accuracy while serving up to 1.56x faster with nearly half the memory - MT-NLG-530B fits on a single node of 8 GPUs.",
    "Headline result", function (g) {
      TX(g, 60, 134, "Decoding latency, ms (batch 4, FasterTransformer)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var rows = [
        ["OPT-13B @256", 152.6, 112.1],
        ["OPT-13B @512", 296.3, 223.1],
        ["OPT-30B @256", 343.0, 227.6],
        ["OPT-30B @512", 659.9, 458.4]
      ];
      var i, bf = [], bo = [], sc = 0.5, y0 = 160;
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y0 + i * 62, rows[i][0], { "font-size": 14, fill: C.sub });
        bf.push(S("rect", { x: 220, y: y0 + i * 62 - 14, width: 0, height: 16, fill: C.slate, rx: 3 }, g));
        bo.push(S("rect", { x: 220, y: y0 + i * 62 + 6, width: 0, height: 16, fill: C.teal, rx: 3 }, g));
      }
      var lab = [];
      for (i = 0; i < rows.length; i++) {
        lab.push(TX(g, 232 + rows[i][1] * sc, y0 + i * 62 - 1, rows[i][1] + " ms", { "font-size": 13, fill: C.sub, opacity: 0 }));
        lab.push(TX(g, 232 + rows[i][2] * sc, y0 + i * 62 + 19, rows[i][2] + " ms", { "font-size": 13, fill: C.teal, opacity: 0 }));
      }
      TX(g, 640, 134, "Memory & GPUs (MT-NLG-530B)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var gp = [], j;
      for (i = 0; i < 2; i++) for (j = 0; j < 8; j++)
        gp.push(S("rect", { x: 640 + (j % 8) * 32, y: 150 + i * 40, width: 26, height: 26, fill: i === 0 ? C.slate : C.teal, rx: 4, opacity: 0 }, g));
      var t16 = TX(g, 640, 250, "FP16: 16 GPUs, 1095 GB", { "font-size": 14, fill: C.sub, opacity: 0 });
      var t8 = TX(g, 640, 272, "INT8: 8 GPUs, 570 GB  (bs 1024)", { "font-size": 14, fill: C.teal, opacity: 0 });
      var big = TX(g, 640, 310, "1.56x faster, ~2x less memory", { "font-size": 19, "font-weight": 800, fill: C.teal, opacity: 0 });
      var big2 = TX(g, 640, 338, "same accuracy: 73.1% avg (Table 8)", { "font-size": 14, fill: C.sub, opacity: 0 });
      var ctrs = makeCounters(g, [
        { x: 200, c: C.teal, label: "max latency cut" }, { x: 520, c: C.ink, label: "memory saving" }, { x: 800, c: C.blue, label: "one node, 8 GPUs" }
      ]);
      ctrs.hide(0);
      return {
        update: function (t) {
          for (i = 0; i < rows.length; i++) {
            var e = ease(clamp((t - i * 0.07) / 0.3, 0, 1));
            bf[i].setAttribute("width", rows[i][1] * sc * e);
            bo[i].setAttribute("width", rows[i][2] * sc * e);
            lab[i * 2].setAttribute("opacity", ease(clamp((t - 0.35 - i * 0.07) / 0.15, 0, 1)));
            lab[i * 2 + 1].setAttribute("opacity", ease(clamp((t - 0.4 - i * 0.07) / 0.15, 0, 1)));
          }
          for (j = 0; j < gp.length; j++) gp[j].setAttribute("opacity", ease(clamp((t - 0.45 - j * 0.015) / 0.15, 0, 1)));
          t16.setAttribute("opacity", ease(clamp((t - 0.6) / 0.15, 0, 1)));
          t8.setAttribute("opacity", ease(clamp((t - 0.68) / 0.15, 0, 1)));
          big.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
          big2.setAttribute("opacity", ease(clamp((t - 0.82) / 0.2, 0, 1)));
          ctrs.hide(ease(clamp((t - 0.8) / 0.2, 0, 1)));
          ctrs.set(["1.56x", "~2x", "530B"]);
        }
      };
    });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SmoothQuant: Accurate and Efficient Post-Training Quantization for LLMs", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Guangxuan Xiao et al. (ICML 2023): rescale activations and weights by the same factor - plain INT8 serving works", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
