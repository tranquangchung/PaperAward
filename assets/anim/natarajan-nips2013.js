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
/* NL scenes 1-2 */
step("The problem: every training label flips independently, with class-dependent rates",
     "Positives flip with prob rho_+1, negatives with prob rho_-1; risk is still measured on the clean distribution D",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  /* left: clean data */
  TX(gL, 70, 135, "Clean data  (distribution D)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
  S("rect", { x: 60, y: 150, width: 390, height: 210, fill: C.slate, "fill-opacity": 0.22, rx: 10, stroke: C.line }, gL);
  var ptsL = [[130, 250], [170, 210], [210, 260], [160, 300], [230, 310], [120, 320], [260, 230], [190, 340]];
  var ptsR = [[330, 200], [370, 240], [410, 210], [350, 290], [400, 300], [430, 260], [320, 330], [390, 350]];
  for (var i = 0; i < ptsL.length; i++) {
    S("circle", { cx: ptsL[i][0], cy: ptsL[i][1], r: 6, fill: C.teal }, gL);
    S("circle", { cx: ptsR[i][0], cy: ptsR[i][1], r: 6, fill: C.orange }, gL);
  }
  S("path", { d: "M285 160 C280 240, 290 300, 285 355", stroke: C.violet, "stroke-width": 2.5, fill: "none", "stroke-dasharray": "6 4" }, gL);
  TX(gL, 292, 175, "true boundary", { "font-size": 12, fill: C.violet });
  /* right: noisy data with flips */
  TX(gR, 520, 135, "Learner sees  D_rho  (noisy labels)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
  S("rect", { x: 510, y: 150, width: 400, height: 210, fill: C.slate, "fill-opacity": 0.22, rx: 10, stroke: C.line }, gR);
  var flipped = [1, 4];
  for (var j = 0; j < ptsL.length; j++) {
    var fL = flipped.indexOf(j) >= 0;
    S("circle", { cx: ptsL[j][0] + 450, cy: ptsL[j][1], r: 6, fill: fL ? C.red : C.teal }, gR);
    if (fL) TX(gR, ptsL[j][0] + 438, ptsL[j][1] - 10, "x", { "font-size": 14, fill: C.red, "font-weight": 700 });
  }
  for (var k = 0; k < ptsR.length; k++) {
    var fR = k === 2;
    S("circle", { cx: ptsR[k][0] + 450, cy: ptsR[k][1], r: 6, fill: fR ? C.red : C.orange }, gR);
    if (fR) TX(gR, ptsR[k][0] + 438, ptsR[k][1] - 10, "x", { "font-size": 14, fill: C.red, "font-weight": 700 });
  }
  TX(gR, 560, 390, "+1 flips to -1 with prob rho_+1", { "font-size": 13, fill: C.sub });
  TX(gR, 560, 410, "-1 flips to +1 with prob rho_-1", { "font-size": 13, fill: C.sub });
  /* question */
  TX(gL, 60, 448, "Question: can a standard classifier still be trained - with provable guarantees - from noisy labels?", { "font-size": 16, fill: C.teal, "font-weight": 700 });
  TX(gL, 60, 470, "Evaluation stays on the clean distribution D; only training labels are noisy.", { "font-size": 13, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Route A - unbiased estimator: mix the loss with its flip-partner so noise averages out",
     "E[loss under noisy label] = clean loss exactly (Lemma 1); convexity survives when l''(t,y) = l''(t,-y) (Lemma 4)",
     function (g) {
  var gF = S("g", {}, g), gB = S("g", {}, g), gC = S("g", {}, g);
  /* formula */
  TX(gF, 90, 145, "l~(t,y)  =  [ (1 - rho_-y) l(t,y)  -  rho_y l(t,-y) ]  /  (1 - rho_+1 - rho_-1)",
     { "font-size": 17, fill: C.ink, "font-weight": 700 });
  /* mixture bars */
  TX(gB, 90, 190, "one observation's loss contribution:", { "font-size": 14, fill: C.sub });
  S("rect", { x: 90, y: 205, width: 250, height: 34, fill: C.teal, "fill-opacity": 0.5, rx: 6, stroke: C.teal }, gB);
  TX(gB, 100, 227, "(1 - rho_-y) x l(t, y)", { "font-size": 14, fill: C.ink });
  S("rect", { x: 90, y: 247, width: 130, height: 34, fill: C.red, "fill-opacity": 0.45, rx: 6, stroke: C.red }, gB);
  TX(gB, 100, 269, "- rho_y x l(t, -y)", { "font-size": 14, fill: C.ink });
  arrow(gB, 360, 250, 430, 250, C.line);
  S("rect", { x: 440, y: 228, width: 200, height: 44, fill: C.violet, "fill-opacity": 0.35, rx: 8, stroke: C.violet }, gB);
  TX(gB, 452, 247, "corrected loss l~", { "font-size": 14, fill: C.ink, "font-weight": 700 });
  TX(gB, 452, 264, "unbiased for l(t,y)", { "font-size": 12, fill: C.dim });
  TX(gB, 90, 310, "averaged over the random flips, the bias terms cancel:", { "font-size": 14, fill: C.sub });
  TX(gB, 90, 334, "E_noisy[ l~ ] = l(t, y)   exactly", { "font-size": 16, fill: C.teal, "font-weight": 700 });
  /* convexity check */
  TX(gC, 90, 375, "Convexity check (Lemma 4): does l''(t,y) = l''(t,-y) for all t?", { "font-size": 15, fill: C.ink, "font-weight": 700 });
  TX(gC, 90, 402, "logistic: yes    squared: yes    Huber: yes", { "font-size": 14, fill: C.teal });
  TX(gC, 430, 402, "hinge: NO  ->  use biconjugate F** route (Thm 6)", { "font-size": 14, fill: C.orange });
  TX(gC, 90, 432, "Then ERM on the corrected loss has clean-risk bound: min + 4 L_rho R(F) + O(1/sqrt(n))  (Thm 3)",
     { "font-size": 14, fill: C.sub });
  return { update: function (t) { fade([gF, gB, gC], clamp(t * 1.6, 0, 1)); } };
});/* NL scenes 3-4 */
step("Route B - label-dependent costs: flips shift the Bayes threshold, weights shift it back",
     "Threshold moves to 1/3 under noise (Lemma 7); weight alpha* = 0.6 undoes the shift (Thm 9)",
     function (g) {
  var gN = S("g", {}, g), gW = S("g", {}, g);
  /* number line for eta */
  var x0 = 120, x1 = 840, y = 210;
  TX(gN, 90, 150, "Posterior probability  eta(x) = P(Y = +1 | x)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
  S("line", { x1: x0, y1: y, x2: x1, y2: y, stroke: C.line, "stroke-width": 2 }, gN);
  TX(gN, x0 - 25, y + 5, "0", { "font-size": 13, fill: C.dim });
  TX(gN, x1 - 5, y + 5, "1", { "font-size": 13, fill: C.dim });
  /* clean threshold 1/2 */
  var xh = (x0 + x1) / 2;
  S("line", { x1: xh, y1: y - 18, x2: xh, y2: y + 18, stroke: C.teal, "stroke-width": 3 }, gN);
  TX(gN, xh - 60, y - 28, "clean: 1/2", { "font-size": 14, fill: C.teal, "font-weight": 700 });
  /* shifted threshold: rho_+1=0.1, rho_-1=0.3 -> (0.5-0.3)/0.6 = 1/3 */
  var xt = x0 + (x1 - x0) / 3;
  S("line", { x1: xt, y1: y - 18, x2: xt, y2: y + 18, stroke: C.red, "stroke-width": 3 }, gN);
  TX(gN, xt - 150, y - 28, "noisy Bayes: 1/3", { "font-size": 14, fill: C.red, "font-weight": 700 });
  arrow(gN, xt, y + 30, xh, y + 30, C.orange, "6 4");
  TX(gN, 300, y + 55, "weight alpha* moves it back", { "font-size": 13, fill: C.orange });
  TX(gN, 90, 300, "example: rho_+1 = 0.1, rho_-1 = 0.3   ->   threshold (1/2 - 0.3)/(1 - 0.4) = 1/3",
     { "font-size": 14, fill: C.sub });
  /* weights */
  TX(gW, 90, 350, "Fix: weight negative-label errors by alpha* = (1 - rho_+1 + rho_-1)/2 = 0.6 here",
     { "font-size": 15, fill: C.ink });
  TX(gW, 90, 378, "Then the alpha*-weighted risk under D_rho equals A_rho x (clean risk) + B_X  (Thm 9).",
     { "font-size": 14, fill: C.sub });
  TX(gW, 90, 402, "Its minimizer is the clean Bayes rule sign(eta - 1/2)  (Corollary 10).",
     { "font-size": 14, fill: C.teal });
  return { update: function (t) { fade([gN, gW], clamp(t * 1.6, 0, 1)); } };
});

step("The payoff: one weight makes noisy risk an affine function of clean risk",
     "R(alpha*, D_rho)(f) = A_rho * R_D(f) + B_X with A_rho = (1 - rho_+1 - rho_-1)/2 (Thm 9)",
     function (g) {
  var gP = S("g", {}, g), gC = S("g", {}, g);
  /* affine plot */
  var ox = 110, oy = 380, w = 340, h = 190;
  S("line", { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.line, "stroke-width": 1.5 }, gP);
  S("line", { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.line, "stroke-width": 1.5 }, gP);
  TX(gP, ox + w - 120, oy + 22, "clean risk R_D(f)", { "font-size": 13, fill: C.dim });
  TX(gP, ox - 85, oy - h + 15, "noisy weighted risk", { "font-size": 13, fill: C.dim });
  /* line: slope A_rho < 1, intercept B_X (kept inside the axes) */
  S("line", { x1: ox + 10, y1: oy - 30, x2: ox + w - 10, y2: oy - 140, stroke: C.violet, "stroke-width": 3 }, gP);
  TX(gP, ox + 130, oy - 130, "slope = A_rho", { "font-size": 14, fill: C.violet, "font-weight": 700 });
  TX(gP, ox + 40, oy - 6, "intercept B_X", { "font-size": 13, fill: C.dim });
  TX(gP, 90, 430, "minimizing the weighted noisy risk = minimizing clean 0-1 risk (Cor 10)", { "font-size": 14, fill: C.sub });
  /* chips */
  S("rect", { x: 520, y: 150, width: 390, height: 86, fill: C.teal, "fill-opacity": 0.18, rx: 10, stroke: C.teal }, gC);
  TX(gC, 540, 180, "uniform noise: rho_+1 = rho_-1", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  TX(gC, 540, 204, "=> alpha* = 1/2: C-SVM = regular SVM,", { "font-size": 14, fill: C.sub });
  TX(gC, 540, 224, "yet provably noise-tolerant (Thm 9).", { "font-size": 14, fill: C.sub });
  S("rect", { x: 520, y: 256, width: 390, height: 86, fill: C.blue, "fill-opacity": 0.18, rx: 10, stroke: C.blue }, gC);
  TX(gC, 540, 286, "Any calibrated convex l works:", { "font-size": 15, fill: C.blue, "font-weight": 700 });
  TX(gC, 540, 310, "biased SVM & weighted logistic regression", { "font-size": 14, fill: C.sub });
  TX(gC, 540, 330, "- used in practice - are now PROVEN robust.", { "font-size": 14, fill: C.sub });
  TX(gC, 520, 375, "Excess clean risk bound (Thm 11):", { "font-size": 14, fill: C.ink });
  TX(gC, 520, 398, "R_D(f_hat) - R* <= A_rho^-1 * zeta( estimation error )", { "font-size": 14, fill: C.teal });
  return { update: function (t) { fade([gP, gC], clamp(t * 1.6, 0, 1)); } };
});/* NL scenes 5-6 */
step("Evidence: on 'banana', 40% corrupted labels cost only 2.3 accuracy points",
     "C-SVM: 90.8% clean, 90.6% at 20% noise, 88.5% at 40%; random projection gets ~84% at 30% noise",
     function (g) {
  var gB = S("g", {}, g), gT = S("g", {}, g);
  /* chart: baseline y=400 is accuracy 80; 8px per point */
  var oy = 400, ox = 150;
  S("line", { x1: ox - 30, y1: oy, x2: 740, y2: oy, stroke: C.line, "stroke-width": 1.5 }, gB);
  S("line", { x1: ox - 30, y1: oy, x2: ox - 30, y2: 160, stroke: C.line, "stroke-width": 1.5 }, gB);
  var ticks = [80, 85, 90, 95, 100];
  for (var i = 0; i < ticks.length; i++) {
    var ty = oy - (ticks[i] - 80) * 8;
    S("line", { x1: ox - 34, y1: ty, x2: ox - 30, y2: ty, stroke: C.line }, gB);
    TX(gB, ox - 75, ty + 4, String(ticks[i]), { "font-size": 12, fill: C.dim });
    if (i > 0) S("line", { x1: ox - 30, y1: ty, x2: 740, y2: ty, stroke: C.line, "stroke-opacity": 0.25 }, gB);
  }
  TX(gB, ox - 118, 150, "accuracy %", { "font-size": 13, fill: C.dim });
  var bars = [
    { x: 190, v: 90.8, lab: "clean", sub: "(rho = 0)", col: C.teal },
    { x: 320, v: 90.6, lab: "20% noise", sub: "C-SVM", col: C.teal },
    { x: 450, v: 88.5, lab: "40% noise", sub: "C-SVM", col: C.teal },
    { x: 640, v: 84.0, lab: "30% noise", sub: "RP baseline", col: C.violet }
  ];
  for (var j = 0; j < bars.length; j++) {
    var b = bars[j], h = (b.v - 80) * 8;
    S("rect", { x: b.x, y: oy - h, width: 80, height: h, fill: b.col, "fill-opacity": 0.55, rx: 4, stroke: b.col }, gB);
    TX(gB, b.x + 8, oy - h - 10, b.v.toFixed(1) + "%", { "font-size": 15, fill: b.col, "font-weight": 700 });
    TX(gB, b.x + 4, oy + 22, b.lab, { "font-size": 13, fill: C.sub });
    TX(gB, b.x + 4, oy + 40, b.sub, { "font-size": 12, fill: C.dim });
  }
  /* right notes */
  TX(gT, 760, 200, "banana:", { "font-size": 15, fill: C.ink, "font-weight": 700 });
  TX(gT, 760, 222, "non-separable,", { "font-size": 13, fill: C.sub });
  TX(gT, 760, 240, "hard even", { "font-size": 13, fill: C.sub });
  TX(gT, 760, 258, "with clean", { "font-size": 13, fill: C.sub });
  TX(gT, 760, 276, "labels (90.8)", { "font-size": 13, fill: C.sub });
  TX(gT, 760, 320, "structure", { "font-size": 13, fill: C.teal });
  TX(gT, 760, 338, "recovered at", { "font-size": 13, fill: C.teal });
  TX(gT, 760, 356, "40% flips!", { "font-size": 13, fill: C.teal });
  TX(gB, 150, 470, "Accuracy measured against the clean labels of held-out test data (Figure 2).", { "font-size": 13, fill: C.dim });
  return { update: function (t) { fade([gB, gT], clamp(t * 1.6, 0, 1)); } };
});

step("Headline: two one-line loss corrections give provable clean-data guarantees",
     "NeurIPS 2013: the theory behind biased SVM, weighted logistic regression and modern robust losses",
     function (g) {
  var gH = S("g", {}, g);
  TX(gH, 270, 160, "Two corrections, one guarantee", { "font-size": 26, fill: C.teal, "font-weight": 700 });
  var rows = [
    { t: "Unbiased estimator: mix l(t,y) with l(t,-y), divide by 1 - rho_+1 - rho_-1", c: C.ink, s: "clean-risk bound, Thm 3" },
    { t: "Label-dependent costs: weight negatives by alpha* = (1 - rho_+1 + rho_-1)/2", c: C.ink, s: "affine link to clean risk, Thm 9 & 11" },
    { t: "Uniform noise => alpha* = 1/2: plain SVM is already noise-tolerant", c: C.orange, s: "no change to the loss needed" },
    { t: "88.5% accuracy on banana at 40% corrupted labels (90.8% clean)", c: C.teal, s: "vs ~84% for RP at 30% noise" }
  ];
  for (var i = 0; i < rows.length; i++) {
    var y = 210 + i * 62;
    S("rect", { x: 140, y: y - 24, width: 680, height: 48, fill: C.slate, "fill-opacity": 0.25, rx: 8, stroke: C.line }, gH);
    TX(gH, 160, y - 4, rows[i].t, { "font-size": 15, fill: rows[i].c, "font-weight": 700 });
    TX(gH, 160, y + 16, rows[i].s, { "font-size": 12, fill: C.dim });
  }
  TX(gH, 140, 468, "Natarajan, Dhillon, Ravikumar & Tewari - the ancestor of forward correction and robust losses",
     { "font-size": 14, fill: C.sub });
  return { update: function (t) { fade([gH], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "Learning with Noisy Labels: Provably Noise-Tolerant Classifiers", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Natarajan, Dhillon, Ravikumar & Tewari - NeurIPS 2013: two one-line loss corrections beat label noise", { "font-size": 16, fill: C.sub });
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
