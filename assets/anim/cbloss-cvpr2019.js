/* cbloss-cvpr2019.js — animation for "Class-Balanced Loss Based on Effective Number
   of Samples" — Cui et al. — CVPR 2019. 6 scenes: long-tail problem -> covering
   model -> CB term -> CIFAR results -> large-scale -> headline. */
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
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }
  function hbar(g, x, y, wmax, frac, color, valTxt) {
    S("rect", { x: x, y: y, width: Math.round(wmax * frac), height: 16, fill: color, rx: 3 }, g);
    TX(g, x + Math.round(wmax * frac) + 8, y + 13, valTxt, { "font-size": 13, "font-weight": 700, fill: color });
  }
  function numDot(g, x, y, r, color, label) {
    S("circle", { cx: x, cy: y, r: r, fill: color }, g);
    TX(g, x, y + 4.5, label, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }

  /* ============ Scene 1: the long-tailed problem ============ */
  step("Real datasets are long-tailed — and plain training obeys the head",
    "Figure 1 — a head class holds ~240k images of one bird; most species have far fewer.", function (g) {
    card(g, 45, 126, 420, 310, C.orange);
    TX(g, 60, 150, "SORTED CLASS COUNTS — iNATURALIST", { "font-size": 11, "font-weight": 700, fill: C.orange, "letter-spacing": 1.5 });
    /* axes */
    S("line", { x1: 70, y1: 168, x2: 70, y2: 330, stroke: C.dim, "stroke-width": 1.4 }, g);
    S("line", { x1: 70, y1: 330, x2: 440, y2: 330, stroke: C.dim, "stroke-width": 1.4 }, g);
    var pts = [[70, 176], [110, 218], [150, 252], [195, 276], [245, 292], [300, 302], [365, 308], [440, 312]];
    S("polyline", { points: pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "), fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
    S("polygon", { points: "70,176 110,218 150,252 195,276 245,292 300,302 365,308 440,312 440,330 70,330", fill: C.orange, "fill-opacity": 0.12 }, g);
    TX(g, 86, 190, "HEAD", { "font-size": 12, "font-weight": 700, fill: C.orange });
    TX(g, 86, 206, "~240k images", { "font-size": 11, fill: C.sub });
    TX(g, 360, 296, "TAIL", { "font-size": 12, "font-weight": 700, fill: C.orange });
    TX(g, 344, 312, "hundreds of images", { "font-size": 11, fill: C.sub });
    TX(g, 70, 352, "8,142 classes, iNaturalist 2018 — imbalance factor 500.", { "font-size": 12, fill: C.dim });
    TX(g, 60, 386, "Cross-entropy weights every sample equally,", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 404, "so the head swamps the gradient and the", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 422, "tail is misclassified at a high rate.", { "font-size": 12.5, fill: C.sub });
    /* right: three strategies */
    card(g, 495, 126, 420, 310, C.teal);
    TX(g, 510, 150, "THREE WAYS TO RE-WEIGHT", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.5 });
    var rows = [
      [C.dim, "Softmax CE (no weights)", "biased toward the head — black curve, Fig. 1"],
      [C.red, "Inverse frequency 1/ny", "over-corrects: counts duplicates as fresh info"],
      [C.blue, "This paper: 1/En — effective number", "discounts redundancy, keeps balance sane"]
    ];
    for (var i = 0; i < 3; i++) {
      var y0 = 178 + i * 74;
      S("rect", { x: 510, y: y0, width: 6, height: 54, fill: rows[i][0], rx: 2 }, g);
      TX(g, 528, y0 + 16, rows[i][1], { "font-size": 13, "font-weight": 700, fill: rows[i][0] === C.dim ? C.ink : rows[i][0] });
      TX(g, 528, y0 + 38, rows[i][2], { "font-size": 11.5, fill: C.sub });
    }
    TX(g, 510, 418, "The fix must count information, not files.", { "font-size": 13, "font-weight": 700, fill: C.ink });
    strip(g, 462, "Head classes dominate training; naive inverse-frequency re-weighting overshoots. The gap needs a theory.", C.orange);
  });

  /* ============ Scene 2: random covering -> E_n ============ */
  step("Covering model: a new sample only helps if it doesn't overlap",
    "Figure 2 — samples are unit-volume points dropped uniformly into a space of volume N.", function (g) {
    card(g, 45, 126, 420, 310, C.purple);
    TX(g, 60, 150, "RANDOM COVERING OF THE DATA SPACE", { "font-size": 11, "font-weight": 700, fill: C.purple, "letter-spacing": 1.5 });
    /* big dashed circle = all possible data */
    S("circle", { cx: 200, cy: 268, r: 92, fill: "none", stroke: C.dim, "stroke-width": 1.6, "stroke-dasharray": "5 5" }, g);
    /* previously sampled blob */
    S("ellipse", { cx: 190, cy: 262, rx: 52, ry: 40, fill: C.grey, "fill-opacity": 0.55, stroke: C.dim, "stroke-width": 1 }, g);
    /* new sample: overlaps (inside blob) */
    S("circle", { cx: 210, cy: 278, r: 7, fill: C.red }, g);
    arrowHead(218, 278, "r", C.red, g);
    /* new sample: does not overlap (outside blob, inside circle) */
    S("circle", { cx: 268, cy: 222, r: 7, fill: C.teal }, g);
    TX(g, 108, 196, "all possible data (volume N)", { "font-size": 11, fill: C.dim });
    TX(g, 96, 344, "previously sampled", { "font-size": 11, fill: C.sub });
    TX(g, 236, 300, "overlap: prob p", { "font-size": 12, "font-weight": 700, fill: C.red });
    TX(g, 280, 210, "new: prob 1−p", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 60, 386, "The n-th sample adds fresh information only", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 404, "when it lands outside what's already covered —", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 422, "and that probability shrinks as coverage grows.", { "font-size": 12.5, fill: C.sub });
    /* right: recursion to closed form */
    card(g, 495, 126, 420, 310, C.blue);
    TX(g, 510, 150, "FROM OVERLAP TO THE EFFECTIVE NUMBER", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 1.5 });
    TX(g, 510, 182, "Each new sample adds 1, discounted by", { "font-size": 12.5, fill: C.sub });
    TX(g, 510, 200, "β = (N−1)/N — the chance of NO overlap:", { "font-size": 12.5, fill: C.sub });
    S("rect", { x: 510, y: 212, width: 390, height: 34, fill: "#17323a", rx: 5 }, g);
    TX(g, 705, 234, "Eₙ = 1 + β · Eₙ₋₁        (Eq. 1)", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 510, 268, "Unrolling gives a geometric series (Eq. 2-3):", { "font-size": 12.5, fill: C.sub });
    S("rect", { x: 510, y: 278, width: 390, height: 34, fill: "#17323a", rx: 5 }, g);
    TX(g, 705, 300, "Eₙ = Σⱼ₌₁ⁿ βʲ⁻¹ = (1 − βⁿ) / (1 − β)", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 510, 334, "β → 0  ⇒  Eₙ → 1     (space tiny, all overlap)", { "font-size": 12.5, fill: C.sub });
    TX(g, 510, 352, "β → 1  ⇒  Eₙ → n     (space huge, all unique)", { "font-size": 12.5, fill: C.sub });
    TX(g, 510, 386, "Inverting: N = 1/(1−β) — β literally encodes", { "font-size": 12.5, fill: C.sub });
    TX(g, 510, 404, "the size of the class's data space (Eq. 4).", { "font-size": 12.5, fill: C.sub });
    strip(g, 462, "Eₙ = (1−βⁿ)/(1−β): expected new coverage of a class with n samples — one redundancy dial β.", C.purple);
  });
  /* ============ Scene 3: the CB term ============ */
  step("The class-balanced term: one dial from 'no fix' to 'inverse frequency'",
    "Eq. 6 — divide the loss of class y by its effective number E(ny).", function (g) {
    card(g, 45, 126, 460, 310, C.orange);
    TX(g, 60, 150, "CB TERM (1−β)/(1−βⁿ) vs CLASS SIZE n — FIG. 3", { "font-size": 11, "font-weight": 700, fill: C.orange, "letter-spacing": 1.5 });
    /* log-log axes: x = log10 n in [0,4] -> px 76..480 ; y = log10 term in [-4,0] -> py 168..328 */
    S("line", { x1: 76, y1: 168, x2: 76, y2: 328, stroke: C.dim, "stroke-width": 1.4 }, g);
    S("line", { x1: 76, y1: 328, x2: 480, y2: 328, stroke: C.dim, "stroke-width": 1.4 }, g);
    var gx = [0, 1, 2, 3, 4], gl = ["1", "10", "10²", "10³", "10⁴"];
    for (var t = 0; t < 5; t++) {
      S("line", { x1: 76 + t * 101, y1: 328, x2: 76 + t * 101, y2: 332, stroke: C.dim, "stroke-width": 1 }, g);
      TX(g, 76 + t * 101, 344, gl[t], { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    }
    for (var u = 0; u < 5; u++) {
      S("line", { x1: 76, y1: 328 - u * 40, x2: 480, y2: 328 - u * 40, stroke: C.line, "stroke-width": 0.8 }, g);
      TX(g, 70, 331 - u * 40, "10⁻" + u, { "font-size": 9, fill: C.dim, "text-anchor": "end" });
    }
    TX(g, 278, 360, "samples in ground-truth class (log scale)", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    function curve(beta, color) {
      var pts = [];
      for (var lx = 0; lx <= 4.001; lx += 0.25) {
        var n = Math.pow(10, lx);
        var term = beta <= 0 ? 1 : (1 - beta) / (1 - Math.pow(beta, n));
        var py = 328 - clamp(-Math.log(term) / Math.LN10, 0, 4) * 40;
        pts.push((76 + lx * 101).toFixed(1) + "," + py.toFixed(1));
      }
      S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": 2.2 }, g);
    }
    curve(0.9, C.orange);
    curve(0.99, C.teal);
    curve(0.999, C.purple);
    curve(0.9999, C.red);
    curve(0, C.blue);
    var leg = [[C.blue, "β = 0 — flat: no re-weighting"], [C.orange, "β = 0.9 — caps at 0.1"], [C.purple, "β = 0.999"], [C.red, "β = 0.9999 ≈ 1/n"]];
    for (var v = 0; v < 4; v++) {
      S("line", { x1: 92, y1: 184 + v * 16, x2: 112, y2: 184 + v * 16, stroke: leg[v][0], "stroke-width": 2.4 }, g);
      TX(g, 118, 188 + v * 16, leg[v][1], { "font-size": 10.5, fill: C.sub });
    }
    TX(g, 60, 386, "Big classes saturate: their term flattens while the", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 404, "tail keeps paying. β = 0.9999 is inverse frequency —", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 422, "the middle curves are the balance inverse frequency misses.", { "font-size": 12.5, fill: C.sub });
    /* right */
    card(g, 535, 126, 380, 310, C.teal);
    TX(g, 550, 150, "APPLY IT TO ANY LOSS — EQ. (6)", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.5 });
    S("rect", { x: 550, y: 162, width: 350, height: 36, fill: "#17323a", rx: 5 }, g);
    TX(g, 725, 185, "CB(p, y) = (1−β)/(1−βⁿʸ) · L(p, y)", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var vs = [["CB softmax", "plain CE × the term (Eq. 7-8)"], ["CB sigmoid", "same factor on sigmoid CE (Eq. 9-11)"], ["CB focal", "(1−p)ᵞ term too (Eq. 12-13)"]];
    for (var w = 0; w < 3; w++) {
      TX(g, 550, 226 + w * 34, vs[w][0], { "font-size": 12.5, "font-weight": 700, fill: C.ink });
      TX(g, 660, 226 + w * 34, vs[w][1], { "font-size": 11.5, fill: C.sub });
    }
    TX(g, 550, 340, "CB focal ≡ α-balanced focal with", { "font-size": 12.5, fill: C.sub });
    TX(g, 550, 358, "α_t = (1−β)/(1−βⁿʸ): the CB term equals", { "font-size": 12.5, fill: C.sub });
    TX(g, 550, 376, "a principled choice of focal's α_t.", { "font-size": 12.5, fill: C.sub });
    /* note: CB term equals alpha_t */
    TX(g, 550, 404, "Selection by CV: β ∈ {0.9, 0.99, 0.999, 0.9999},", { "font-size": 11.5, fill: C.dim });
    TX(g, 550, 420, "γ ∈ {0.5, 1, 2}.", { "font-size": 11.5, fill: C.dim });
    strip(g, 462, "No architecture change, no resampling — just multiply the loss by (1−β)/(1−βⁿʸ).", C.teal);
  });

  /* ============ Scene 4: long-tailed CIFAR results ============ */
  step("Table 2 — CB wins at every imbalance on both CIFAR benchmarks",
    "ResNet-32, error rate %; CB uses the best β per setting, chosen by CV.", function (g) {
    card(g, 45, 126, 460, 310, C.blue);
    TX(g, 60, 150, "LONG-TAILED CIFAR-10 — TOP-1 ERROR (%)", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 1.5 });
    var rows = [["IF=200", 34.32, 31.11], ["IF=100", 29.64, 25.43], ["IF=50", 25.19, 20.73], ["IF=20", 17.77, 15.64], ["IF=10", 13.61, 12.51]];
    for (var i = 0; i < rows.length; i++) {
      var y0 = 168 + i * 52;
      TX(g, 60, y0 + 22, rows[i][0], { "font-size": 11.5, "font-weight": 700, fill: C.sub });
      hbar(g, 122, y0, 240, rows[i][1] / 36, C.red, rows[i][1].toFixed(2));
      hbar(g, 122, y0 + 21, 240, rows[i][2] / 36, C.teal, rows[i][2].toFixed(2));
    }
    S("rect", { x: 122, y: 428, width: 10, height: 6, fill: C.red }, g);
    TX(g, 138, 434, "Softmax", { "font-size": 10.5, fill: C.sub });
    S("rect", { x: 210, y: 428, width: 10, height: 6, fill: C.teal }, g);
    TX(g, 226, 434, "Class-Balanced", { "font-size": 10.5, fill: C.sub });
    /* right */
    card(g, 535, 126, 380, 310, C.orange);
    TX(g, 550, 150, "WHAT THE CURVES SAY", { "font-size": 11, "font-weight": 700, fill: C.orange, "letter-spacing": 1.5 });
    TX(g, 550, 182, "CIFAR-100, same story:", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
    TX(g, 550, 202, "IF=200: 65.16 → 63.77   IF=50: 56.15 → 54.68", { "font-size": 12, fill: C.sub });
    TX(g, 550, 220, "IF=10: 44.29 → 42.01 (Table 2)", { "font-size": 12, fill: C.sub });
    TX(g, 550, 250, "β behavior differs by dataset (Fig. 5):", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
    TX(g, 550, 270, "CIFAR-10: best β = 0.9999 unanimously —", { "font-size": 12, fill: C.sub });
    TX(g, 550, 288, "the larger β, the larger the gain.", { "font-size": 12, fill: C.sub });
    TX(g, 550, 306, "CIFAR-100: 0.99 / 0.999 win; 0.9999 hurts.", { "font-size": 12, fill: C.sub });
    TX(g, 550, 336, "Sanity check: at IF=1 the term ≡ 1,", { "font-size": 12.5, fill: C.sub });
    TX(g, 550, 354, "so CB reduces to the plain loss (6.36 / 28.39).", { "font-size": 12.5, fill: C.sub });
    TX(g, 550, 384, "Sigmoid and focal also beat softmax here —", { "font-size": 12, fill: C.dim });
    TX(g, 550, 402, "the CB term is what moves the needle.", { "font-size": 12, fill: C.dim });
    strip(g, 462, "Errors drop at every imbalance: −3.21 pts (IF=200), −4.21 (IF=100), −4.46 (IF=50) — Table 2.", C.blue);
  });
  /* ============ Scene 5: large-scale results ============ */
  step("Table 3 — CB Focal scales: ResNet-50 nearly matches ResNet-152",
    "iNaturalist 2017 top-1 error (%); CB Focal: β = 0.999, γ = 0.5.", function (g) {
    card(g, 45, 126, 460, 310, C.teal);
    TX(g, 60, 150, "iNATURALIST 2017 — TOP-1 ERROR (%)", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.5 });
    var rows = [["R50 Softmax", 45.38, C.red], ["R152 Softmax", 41.42, C.red], ["R50 CB-224", 41.92, C.teal], ["R50 CB-320", 38.16, C.teal], ["R101 CB-320", 34.96, C.teal], ["R152 CB-320", 33.73, C.teal]];
    for (var i = 0; i < rows.length; i++) {
      var y0 = 166 + i * 38;
      TX(g, 60, y0 + 13, rows[i][0], { "font-size": 11.5, "font-weight": 700, fill: rows[i][2] === C.red ? C.sub : C.ink });
      hbar(g, 176, y0, 200, rows[i][1] / 48, rows[i][2], rows[i][1].toFixed(2));
    }
    TX(g, 60, 398, "R50 Softmax 45.38  →  R50 CB-320 38.16: same backbone, −7.2 pts.", { "font-size": 12, fill: C.sub });
    TX(g, 60, 416, "Top-5 tells the same story (Table 3).", { "font-size": 12, fill: C.dim });
    /* right */
    card(g, 535, 126, 380, 310, C.purple);
    TX(g, 550, 150, "ALSO AT SCALE", { "font-size": 11, "font-weight": 700, fill: C.purple, "letter-spacing": 1.5 });
    TX(g, 550, 182, "iNaturalist 2018 top-1:", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
    TX(g, 550, 202, "R50: 42.86 (SM) → 38.88 (CB-224) → 35.84 (CB-320)", { "font-size": 11.5, fill: C.sub });
    TX(g, 550, 232, "ILSVRC 2012 — even near-balanced (1.78):", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
    TX(g, 550, 252, "R50: 23.92 (SM) → 22.71 (CB-224);", { "font-size": 11.5, fill: C.sub });
    TX(g, 550, 270, "R152 CB-320: 19.72 top-1 / 4.97 top-5.", { "font-size": 11.5, fill: C.sub });
    TX(g, 550, 300, "Fig. 7: training curves of R50 —", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
    TX(g, 550, 320, "CB Focal tracks Softmax until the LR drop", { "font-size": 11.5, fill: C.sub });
    TX(g, 550, 338, "at epoch 60, then pulls clearly ahead", { "font-size": 11.5, fill: C.sub });
    TX(g, 550, 356, "on both datasets.", { "font-size": 11.5, fill: C.sub });
    TX(g, 550, 388, "Headline: R50 + CB ≈ R152 Softmax on iNat,", { "font-size": 12, fill: C.orange });
    TX(g, 550, 406, "R101 + CB ≈ R152 on ILSVRC (Table 3).", { "font-size": 12, fill: C.orange });
    strip(g, 462, "Re-weighting alone buys a full backbone of depth — on long-tailed AND near-balanced data.", C.purple);
  });

  /* ============ Scene 6: headline ============ */
  step("Headline: count information, not files",
    "Effective number E(n) = (1−βⁿ)/(1−β) turns redundancy into a principled class weight.", function (g) {
    var tiles = [["−3.21 pts", "CIFAR-10 IF=200: 34.32 → 31.11 (Table 2)", C.blue], ["45.38 → 41.92", "iNat 2017 top-1, R50 CB vs SM (Table 3)", C.teal], ["R50 ≈ R152", "with CB Focal on iNaturalist (Table 3)", C.orange]];
    for (var i = 0; i < 3; i++) {
      var x0 = 45 + i * 305;
      card(g, x0, 126, 285, 128, tiles[i][2]);
      TX(g, x0 + 142, 176, tiles[i][0], { "font-size": 26, "font-weight": 800, fill: tiles[i][2], "text-anchor": "middle" });
      TX(g, x0 + 142, 204, tiles[i][1], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    }
    card(g, 45, 274, 870, 162, C.line);
    TX(g, 60, 300, "WHY IT STUCK", { "font-size": 11, "font-weight": 700, fill: C.sub, "letter-spacing": 1.5 });
    var bullets = [
      "One formula E(n) = (1−βⁿ)/(1−β): β = 0 no fix, β → 1 inverse frequency, in between principled.",
      "Loss-agnostic: softmax CE, sigmoid CE, focal — and it sets focal's α_t principled.",
      "Drop-in: no resampling, no two-stage training, no architecture changes — one scalar per class.",
      "The effective-number idea is now the standard currency of long-tailed recognition."
    ];
    for (var b = 0; b < 4; b++) TX(g, 62, 326 + b * 26, bullets[b], { "font-size": 13, fill: b === 3 ? C.ink : C.sub, "font-weight": b === 3 ? 700 : 400 });
    strip(g, 462, "CVPR 2019 · Cui, Jia, Lin, Song, Belongie — re-weight the loss by effective number of samples.", C.teal);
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
    TX(svg, 40, 54, "Class-Balanced Loss Based on Effective Number of Samples", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cui et al. — CVPR 2019 — re-weight the loss by effective number of samples, not raw counts", { "font-size": 17, fill: C.sub });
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