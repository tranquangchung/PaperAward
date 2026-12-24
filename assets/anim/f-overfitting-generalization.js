/* Overfitting & generalization — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/f-attention.js.
 * Usage: <script src="assets/anim/f-overfitting-generalization.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- shared plot box ---------- */
  var X0 = 110, X1 = 880, YT = 120, YB = 360;

  /* toy data (computed in python): true rule y = 2x + 1 + noise */
  var TRAIN = [[0,1.1],[1,3.1],[2,4.9],[3,7.2],[4,8.8],[5,11.1],[6,12.9],[7,15.2],[8,16.8],[9,19.1]];
  var VAL = [[10,21.1],[11,22.9],[12,25.2],[13,26.8],[14,29.1],[15,30.9]];
  var C1 = [1.0527, 1.9927];                     /* degree-1 least-squares fit */
  var C6 = [1.11304, 1.5661, 0.584737, -0.30123, 0.0695059, -0.00730288, 0.000284722];

  function poly(c, x) { var s = 0; for (var j = c.length - 1; j >= 0; j--) s = s * x + c[j]; return s; }

  /* ============ scene 1 — two fits on the same data ============ */
  step("Same 16 points. A degree-1 line generalizes; a degree-6 curve memorizes.",
    "train = x 0…9 (teal), held-out = x 10…15 (orange) · fits: degree 1 (blue), degree 6 (red) — least squares, toy",
    function (g) {
      function X(x) { return X0 + (x / 15) * (X1 - X0); }
      function Y(y) { return YB - ((y + 1) / 34) * (YB - YT); }
      var i, x;
      /* axes */
      S("line", { x1: X0, y1: YB, x2: X1, y2: YB, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: YB, x2: X0, y2: YT, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i <= 15; i += 5) TX(g, X(i), YB + 26, String(i), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, X1 + 8, YB + 5, "x", { "font-size": 14, fill: C.dim });
      TX(g, X0 - 10, YT + 6, "y", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      /* split marker: train | val */
      S("line", { x1: X(9.5), y1: YT, x2: X(9.5), y2: YB, stroke: C.grey, "stroke-width": 1.5, "stroke-dasharray": "5 6" }, g);
      TX(g, X(9.5) - 8, YB - 10, "train", { "font-size": 15, fill: C.teal, "text-anchor": "end" });
      TX(g, X(9.5) + 8, YB - 10, "held-out", { "font-size": 15, fill: C.orange });
      /* points */
      var pts = [];
      for (i = 0; i < TRAIN.length; i++) pts.push(S("circle", { cx: X(TRAIN[i][0]), cy: Y(TRAIN[i][1]), r: 6, fill: C.teal, opacity: 0 }, g));
      for (i = 0; i < VAL.length; i++) pts.push(S("circle", { cx: X(VAL[i][0]), cy: Y(VAL[i][1]), r: 6, fill: C.orange, opacity: 0 }, g));
      /* degree-1 line */
      var l1 = S("line", { x1: X(0), y1: Y(poly(C1, 0)), x2: X(15), y2: Y(poly(C1, 15)), stroke: C.blue, "stroke-width": 3.5, opacity: 0 }, g);
      var lab1 = TX(g, 200, 344, "degree 1: val RMSE 0.144", { "font-size": 17, "font-weight": 700, fill: C.blue, opacity: 0 });
      /* degree-6 curve — sampled, clipped at the plot top */
      var d = "M", started = false, endX = 0, endY = 0;
      for (x = 0; x <= 15.001; x += 0.05) {
        var yv = poly(C6, x);
        if (yv > 33 || yv < -1) { endX = x; break; }
        d += (started ? " L" : "") + X(x).toFixed(1) + " " + Y(yv).toFixed(1);
        started = true;
      }
      var c6p = S("path", { d: d, stroke: C.red, "stroke-width": 3.5, fill: "none" }, g);
      var len6 = c6p.getTotalLength();
      c6p.setAttribute("stroke-dasharray", len6);
      c6p.setAttribute("stroke-dashoffset", len6);
      var ann = S("g", { opacity: 0 }, g);
      S("path", {
        d: "M" + X(endX).toFixed(1) + " " + (YT + 6) + " l -9 18 l 18 0 z",
        fill: C.red
      }, ann);
      TX(ann, 555, 291, "degree 6 keeps climbing off-chart (arrow):", { "font-size": 16, "font-weight": 700, fill: C.red });
      TX(ann, 555, 313, "at x = 15 it is 325 above the point", { "font-size": 16, fill: C.red });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "degree 1: val RMSE" },
        { x: 480, c: C.red, label: "degree 6: val RMSE" },
        { x: 780, c: C.orange, label: "train RMSE (both)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < pts.length; i2++) pts[i2].setAttribute("opacity", clamp(e * 6 - i2 * 0.25, 0, 1));
          l1.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          lab1.setAttribute("opacity", clamp(e * 3 - 1.9, 0, 1));
          c6p.setAttribute("stroke-dashoffset", len6 * (1 - clamp(e * 1.8 - 0.7, 0, 1)));
          ann.setAttribute("opacity", clamp(e * 2 - 1.5, 0, 1));
          ctr.set([e > 0.5 ? "0.144" : "…", e > 0.9 ? "153.5" : "…", "0.145 → 0.128"]);
        }
      };
    });

  /* ============ scene 2 — train falls, validation explodes ============ */
  step("As capacity grows: train RMSE keeps improving — validation RMSE explodes.",
    "val RMSE per degree (log scale): 0.144 · 0.263 · 0.210 · 2.111 · 20.7 · 153.5 — same toy fit as the previous step",
    function (g) {
      var degs = [1, 2, 3, 4, 5, 6];
      var val = [0.144, 0.263, 0.210, 2.111, 20.735, 153.517];
      var trn = [0.145, 0.143, 0.143, 0.142, 0.138, 0.128];
      var i, BW = 78, GAP = 44;
      function bx(d) { return X0 + 30 + (d - 1) * (BW + GAP); }
      function lg(v) { return Math.log(v) / Math.LN10; }
      function barH(v) { return (lg(v) + 0.95) / 3.3 * (YB - YT - 40); }
      /* axes */
      S("line", { x1: X0, y1: YB, x2: X1, y2: YB, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: YB, x2: X0, y2: YT, stroke: C.line, "stroke-width": 1.5 }, g);
      [0.1, 1, 10, 100].forEach(function (v) {
        var yy = YB - barH(v);
        S("line", { x1: X0 - 6, y1: yy, x2: X0, y2: yy, stroke: C.dim, "stroke-width": 1 }, g);
        TX(g, X0 - 12, yy + 5, v >= 1 ? String(v) : v.toFixed(1), { "font-size": 14, fill: C.dim, "text-anchor": "end" });
        S("line", { x1: X0, y1: yy, x2: X1, y2: yy, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 7" }, g);
      });
      TX(g, X0, YT - 12, "val RMSE (log)", { "font-size": 14, fill: C.dim });
      var vlab = ["0.144", "0.263", "0.210", "2.111", "20.7", "153.5"];
      var bars = [], labs = [];
      for (i = 0; i < 6; i++) {
        var h = barH(val[i]);
        bars.push(S("rect", {
          x: bx(degs[i]), y: YB, width: BW, height: 0, rx: 4,
          fill: i === 0 ? C.teal : i === 5 ? C.red : C.grey, opacity: i === 0 || i === 5 ? 0.95 : 0.75
        }, g));
        labs.push(TX(g, bx(degs[i]) + BW / 2, YB - h - 12, vlab[i], { "font-size": 16, "font-weight": 700, fill: i === 5 ? C.red : C.sub, "text-anchor": "middle", opacity: 0 }));
        TX(g, bx(degs[i]) + BW / 2, YB + 26, "deg " + degs[i], { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      }
      /* train RMSE line hugging the bottom */
      var tpts = [];
      for (i = 0; i < 6; i++) tpts.push((bx(degs[i]) + BW / 2).toFixed(1) + "," + (YB - barH(trn[i])).toFixed(1));
      var tline = S("polyline", { points: tpts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "2 5", opacity: 0 }, g);
      var tlab = TX(g, bx(2) + 6, 306, "train RMSE 0.145 → 0.128", { "font-size": 16, fill: C.teal, opacity: 0 });
      var pick = TX(g, bx(1) + BW / 2, YB - barH(0.144) - 40, "✓ pick", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var worst = TX(g, bx(6) + BW / 2, YB - barH(153.517) - 40, "✗ worst", { "font-size": 17, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.grey, label: "degrees tried" },
        { x: 480, c: C.teal, label: "best degree" },
        { x: 780, c: C.red, label: "worst val ÷ best val" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < 6; i2++) {
            var gr = clamp(e * 1.9 - i2 * 0.16, 0, 1), h = barH(val[i2]);
            bars[i2].setAttribute("y", (YB - h * gr).toFixed(1));
            bars[i2].setAttribute("height", (h * gr).toFixed(1));
            labs[i2].setAttribute("opacity", clamp(e * 2.4 - i2 * 0.2, 0, 1));
          }
          tline.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          tlab.setAttribute("opacity", clamp(e * 2 - 1.4, 0, 1));
          pick.setAttribute("opacity", clamp(e * 2.4 - 1.8, 0, 1));
          worst.setAttribute("opacity", clamp(e * 2.4 - 2, 0, 1));
          ctr.set([e > 0.9 ? "6" : "…", e > 0.9 ? "1" : "…", e > 0.95 ? "1066×" : "…"]);
        }
      };
    });

  /* ============ scene 3 — early stopping ============ */
  step("Early stopping: quit when validation loss turns up, keep the best checkpoint.",
    "toy epochs 1…8 · train loss keeps falling (teal) · val loss bottoms at epoch 5 = 0.33, then climbs to 0.55",
    function (g) {
      var trn = [0.95, 0.72, 0.55, 0.45, 0.38, 0.33, 0.29, 0.25];
      var val = [0.90, 0.60, 0.42, 0.35, 0.33, 0.36, 0.42, 0.55];
      function EX(e) { return X0 + 20 + ((e - 1) / 7) * (X1 - X0 - 40); }
      function EY(v) { return YB - ((v - 0.2) / 0.85) * (YB - YT); }
      var i;
      S("line", { x1: X0, y1: YB, x2: X1, y2: YB, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: X0, y1: YB, x2: X0, y2: YT, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 1; i <= 8; i++) TX(g, EX(i), YB + 26, String(i), { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, X1 + 6, YB + 5, "epoch", { "font-size": 14, fill: C.dim });
      TX(g, X0 - 10, YT + 6, "loss", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
      /* stop line at epoch 5 */
      S("line", { x1: EX(5), y1: YT, x2: EX(5), y2: YB, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 6" }, g);
      var stopLab = TX(g, EX(5) + 10, YT + 22, "stop here (patience)", { "font-size": 16, "font-weight": 700, fill: C.red, opacity: 0 });
      /* curves */
      function mk(arr, color, w, dash) {
        var p = [];
        for (var j = 0; j < arr.length; j++) p.push(EX(j + 1).toFixed(1) + "," + EY(arr[j]).toFixed(1));
        var el = S("polyline", { points: p.join(" "), fill: "none", stroke: color, "stroke-width": w, "stroke-dasharray": dash || "none" }, g);
        var L = el.getTotalLength();
        el.setAttribute("stroke-dasharray", L);
        el.setAttribute("stroke-dashoffset", L);
        return el;
      }
      var tl = mk(trn, C.teal, 3.5), vl = mk(val, C.orange, 3.5);
      var bestDot = S("circle", { cx: EX(5), cy: EY(0.33), r: 8, fill: C.orange, opacity: 0 }, g);
      var bestLab = TX(g, EX(5) - 14, EY(0.33) + 30, "0.33 — best", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "end", opacity: 0 });
      var endDot = S("circle", { cx: EX(8), cy: EY(0.55), r: 8, fill: C.red, opacity: 0 }, g);
      var endLab = TX(g, EX(8) - 14, EY(0.55) - 16, "0.55 if we kept going", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "end", opacity: 0 });
      var lgt = TX(g, 690, 182, "train loss", { "font-size": 16, fill: C.teal, opacity: 0 });
      var lgv = TX(g, 690, 208, "val loss", { "font-size": 16, fill: C.orange, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "best epoch" },
        { x: 480, c: C.teal, label: "val at stop" },
        { x: 780, c: C.red, label: "val at epoch 8" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          tl.setAttribute("stroke-dashoffset", tl.getTotalLength() * (1 - clamp(e * 1.6, 0, 1)));
          vl.setAttribute("stroke-dashoffset", vl.getTotalLength() * (1 - clamp(e * 1.6, 0, 1)));
          lgt.setAttribute("opacity", clamp(e * 3 - 0.6, 0, 1));
          lgv.setAttribute("opacity", clamp(e * 3 - 0.8, 0, 1));
          stopLab.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          bestDot.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          bestLab.setAttribute("opacity", clamp(e * 2 - 1.3, 0, 1));
          endDot.setAttribute("opacity", clamp(e * 2 - 1.6, 0, 1));
          endLab.setAttribute("opacity", clamp(e * 2 - 1.7, 0, 1));
          ctr.set([e > 0.8 ? "5" : "…", e > 0.85 ? "0.33" : "…", e > 0.95 ? "0.55" : "…"]);
        }
      };
    });

  /* ============ scene 4 — bias vs variance ============ */
  step("The bias–variance view: too simple misses the pattern, too flexible chases noise.",
    "schematic · left: bias · middle: right capacity · right: variance — the wiggle chases the orange outlier dot",
    function (g) {
      var panels = [
        { x: 90, t: "too simple → bias", c: C.blue, sub: "underfits the pattern" },
        { x: 365, t: "just right", c: C.teal, sub: "fits the signal" },
        { x: 640, t: "too flexible → variance", c: C.red, sub: "fits the noise" }
      ];
      var PW = 230, PT = 150, PH = 150;
      function frame(p, g2) {
        S("rect", { x: p.x, y: PT, width: PW, height: PH, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g2);
        TX(g2, p.x + PW / 2, PT + PH + 30, p.t, { "font-size": 17, "font-weight": 700, fill: p.c, "text-anchor": "middle" });
        TX(g2, p.x + PW / 2, PT + PH + 54, p.sub, { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      }
      function px(p, i, n) { return p.x + 18 + (i / (n - 1)) * (PW - 36); }
      function py(p, v) { return PT + PH - 18 - v * (PH - 40); }
      /* panel 1 & 2 data: curved (quadratic-ish) */
      var curve = [0, 0.04, 0.14, 0.32, 0.56, 0.86];
      var d1 = [], d2 = [];
      for (var i = 0; i < 6; i++) {
        d1.push([curve[i], curve[i] + 0.03]);
        d2.push([curve[i], curve[i] - 0.02]);
      }
      function dots(p, arr, g2) {
        for (var i = 0; i < arr.length; i++) S("circle", { cx: px(p, i, 6), cy: py(p, arr[i][1]), r: 4.5, fill: C.sub }, g2);
      }
      frame(panels[0], g); frame(panels[1], g); frame(panels[2], g);
      dots(panels[0], d1, g); dots(panels[1], d2, g);
      /* straight line on curved data (bias) */
      S("line", { x1: px(panels[0], 0, 6), y1: py(panels[0], 0.30), x2: px(panels[0], 5, 6), y2: py(panels[0], 0.52), stroke: C.blue, "stroke-width": 3 }, g);
      /* parabola through curved data (right) */
      var pd = [];
      for (var j = 0; j <= 40; j++) {
        var u = j / 40;
        pd.push(px(panels[1], u * 5, 6).toFixed(1) + "," + py(panels[1], 1.05 * u * u - 0.02).toFixed(1));
      }
      var mid = S("path", { d: "M" + pd.join(" L"), stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
      /* panel 3: near-linear data + outlier, wiggly interpolation */
      var lin = [0.05, 0.22, 0.40, 0.58, 0.75, 0.93];
      var out = 0.18;
      var p3 = [];
      for (var k = 0; k < 6; k++) p3.push([k, lin[k]]);
      p3[3] = [3, out]; /* the outlier */
      for (var q = 0; q < 6; q++) {
        S("circle", { cx: px(panels[2], q, 6), cy: py(panels[2], p3[q][1]), r: q === 3 ? 6 : 4.5, fill: q === 3 ? C.orange : C.sub }, g);
      }
      S("line", { x1: px(panels[2], 0, 6), y1: py(panels[2], 0.05), x2: px(panels[2], 5, 6), y2: py(panels[2], 0.93), stroke: C.grey, "stroke-width": 2, "stroke-dasharray": "4 5" }, g);
      /* wiggle through all six (incl. outlier) */
      var wd = [];
      for (var m = 0; m <= 60; m++) {
        var xx = m / 60 * 5;
        var i0 = Math.min(4, Math.floor(xx));
        var base = p3[i0][1] + (p3[i0 + 1][1] - p3[i0][1]) * (xx - i0);
        var wig = 0.06 * Math.sin(xx * 5.2);
        wd.push(px(panels[2], xx, 6).toFixed(1) + "," + py(panels[2], base + wig).toFixed(1));
      }
      var wig = S("path", { d: "M" + wd.join(" L"), stroke: C.red, "stroke-width": 3, fill: "none" }, g);
      var wL = wig.getTotalLength();
      wig.setAttribute("stroke-dasharray", wL);
      wig.setAttribute("stroke-dashoffset", wL);
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "bias: misses pattern" },
        { x: 480, c: C.teal, label: "goal: fit signal" },
        { x: 780, c: C.red, label: "variance: chases noise" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          wig.setAttribute("stroke-dashoffset", wL * (1 - clamp(e * 1.5 - 0.5, 0, 1)));
          ctr.set([e > 0.3 ? "✗" : "…", e > 0.6 ? "✓" : "…", e > 0.9 ? "✗" : "…"]);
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
    TX(svg, 40, 54, "Why models overfit — and how to stop it", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Training error measures memorization; validation error measures generalization.", { "font-size": 17, fill: C.sub });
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