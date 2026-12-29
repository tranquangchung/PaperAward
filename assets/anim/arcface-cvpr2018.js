/* ARCFACE - animation.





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


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }
  function poly(g, pts, col, w) {
    return S("polyline", { points: pts, fill: "none", stroke: col, "stroke-width": w || 2.4 }, g);
  }
  function rr(d) { return d * Math.PI / 180; }
  function pt(cx, cy, r, adeg) {
    var a = rr(adeg);
    return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
  }
  function dot(g, cx, cy, r, adeg, col, rad) {
    var p = pt(cx, cy, r, adeg);
    return S("circle", { cx: p[0], cy: p[1], r: rad || 4, fill: col }, g);
  }
  function arc(g, cx, cy, r, a1, a2, col, w) {
    var p1 = pt(cx, cy, r, a1), p2 = pt(cx, cy, r, a2);
    return S("path", { d: "M " + p1[0] + " " + p1[1] + " A " + r + " " + r + " 0 0 0 " +
      p2[0] + " " + p2[1], fill: "none", stroke: col, "stroke-width": w || 2 }, g);
  }

  /* ---------- scene 1: separable is not discriminative ---------- */
  step("Plain softmax already separates faces on a hypersphere - but separation is not discrimination: clusters hug the decision boundary, and a stranger can land in the wrong one.",
    "Deng et al., CVPR 2018: the fix is one scalar - a fixed angular margin m added to the target angle.", function (g) {
    var cx = 210, cy = 280, r = 130;
    S("circle", { cx: cx, cy: cy, r: r, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
    for (var k = 0; k < 8; k++) {
      var p = pt(cx, cy, r, k * 45);
      poly(g, cx + "," + cy + " " + p[0] + "," + p[1], C.line, 1);
    }
    var sub = [[0, 122], [7, 116], [-8, 119], [90, 125], [96, 118], [180, 121], [186, 126], [270, 123], [276, 117]];
    for (var i = 0; i < sub.length; i++) dot(g, cx, cy, sub[i][1], sub[i][0], C.sub);
    var bnd = [[22, 128], [25, 120], [112, 128], [115, 121]];
    for (var j = 0; j < bnd.length; j++) dot(g, cx, cy, bnd[j][1], bnd[j][0], C.red);
    var st = pt(cx, cy, 133, 202);
    S("circle", { cx: st[0], cy: st[1], r: 6, fill: C.orange }, g);
    txt(g, st[0] - 8, st[1] + 22, "stranger probe?", { "font-size": 11, fill: C.orange });
    txt(g, cx - 118, 428, "norm-softmax: arcs nearly touch", { "font-size": 12, fill: C.sub });
    txt(g, cx - 118, 446, "red dots sit on class boundaries", { "font-size": 11, fill: C.red });
    var pb = box(g, 400, 120, 520, 250, C.line);
    txt(g, 420, 150, "Three failure modes of plain softmax", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
    txt(g, 420, 182, "1.  Separable ≠ discriminative - with no margin, clusters", { "font-size": 11.5, fill: C.sub });
    txt(g, 434, 200, "crowd the boundary; strangers slip between classes.", { "font-size": 11.5, fill: C.sub });
    txt(g, 420, 226, "2.  SphereFace's multiplicative cos(mθ) changes non-linearly", { "font-size": 11.5, fill: C.sub });
    txt(g, 434, 244, "with θ - needs trig approximations and a hybrid loss.", { "font-size": 11.5, fill: C.sub });
    txt(g, 420, 270, "3.  Triplet / Tuplet mine sample pairs - combinatorial,", { "font-size": 11.5, fill: C.sub });
    txt(g, 434, 288, "unstable, and amplified by ~38% noisy web labels.", { "font-size": 11.5, fill: C.sub });
    var fb = box(g, 420, 308, 480, 44, C.teal);
    txt(g, 438, 327, "ArcFace: target logit becomes cos(θy + m), m = 0.5 rad.", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 438, 344, "One line of code - and the penalty is exact geometry.", { "font-size": 11, fill: C.sub });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Open set: a probe of an unknown face must fall into a GAP between clusters. Margins are what", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "create the gaps - plain softmax never widens them.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 2: the pipeline (Fig. 2) ---------- */
  step("The whole training pipeline is normalized softmax with ONE logit rewritten - everything else is off-the-shelf.",
    "Figure 2: embedding and all centers are l2-normalized; K sub-centers per class; the margin touches only the target term.", function (g) {
    var LX = 60, LW = 380, RX = 520, RW = 400, BH = 50;
    var left = [
      ["1.  Face crop 112×112", "RetinaFace detect + 5-point similarity align"],
      ["2.  Embed and normalize", "ResNet-50/100 → x ∈ R⁵¹², ℓ2-normalized to the sphere"],
      ["3.  Normalize centers W", "no bias - a class is a direction; logits = s·cos θj"],
      ["4.  Similarity + max-pool", "S = Wᵀ x  (N×K sub-centers) → max-pool → S′ (N×1)"],
      ["5.  Target angle", "θy = arccos(S′y) - geodesic distance to own center"]
    ];
    var right = [
      ["6.  Add the angular margin", "target logit → s·cos(θy + m),  m = 0.5 rad"],
      ["7.  Scale", "multiply every logit by s = 64"],
      ["8.  Softmax + cross-entropy", "negatives untouched - only the target changed"],
      ["9.  Backpropagate", "samples pushed past the margin, centers rotate"],
      ["10. At test time", "margin vanishes: embed, normalize, compare cosines"]
    ];
    for (var i = 0; i < 5; i++) {
      var y = 128 + i * 60;
      box(g, LX, y, LW, BH, i === 0 ? C.blue : C.line);
      txt(g, LX + 16, y + 20, left[i][0], { "font-size": 12.5, fill: i === 0 ? C.blue : C.ink, "font-weight": 700 });
      txt(g, LX + 16, y + 39, left[i][1], { "font-size": 10.5, fill: C.sub });
      box(g, RX, y, RW, BH, i === 0 ? C.orange : C.line);
      txt(g, RX + 16, y + 20, right[i][0], { "font-size": 12.5, fill: i === 0 ? C.orange : C.ink, "font-weight": 700 });
      txt(g, RX + 16, y + 39, right[i][1], { "font-size": 10.5, fill: C.sub });
      if (i < 4) {
        arrow(g, LX + LW / 2, y + BH, LX + LW / 2, y + 60, C.dim);
        arrow(g, RX + RW / 2, y + BH, RX + RW / 2, y + 60, C.dim);
      }
    }
    arrow(g, LX + LW, 153, RX - 6, 153, C.dim);
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "No pairs, no mining, no approximation, no hybrid loss - 8.9 ms per face at inference on ResNet-50.", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "The margin only rewrites a training logit, so test-time cost is zero.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 3: why additive is geometry-exact ---------- */
  step("Additive vs multiplicative margins, plotted: the additive penalty m is the SAME angle at every θ - constant optimization difficulty, no approximations.",
    "Eq. 4 unites them: cos(m1·θ + m2) − m3 with (m,0,0) = SphereFace, (1,0,m) = CosFace, (1,m,0) = ArcFace.", function (g) {
    var ox = 90, oy = 390, pw = 460, ph = 230;
    poly(g, ox + "," + oy + " " + (ox + pw) + "," + oy, C.dim, 1.4);
    poly(g, ox + "," + oy + " " + ox + "," + (oy - ph), C.dim, 1.4);
    txt(g, ox + pw - 56, oy + 40, "θ (degrees)", { "font-size": 11, fill: C.dim });
    txt(g, ox - 28, oy - ph + 12, "cos", { "font-size": 11, fill: C.dim });
    for (var d = 0; d <= 90; d += 30) {
      txt(g, ox + d / 90 * pw - 8, oy + 18, String(d), { "font-size": 10, fill: C.dim });
    }
    function cpts(f) {
      var pts = "";
      for (var d = 0; d <= 90; d += 2) {
        var v = f(rr(d));
        pts += (ox + d / 90 * pw) + "," + (oy - (v + 0.6) / 1.6 * ph) + " ";
      }
      return pts;
    }
    poly(g, cpts(function (a) { return Math.cos(a); }), C.teal, 2.4);
    poly(g, cpts(function (a) { return Math.cos(a + 0.5); }), C.orange, 2.4);
    poly(g, cpts(function (a) { return Math.cos(1.35 * a); }), C.red, 2);
    box(g, ox + 14, 318, 216, 64, C.line);
    txt(g, ox + 26, 338, "cos θ  — norm-softmax", { "font-size": 11, fill: C.teal });
    txt(g, ox + 26, 356, "cos(θ + 0.5)  — ArcFace", { "font-size": 11, fill: C.orange });
    txt(g, ox + 26, 374, "cos(1.35 θ)  — SphereFace", { "font-size": 11, fill: C.red });
    var rb = box(g, 600, 130, 320, 290, C.line);
    txt(g, 620, 158, "A sample 25° from its center, s = 64:", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 620, 186, "norm-softmax target:  64·cos 25° = 58.0", { "font-size": 11.5, fill: C.sub });
    txt(g, 620, 206, "ArcFace target:  64·cos 53.6° = 38.0", { "font-size": 11.5, fill: C.orange });
    txt(g, 634, 224, "20 logits of head-room removed", { "font-size": 10.5, fill: C.dim });
    txt(g, 620, 252, "Softmax only rewards the largest logit, so the", { "font-size": 11, fill: C.sub });
    txt(g, 620, 268, "sample keeps being pushed until it genuinely", { "font-size": 11, fill: C.sub });
    txt(g, 620, 284, "clears the gap - at every angle equally.", { "font-size": 11, fill: C.sub });
    txt(g, 620, 312, "The multiplicative curve bites harder as θ", { "font-size": 11, fill: C.red });
    txt(g, 620, 328, "grows → SphereFace needs approximations", { "font-size": 11, fill: C.red });
    txt(g, 620, 344, "and a hybrid loss for large m.", { "font-size": 11, fill: C.red });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "On the unit sphere the angle IS the geodesic distance, so cos(θ + m) is a constant-distance margin -", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "the penalty is linear in the true sample-to-class distance.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 4: sub-centers isolate noise ---------- */
  step("One center per class forces mislabeled and extreme-pose faces to distort the whole class. Sub-center ArcFace gives each class K = 3 centers and max-pools.",
    "Figure 6: similarities W_jkᵀ x are max-pooled over k BEFORE arccos - only the best sub-center trains on the sample.", function (g) {
    var cx = 185, cy = 300, r = 150;
    var dirs = [[6, C.teal, "dominant"], [26, C.blue, "sub-center 2"], [-16, C.blue, "sub-center 3"]];
    for (var i = 0; i < dirs.length; i++) {
      var p = pt(cx, cy, r, dirs[i][0]);
      poly(g, cx + "," + cy + " " + p[0] + "," + p[1], dirs[i][1], 2);
      S("circle", { cx: p[0], cy: p[1], r: 5, fill: dirs[i][1] }, g);
    }
    txt(g, cx + 156, cy - 12, "dominant", { "font-size": 11, fill: C.teal });
    txt(g, cx + 148, cy - 70, "sub 2", { "font-size": 10.5, fill: C.blue });
    txt(g, cx + 158, cy + 52, "sub 3", { "font-size": 10.5, fill: C.blue });
    var clean = [[2, 128], [5, 120], [9, 126], [1, 116], [7, 132]];
    for (var a = 0; a < clean.length; a++) {
      var q = pt(cx, cy, clean[a][1], clean[a][0]);
      var q2 = pt(cx, cy, r, 6);
      S("circle", { cx: q[0], cy: q[1], r: 4, fill: C.teal }, g);
    }
    var prof = pt(cx, cy, 126, 25), occ = pt(cx, cy, 120, 28);
    S("circle", { cx: prof[0], cy: prof[1], r: 4, fill: C.blue }, g);
    S("circle", { cx: occ[0], cy: occ[1], r: 4, fill: C.blue }, g);
    var mis = pt(cx, cy, 124, -14);
    S("circle", { cx: mis[0], cy: mis[1], r: 4, fill: C.red }, g);
    txt(g, 60, 420, "profile / occluded → sub-center 2", { "font-size": 11, fill: C.blue });
    txt(g, 60, 438, "mislabeled → sub-center 3", { "font-size": 11, fill: C.red });
    var hb = box(g, 420, 120, 500, 300, C.line);
    txt(g, 440, 148, "Angle distribution, one CASIA identity (Fig. 6b)", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    var hx = 460, hbase = 380, hscale = 3.4;
    poly(g, hx + "," + hbase + " " + (hx + 90 * hscale) + "," + hbase, C.dim, 1.4);
    var pairs = [[0, 10, 118, 26], [10, 10, 96, 22], [20, 10, 52, 18], [30, 15, 24, 16], [45, 15, 0, 13], [60, 15, 0, 11], [75, 15, 0, 9]];
    for (var b = 0; b < pairs.length; b++) {
      var p0 = pairs[b], bw2 = p0[1] * hscale - 3, x0 = hx + p0[0] * hscale;
      if (p0[2] > 0) {
        bar(g, x0, hbase, bw2 / 2, p0[2], C.red);
        bar(g, x0 + bw2 / 2 + 1, hbase, bw2 / 2, p0[3], C.blue);
      } else {
        bar(g, x0, hbase, bw2, p0[3], C.blue);
      }
    }
    var tx75 = hx + 75 * hscale;
    S("line", { x1: tx75, y1: 230, x2: tx75, y2: hbase, stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, g);
    txt(g, tx75 - 40, 222, "drop > 75°", { "font-size": 10.5, fill: C.orange });
    txt(g, hx, hbase + 18, "0°", { "font-size": 10, fill: C.dim });
    txt(g, hx + 43 * hscale, hbase + 18, "45°", { "font-size": 10, fill: C.dim });
    txt(g, hx + 82 * hscale, hbase + 18, "90°", { "font-size": 10, fill: C.dim });
    txt(g, hx + 130, 262, "dominant (clean)", { "font-size": 10.5, fill: C.red });
    txt(g, hx + 130, 280, "non-dominant (noise)", { "font-size": 10.5, fill: C.blue });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Max pooling is routing: every sample trains through its best sub-center, so noise and hard poses", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "isolate themselves - the dominant center stays clean without anyone checking labels.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 5: the automatic cleaning loop ---------- */
  step("Sub-centers make label noise visible - so the paper turns them into a dataset-cleaning machine and ships the cleaned 12M-image set.",
    "No manual relabeling: the loss geometry itself finds the noise. Estimated noise drops 38.47% → 12.40%.", function (g) {
    var b1 = box(g, 60, 140, 340, 80, C.blue);
    txt(g, 80, 168, "Train K=3 on noisy MS1MV0", { "font-size": 13, fill: C.blue, "font-weight": 700 });
    txt(g, 80, 190, "~38% mislabeled web-crawled faces", { "font-size": 11, fill: C.sub });
    txt(g, 80, 206, "sub-centers split clean vs noisy", { "font-size": 11, fill: C.sub });
    var b2 = box(g, 560, 140, 340, 80, C.teal);
    txt(g, 580, 168, "Keep dominant sub-center", { "font-size": 13, fill: C.teal, "font-weight": 700 });
    txt(g, 580, 190, "per identity; discard everything", { "font-size": 11, fill: C.sub });
    txt(g, 580, 206, "assigned to non-dominant centers", { "font-size": 11, fill: C.sub });
    var b3 = box(g, 560, 268, 340, 80, C.teal);
    txt(g, 580, 296, "Drop confident samples > 75°", { "font-size": 13, fill: C.teal, "font-weight": 700 });
    txt(g, 580, 318, "suspected mislabels - even when", { "font-size": 11, fill: C.sub });
    txt(g, 580, 334, "the softmax score is sure", { "font-size": 11, fill: C.sub });
    var b4 = box(g, 60, 268, 340, 80, C.orange);
    txt(g, 80, 296, "Retrain from scratch", { "font-size": 13, fill: C.orange, "font-weight": 700 });
    txt(g, 80, 318, "→ IBUG-500K released:", { "font-size": 11, fill: C.sub });
    txt(g, 80, 334, "11.96M images, 493K identities", { "font-size": 11, fill: C.sub });
    arrow(g, 400, 180, 560, 180, C.dim);
    arrow(g, 730, 220, 730, 268, C.dim);
    arrow(g, 560, 308, 400, 308, C.dim);
    arrow(g, 230, 268, 230, 220, C.dim);
    var sb = box(g, 60, 376, 840, 56, C.line);
    txt(g, 80, 398, "IJB-C TPR@1e-4 on the same noisy source:  90.27 (K=1)  →  93.72 (K=3)  →  95.92 (after cleaning)", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    txt(g, 80, 420, "K=10 collapses (67.94) - too many centers fragment identities.  Clean MS1MV3 K=1 reaches 96.50.", { "font-size": 11, fill: C.sub });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "IBUG-500K became a standard face-recognition training set - the loss doubles as its own label auditor,", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "and the cleaned dataset ships with the paper for anyone to reuse.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 6: the payoff ---------- */
  step("One margin + one cleaned dataset: state of the art on verification, identification and the LFR2019 challenge.",
    "Tables 2-9: IBUG-500K ResNet-100 unless noted; MegaFace scores after the authors' manual label refinement.", function (g) {
    var tb = box(g, 40, 130, 500, 290, C.line);
    txt(g, 60, 158, "The headline numbers", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    var rows = [
      ["LFW / YTF", "99.83 / 98.01  (verification)"],
      ["CFP-FP / AgeDB-30", "98.87 / 98.38"],
      ["CPLFW / CALFW", "93.43 / 96.10  (pose-robust)"],
      ["IJB-B / IJB-C", "96.02 / 97.27  (TPR@FPR=1e-4)"],
      ["MegaFace (refined)", "98.98 ID / 99.08 rank-1 vs 1M"],
      ["LFR2019 (distilled)", "88.65 / 63.60 - video champion"]
    ];
    for (var i = 0; i < rows.length; i++) {
      txt(g, 60, 192 + i * 36, rows[i][0], { "font-size": 12, fill: C.sub });
      txt(g, 250, 192 + i * 36, rows[i][1], { "font-size": 12, fill: C.ink, "font-weight": 700 });
    }
    box(g, 570, 130, 350, 290, C.line);
    txt(g, 590, 158, "Error cut vs CurricularFace (Table 7)", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    S("rect", { x: 590, y: 178, width: 22.57 * 8, height: 20, rx: 4, fill: C.teal }, g);
    txt(g, 590 + 22.57 * 8 + 10, 193, "IJB-B:  −22.6%", { "font-size": 11.5, fill: C.teal });
    S("rect", { x: 590, y: 210, width: 29.09 * 8, height: 20, rx: 4, fill: C.teal }, g);
    txt(g, 590 + 29.09 * 8 + 10, 225, "IJB-C:  −29.1%", { "font-size": 11.5, fill: C.teal });
    txt(g, 590, 262, "Table 2 ablation (CASIA, R50):", { "font-size": 11.5, fill: C.sub, "font-weight": 700 });
    txt(g, 590, 284, "ArcFace 0.5:   99.53 / 95.56 / 95.15", { "font-size": 11.5, fill: C.teal });
    txt(g, 590, 302, "CosFace 0.35:  99.51 / 95.44 / 94.56", { "font-size": 11.5, fill: C.sub });
    txt(g, 590, 320, "SphereFace 1.35: 99.11 / 94.38 / 91.70", { "font-size": 11.5, fill: C.sub });
    txt(g, 590, 338, "Softmax:       99.08 / 94.39 / 92.33", { "font-size": 11.5, fill: C.sub });
    txt(g, 590, 366, "(LFW / CFP-FP / AgeDB-30)", { "font-size": 10.5, fill: C.dim });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "ArcFace is the default recipe inside InsightFace - and the baseline every later margin loss (CurricularFace,", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "ElasticFace, MagFace) still positions itself against. ~9,300 citations.", { "font-size": 12.5, fill: C.sub });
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
    TX(svg, 40, 54, "ARCFACE", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "CVPR 2018: additive angular margin + sub-centers - 97.27% TPR@1e-4 on IJB-C, the face-recognition default", { "font-size": 16, fill: C.sub });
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