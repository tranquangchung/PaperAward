(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function TX(parent, x, y, str, attrs) { var a = attrs || {}; a.x = x; a.y = y; var e = S("text", a, parent); e.textContent = str; return e; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function ramp(t, a, sp) { return ease((t - a) * sp); }
var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", violet: "#c084fc" };
function mkArrow(g, x0, y0, x1, y1, col) {
  return S("line", { x1: x0, y1: y0, x2: x1, y2: y1, stroke: col || C.teal, "stroke-width": 2.5, "marker-end": "url(#" + (col === C.orange ? "tfArrowO" : "tfArrow") + ")" }, g);
}
var DUR = 2600, HOLD = 500;
var STEPS = [];
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

step("Softmax on a CIFAR-10 net gives an SVHN digit 99% confidence — no warning signal.", "A CIFAR-10 model sees an SVHN digit and answers airplane with posterior 0.99 — the failure this paper removes.", function (g) {
  TX(g, 40, 54, "Softmax: confidently wrong on OOD", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "A classifier trained on 10 classes scores SVHN digits as airplane with near-certain confidence.", { "font-size": "17px", fill: C.sub });
  function card(x, title, img, col) {
    var b = S("g", { opacity: 0 }, g);
    TX(b, x + 90, 128, title, { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: x + 20, y: 142, width: 140, height: 100, rx: 8, fill: "#1b2430", stroke: col, "stroke-width": 2 }, b);
    TX(b, x + 90, 202, img, { "font-size": "30px", fill: col, "text-anchor": "middle" });
    return b;
  }
  var c1 = card(60, "in-distribution: CIFAR-10", "✈", C.teal);
  var c2 = card(300, "OOD: SVHN digit", "7", C.red);
  var net = S("g", { opacity: 0 }, g);
  S("rect", { x: 500, y: 150, width: 170, height: 84, rx: 10, fill: "#1b2430", stroke: C.sub, "stroke-width": 2 }, net);
  TX(net, 585, 186, "CNN", { "font-size": "18px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(net, 585, 210, "trained on CIFAR-10", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
  var a1 = mkArrow(g, 215, 192, 495, 192, C.teal); a1.setAttribute("opacity", 0);
  var a2 = mkArrow(g, 455, 192, 495, 192, C.red); a2.setAttribute("opacity", 0);
  function bars(x0, title, rows, col) {
    var b = S("g", { opacity: 0 }, g), rects = [];
    TX(b, x0 + 130, 296, title, { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
    for (var i = 0; i < rows.length; i++) {
      var y = 316 + i * 46;
      TX(b, x0, y + 15, rows[i][0], { "font-size": "14px", fill: C.sub });
      S("rect", { x: x0 + 80, y: y, width: 180, height: 22, rx: 4, fill: "#1b2430" }, b);
      rects.push([S("rect", { x: x0 + 80, y: y, width: 0, height: 22, rx: 4, fill: i === 0 ? col : C.dim }, b), rows[i][1]]);
      TX(b, x0 + 272, y + 16, rows[i][1].toFixed(2), { "font-size": "14px", fill: i === 0 ? col : C.dim });
    }
    return { g: b, rects: rects };
  }
  var bL = bars(120, "airplane image", [["airplane", 0.93], ["ship", 0.05], ["bird", 0.02]], C.teal);
  var bR = bars(560, "SVHN digit (OOD)", [["airplane", 0.99], ["ship", 0.01], ["frog", 0.002]], C.red);
  var stamp = TX(g, 760, 302, "no warning!", { "font-size": "16px", "font-weight": 700, fill: C.red, opacity: 0 });
  return { update: function (t) {
    var p1 = ramp(t, 0.02, 2.2), p2 = ramp(t, 0.14, 2.2), pn = ramp(t, 0.28, 2.4);
    c1.setAttribute("opacity", p1); a1.setAttribute("opacity", p1);
    c2.setAttribute("opacity", p2); a2.setAttribute("opacity", p2);
    net.setAttribute("opacity", pn);
    var gL = ramp(t, 0.38, 2.2), gR = ramp(t, 0.52, 2.2);
    bL.g.setAttribute("opacity", gL); bR.g.setAttribute("opacity", gR);
    bL.rects.forEach(function (r) { r[0].setAttribute("width", 180 * r[1] * gL); });
    bR.rects.forEach(function (r) { r[0].setAttribute("width", 180 * r[1] * gR); });
    stamp.setAttribute("opacity", ramp(t, 0.72, 3.5));
  } };
});

step("Instead of one softmax vector, fit one Gaussian per class in feature space with a tied covariance.", "Feature space gets a generative view: mean μ̂_c per class, one shared covariance Σ̂ tied across classes.", function (g) {
  TX(g, 40, 54, "One Gaussian per class", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Training features of each class are summarized by a mean; the covariance is shared by all classes.", { "font-size": "17px", fill: C.sub });
  var px = 70, py = 120, pw = 420, ph = 340;
  var plot = S("g", { opacity: 0 }, g);
  S("rect", { x: px, y: py, width: pw, height: ph, rx: 8, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, plot);
  S("line", { x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: C.dim, "stroke-width": 1.5 }, plot);
  S("line", { x1: px, y1: py + ph, x2: px, y2: py, stroke: C.dim, "stroke-width": 1.5 }, plot);
  TX(plot, px + pw - 8, py + ph - 12, "feature 1", { "font-size": "13px", fill: C.dim, "text-anchor": "end" });
  TX(plot, px + 14, py + 22, "feature 2", { "font-size": "13px", fill: C.dim });
  var cls = [
    { cx: 170, cy: 380, rx: 78, ry: 46, col: C.teal, lab: "class 1" },
    { cx: 300, cy: 250, rx: 84, ry: 50, col: C.blue, lab: "class 2" },
    { cx: 420, cy: 180, rx: 66, ry: 40, col: C.violet, lab: "class 3" }
  ];
  var els = cls.map(function (c) {
    return S("ellipse", { cx: c.cx, cy: c.cy, rx: c.rx, ry: c.ry, fill: c.col, "fill-opacity": 0.12, stroke: c.col, "stroke-width": 2 }, plot);
  });
  var dots = cls.map(function (c, i) {
    var d = [];
    for (var k = 0; k < 9; k++) {
      var an = k * 0.7 + i, r = 0.25 + (k % 3) * 0.24;
      d.push(S("circle", { cx: c.cx + Math.cos(an) * c.rx * r, cy: c.cy + Math.sin(an) * c.ry * r, r: 2.5, fill: c.col, opacity: 0.55 }, plot));
    }
    return d;
  });
  var mus = cls.map(function (c) {
    var m = S("g", {}, plot);
    S("circle", { cx: c.cx, cy: c.cy, r: 5, fill: C.ink }, m);
    TX(m, c.cx + 10, c.cy - 8, "μ̂", { "font-size": "15px", "font-weight": 700, fill: C.ink });
    TX(m, c.cx + 10, c.cy + 8, c.lab, { "font-size": "12px", fill: c.col });
    return m;
  });
  var side = S("g", { opacity: 0 }, g);
  S("rect", { x: 540, y: 130, width: 380, height: 320, rx: 10, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, side);
  TX(side, 730, 170, "class-conditional Gaussian", { "font-size": "16px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(side, 730, 214, "p(f | y=c) ∝ exp( −½ (f−μc)ᵀ Σ̂⁻¹ (f−μc) )", { "font-size": "16px", fill: C.teal, "text-anchor": "middle" });
  var rows = [
    ["μ̂_c", "mean of class c's training features"],
    ["Σ̂", "one covariance, tied across all classes"],
    ["Σ̂⁻¹", "rescales each direction by its spread"]
  ];
  rows.forEach(function (r, i) {
    var y = 268 + i * 44;
    TX(side, 566, y, r[0], { "font-size": "15px", "font-weight": 700, fill: C.orange });
    TX(side, 636, y, r[1], { "font-size": "14px", fill: C.sub });
  });
  TX(side, 730, 424, "no training data needed for new classes:", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  TX(side, 730, 442, "just recompute the means", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) {
    var pp = ramp(t, 0.02, 2.0);
    plot.setAttribute("opacity", pp); side.setAttribute("opacity", ramp(t, 0.18, 1.8));
    els.forEach(function (e, i) { e.setAttribute("opacity", ramp(t, 0.1 + i * 0.1, 3)); });
    dots.forEach(function (d, i) { d.forEach(function (c2) { c2.setAttribute("opacity", 0.55 * ramp(t, 0.3 + i * 0.08, 3)); }); });
    mus.forEach(function (m, i) { m.setAttribute("opacity", ramp(t, 0.55 + i * 0.12, 5)); });
  } };
});

step("Score a test feature by its Mahalanobis distance to the nearest class Gaussian.", "M(x) = max over c of −(f(x)−μ̂c)ᵀΣ̂⁻¹(f(x)−μ̂c): near a class mean the score is high; far away it is very low.", function (g) {
  TX(g, 40, 54, "Mahalanobis distance", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "The detector: negative squared Mahalanobis distance to the closest class, whitened by Σ̂⁻¹.", { "font-size": "17px", fill: C.sub });
  var px = 70, py = 130, pw = 400, ph = 320;
  var plot = S("g", {}, g);
  S("rect", { x: px, y: py, width: pw, height: ph, rx: 8, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, plot);
  S("ellipse", { cx: 170, cy: 380, rx: 78, ry: 46, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-width": 2 }, plot);
  S("ellipse", { cx: 300, cy: 250, rx: 84, ry: 50, fill: C.blue, "fill-opacity": 0.10, stroke: C.blue, "stroke-width": 1.5, opacity: 0.5 }, plot);
  S("ellipse", { cx: 420, cy: 180, rx: 66, ry: 40, fill: C.violet, "fill-opacity": 0.10, stroke: C.violet, "stroke-width": 1.5, opacity: 0.5 }, plot);
  S("circle", { cx: 170, cy: 380, r: 5, fill: C.ink }, plot);
  S("circle", { cx: 300, cy: 250, r: 5, fill: C.ink }, plot);
  S("circle", { cx: 420, cy: 180, r: 5, fill: C.ink }, plot);
  TX(plot, 182, 372, "μ̂₁", { "font-size": "14px", fill: C.ink });
  TX(plot, 312, 242, "μ̂₂", { "font-size": "14px", fill: C.ink });
  TX(plot, 432, 172, "μ̂₃", { "font-size": "14px", fill: C.ink });
  var pIn = S("circle", { cx: 200, cy: 360, r: 7, fill: C.teal }, plot);
  var pOut = S("circle", { cx: 340, cy: 410, r: 7, fill: C.red, opacity: 0 }, plot);
  var lIn = S("line", { x1: 170, y1: 380, x2: 200, y2: 360, stroke: C.teal, "stroke-width": 2, opacity: 0 }, plot);
  var lOut = S("line", { x1: 300, y1: 250, x2: 340, y2: 410, stroke: C.red, "stroke-width": 2, opacity: 0, "stroke-dasharray": "6 5" }, plot);
  var tIn = TX(plot, 212, 348, "in-distribution", { "font-size": "13px", fill: C.teal, opacity: 0 });
  var tOut = TX(plot, 352, 430, "OOD point", { "font-size": "13px", fill: C.red, opacity: 0 });
  var side = S("g", { opacity: 0 }, g);
  S("rect", { x: 520, y: 130, width: 400, height: 320, rx: 10, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, side);
  TX(side, 720, 168, "M(x) = max over c  −(f(x)−μ̂c)ᵀΣ̂⁻¹(f(x)−μ̂c)", { "font-size": "16px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(side, 720, 200, "argmin over c of that distance is the classifier", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  function scoreRow(y, lab, val, col, note) {
    var r = S("g", { opacity: 0 }, side);
    TX(r, 546, y, lab, { "font-size": "15px", fill: C.sub });
    TX(r, 700, y, val, { "font-size": "20px", "font-weight": 800, fill: col });
    TX(r, 546, y + 24, note, { "font-size": "13px", fill: C.dim });
    return r;
  }
  var r1 = scoreRow(252, "in-distribution point", "M = −0.16", C.teal, "inside class 1's Gaussian → keep");
  var r2 = scoreRow(330, "OOD point", "M = −30.2", C.red, "far from every class → flag as OOD");
  TX(side, 720, 428, "scores are relative: a threshold on M separates", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  TX(side, 720, 446, "known from unknown, no extra labels needed", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) {
    side.setAttribute("opacity", ramp(t, 0.05, 2.0));
    var a = ramp(t, 0.15, 2.4);
    pIn.setAttribute("opacity", a); lIn.setAttribute("opacity", a); tIn.setAttribute("opacity", a);
    r1.setAttribute("opacity", ramp(t, 0.35, 2.6));
    var b = ramp(t, 0.55, 2.2);
    pOut.setAttribute("opacity", b); lOut.setAttribute("opacity", b); tOut.setAttribute("opacity", b);
    r2.setAttribute("opacity", ramp(t, 0.72, 3.6));
  } };
});

step("One score per layer, summed; small input noise neutralizes worst-case perturbations.", "S(x) = Σℓ αℓ Mℓ(x) over every layer's score; adding ε·sign(∇xM) before scoring defeats FGSM-style attacks.", function (g) {
  TX(g, 40, 54, "Layer ensemble + pre-processing", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Early layers see texture, late layers semantics — each gives a partial vote on OOD-ness.", { "font-size": "17px", fill: C.sub });
  var lay = S("g", { opacity: 0 }, g);
  S("rect", { x: 60, y: 140, width: 400, height: 90, rx: 10, fill: "#1b2430", stroke: C.sub, "stroke-width": 2 }, lay);
  TX(lay, 260, 176, "input x", { "font-size": "16px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(lay, 260, 202, "noisy  x̃ = x + ε·sign(∇x M(x))", { "font-size": "14px", fill: C.orange, "text-anchor": "middle" });
  var adv = S("g", { opacity: 0 }, g);
  var ar = mkArrow(adv, 480, 185, 560, 145, C.red);
  TX(adv, 640, 140, "adversarial push", { "font-size": "13px", fill: C.red });
  var ans = mkArrow(g, 480, 205, 560, 235, C.orange); ans.setAttribute("opacity", 0);
  var antx = TX(g, 640, 246, "noise ε cancels it", { "font-size": "13px", fill: C.orange, opacity: 0 });
  var layers = [
    { y: 300, lab: "layer ℓ₁ (early)", v: 0.42 },
    { y: 356, lab: "layer ℓ₂", v: 0.71 },
    { y: 412, lab: "layer ℓL (final)", v: 0.55 }
  ];
  var barsE = layers.map(function (L) {
    var b = S("g", { opacity: 0 }, g);
    TX(b, 60, L.y + 16, L.lab, { "font-size": "14px", fill: C.sub });
    S("rect", { x: 220, y: L.y, width: 240, height: 22, rx: 4, fill: "#1b2430" }, b);
    var r = S("rect", { x: 220, y: L.y, width: 0, height: 22, rx: 4, fill: C.blue }, b);
    TX(b, 470, L.y + 16, "Mℓ(x)", { "font-size": "13px", fill: C.dim });
    var ln = S("line", { x1: 460, y1: 185, x2: 460, y2: L.y + 11, stroke: C.line, "stroke-width": 1.5 }, b);
    return { g: b, r: r, v: L.v };
  });
  var sum = S("g", { opacity: 0 }, g);
  S("rect", { x: 540, y: 300, width: 380, height: 134, rx: 10, fill: "#12181f", stroke: C.teal, "stroke-width": 2 }, sum);
  TX(sum, 730, 336, "S(x) = Σℓ  αℓ · Mℓ(x̃)", { "font-size": "19px", "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
  TX(sum, 730, 370, "weighted sum of all layer scores", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  TX(sum, 730, 400, "αℓ fitted on 10% of held-out data", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  TX(sum, 730, 422, "via a logistic detector", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) {
    lay.setAttribute("opacity", ramp(t, 0.02, 2.2));
    adv.setAttribute("opacity", ramp(t, 0.16, 2.4));
    var pa = ramp(t, 0.32, 2.4);
    ans.setAttribute("opacity", pa); antx.setAttribute("opacity", pa);
    barsE.forEach(function (b, i) {
      var p = ramp(t, 0.2 + i * 0.12, 2.4);
      b.g.setAttribute("opacity", p);
      b.r.setAttribute("width", 240 * b.v * p);
    });
    sum.setAttribute("opacity", ramp(t, 0.62, 2.7));
  } };
});

step("Against a white-box attack the detector was never told about, it still wins.", "AUROC vs the CW attack on ResNet / CIFAR-10: LID 82.2% → Mahalanobis 95.8% — same detector, unseen attack.", function (g) {
  TX(g, 40, 54, "Detects unknown attacks", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Detector trained on normal + noisy inputs; the attack type at test time is unknown.", { "font-size": "17px", fill: C.sub });
  var bx = 120, by = 440, bw = 480, bh = 280;
  var ax = S("g", {}, g);
  S("line", { x1: bx, y1: by, x2: bx + bw, y2: by, stroke: C.dim, "stroke-width": 1.5 }, ax);
  S("line", { x1: bx, y1: by, x2: bx, y2: by - bh, stroke: C.dim, "stroke-width": 1.5 }, ax);
  [0, 25, 50, 75, 100].forEach(function (v) {
    var y = by - bh * v / 100;
    S("line", { x1: bx - 6, y1: y, x2: bx, y2: y, stroke: C.dim, "stroke-width": 1 }, ax);
    TX(ax, bx - 12, y + 5, String(v), { "font-size": "13px", fill: C.dim, "text-anchor": "end" });
  });
  TX(ax, bx + bw / 2, by + 34, "AUROC (%) — attack detection", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  function bar(x, val, col, lab) {
    var b = S("g", {}, g);
    var r = S("rect", { x: x, y: by, width: 110, height: 0, rx: 6, fill: col }, b);
    var vt = TX(b, x + 55, by - 14, "", { "font-size": "24px", "font-weight": 800, fill: col, "text-anchor": "middle" });
    TX(b, x + 55, by + 22, lab, { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
    return { r: r, vt: vt, val: val };
  }
  var b1 = bar(190, 82.2, C.dim, "LID");
  var b2 = bar(400, 95.8, C.teal, "Mahalanobis");
  var side = S("g", { opacity: 0 }, g);
  S("rect", { x: 640, y: 150, width: 280, height: 260, rx: 10, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, side);
  TX(side, 780, 190, "also checked", { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  ["FGSM", "BIM", "DeepFool", "CW"].forEach(function (a, i) {
    TX(side, 668, 232 + i * 34, a, { "font-size": "15px", fill: i === 3 ? C.orange : C.sub });
    TX(side, 900, 232 + i * 34, i === 3 ? "unseen" : "seen in training", { "font-size": "13px", fill: i === 3 ? C.orange : C.dim, "text-anchor": "end" });
  });
  TX(side, 780, 390, "CW was never in the training set", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) {
    var p1 = ramp(t, 0.08, 2.0), p2 = ramp(t, 0.34, 2.0);
    b1.r.setAttribute("height", bh * b1.val / 100 * p1); b1.r.setAttribute("y", by - bh * b1.val / 100 * p1);
    b1.vt.textContent = (b1.val * p1).toFixed(1) + "%"; b1.vt.setAttribute("y", by - bh * b1.val / 100 * p1 - 12);
    b2.r.setAttribute("height", bh * b2.val / 100 * p2); b2.r.setAttribute("y", by - bh * b2.val / 100 * p2);
    b2.vt.textContent = (b2.val * p2).toFixed(1) + "%"; b2.vt.setAttribute("y", by - bh * b2.val / 100 * p2 - 12);
    side.setAttribute("opacity", ramp(t, 0.6, 2.6));
  } };
});

step("Table 1 headline: on CIFAR-10 vs SVHN, true-negative rate at 95% TPR jumps 32.47 → 96.42.", "TNR @ TPR 95%, CIFAR-10 model with SVHN as OOD: baseline max-posterior 32.47% → Mahalanobis ✓✓ 96.42%.", function (g) {
  TX(g, 40, 54, "CIFAR-10 model vs SVHN intruders", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "True-negative rate at 95% true-positive rate — how many OOD inputs are caught.", { "font-size": "17px", fill: C.sub });
  var bx = 150, by = 440, bw = 340, bh = 270;
  var ax = S("g", {}, g);
  S("line", { x1: bx, y1: by, x2: bx + bw, y2: by, stroke: C.dim, "stroke-width": 1.5 }, ax);
  S("line", { x1: bx, y1: by, x2: bx, y2: by - bh, stroke: C.dim, "stroke-width": 1.5 }, ax);
  [0, 25, 50, 75, 100].forEach(function (v) {
    var y = by - bh * v / 100;
    S("line", { x1: bx - 6, y1: y, x2: bx, y2: y, stroke: C.dim, "stroke-width": 1 }, ax);
    TX(ax, bx - 12, y + 5, String(v), { "font-size": "13px", fill: C.dim, "text-anchor": "end" });
  });
  TX(ax, bx + bw / 2, by + 44, "TNR @ TPR = 95% (%)", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  function bar(x, val, col, lab) {
    var b = S("g", {}, g);
    var r = S("rect", { x: x, y: by, width: 110, height: 0, rx: 6, fill: col }, b);
    var vt = TX(b, x + 55, by - 14, "", { "font-size": "26px", "font-weight": 800, fill: col, "text-anchor": "middle" });
    TX(b, x + 55, by + 22, lab, { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
    return { r: r, vt: vt, val: val };
  }
  var b1 = bar(200, 32.47, C.red, "baseline (softmax)");
  var b2 = bar(420, 96.42, C.teal, "Mahalanobis ✓✓");
  var arrow = S("g", { opacity: 0 }, g);
  mkArrow(arrow, 320, 320, 415, 240, C.orange);
  var delta = TX(arrow, 368, 210, "+64 pts", { "font-size": "20px", "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
  var side = S("g", { opacity: 0 }, g);
  S("rect", { x: 620, y: 150, width: 300, height: 250, rx: 10, fill: "#12181f", stroke: C.line, "stroke-width": 1.5 }, side);
  TX(side, 770, 188, "what the ✓✓ means", { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  ["✓ input pre-processing noise ε", "✓ feature ensemble over layers"].forEach(function (s, i) {
    TX(side, 648, 228 + i * 36, s, { "font-size": "14px", fill: C.teal });
  });
  TX(side, 770, 316, "same ResNet, same CIFAR-10 data;", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  TX(side, 770, 336, "only the detector changes.", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  TX(side, 770, 376, "Table 1", { "font-size": "14px", "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  return { update: function (t) {
    var p1 = ramp(t, 0.08, 2.0), p2 = ramp(t, 0.34, 2.0);
    b1.r.setAttribute("height", bh * b1.val / 100 * p1); b1.r.setAttribute("y", by - bh * b1.val / 100 * p1);
    b1.vt.textContent = (b1.val * p1).toFixed(2) + "%"; b1.vt.setAttribute("y", by - bh * b1.val / 100 * p1 - 12);
    b2.r.setAttribute("height", bh * b2.val / 100 * p2); b2.r.setAttribute("y", by - bh * b2.val / 100 * p2);
    b2.vt.textContent = (b2.val * p2).toFixed(2) + "%"; b2.vt.setAttribute("y", by - bh * b2.val / 100 * p2 - 12);
    var pa = ramp(t, 0.62, 2.7);
    arrow.setAttribute("opacity", pa);
    delta.textContent = "+" + Math.round(64 * pa) + " pts";
    side.setAttribute("opacity", ramp(t, 0.7, 3.4));
  } };
});

function mount(el) {
  if (el._pwaDestroy) el._pwaDestroy();
  el.innerHTML = "";
  var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, el);
  S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  var defs = S("defs", {}, svg);
  [["tfArrow", C.teal], ["tfArrowO", C.orange]].forEach(function (m) {
    var mk = S("marker", { id: m[0], viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: m[1] }, mk);
  });
  S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
  var footerTx = TX(svg, 40, 522, "", { "font-size": "16px", fill: C.dim });
  var scenes = STEPS.map(function (s) { var g = S("g", { display: "none" }, svg); return { g: g, api: s.build(g) }; });
  var idx = 0, t = 0, playing = true, last = 0, raf = 0, holdT = 0;
  var m = /[?&]step=(\d+)/.exec(location.search);
  if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
  var ctl = document.createElement("div");
  ctl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;font:14px system-ui;color:#9aa8b6";
  function btn(txt, fn) { var b = document.createElement("button"); b.textContent = txt; b.style.cssText = "background:#1b2430;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:4px 14px;cursor:pointer"; b.onclick = fn; ctl.appendChild(b); return b; }
  btn("Prev", function () { t = 0; holdT = 0; show(idx - 1); });
  var playBtn = btn("Play", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
  btn("Next", function () { t = 0; holdT = 0; show(idx + 1); });
  var capTx = document.createElement("span"); capTx.style.cssText = "margin-left:8px;flex:1";
  var indTx = document.createElement("span"); indTx.style.cssText = "color:#66737f";
  ctl.appendChild(capTx); ctl.appendChild(indTx);
  function show(i) {
    idx = clamp(i, 0, scenes.length - 1);
    scenes.forEach(function (sc, j) { sc.g.setAttribute("display", j === idx ? "inline" : "none"); });
    footerTx.textContent = STEPS[idx].footer;
    capTx.textContent = STEPS[idx].caption;
    indTx.textContent = "Scene " + (idx + 1) + " / " + scenes.length;
    scenes[idx].api.update(t);
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    var dt = last ? Math.min(ts - last, 100) : 16; last = ts;
    if (playing) {
      if (t < 1) t = Math.min(1, t + dt / DUR);
      else { holdT += dt; if (holdT > HOLD) { holdT = 0; t = 0; show(idx + 1 > scenes.length - 1 ? 0 : idx + 1); } }
      scenes[idx].api.update(t);
    }
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function showInit(i) { show(i); stop(); if (playing) raf = requestAnimationFrame(frame); }
  el.appendChild(ctl);
  showInit(idx);
  el._pwaDestroy = function () { stop(); el.innerHTML = ""; };
}
window.PaperAnim = { mount: mount };
})();