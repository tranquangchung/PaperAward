/* Root Mean Square Layer Normalization (arXiv 1910.07467, NeurIPS 2019) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/rmsnorm-neurips2019.js"></script>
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
  /* ============ scene 1 — two statistics vs one (eqs 2-4) ============ */
  step("LayerNorm subtracts the mean, then divides by the centered std-dev: two dependent passes. RMSNorm deletes both and divides by the root mean square: one statistic. When mean(a) = 0 they are exactly equal.",
    "Eqs. 2\u20134: RMSNorm = LayerNorm minus the re-centering \u2014 same job, half the statistics",
    function (g) {
      var qL = S("g", {}, g), qR = S("g", {}, g);
      var acts = [1, 2, 3, 6];
      function cells(q, x0, y, vals, fill, stroke) {
        for (var i = 0; i < 4; i++) {
          S("rect", { x: x0 + i * 64, y: y, width: 56, height: 34, rx: 6, fill: fill, stroke: stroke, "stroke-width": 1.4 }, q);
          TX(q, x0 + i * 64 + 28, y + 22, vals[i], { "font-size": 13, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
        }
      }
      box(qL, 40, 108, 430, 268, C.line, null);
      TX(qL, 58, 134, "LayerNorm: two statistics", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      TX(qL, 58, 162, "a =", { "font-size": 13, fill: C.sub });
      cells(qL, 92, 146, ["1", "2", "3", "6"], "#c9d2db", C.dim);
      var p1 = S("g", {}, qL), p2 = S("g", {}, qL);
      TX(p1, 58, 218, "pass 1:  \u03BC = (1+2+3+6)/4 = 3.00", { "font-size": 12.5, fill: C.blue, "font-weight": 700 });
      TX(p1, 58, 240, "subtract:  a \u2212 \u03BC = [\u22122, \u22121, 0, 3]", { "font-size": 12, fill: C.sub });
      TX(p2, 58, 272, "pass 2:  \u03C3 = \u221A(mean((a\u2212\u03BC)\u00B2)) = 1.58", { "font-size": 12.5, fill: C.blue, "font-weight": 700 });
      TX(p2, 58, 294, "divide:  (a\u2212\u03BC)/\u03C3 = [\u22121.27, \u22120.63, 0, 1.90]", { "font-size": 12, fill: C.sub });
      TX(qL, 58, 330, "then \u00D7 gain g, + bias b, activate f", { "font-size": 12, fill: C.dim });
      TX(qL, 58, 352, "pass 2 depends on pass 1 \u2014 sequential.", { "font-size": 12, fill: C.red });
      box(qR, 510, 108, 430, 268, C.line, null);
      TX(qR, 528, 134, "RMSNorm: one statistic", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
      TX(qR, 528, 162, "a =", { "font-size": 13, fill: C.sub });
      cells(qR, 562, 146, ["1", "2", "3", "6"], "#c9d2db", C.dim);
      var p3 = S("g", {}, qR);
      TX(p3, 528, 218, "pass 1 (only):  RMS(a) = \u221A((1+4+9+36)/4)", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(p3, 528, 240, "= \u221A12.5 = 3.54   \u2014 one scalar divisor", { "font-size": 12, fill: C.sub });
      TX(p3, 528, 272, "divide:  a/RMS(a) = [0.28, 0.57, 0.85, 1.70]", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      TX(p3, 528, 294, "then \u00D7 gain g, + bias b, activate f", { "font-size": 12, fill: C.dim });
      TX(qR, 528, 330, "mean(a) = 0  \u21D2  RMS(a) = \u03C3  \u21D2  same as LayerNorm", { "font-size": 12, fill: C.teal, "font-weight": 700 });
      TX(qR, 528, 352, "no mean pass, no variance pass.", { "font-size": 12, fill: C.dim });
      return {
        update: function (t) {
          qL.setAttribute("opacity", clamp(ease(t) * 2, 0, 1));
          qR.setAttribute("opacity", clamp(ease(t) * 2 - 0.4, 0, 1));
          p1.setAttribute("opacity", clamp(ease(t) * 3 - 0.5, 0, 1));
          p2.setAttribute("opacity", clamp(ease(t) * 3 - 1.0, 0, 1));
          p3.setAttribute("opacity", clamp(ease(t) * 3 - 0.8, 0, 1));
        }
      };
    });

  /* ============ scene 2 — re-scaling invariance (eqs 6-7) ============ */
  step("The one property RMSNorm keeps: RMS is linear, so scaling inputs or weights by any factor scales numerator and divisor equally \u2014 the normalized output does not move at all.",
    "Eqs. 6\u20137: RMS(\u03B1x) = \u03B1\u00B7RMS(x),  W\u2032 = \u03B4W \u21D2 y\u2032 = y \u2014 re-scaling invariance intact",
    function (g) {
      var q = S("g", {}, g);
      box(q, 40, 112, 880, 250, C.line, null);
      TX(q, 60, 140, "RMS(\u03B1x) = \u03B1 \u00B7 RMS(x)", { "font-size": 17, fill: C.teal, "font-weight": 800 });
      TX(q, 60, 166, "Scale every summed input by \u03B1 \u2192 the divisor grows by \u03B1 \u2192 the output is unchanged.", { "font-size": 12.5, fill: C.sub });
      var rows = [
        { y: 200, lab: "\u03B1 = 1", a: ["1", "2", "3", "6"], rms: "RMS = 3.54" },
        { y: 288, lab: "\u03B1 = 2", a: ["2", "4", "6", "12"], rms: "RMS = 7.07" }
      ];
      var outs = ["0.28", "0.57", "0.85", "1.70"];
      rows.forEach(function (r) {
        TX(q, 60, r.y + 22, r.lab, { "font-size": 13, fill: C.ink, "font-weight": 700 });
        for (var i = 0; i < 4; i++) {
          S("rect", { x: 120 + i * 64, y: r.y, width: 56, height: 34, rx: 6, fill: "#c9d2db", stroke: C.dim, "stroke-width": 1.2 }, q);
          TX(q, 120 + i * 64 + 28, r.y + 22, r.a[i], { "font-size": 13, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
        }
        TX(q, 400, r.y + 22, r.rms, { "font-size": 13, fill: C.teal, "font-weight": 700 });
        TX(q, 520, r.y + 22, "\u00F7 RMS", { "font-size": 12, fill: C.dim });
        TX(q, 585, r.y + 22, "\u2192", { "font-size": 14, fill: C.dim });
        for (var j = 0; j < 4; j++) {
          S("rect", { x: 620 + j * 64, y: r.y, width: 56, height: 34, rx: 6, fill: "#123c37", stroke: C.teal, "stroke-width": 1.4 }, q);
          TX(q, 620 + j * 64 + 28, r.y + 22, outs[j], { "font-size": 12.5, fill: "#7fe0d0", "font-weight": 700, "text-anchor": "middle" });
        }
      });
      S("line", { x1: 880, y1: 190, x2: 880, y2: 330, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5,4" }, q);
      TX(q, 700, 350, "output identical in both rows \u2014 invariance", { "font-size": 12, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
      TX(q, 60, 392, "Same argument for scaling W by \u03B4 (eq. 7); LayerNorm shares it. What RMSNorm gives up is re-centering \u2014 and quality does not miss it.", { "font-size": 12.5, fill: C.sub });
      return {
        update: function (t) {
          q.setAttribute("opacity", clamp(ease(t) * 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 3 — gradient: implicit learning-rate adaptor (eqs 9-10) ============ */
  step("The weight gradient carries a matrix R that shrinks as weights grow: scale W by \u03B4 and R becomes R/\u03B4. Big-norm layers automatically take smaller steps \u2014 a built-in learning-rate adaptor.",
    "Eqs. 9\u201310: \u2202L/\u2202W invariant to input scaling; negatively correlated with weight scaling (R\u2032 = R/\u03B4)",
    function (g) {
      var q = S("g", {}, g);
      box(q, 40, 112, 430, 250, C.line, null);
      TX(q, 58, 138, "The gradient machinery", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(q, 58, 170, "RMS is quadratic \u21D2 weight gradient is complex:", { "font-size": 12, fill: C.sub });
      TX(q, 58, 196, "\u2202L/\u2202W = \u03A3\u1D62 x\u1D40 \u2297 diag(g\u2299\u2202L/\u2202v) \u00D7 R", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(q, 58, 224, "R = (1/RMS(a)) [ I \u2212 (Wx)(Wx)\u1D40 / (n\u00B7RMS(a)\u00B2) ]", { "font-size": 13, fill: C.violet, "font-weight": 700 });
      TX(q, 58, 262, "W\u2032 = \u03B4W   \u21D2   R\u2032 = R / \u03B4", { "font-size": 15, fill: C.orange, "font-weight": 800 });
      TX(q, 58, 294, "Input scaling x\u2032 = \u03B4x:  \u2202L/\u2202W unchanged.", { "font-size": 12, fill: C.sub });
      TX(q, 58, 318, "Weight scaling W\u2032 = \u03B4W:  \u2202L/\u2202W shrinks by \u03B4.", { "font-size": 12, fill: C.sub });
      TX(q, 58, 346, "g, b gradients see only normalized values \u2014 scale-invariant.", { "font-size": 11.5, fill: C.dim });
      box(q, 510, 112, 410, 250, C.line, null);
      TX(q, 528, 138, "Weight norm vs gradient norm", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var bars = [{ x: 560, w: 1.00, lab: "\u2016W\u2016=1" }, { x: 680, w: 0.50, lab: "\u2016W\u2016=2" }, { x: 800, w: 0.25, lab: "\u2016W\u2016=4" }];
      S("line", { x1: 540, y1: 320, x2: 890, y2: 320, stroke: C.dim, "stroke-width": 1.2 }, q);
      var bs = [];
      bars.forEach(function (b) {
        var h = 150 * b.w;
        var r = S("rect", { x: b.x, y: 320 - h, width: 56, height: h, rx: 4, fill: "#274a63", stroke: C.blue, "stroke-width": 1.4 }, q);
        TX(q, b.x + 28, 340, b.lab, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        TX(q, b.x + 28, 320 - h - 8, "\u2016\u2202L/\u2202W\u2016 = " + b.w.toFixed(2), { "font-size": 11.5, fill: C.blue, "font-weight": 700, "text-anchor": "middle" });
        bs.push({ r: r, h: h, y0: 320 - h });
      });
      TX(q, 715, 356, "\u2202L/\u2202W \u2193 as \u2016W\u2016 \u2191 : no large-norm blow-up", { "font-size": 11.5, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          q.setAttribute("opacity", clamp(ease(t) * 1.6, 0, 1));
          bs.forEach(function (b, i) {
            var k = clamp(ease(t) * 2.5 - 0.4 - i * 0.3, 0, 1);
            var h = b.h * k;
            b.r.setAttribute("height", Math.max(h, 0.1));
            b.r.setAttribute("y", 320 - h);
          });
        }
      };
    });

  /* ============ scene 4 — MT results: quality kept, time saved (Tables 2 & 4) ============ */
  step("RNNSearch on WMT14 (TensorFlow): LayerNorm is 67% slower than the plain baseline; RMSNorm restores quality at 501s vs 665s. The Transformer's un-normalized baseline cannot even train.",
    "Tables 2 & 4: Test14/17 SacreBLEU + seconds per 1k steps; speedup of RMSNorm vs LayerNorm in brackets",
    function (g) {
      var q = S("g", {}, g);
      box(q, 40, 108, 450, 270, C.line, null);
      TX(q, 58, 134, "RNNSearch \u00B7 WMT14 En-De (Table 2)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var rows = [
        { lab: "Baseline", bleu: "21.7 / 23.4", t: 399, col: "#c8ced4" },
        { lab: "LayerNorm", bleu: "22.6 / 23.6", t: 665, col: "#c25b4e" },
        { lab: "RMSNorm", bleu: "22.4 / 23.7", t: 501, col: "#1c9e8f" },
        { lab: "pRMSNorm", bleu: "22.6 / 23.1", t: 493, col: "#3f7fbf" }
      ];
      var scale = 0.40, by = 300;
      rows.forEach(function (r, i) {
        var y = 158 + i * 40;
        TX(q, 58, y + 15, r.lab, { "font-size": 12, fill: C.ink, "font-weight": 700 });
        var w = r.t * scale;
        S("rect", { x: 168, y: y, width: w, height: 22, rx: 4, fill: r.col }, q);
        TX(q, 168 + w + 8, y + 15, r.t + "s", { "font-size": 11.5, fill: C.sub, "font-weight": 700 });
      });
      TX(q, 58, 328, "BLEU Test14/17: Base 21.7/23.4 \u00B7 LN 22.6/23.6 \u00B7 RMS 22.4/23.7", { "font-size": 11.5, fill: C.sub });
      TX(q, 58, 348, "pRMS 22.6/23.1 \u2014 parity within 0.2 BLEU of LayerNorm", { "font-size": 11.5, fill: C.sub });
      TX(q, 58, 368, "Speedup vs LayerNorm: RMSNorm (24.7%) \u00B7 pRMSNorm (25.9%)", { "font-size": 11.5, fill: C.teal, "font-weight": 700 });
      box(q, 530, 108, 390, 270, C.line, null);
      TX(q, 548, 134, "Transformer base (Table 4)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var rws = [
        { lab: "Baseline", bleu: "FAILS", t: "210s", bad: true },
        { lab: "LayerNorm", bleu: "26.6 / 27.7", t: "248s", bad: false },
        { lab: "RMSNorm", bleu: "26.8 / 27.7", t: "231s (6.9%)", bad: false },
        { lab: "pRMSNorm", bleu: "26.5 / 27.8", t: "225s (9.3%)", bad: false }
      ];
      rws.forEach(function (r, i) {
        var y = 158 + i * 44;
        TX(q, 548, y + 15, r.lab, { "font-size": 12, fill: r.bad ? C.red : C.ink, "font-weight": 700 });
        if (r.bad) { TX(q, 668, y + 15, "\u2716 training diverges", { "font-size": 12, fill: C.red, "font-weight": 700 }); }
        else { TX(q, 668, y + 15, r.bleu, { "font-size": 12, fill: C.ink }); }
        TX(q, 668, y + 33, "time: " + r.t, { "font-size": 11, fill: C.dim });
      });
      TX(q, 548, 350, "Fewer sequential norms here \u21D2 smallest speedup (6.9%).", { "font-size": 11.5, fill: C.sub });
      return {
        update: function (t) {
          q.setAttribute("opacity", clamp(ease(t) * 1.6, 0, 1));
        }
      };
    });

  /* ============ scene 5 — headline: speedups everywhere ============ */
  step("Six benchmarks, one change: RMSNorm is faster than LayerNorm everywhere \u2014 6.9% on the Transformer up to 63.9% for pRMSNorm on order-embedding \u2014 at equal quality.",
    "Tables 3, 6, 8, 10: speedups of RMSNorm (and pRMSNorm) vs LayerNorm, per benchmark",
    function (g) {
      var q = S("g", {}, g);
      TX(q, 60, 128, "Speedup vs LayerNorm (%)", { "font-size": 15, fill: C.ink, "font-weight": 800 });
      var bars = [
        { lab: "Transformer", v: 6.9, x: 70 },
        { lab: "Reader", v: 15.1, x: 190 },
        { lab: "RNNSearch TF", v: 24.7, x: 310 },
        { lab: "CIFAR-10", v: 20.5, x: 430 },
        { lab: "RNNSearch Th", v: 34.0, x: 550 },
        { lab: "Ord-embed", v: 40.8, x: 670 }
      ];
      var scale = 5.0, by = 330;
      S("line", { x1: 60, y1: by, x2: 780, y2: by, stroke: C.dim, "stroke-width": 1.2 }, q);
      var bs = [];
      bars.forEach(function (b) {
        var h = b.v * scale;
        var r = S("rect", { x: b.x, y: by - h, width: 88, height: h, rx: 4, fill: b.v >= 30 ? "#1c9e8f" : "#3f7fbf" }, q);
        TX(q, b.x + 44, by + 18, b.lab, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
        var tv = TX(q, b.x + 44, by - h - 8, b.v.toFixed(1) + "%", { "font-size": 12.5, fill: C.ink, "font-weight": 800, "text-anchor": "middle" });
        bs.push({ r: r, h: h, tv: tv });
      });
      TX(q, 836, 200, "pRMSNorm", { "font-size": 12.5, fill: C.violet, "font-weight": 800, "text-anchor": "middle" });
      TX(q, 836, 220, "on order-embedding:", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(q, 836, 242, "63.9% faster", { "font-size": 13, fill: C.violet, "font-weight": 800, "text-anchor": "middle" });
      TX(q, 836, 270, "and 23.1% on CIFAR", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var ctr = makeCounters(q, [
        { x: 500, c: C.teal, label: "RNNSearch TF speedup (Table 2)" },
        { x: 810, c: C.violet, label: "speedup range, all benchmarks" }
      ]);
      return {
        update: function (t) {
          q.setAttribute("opacity", clamp(ease(t) * 1.6, 0, 1));
          bs.forEach(function (b, i) {
            var k = clamp(ease(t) * 2.2 - 0.3 - i * 0.12, 0, 1);
            var h = b.h * k;
            b.r.setAttribute("height", Math.max(h, 0.1));
            b.r.setAttribute("y", by - h);
            b.tv.setAttribute("y", by - h - 8);
            b.tv.setAttribute("opacity", k > 0.95 ? 1 : 0);
          });
          ctr.set(["24.7%", "7\u201364%"]);
          if (ease(t) > 0.75) { ctr.hide(false); }
        }
      };
    });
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
    TX(svg, 40, 54, "RMSNorm: LayerNorm minus the mean", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One statistic instead of two: same quality, 7-64% less normalization time.",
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
