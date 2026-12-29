/* cal-under-shift-nips2019.js — animation for "Can You Trust Your Model's
   Uncertainty? Evaluating Predictive Uncertainty Under Dataset Shift" —
   Ovadia, Fertig, Ren et al. — NeurIPS 2019.
   6 scenes: reliability under shift -> ECE binning -> seven methods ->
   MNIST shift ladder -> OOD confidently-wrong -> headline median ECE. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function poly(g, pts, color, w) {
    S("polyline", { points: pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "), fill: "none", stroke: color, "stroke-width": w || 2.2 }, g);
  }

  /* ================= Scene 1 — reliability under shift ================= */
  step("Step 1: A calibrated model says 90 percent exactly when it is right 90 percent of the time - its reliability curve sits on the diagonal. On i.i.d. test data these models look fine, even after temperature scaling. But shift the input distribution and accuracy falls while confidence stays high: the curve collapses toward the bottom, and the model is confidently wrong precisely when the world stops cooperating.",
    "Calibration is a property of a distribution, not of a model",
    function (g) {
      var x0 = 120, y0 = 430, W = 300, H = 290;
      /* axes */
      S("line", { x1: x0, y1: y0, x2: x0 + W + 14, y2: y0, stroke: C.sub, "stroke-width": 1.4 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - H - 14, stroke: C.sub, "stroke-width": 1.4 }, g);
      TX(g, x0 + W / 2, y0 + 44, "confidence  (max softmax)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, x0 - 60, y0 - H / 2, "accuracy", { "font-size": 12, fill: C.sub, "text-anchor": "middle", transform: "rotate(-90 " + (x0 - 60) + " " + (y0 - H / 2) + ")" });
      TX(g, x0 - 8, y0 + 18, "0", { "font-size": 11, fill: C.dim });
      TX(g, x0 + W - 6, y0 + 18, "1", { "font-size": 11, fill: C.dim });
      /* diagonal */
      S("line", { x1: x0, y1: y0, x2: x0 + W, y2: y0 - H, stroke: C.dim, "stroke-width": 1.2, "stroke-dasharray": "5 4" }, g);
      TX(g, x0 + 28, y0 - 200, "diagonal = calibrated", { "font-size": 11, fill: C.dim });
      /* shifted curve (red, flat low) */
      var shift = [[0, 0], [0.15, 0.22], [0.3, 0.33], [0.5, 0.36], [0.7, 0.34], [0.85, 0.3], [1, 0.33]];
      poly(g, shift.map(function (p) { return [x0 + p[0] * W, y0 - p[1] * H]; }), C.red, 2.6);
      /* the damning point: claims 0.9, right ~0.33 */
      var dx = x0 + 0.9 * W, dy = y0 - 0.33 * H;
      S("circle", { cx: dx, cy: dy, r: 5.5, fill: C.red, stroke: C.bg, "stroke-width": 1.5 }, g);
      S("line", { x1: dx, y1: dy, x2: dx, y2: y0 - 0.9 * H, stroke: C.orange, "stroke-width": 1.4, "stroke-dasharray": "3 3" }, g);
      TX(g, dx - 6, dy - 10, "claims 0.90", { "font-size": 11.5, "font-weight": 700, fill: C.red, "text-anchor": "end" });
      TX(g, dx - 10, y0 - 0.9 * H + 14, "truth: right only ~1/3", { "font-size": 11.5, fill: C.orange, "text-anchor": "end" });
      /* right column: text */
      TX(g, 500, 150, "ON THIS PAPER'S TERMS", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      TX(g, 500, 182, "i.i.d. test: accuracy ~ confidence.", { "font-size": 13, fill: C.ink });
      TX(g, 500, 206, "E.g. temperature scaling nails it", { "font-size": 12, fill: C.sub });
      TX(g, 500, 224, "on validation data (Guo et al. 2017).", { "font-size": 12, fill: C.sub });
      TX(g, 500, 258, "Shifted test: one scalar T says nothing", { "font-size": 13, fill: C.ink });
      TX(g, 500, 282, "about the new conditional - so the same", { "font-size": 12, fill: C.sub });
      TX(g, 500, 300, "0.9 confidence no longer means 90% right.", { "font-size": 12, fill: C.sub });
      strip(g, 440, "Every curve, histogram and table in the paper measures exactly this gap.", C.teal);
    });

  /* ================= Scene 2 — ECE binning ================= */
  step("Step 2: Expected calibration error makes the gap measurable. Bin every test prediction by its confidence, then within each bin compare what the model claims (mean confidence) against what it gets (accuracy). ECE averages those gaps, weighted by bin size. Here the top bin claims 0.88 but achieves 0.55, a 0.33 hole; the size-weighted average over bins is the single number the paper tracks as shift intensifies.",
    "ECE: the average gap between claimed confidence and realized accuracy",
    function (g) {
      TX(g, 60, 132, "1. BIN BY CONFIDENCE", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var bx = 70, by = 380, bw = 62, bh = 210;
      var hist = [0.42, 0.3, 0.2, 0.34, 0.9];
      for (var i = 0; i < 5; i++) {
        var h = hist[i] * bh;
        S("rect", { x: bx + i * (bw + 12), y: by - h, width: bw, height: h, fill: i === 4 ? C.red : C.blue, "fill-opacity": i === 4 ? 0.85 : 0.4, stroke: i === 4 ? C.red : C.line, rx: 2 }, g);
        TX(g, bx + i * (bw + 12) + bw / 2, by + 18, (i / 5).toFixed(1) + "-" + ((i + 1) / 5).toFixed(1), { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 235, 418, "share of predictions per confidence bin", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      arrowHead(430, 270, "r", C.sub, g);
      S("line", { x1: 415, y1: 270, x2: 452, y2: 270, stroke: C.sub, "stroke-width": 1.4 }, g);
      TX(g, 500, 132, "2. COMPARE CLAIM vs TRUTH IN EACH BIN", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* bin card */
      S("rect", { x: 500, y: 150, width: 400, height: 130, fill: "#1a222c", rx: 6, stroke: C.red, "stroke-opacity": 0.6 }, g);
      TX(g, 516, 178, "bin [0.8, 1.0]  -  the model's favorite club", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
      TX(g, 516, 208, "mean confidence (claim):   0.88", { "font-size": 13, fill: C.orange });
      TX(g, 516, 232, "accuracy within bin (truth):  0.55", { "font-size": 13, fill: C.blue });
      TX(g, 516, 262, "gap = 0.33  ->  this bin is overconfident", { "font-size": 13, "font-weight": 700, fill: C.red });
      /* formula strip */
      S("rect", { x: 500, y: 300, width: 400, height: 92, fill: "#12241f", rx: 6, stroke: C.teal, "stroke-opacity": 0.5 }, g);
      TX(g, 520, 330, "ECE = sum over bins s of", { "font-size": 13, fill: C.ink });
      TX(g, 520, 356, "|B(s)|/N  x  | acc(B(s)) - conf(B(s)) |", { "font-size": 14.5, "font-weight": 700, fill: C.teal, "font-family": "monospace" });
      TX(g, 520, 380, "size-weighted mean absolute gap", { "font-size": 11.5, fill: C.sub });
      strip(g, 440, "Zero ECE: a model saying 90% is right about 90% of the time in that bin.", C.teal);
    });

  /* ================= Scene 3 — seven methods, three families ================= */
  step("Step 3: Seven methods, one protocol. Post-hoc methods keep a point-prediction network and rescale it - vanilla softmax or one fitted temperature. Sampling methods inject stochasticity at inference - MC dropout, stochastic variational inference, and last-layer-only versions of each. Averaging methods train ten fully independent networks. Every hyperparameter is tuned by Bayesian optimization, so the ranking reflects the uncertainty mechanism, not tuning effort.",
    "Post-hoc rescaling vs inference-time sampling vs M-fold training",
    function (g) {
      var cols = [
        { x: 55, t: "POST-HOC", col: C.orange, tag: "fast, but fragile under shift",
          items: [["Vanilla", "max softmax as confidence"], ["Temp. Scaling", "one scalar T on validation"]] },
        { x: 355, t: "SAMPLING", col: C.purple, tag: "stochasticity at inference time",
          items: [["MC Dropout", "dropout masks, averaged"], ["SVI", "posterior over all weights"], ["LL-Dropout", "dropout, last layer only"], ["LL-SVI", "posterior, last layer only"]] },
        { x: 655, t: "AVERAGING", col: C.teal, tag: "M = 10 independent networks",
          items: [["Ensembles", "average 10 full models"]] }
      ];
      cols.forEach(function (c) {
        S("rect", { x: c.x, y: 128, width: 260, height: 26 + 46 * c.items.length + 52, fill: "#141a21", rx: 8, stroke: c.col, "stroke-opacity": 0.45 }, g);
        TX(g, c.x + 130, 156, c.t, { "font-size": 13.5, "font-weight": 800, fill: c.col, "text-anchor": "middle" });
        c.items.forEach(function (it, i) {
          var y = 172 + i * 46;
          S("rect", { x: c.x + 14, y: y, width: 232, height: 38, fill: "#1a222c", rx: 5, stroke: C.line }, g);
          TX(g, c.x + 28, y + 16, it[0], { "font-size": 12.5, "font-weight": 700, fill: C.ink });
          TX(g, c.x + 28, y + 32, it[1], { "font-size": 10.5, fill: C.sub });
        });
        TX(g, c.x + 130, 172 + c.items.length * 46 + 26, c.tag, { "font-size": 10.5, "font-style": "italic", fill: c.col, "text-anchor": "middle" });
      });
      /* verdicts */
      S("rect", { x: 369, y: 380, width: 232, height: 20, fill: "none" }, g);
      TX(g, 485, 416, "LL variants: no better than vanilla", { "font-size": 11, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(g, 785, 416, "best under shift (and M-fold cost)", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 185, 416, "wins i.i.d.; loses under shift", { "font-size": 11, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      strip(g, 440, "One train/validate/test protocol per dataset; Bayesian-optimized hyperparameters for all seven.", C.sub);
    });
  /* ================= Scene 4 — MNIST shift ladder ================= */
  step("Step 4: Shift is graded, not binary. On MNIST the test digits are rotated and translated by increasing angles; on CIFAR-10 and ImageNet the 16 corruption types at 5 severities give 80 variants. Accuracy falls as severity climbs, and every method's ECE grows. MNIST is the odd one out: SVI leads there, contradicting the paper's own cross-dataset conclusion - a warning against reading one dataset's ranking.",
    "Accuracy falls and confidence gaps widen as the shift ladder climbs",
    function (g) {
      var x0 = 90, y0 = 390, W = 330, H = 205;
      S("line", { x1: x0, y1: y0, x2: x0 + W + 12, y2: y0, stroke: C.sub, "stroke-width": 1.4 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - H, stroke: C.sub, "stroke-width": 1.4 }, g);
      TX(g, x0 + W / 2, y0 + 24, "shift severity (rotation / translation angle, corruption level)", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, x0 - 55, y0 - H / 2, "score", { "font-size": 12, fill: C.sub, "text-anchor": "middle", transform: "rotate(-90 " + (x0 - 55) + " " + (y0 - H / 2) + ")" });
      /* accuracy falling */
      var acc = [[0, 0.97], [0.25, 0.8], [0.5, 0.55], [0.75, 0.35], [1, 0.22]];
      poly(g, acc.map(function (p) { return [x0 + p[0] * W, y0 - p[1] * H]; }), C.red, 2.6);
      TX(g, x0 + 250, y0 - 210, "accuracy", { "font-size": 12.5, "font-weight": 700, fill: C.red });
      /* Brier rising (drawn low-left -> high-right) */
      var bri = [[0, 0.12], [0.25, 0.3], [0.5, 0.52], [0.75, 0.7], [1, 0.82]];
      poly(g, bri.map(function (p) { return [x0 + p[0] * W, y0 - p[1] * H]; }), C.orange, 2.2);
      TX(g, x0 + 190, y0 - 58, "Brier / ECE", { "font-size": 12.5, "font-weight": 700, fill: C.orange });
      /* right: dataset ladder list */
      TX(g, 500, 150, "THE LADDERS", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      TX(g, 500, 180, "MNIST LeNet: rotate + translate", { "font-size": 12.5, fill: C.ink });
      TX(g, 516, 200, "increasing angles", { "font-size": 11, fill: C.sub });
      TX(g, 500, 226, "CIFAR-10 / ImageNet: 16 corruptions", { "font-size": 12.5, fill: C.ink });
      TX(g, 516, 246, "x 5 severities = 80 variants", { "font-size": 11, fill: C.sub });
      TX(g, 500, 272, "20newsgroups: 10 odd classes held out", { "font-size": 12.5, fill: C.ink });
      TX(g, 500, 298, "Criteo: categorical tokens re-randomized", { "font-size": 12.5, fill: C.ink });
      TX(g, 500, 340, "MNIST anomaly: SVI leads there -", { "font-size": 12.5, "font-weight": 700, fill: C.purple });
      TX(g, 500, 360, "the paper's own flag against trusting", { "font-size": 11.5, fill: C.sub });
      TX(g, 500, 376, "one dataset's ranking", { "font-size": 11.5, fill: C.sub });
      strip(g, 440, "ECE is reported per variant as quartiles (Appendix G), so robustness is the whole score distribution.", C.sub);
    });

  /* ================= Scene 5 — OOD: confidently wrong ================= */
  step("Step 5: Fully out-of-distribution inputs have no labels, so the paper uses label-free diagnostics: histograms of confidence and predictive entropy. On Not-MNIST images, SVHN digits and One Billion Word text, every method - ensembles included - piles confidence near 1 and entropy stays low. None of them knows the input comes from a different world. This is the benchmark's sobering floor: it quantifies the damage, it does not fix it.",
    "Every method stays confidently wrong on out-of-distribution inputs",
    function (g) {
      /* left hist: in-dist, spread */
      TX(g, 80, 140, "IN-DISTRIBUTION CONFIDENCE", { "font-size": 11.5, "font-weight": 800, fill: C.sub });
      var lx = 80, ly = 330, lw = 34, lh = 150;
      var h1 = [0.25, 0.5, 0.75, 0.95, 1.0];
      for (var i = 0; i < 5; i++) {
        S("rect", { x: lx + i * (lw + 8), y: ly - h1[i] * lh, width: lw, height: h1[i] * lh, fill: C.blue, "fill-opacity": 0.55, stroke: C.line, rx: 2 }, g);
      }
      TX(g, lx + 2 * (lw + 8) + lw / 2, ly + 20, "spread across bins", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      /* right hist: OOD, massed at 1 */
      TX(g, 420, 140, "OOD CONFIDENCE  (SVHN / Not-MNIST / LM1B)", { "font-size": 11.5, "font-weight": 800, fill: C.red });
      var rx = 420;
      var h2 = [0.06, 0.08, 0.12, 0.3, 1.0];
      for (var j = 0; j < 5; j++) {
        S("rect", { x: rx + j * (lw + 8), y: ly - h2[j] * lh, width: lw, height: h2[j] * lh, fill: j === 4 ? C.red : C.grey, "fill-opacity": j === 4 ? 0.85 : 0.7, rx: 2 }, g);
      }
      TX(g, rx + 4 * (lw + 8) + lw / 2, ly - lh - 10, "mass near 1.0", { "font-size": 11.5, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(g, rx + 2 * (lw + 8) + lw / 2, ly + 20, "same for ALL seven methods", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      /* right text */
      TX(g, 700, 170, "Predictive entropy stays low", { "font-size": 12, fill: C.ink });
      TX(g, 700, 192, "too - the model is not", { "font-size": 11.5, fill: C.sub });
      TX(g, 700, 208, "hedging, it is sure:", { "font-size": 11.5, fill: C.sub });
      TX(g, 700, 230, "and it is sure wrong.", { "font-size": 11.5, fill: C.sub });
      TX(g, 700, 266, "Count-vs-confidence curves", { "font-size": 12, fill: C.ink });
      TX(g, 700, 288, "and the selective-prediction", { "font-size": 11.5, fill: C.sub });
      TX(g, 700, 304, "threshold sweep complete", { "font-size": 11.5, fill: C.sub });
      TX(g, 700, 320, "the same picture.", { "font-size": 11.5, fill: C.sub });
      strip(g, 440, "No method - ensembles included - detects that the test world is not the training world.", C.red);
    });

  /* ================= Scene 6 — headline median ECE ================= */
  step("Step 6: The headline. Median ECE across all 80 CIFAR-10 corruptions: MC dropout 0.034 and ensembles 0.037 lead by a wide margin; temperature scaling recovers to 0.049 from vanilla's 0.127; the last-layer variants sit at 0.135-0.136, no better than vanilla. And on Criteo the ranking inverts - temperature scaling's Brier, 0.391, is worse than doing nothing, 0.385. Post-hoc calibration does not transfer; averaging does.",
    "Median ECE over 80 CIFAR-10 corruptions - averaging wins, post-hoc is fragile",
    function (g) {
      var vals = [["Dropout", 0.034, C.teal], ["Ensembles", 0.037, C.teal], ["Temp. Scal.", 0.049, C.orange], ["SVI", 0.064, C.purple], ["Vanilla", 0.127, C.orange], ["LL-SVI", 0.135, C.purple], ["LL-Drop", 0.136, C.purple]];
      var x0 = 80, y0 = 390, maxH = 230, bw = 54, gap = 16;
      S("line", { x1: x0 - 10, y1: y0, x2: x0 + 7 * (bw + gap), y2: y0, stroke: C.sub, "stroke-width": 1.4 }, g);
      vals.forEach(function (v, i) {
        var h = v[1] / 0.14 * maxH;
        var x = x0 + i * (bw + gap);
        S("rect", { x: x, y: y0 - h, width: bw, height: h, fill: v[2], "fill-opacity": 0.75, rx: 3 }, g);
        TX(g, x + bw / 2, y0 - h - 10, v[1].toFixed(3), { "font-size": 12.5, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
        TX(g, x + bw / 2, y0 + 20, v[0], { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      });
      TX(g, 44, y0 - 115, "median ECE", { "font-size": 12, fill: C.sub, "text-anchor": "middle", transform: "rotate(-90 44 " + (y0 - 115) + ")" });
      TX(g, 600, 150, "READ-OUT", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      TX(g, 600, 180, "Averaging (dropout, ens.): 0.034-0.037", { "font-size": 12, "font-weight": 700, fill: C.teal });
      TX(g, 600, 202, "Most of the ensemble gain arrives by M = 5;", { "font-size": 11, fill: C.sub });
      TX(g, 600, 218, "double-filter ablation rules out capacity.", { "font-size": 11, fill: C.sub });
      TX(g, 600, 250, "Post-hoc: fine on average, not under shift.", { "font-size": 12, fill: C.ink });
      TX(g, 600, 272, "Criteo Brier: Temp Scaling 0.391 > Vanilla 0.385 -", { "font-size": 11.5, fill: C.orange });
      TX(g, 600, 290, "the previous gold standard can hurt.", { "font-size": 11.5, fill: C.orange });
      TX(g, 600, 322, "Last-layer stochasticity buys nothing:", { "font-size": 12, fill: C.purple });
      TX(g, 600, 342, "LL-SVI 0.135, LL-Drop 0.136 vs vanilla 0.127.", { "font-size": 11, fill: C.sub });
      strip(g, 440, "Epistemic uncertainty needs model diversity - not a rescaled logit and not a random head.", C.teal);
    });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Can Confidence Survive Distribution Shift?", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ovadia, Fertig, Ren et al. — NeurIPS 2019 — UQ benchmark under dataset shift", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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