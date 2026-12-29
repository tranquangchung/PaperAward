/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  /* ---------------- Scene 1: one series, many scales ---------------- */
  step("One series, three sampling scales", "TimeMixer (ICLR 2024) - scene 1: the observation", function (svg) {
    var g = S("g", {}, svg);
    function rnd(i) { var x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); }
    var N = 96, fine = [], i, t;
    for (i = 0; i < N; i++) {
      fine.push(Math.sin(i / 5.5) * 0.55 + Math.sin(i / 21) * 0.35 + (rnd(Math.floor(i / 2)) - 0.5) * 0.55 + i * 0.006);
    }
    function avg(k) {
      var out = [], n = N / k, j, b, s;
      for (j = 0; j < n; j++) { s = 0; for (b = 0; b < k; b++) s += fine[j * k + b]; out.push(s / k); }
      return out;
    }
    var scales = [
      { k: 1, c: C.blue, lab: "scale 0 - 96 steps: rush-hour wiggles", y: 165 },
      { k: 2, c: C.violet, lab: "scale 1 - 48 steps: wiggles soften", y: 255 },
      { k: 8, c: C.orange, lab: "scale 3 - 12 steps: only the drift left", y: 345 }
    ];
    var gA = S("g", {}, g), gB = S("g", {}, g), gC = S("g", {}, g), gD = S("g", {}, g);
    var lines = [];
    for (i = 0; i < scales.length; i++) {
      var sc = scales[i], grp = [gA, gB, gC][i], vals = avg(sc.k);
      TX(grp, 60, sc.y - 44, sc.lab, { fill: sc.c, "font-size": 15, "font-weight": 700 });
      var pts = [], x0 = 60, w = 640, h = 62, mn = -1.4, mx = 1.4;
      for (var j = 0; j < vals.length; j++) {
        pts.push((x0 + w * j / (vals.length - 1)).toFixed(1) + "," + (sc.y + h / 2 - h * (vals[j] - mn) / (mx - mn)).toFixed(1));
      }
      var pl = S("polyline", { points: pts.join(" "), fill: "none", stroke: sc.c, "stroke-width": 2.2 }, grp);
      pl.setAttribute("stroke-dasharray", "700");
      lines.push(pl);
    }
    TX(gD, 60, 402, "Averaging does not lose information - it changes which variations remain visible:", { "font-size": 15, fill: C.sub });
    TX(gD, 60, 424, "fine scales keep the microscopic detail, coarse scales keep the macroscopic trend.", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    return {
      update: function (t) {
        for (var i = 0; i < lines.length; i++) {
          lines[i].setAttribute("stroke-dashoffset", (700 * (1 - ease((t - i * 0.22) / 0.34))).toFixed(1));
        }
        fade([gA, gB, gC, gD], t);
      }
    };
  });

  /* ---------------- Scene 2: the scale pyramid ---------------- */
  step("Average pooling builds a scale pyramid", "scene 2: multiscale observations, Section 3.1", function (svg) {
    var g = S("g", {}, svg);
    var gA = S("g", {}, g), gB = S("g", {}, g), gC = S("g", {}, g), gD = S("g", {}, g), gE = S("g", {}, g), gF = S("g", {}, g);
    S("rect", { x: 40, y: 150, width: 120, height: 150, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, gA);
    TX(gA, 52, 176, "past x", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(gA, 52, 196, "96 x C", { "font-size": 13 });
    var pts = [], i;
    for (i = 0; i < 24; i++) pts.push((52 + i * 4.4).toFixed(1) + "," + (240 - 26 * Math.sin(i / 2.2) - 10 * Math.sin(i / 0.9)).toFixed(1));
    S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2 }, gA);
    arrow(gA, 165, 225, 208, 225, C.teal);
    TX(gA, 164, 210, "avg pool", { "font-size": 13, fill: C.teal });
    var rows = [
      { m: 0, y: 120, w: 420, lab: "x0 = x   (96)" , c: C.blue },
      { m: 1, y: 185, w: 330, lab: "x1   (48)", c: C.violet },
      { m: 2, y: 250, w: 240, lab: "x2   (24)", c: C.teal },
      { m: 3, y: 315, w: 150, lab: "x3   (12)", c: C.orange }
    ];
    for (i = 0; i < rows.length; i++) {
      var r = rows[i], grp = [gB, gC, gD, gE][i];
      S("polygon", { points: (240 + "," + r.y) + " " + (240 + r.w + "," + r.y) + " " + (240 + r.w - 26 + "," + (r.y + 44)) + " " + (240 - 26 + "," + (r.y + 44)), fill: "none", stroke: r.c, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, grp);
      TX(grp, 240 + r.w + 14, r.y + 28, r.lab, { fill: r.c, "font-size": 14 });
      arrow(grp, 300, r.y + 52, 300, r.y + 60, C.dim);
    }
    S("rect", { x: 700, y: 175, width: 210, height: 130, rx: 8, fill: "none", stroke: C.slate, "stroke-width": 1.5 }, gF);
    TX(gF, 716, 203, "Embed layer", { fill: C.ink, "font-size": 15, "font-weight": 700 });
    TX(gF, 716, 225, "X0 = Embed(X)", { "font-size": 14, fill: C.teal });
    TX(gF, 716, 249, "M+1 deep feature maps,", { "font-size": 13 });
    TX(gF, 716, 267, "same length ratios,", { "font-size": 13 });
    TX(gF, 716, 285, "dmodel channels each", { "font-size": 13 });
    arrow(gF, 680, 240, 698, 240, C.teal);
    TX(gF, 40, 402, "Lengths are P/2^m: one pyramid per input, no extra parameters in the pooling.", { "font-size": 15 });
    TX(gF, 40, 424, "M = 3 for long-term forecasting, M = 1 for short-term (Table 7, Figure 6).", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    return {
      update: function (t) { fade([gA, gB, gC, gD, gE, gF], t); }
    };
  });  /* ---------------- Scene 3: PDM - two opposite mixing directions ---------------- */
  step("PDM: seasonal mixes bottom-up, trend mixes top-down", "scene 3: Eq. 3-5 - Past-Decomposable Mixing", function (svg) {
    var g = S("g", {}, svg);
    var gA = S("g", {}, g), gB = S("g", {}, g), gC = S("g", {}, g), gD = S("g", {}, g);
    /* left panel: seasonal mixing, bottom-up */
    TX(gA, 60, 120, "Seasonal mixing (Eq. 4)", { fill: C.teal, "font-size": 16, "font-weight": 700 });
    var rows = [[300, 9, C.blue], [210, 5, C.violet], [120, 3, C.teal]];
    for (var r = 0; r < 3; r++) {
      var x0 = 60, w = rows[r][0], n = rows[r][1], yy = 330 - r * 80;
      for (var i = 0; i < n; i++) {
        S("circle", { cx: x0 + w * i / (n - 1), cy: yy, r: 5, fill: rows[r][2] }, gA);
      }
      S("line", { x1: x0 - 14, y1: yy, x2: x0 - 14, y2: yy, stroke: "none" }, gA);
    }
    arrow(gA, 200, 290, 200, 258, C.teal);
    arrow(gA, 200, 210, 200, 178, C.teal);
    TX(gA, 212, 278, "aggregate", { "font-size": 13, fill: C.teal });
    TX(gA, 212, 198, "aggregate", { "font-size": 13, fill: C.teal });
    var diag = arrow(gA, 330, 348, 130, 150, C.teal, "7 5");
    TX(gA, 340, 374, "Bottom-Up: m = 1 -> M", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    /* right panel: trend mixing, top-down */
    TX(gB, 560, 120, "Trend mixing (Eq. 5)", { fill: C.red, "font-size": 16, "font-weight": 700 });
    for (r = 0; r < 3; r++) {
      x0 = 560; w = rows[2 - r][0]; n = rows[2 - r][1]; yy = 330 - r * 80;
      for (i = 0; i < n; i++) {
        S("circle", { cx: x0 + w * i / (n - 1), cy: yy, r: 5, fill: [C.red, C.orange, C.violet][r] }, gB);
      }
    }
    arrow(gB, 700, 178, 700, 210, C.red);
    arrow(gB, 700, 258, 700, 290, C.red);
    TX(gB, 712, 198, "spread", { "font-size": 13, fill: C.red });
    TX(gB, 712, 278, "spread", { "font-size": 13, fill: C.red });
    diag = arrow(gB, 830, 150, 640, 342, C.red, "7 5");
    TX(gB, 560, 374, "Top-Down: m = M-1 -> 0", { "font-size": 14, fill: C.red, "font-weight": 700 });
    /* decomposition + residual box */
    S("rect", { x: 60, y: 392, width: 840, height: 76, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, gC);
    TX(gC, 76, 420, "Series Decomposition splits each scale into seasonal + trend; S-Mix and T-Mix are one linear layer", { "font-size": 14 });
    TX(gC, 76, 444, "over the whole row of dots, then: X(l) = X(l-1) + FeedForward( SeasonalMix + TrendMix )   (Eq. 3)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
    TX(gD, 76, 486, "Stacked L = 2 times (Table 7). Removing either direction hurts (Table 5).", { "font-size": 14, fill: C.sub });
    return {
      update: function (t) { fade([gA, gB, gC, gD], t); }
    };
  });

  /* ---------------- Scene 4: FMM - one predictor per scale ---------------- */
  step("FMM: each scale gets its own predictor, then sum", "scene 4: Eq. 6 - Future-Multipredictor-Mixing", function (svg) {
    var g = S("g", {}, svg);
    var gA = S("g", {}, g), gB = S("g", {}, g), gC = S("g", {}, g), gD = S("g", {}, g);
    TX(gA, 60, 118, "features after PDM", { "font-size": 15, fill: C.sub, "font-weight": 700 });
    var feats = [
      { y: 150, lab: "x0 fine", c: C.blue },
      { y: 240, lab: "x1 medium", c: C.violet },
      { y: 330, lab: "x3 coarse", c: C.orange }
    ];
    for (var i = 0; i < 3; i++) {
      var f = feats[i];
      S("rect", { x: 60, y: f.y, width: 130, height: 44, rx: 6, fill: "none", stroke: f.c, "stroke-width": 1.6 }, gA);
      TX(gA, 74, f.y + 28, f.lab, { fill: f.c, "font-size": 14, "font-weight": 700 });
      arrow(gA, 192, f.y + 22, 258, f.y + 22, C.slate);
      S("rect", { x: 260, y: f.y, width: 150, height: 44, rx: 6, fill: "none", stroke: C.slate, "stroke-width": 1.6 }, gB);
      TX(gB, 274, f.y + 28, "Predictor " + i, { "font-size": 14, fill: C.ink, "font-weight": 700 });
      arrow(gB, 412, f.y + 22, 470, f.y + 22, C.slate);
    }
    TX(gC, 480, 140, "wiggly forecast", { "font-size": 13, fill: C.blue });
    TX(gC, 480, 230, "medium drift", { "font-size": 13, fill: C.violet });
    TX(gC, 480, 320, "slow trend only", { "font-size": 13, fill: C.orange });
    function curve(x0, w, y0, amp, freq, noise) {
      var pts = [], j;
      for (j = 0; j <= 24; j++) {
        var v = Math.sin(j * freq) * amp + (noise ? (Math.sin(j * 37.7) * 43758.5 % 1 - 0.5) * amp * 0.9 : 0);
        pts.push((x0 + w * j / 24).toFixed(1) + "," + (y0 - v).toFixed(1));
      }
      return pts.join(" ");
    }
    S("polyline", { points: curve(480, 200, 175, 14, 0.9, true), fill: "none", stroke: C.blue, "stroke-width": 2 }, gC);
    S("polyline", { points: curve(480, 200, 265, 12, 0.45, false), fill: "none", stroke: C.violet, "stroke-width": 2 }, gC);
    S("polyline", { points: curve(480, 200, 355, 10, 0.18, false), fill: "none", stroke: C.orange, "stroke-width": 2 }, gC);
    S("line", { x1: 690, y1: 175, x2: 730, y2: 265, stroke: C.dim, "stroke-width": 1.4 }, gC);
    S("line", { x1: 690, y1: 355, x2: 730, y2: 265, stroke: C.dim, "stroke-width": 1.4 }, gC);
    arrow(gC, 730, 265, 768, 265, C.teal);
    S("circle", { cx: 790, cy: 265, r: 16, fill: "none", stroke: C.teal, "stroke-width": 2 }, gD);
    TX(gD, 783, 271, "+", { "font-size": 20, fill: C.teal, "font-weight": 700 });
    arrow(gD, 806, 265, 830, 265, C.teal);
    TX(gD, 838, 258, "x_hat", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    TX(gD, 60, 420, "x_hat = sum_m Predictor_m(x^L_m)   (Eq. 6) - no attention, no convolution: plain linear layers", { "font-size": 15, fill: C.sub });
    TX(gD, 60, 444, "Fine scales carry microscopic detail, coarse scales trace the macroscopic trend; the sum keeps both.", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    return {
      update: function (t) { fade([gA, gB, gC, gD], t); }
    };
  });  /* ---------------- Scene 5: ablation + weight patterns ---------------- */
  step("Ablation: both directions matter (Table 5)", "scene 5: evidence - M4 weighted SMAPE, lower is better", function (svg) {
    var g = S("g", {}, svg);
    var gA = S("g", {}, g), gB = S("g", {}, g);
    var bars = [
      { lab: "TimeMixer", val: 11.723, c: C.teal },
      { lab: "no FMM", val: 12.503, c: C.orange },
      { lab: "no S-Mix", val: 13.051, c: C.red },
      { lab: "no PDM", val: 12.468, c: C.orange }
    ];
    TX(gA, 70, 118, "M4 SMAPE", { "font-size": 15, fill: C.sub, "font-weight": 700 });
    var base = 380, topY = 150, x0 = 90, bw = 74, gap = 56;
    S("line", { x1: 60, y1: base, x2: 560, y2: base, stroke: C.line, "stroke-width": 1.5 }, gA);
    var rects = [], vals = [];
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i], bx = x0 + i * (bw + gap);
      var hFull = (b.val - 11.0) / (13.5 - 11.0) * (base - topY);
      var rc = S("rect", { x: bx, y: base, width: bw, height: 0, fill: b.c, opacity: 0.85, rx: 3 }, gA);
      var vt = TX(gA, bx + bw / 2, base - hFull - 10, b.val.toFixed(3), { "font-size": 15, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      TX(gA, bx + bw / 2, base + 24, b.lab, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      rects.push({ rc: rc, hFull: hFull });
      vals.push(vt);
    }
    /* weight patterns (Figure 3): stripes vs diagonal */
    TX(gB, 620, 118, "Learned linear weights (Fig. 3)", { "font-size": 15, fill: C.sub, "font-weight": 700 });
    function grid(gx, gy, mode, col) {
      var cell = 11, r, c;
      for (r = 0; r < 6; r++) {
        for (c = 0; c < 6; c++) {
          var on;
          if (mode === "stripe") on = (c % 2 === 0);
          else on = ((r + c) % 6 === 0 || (r + c) % 6 === 1);
          S("rect", { x: gx + c * cell, y: gy + r * cell, width: cell - 2, height: cell - 2, fill: col, opacity: on ? 0.85 : 0.12 }, gB);
        }
      }
    }
    grid(620, 150, "stripe", C.teal);
    grid(790, 150, "diag", C.red);
    TX(gB, 620, 240, "S-Mix: vertical stripes", { "font-size": 13, fill: C.teal, "font-weight": 700 });
    TX(gB, 620, 258, "= periodic mixing", { "font-size": 13, fill: C.sub });
    TX(gB, 790, 240, "T-Mix: diagonal", { "font-size": 13, fill: C.red, "font-weight": 700 });
    TX(gB, 790, 258, "= directional flow", { "font-size": 13, fill: C.sub });
    TX(gA, 70, 440, "Drop the bottom-up seasonal mixing and SMAPE jumps 11.723 -> 13.051 (+11%).", { "font-size": 15 });
    TX(gA, 70, 464, "The model learns the directions by itself: periodic stripes for season, diagonals for trend.", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    return {
      update: function (t) {
        for (var i = 0; i < rects.length; i++) {
          var e = ease((t - 0.05 - i * 0.12) / 0.35);
          rects[i].rc.setAttribute("height", (rects[i].hFull * e).toFixed(1));
          rects[i].rc.setAttribute("y", (base - rects[i].hFull * e).toFixed(1));
          vals[i].setAttribute("opacity", e.toFixed(2));
        }
        fade([gA, gB], t);
      }
    };
  });

  /* ---------------- Scene 6: headline results ---------------- */
  step("Headline: state of the art on 18 benchmarks", "scene 6: Tables 2-5 and 8", function (svg) {
    var g = S("g", {}, svg);
    var gA = S("g", {}, g), gB = S("g", {}, g), gC = S("g", {}, g), gD = S("g", {}, g);
    /* panel A: long-term */
    S("rect", { x: 40, y: 110, width: 420, height: 250, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, gA);
    TX(gA, 58, 140, "LONG-TERM (Table 2, MSE, lower)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    var rowsA = [
      ["Weather", "0.240", "0.265", "-9.4%"],
      ["Solar", "0.216", "0.287", "-24.7%"],
      ["Electricity", "0.182", "0.216", "-15.7%"],
      ["Traffic", "0.484", "0.529", "-8.5%"]
    ];
    TX(gA, 58, 172, "dataset", { "font-size": 12, fill: C.dim });
    TX(gA, 240, 172, "TimeMixer", { "font-size": 12, fill: C.dim });
    TX(gA, 330, 172, "PatchTST", { "font-size": 12, fill: C.dim });
    for (var i = 0; i < rowsA.length; i++) {
      var y = 200 + i * 34;
      TX(gA, 58, y, rowsA[i][0], { "font-size": 14 });
      TX(gA, 240, y, rowsA[i][1], { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(gA, 330, y, rowsA[i][2], { "font-size": 14, fill: C.sub });
      TX(gA, 404, y, rowsA[i][3], { "font-size": 12, fill: C.teal });
    }
    /* panel B: short-term */
    S("rect", { x: 490, y: 110, width: 420, height: 250, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, gB);
    TX(gB, 508, 140, "SHORT-TERM (Tables 3-4)", { "font-size": 14, fill: C.violet, "font-weight": 700 });
    var rowsB = [
      ["M4 wSMAPE", "11.723", "best of 15 baselines"],
      ["M4 OWA", "0.840", "beats TimesNet, N-HiTS"],
      ["PEMS04 MAE", "19.21", "vs SCINet 20.35"],
      ["PEMS04 MAPE", "30.92", "vs SCINet 32.31"]
    ];
    for (i = 0; i < rowsB.length; i++) {
      y = 186 + i * 40;
      TX(gB, 508, y, rowsB[i][0], { "font-size": 14 });
      TX(gB, 660, y, rowsB[i][1], { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(gB, 740, y, rowsB[i][2], { "font-size": 13, fill: C.sub });
    }
    /* panel C: efficiency */
    S("rect", { x: 265, y: 380, width: 420, height: 60, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, gC);
    TX(gC, 283, 404, "INPUT 3072 (Table 8)", { "font-size": 13, fill: C.orange, "font-weight": 700 });
    TX(gC, 283, 426, "1411 MiB vs 16119 MiB, 0.016 vs 0.094 s/iter", { "font-size": 14, fill: C.ink, "font-weight": 700 });
    TX(gC, 560, 404, "vs PatchTST", { "font-size": 12, fill: C.dim });
    TX(gD, 40, 478, "18 benchmarks, 15 baselines - attention-free, all-MLP, still state of the art.", { "font-size": 16, fill: C.teal, "font-weight": 700 });
    return {
      update: function (t) { fade([gA, gB, gC, gD], t); }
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
    TX(svg, 40, 54, "TimeMixer: forecast with a pyramid of scales, mixed in two directions", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang et al., ICLR 2024 - bottom-up season, top-down trend, summed per-scale predictors", { "font-size": 16, fill: C.sub });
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
