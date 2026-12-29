/* Anomaly Transformer (ICLR 2022, arXiv 2110.02642)
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/anomaly-transformer-iclr2022.js"></script>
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
    blue: "#5aa7f0"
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

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 });
    return [r, t];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - y2 + (y2 - y1));
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }

  /* ============ scene 1 — the adjacent-concentration bias ============ */
  step("Why plain attention misses spikes: an anomaly can only relate to its neighbours.",
    "Adjacent-concentration bias — anomalies correlate with neighbours; normal points correlate with the whole series.",
    function (g) {
      var xs = [], i;
      var ys = [330, 318, 340, 322, 300, 325, 338, 315, 330, 342, 320, 305, 170, 335, 325, 312, 330, 322];
      for (i = 0; i < 18; i++) xs.push(90 + 45 * i);
      var d = "M" + xs[0] + " " + ys[0];
      for (i = 1; i < 18; i++) d += " L" + xs[i] + " " + ys[i];
      var axis = S("line", { x1: 60, y1: 380, x2: 890, y2: 380, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      var line = S("path", { d: d, stroke: C.sub, "stroke-width": 2, fill: "none", opacity: 0 }, g);
      var dots = [];
      for (i = 0; i < 18; i++) dots.push(S("circle", { cx: xs[i], cy: ys[i], r: 4, fill: i === 12 ? C.red : C.dim, opacity: 0 }, g));
      var nLab = TX(g, 270, 268, "normal point", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var aLab = TX(g, 630, 140, "anomaly spike", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var fan = [], fi = [0, 8, 15, 17], tg = [];
      for (i = 0; i < 4; i++) {
        fan.push(S("line", { x1: 270, y1: 296, x2: xs[fi[i]], y2: ys[fi[i]] - 6, stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
        tg.push(S("circle", { cx: xs[fi[i]], cy: ys[fi[i]], r: 5, fill: "none", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
      }
      var fanLab = TX(g, 300, 130, "attention spans the whole series", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var adj = [arrow(g, 618, 182, 590, 296, C.orange), arrow(g, 642, 182, 670, 326, C.orange)];
      var adjLab = TX(g, 700, 220, "softmax collapses on neighbours", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 440, "A spike looks 'normal' to its neighbours — plain relative attention gives it a weak association signal.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show([axis, line], ease(clamp(t / 0.15, 0, 1)));
          show(dots, ease(clamp((t - 0.1) / 0.15, 0, 1)));
          show([nLab, dots[4]], ease(clamp((t - 0.2) / 0.12, 0, 1)));
          show(fan, ease(clamp((t - 0.25) / 0.15, 0, 1)));
          show(tg, ease(clamp((t - 0.3) / 0.15, 0, 1)));
          show(fanLab, ease(clamp((t - 0.32) / 0.15, 0, 1)));
          show(aLab, ease(clamp((t - 0.5) / 0.1, 0, 1)));
          show(adj, ease(clamp((t - 0.55) / 0.15, 0, 1)));
          show(adjLab, ease(clamp((t - 0.62) / 0.15, 0, 1)));
          show(note, ease(clamp((t - 0.84) / 0.16, 0, 1)));
        }
      };
    });
  /* ============ scene 2 — two-branch Anomaly-Attention ============ */
  step("Anomaly-Attention keeps two distributions per time point: a Gaussian prior and learned series attention.",
    "Equations 2-3 — prior: learnable Gaussian kernel over distance; series: standard scaled dot-product attention.",
    function (g) {
      TX(g, 60, 116, "Two association distributions per point", { "font-size": 17, "font-weight": 700, fill: C.ink });
      function card(x, col, head, fmla, l1, l2, bars) {
        var b = box(g, x, 140, 360, 240, "", col);
        var h = TX(g, x + 180, 180, head, { "font-size": 16, "font-weight": 800, fill: col, "text-anchor": "middle", opacity: 0 });
        var f = TX(g, x + 180, 212, fmla, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var base = 330, rects = [], i;
        for (i = 0; i < 7; i++) {
          rects.push(S("rect", { x: x + 70 + i * 32, y: base, width: 20, height: 0, rx: 2, fill: col, opacity: 0.9 }, g));
        }
        var a = TX(g, x + 180, 356, l1, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        var c = TX(g, x + 180, 376, l2, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
        return { b: b, h: h, f: f, a: a, c: c, rects: rects, bars: bars, x: x, base: base };
      }
      var P = card(90, C.teal, "Prior-association  P", "P(i, t) ∝ exp(−d(i, t) / σ)",
        "learnable Gaussian kernel over distance", "adjacent-concentration, built in",
        [6, 14, 34, 62, 34, 14, 6]);
      var Sv = card(510, C.blue, "Series-association  S", "S = Softmax(Q Kᵀ / √d)",
        "learned attention over the whole series", "period, trend, long-range structure",
        [26, 40, 34, 30, 38, 44, 28]);
      var merge = box(g, 300, 408, 360, 46, "Anomaly-Attention = both branches, per head", C.orange, 13.5);
      var down = [arrow(g, 270, 392, 400, 404, C.dim), arrow(g, 690, 392, 560, 404, C.dim)];
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.18, 0, 1));
          show([P.b, P.h, P.f], e1);
          show(P.rects, e1);
          for (var i = 0; i < 7; i++) {
            P.rects[i].setAttribute("height", P.bars[i] * ease(clamp((t - 0.12) / 0.16, 0, 1)));
            P.rects[i].setAttribute("y", P.base - P.bars[i] * ease(clamp((t - 0.12) / 0.16, 0, 1)));
          }
          show([P.a, P.c], ease(clamp((t - 0.24) / 0.14, 0, 1)));
          var e2 = ease(clamp((t - 0.34) / 0.18, 0, 1));
          show([Sv.b, Sv.h, Sv.f], e2);
          show(Sv.rects, e2);
          for (i = 0; i < 7; i++) {
            Sv.rects[i].setAttribute("height", Sv.bars[i] * ease(clamp((t - 0.46) / 0.16, 0, 1)));
            Sv.rects[i].setAttribute("y", Sv.base - Sv.bars[i] * ease(clamp((t - 0.46) / 0.16, 0, 1)));
          }
          show([Sv.a, Sv.c], ease(clamp((t - 0.58) / 0.14, 0, 1)));
          show(down, ease(clamp((t - 0.74) / 0.12, 0, 1)));
          show(merge, ease(clamp((t - 0.8) / 0.16, 0, 1)));
        }
      };
    });
  /* ============ scene 3 — Association Discrepancy ============ */
  step("Association Discrepancy: the gap between prior and series is large at normal points, small at anomalies.",
    "AssDis = symmetrized KL(prior ‖ series-attention); anomalies stay adjacent-concentrated, so their gap stays small.",
    function (g) {
      function panel(x, col, title, seriesD, gapTxt, gapCol, res, resCol) {
        var b = box(g, x, 120, 360, 250, "", C.line);
        var h = TX(g, x + 180, 152, title, { "font-size": 15.5, "font-weight": 800, fill: col, "text-anchor": "middle", opacity: 0 });
        var pr = S("path", { d: "M" + (x + 120) + " 300 C " + (x + 145) + " 205, " + (x + 165) + " 200, " + (x + 180) + " 200 C " + (x + 195) + " 200, " + (x + 215) + " 205, " + (x + 240) + " 300", stroke: C.teal, "stroke-width": 2.5, fill: "none", opacity: 0 }, g);
        var sr = S("path", { d: seriesD(x), stroke: col, "stroke-width": 2, "stroke-dasharray": "5 4", fill: "none", opacity: 0 }, g);
        var lb1 = TX(g, x + 262, 218, "prior P", { "font-size": 12.5, fill: C.teal, opacity: 0 });
        var lb2 = TX(g, x + 262, 236, "series S", { "font-size": 12.5, fill: col, opacity: 0 });
        var gl = TX(g, x + 180, 336, gapTxt, { "font-size": 14.5, "font-weight": 700, fill: gapCol, "text-anchor": "middle", opacity: 0 });
        var rs = TX(g, x + 180, 402, res, { "font-size": 13.5, fill: resCol, "text-anchor": "middle", opacity: 0 });
        var ax = S("line", { x1: x + 60, y1: 300, x2: x + 300, y2: 300, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
        return { b: b, h: h, pr: pr, sr: sr, lb: [lb1, lb2], gl: gl, rs: rs, ax: ax };
      }
      var N = panel(90, C.blue, "normal point",
        function (x) { return "M" + (x + 50) + " 300 C " + (x + 130) + " 215, " + (x + 230) + " 215, " + (x + 310) + " 300"; },
        "AssDis: LARGE", C.orange,
        "large gap → softmax(−AssDis) small → low score", C.sub);
      var A = panel(510, C.red, "anomaly point",
        function (x) { return "M" + (x + 100) + " 300 C " + (x + 140) + " 225, " + (x + 170) + " 218, " + (x + 180) + " 218 C " + (x + 190) + " 218, " + (x + 220) + " 225, " + (x + 260) + " 300"; },
        "AssDis: small", C.teal,
        "small gap → high weight × high recon error → flagged", C.red);
      var note = TX(g, 480, 452, "Anomalies cannot build series-wide associations — that is exactly the signal.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      function reveal(p, u) {
        show([p.b, p.ax], ease(clamp(u / 0.14, 0, 1)));
        show(p.h, ease(clamp((u - 0.06) / 0.14, 0, 1)));
        show(p.pr, ease(clamp((u - 0.16) / 0.16, 0, 1)));
        show(p.sr, ease(clamp((u - 0.3) / 0.16, 0, 1)));
        show(p.lb, ease(clamp((u - 0.42) / 0.14, 0, 1)));
        show(p.gl, ease(clamp((u - 0.56) / 0.16, 0, 1)));
        show(p.rs, ease(clamp((u - 0.74) / 0.2, 0, 1)));
      }
      return {
        update: function (t) {
          reveal(N, clamp(t / 0.42, 0, 1));
          reveal(A, clamp((t - 0.44) / 0.42, 0, 1));
          show(note, ease(clamp((t - 0.86) / 0.14, 0, 1)));
        }
      };
    });
  /* ============ scene 4 — minimax tug-of-war ============ */
  step("Minimax training widens the gap: the series branch must look beyond neighbours — hard for anomalies.",
    "Figure 2 — minimize phase fits P to S (stop-grad); maximize phase pushes S away from P under the reconstruction loss.",
    function (g) {
      TX(g, 60, 116, "Two phases, one tug-of-war", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* left card: minimize */
      var b1 = box(g, 90, 140, 360, 240, "", C.teal);
      var h1 = TX(g, 270, 176, "minimize  KL(P ‖ S_detach)", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var ax1 = S("line", { x1: 140, y1: 300, x2: 400, y2: 300, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      var sBell = S("path", { d: "M150 300 C 220 240, 320 240, 390 300", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "5 4", fill: "none", opacity: 0 }, g);
      var pBell = S("path", { d: "M230 300 C 255 250, 285 250, 310 300", stroke: C.teal, "stroke-width": 2.5, fill: "none", opacity: 0 }, g);
      var arrM = arrow(g, 270, 262, 270, 288, C.teal);
      var t1 = TX(g, 270, 336, "P is pulled toward S — σ adapts", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var t1b = TX(g, 270, 356, "gradient stops at the series branch", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      /* right card: maximize */
      var b2 = box(g, 510, 140, 360, 240, "", C.blue);
      var h2 = TX(g, 690, 176, "maximize  KL(S_detach ‖ P)", { "font-size": 15, "font-weight": 800, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var ax2 = S("line", { x1: 560, y1: 300, x2: 820, y2: 300, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      var pBell2 = S("path", { d: "M650 300 C 675 250, 705 250, 730 300", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "4 4", fill: "none", opacity: 0 }, g);
      var ctr = S("circle", { cx: 690, cy: 296, r: 5, fill: C.red, opacity: 0 }, g);
      var sp = [arrow(g, 682, 290, 585, 296, C.blue), arrow(g, 698, 290, 795, 296, C.blue), arrow(g, 690, 288, 690, 240, C.blue)];
      var t2 = TX(g, 690, 336, "S must attend beyond neighbours", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var t2b = TX(g, 690, 356, "anomalies have no long-range structure to find", { "font-size": 12, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 440, "Normal points widen their attention; spikes stay adjacent — the AssDis gap grows for everyone else.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var u = clamp(t / 0.44, 0, 1);
          show([b1, ax1], ease(clamp(u / 0.14, 0, 1)));
          show(h1, ease(clamp((u - 0.06) / 0.14, 0, 1)));
          show(sBell, ease(clamp((u - 0.16) / 0.16, 0, 1)));
          show(pBell, ease(clamp((u - 0.3) / 0.16, 0, 1)));
          show(arrM, ease(clamp((u - 0.5) / 0.16, 0, 1)));
          show(t1, ease(clamp((u - 0.66) / 0.16, 0, 1)));
          show(t1b, ease(clamp((u - 0.78) / 0.16, 0, 1)));
          var v = clamp((t - 0.44) / 0.4, 0, 1);
          show([b2, ax2], ease(clamp(v / 0.14, 0, 1)));
          show(h2, ease(clamp((v - 0.06) / 0.14, 0, 1)));
          show(pBell2, ease(clamp((v - 0.16) / 0.16, 0, 1)));
          show(ctr, ease(clamp((v - 0.3) / 0.12, 0, 1)));
          show(sp, ease(clamp((v - 0.4) / 0.2, 0, 1)));
          show(t2, ease(clamp((v - 0.62) / 0.16, 0, 1)));
          show(t2b, ease(clamp((v - 0.76) / 0.16, 0, 1)));
          show(note, ease(clamp((t - 0.86) / 0.14, 0, 1)));
        }
      };
    });
  /* ============ scene 5 — combined anomaly score ============ */
  step("Final score: softmax(−AssDis) times the reconstruction error — both terms agree on anomalies.",
    "Equation 6 — points whose score exceeds threshold δ are flagged; r of them are reported as anomalies.",
    function (g) {
      var fmla = TX(g, 480, 128, "AnomalyScore = Softmax(−AssDis) ⊙ ‖x − x_hat‖²", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var scores = [0.12, 0.1, 0.15, 0.62, 0.11, 0.13, 0.1, 0.14, 0.11, 0.12, 0.1, 0.13, 0.95, 0.12, 0.1, 0.13, 0.11, 0.12];
      var base = 420, i, bars = [], hs = [], rings = [];
      var axis = S("line", { x1: 60, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      for (i = 0; i < 18; i++) {
        var x = 90 + 45 * i, h = scores[i] * 240;
        hs.push(h);
        bars.push(S("rect", { x: x - 11, y: base, width: 22, height: 0, rx: 2, fill: scores[i] > 0.5 ? C.red : C.teal, opacity: 0.85 }, g));
      }
      var thr = S("line", { x1: 60, y1: base - 0.5 * 240, x2: 890, y2: base - 0.5 * 240, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "7 5", opacity: 0 }, g);
      var thrL = TX(g, 900, base - 0.5 * 240 + 5, "δ", { "font-size": 16, "font-weight": 700, fill: C.orange, opacity: 0 });
      rings.push(S("circle", { cx: 90 + 45 * 3, cy: base - 0.62 * 240 - 12, r: 12, fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0 }, g));
      rings.push(S("circle", { cx: 90 + 45 * 12, cy: base - 0.95 * 240 - 12, r: 12, fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0 }, g));
      var flagL = TX(g, 600, 190, "flagged", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "end", opacity: 0 });
      var note1 = TX(g, 250, 168, "AssDis small at anomalies → big softmax weight", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var note2 = TX(g, 745, 150, "reconstruction error also large there", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 462, "Multiplying the two terms beats either criterion alone (Table 3 ablation).", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          show(fmla, ease(clamp(t / 0.12, 0, 1)));
          show(axis, ease(clamp((t - 0.08) / 0.1, 0, 1)));
          for (i = 0; i < 18; i++) {
            var e = ease(clamp((t - 0.14 - i * 0.012) / 0.18, 0, 1));
            var h = hs[i] * e;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
          }
          show([note1, note2], ease(clamp((t - 0.46) / 0.14, 0, 1)));
          show([thr, thrL], ease(clamp((t - 0.58) / 0.12, 0, 1)));
          show(rings, ease(clamp((t - 0.72) / 0.12, 0, 1)));
          show(flagL, ease(clamp((t - 0.78) / 0.12, 0, 1)));
          show(note, ease(clamp((t - 0.88) / 0.12, 0, 1)));
        }
      };
    });
  /* ============ scene 6 — headline: benchmark F1 ============ */
  step("Headline result: best point-Adjust F1 on all five Table 1 benchmarks, e.g. SMD 92.33 vs 84.99.",
    "Table 1 — F1 on SMD, MSL, SMAP, SWaT, PSM against thirteen baselines; THOC shown as strongest prior method.",
    function (g) {
      TX(g, 60, 118, "Point-Adjust F1 (Table 1)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("rect", { x: 552, y: 106, width: 12, height: 12, rx: 2, fill: C.teal }, g);
      TX(g, 570, 117, "Anomaly Transformer", { "font-size": 13, fill: C.sub });
      S("rect", { x: 742, y: 106, width: 12, height: 12, rx: 2, fill: C.dim }, g);
      TX(g, 760, 117, "THOC", { "font-size": 13, fill: C.sub });
      var names = ["SMD", "MSL", "SMAP", "SWaT", "PSM"];
      var ours = [92.33, 93.59, 96.69, 94.07, 97.89];
      var thoc = [84.99, 89.69, 90.68, 85.13, 89.54];
      var base = 400, i, bars = [], hs = [], vls = [], ctrs = makeCounters(g, [
        { x: 217, c: C.teal, label: "ours — average F1" },
        { x: 742, c: C.sub, label: "THOC — average F1" }
      ]);
      ctrs.hide(0);
      for (i = 0; i < 5; i++) {
        var cx = 130 + i * 175;
        var pair = [[cx - 45, ours[i], C.teal], [cx + 3, thoc[i], C.dim]];
        for (var j = 0; j < 2; j++) {
          var v = pair[j][1], h = (v - 75) * 11;
          hs.push(h);
          bars.push(S("rect", { x: pair[j][0], y: base, width: 40, height: 0, rx: 3, fill: pair[j][2], opacity: 0.9 }, g));
          vls.push(TX(g, pair[j][0] + 20, base - h - 6, v.toFixed(2), { "font-size": 12, "font-weight": 700, fill: j === 0 ? C.teal : C.sub, "text-anchor": "middle", opacity: 0 }));
        }
        TX(g, cx - 2, 419, names[i], { "font-size": 13.5, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      }
      var ax = S("line", { x1: 60, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 1 }, g);
      return {
        update: function (t) {
          show(ax, ease(clamp(t / 0.1, 0, 1)));
          for (i = 0; i < 10; i++) {
            var e = ease(clamp((t - 0.12 - i * 0.045) / 0.22, 0, 1));
            var h = hs[i] * e;
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vls[i].setAttribute("opacity", ease(clamp((t - 0.3 - i * 0.045) / 0.12, 0, 1)));
          }
          var ce = ease(clamp((t - 0.62) / 0.28, 0, 1));
          ctrs.hide(ce > 0 ? 1 : 0);
          ctrs.set([(94.91 * ce).toFixed(2), (88.01 * ce).toFixed(2)]);
        }
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var W = 960, H = 540;
    var svg = S("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", role: "img",
      "aria-label": "Anomaly Transformer animated explainer" });
    el.innerHTML = "";
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);

    TX(svg, 40, 54, "Anomaly Transformer: series anomaly detection", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Score each point by the discrepancy between its Gaussian prior and learned series attention.", { "font-size": 17 });

    var groups = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: i === 0 ? "inline" : "none" }, svg);
      groups.push(g);
    }
    var insts = STEPS.map(function (s, i2) { return s.build(groups[i2]); });

    S("line", { x1: 40, y1: 496, x2: W - 40, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    /* control bar (HTML) */
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;font:14px/1.4 sans-serif;color:#9aa8b6;";
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#131a22;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:6px 14px;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("Prev"), bPause = btn("Pause"), bNext = btn("Next");
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:#eef3f8;";
    var stepTx = document.createElement("span");
    stepTx.style.cssText = "color:#66737f;white-space:nowrap;";
    bar.appendChild(capTx);
    bar.appendChild(stepTx);
    el.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = parseInt(new URLSearchParams(location.search).get("step"), 10);
      if (q >= 1 && q <= STEPS.length) { idx = q - 1; t = 1; playing = false; }
    } catch (e) { /* no location */ }
    var reduced = false;
    try {
      reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) { /* no matchMedia */ }
    if (reduced) { playing = false; t = 1; }

    function renderScene() {
      for (var i3 = 0; i3 < groups.length; i3++) groups[i3].setAttribute("display", i3 === idx ? "inline" : "none");
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      stepTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      bPause.textContent = playing ? "Pause" : "Play";
      insts[idx].update(clamp(t, 0, 1));
    }
    function frame(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          if (idx === STEPS.length - 1) { t = 1; playing = false; renderScene(); bPause.textContent = "Replay"; return; }
          idx++; t = 0;
        }
        insts[idx].update(clamp(t, 0, 1));
        footerTx.textContent = STEPS[idx].footer;
        capTx.textContent = STEPS[idx].caption;
        stepTx.textContent = "step " + (idx + 1) + " / " + STEPS.length;
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    function goto(i2) {
      idx = clamp(i2, 0, STEPS.length - 1);
      t = 0; last = 0; playing = true;
      if (reduced) { playing = false; t = 1; }
      renderScene();
    }
    bPrev.addEventListener("click", function () { goto(idx - 1); });
    bNext.addEventListener("click", function () { goto(idx + 1); });
    bPause.addEventListener("click", function () {
      if (bPause.textContent === "Replay") { idx = 0; }
      playing = !playing; last = 0;
      if (!playing && t >= 1) t = 1;
      renderScene();
    });
    renderScene();
    return { destroy: function () { cancelAnimationFrame(raf); el.innerHTML = ""; } };
  }

  window.PaperAnim = { mount: mount };
})();