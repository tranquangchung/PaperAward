/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/conse-arxiv2013.js"></script>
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
/* ---- shared fade helper ---- */
function fadeN(gs, t) {
  for (var i = 0; i < gs.length; i++) {
    gs[i].setAttribute("opacity", ease(clamp((t - 0.12 * i) / 0.3, 0, 1)));
  }
}

/* ---- Scene 1: the zero-shot problem ---- */
step("Scene 1 - A CNN classifier trained on 1000 ImageNet labels can only name those 1000 labels. Zero-shot learning wants it to name categories no training image ever showed - like a liger.",
  "Norouzi et al. 2013 (arXiv 1312.5650): can an off-the-shelf classifier do zero-shot?",
  function (g) {
    var g1 = S("g", {}, g);
    S("rect", { x: 70, y: 150, width: 250, height: 130, rx: 8, fill: "#1b2430", stroke: C.blue, "stroke-width": 2 }, g1);
    TX(g1, 195, 185, "classifier p0", { "font-size": 17, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g1, 195, 212, "trained on 1000 ImageNet", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g1, 195, 232, "labels (ImageNet 2012 1K)", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g1, 195, 260, "outputs p0(y|x) over Y0 only", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var g2 = S("g", {}, g);
    S("rect", { x: 620, y: 150, width: 270, height: 130, rx: 8, fill: "#1b2430", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 4" }, g2);
    TX(g2, 755, 185, "unseen test labels", { "font-size": 17, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g2, 755, 212, "2-hops: 1,589   3-hops: 7,860", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g2, 755, 232, "ImageNet 2011 21K: 20,841", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g2, 755, 260, "no training image for any of them", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var g3 = S("g", {}, g);
    S("line", { x1: 330, y1: 215, x2: 600, y2: 215, stroke: C.orange, "stroke-width": 3, "stroke-dasharray": "8 6" }, g3);
    TX(g3, 465, 200, "?", { "font-size": 30, "text-anchor": "middle", fill: C.orange, "font-weight": 800 });
    var g4 = S("g", {}, g);
    S("rect", { x: 100, y: 340, width: 360, height: 90, rx: 8, fill: "#1b2430", stroke: C.line }, g4);
    TX(g4, 280, 372, "DeViSE: replace softmax layer with", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    TX(g4, 280, 394, "a ranking-loss map, then fine-tune", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    TX(g4, 280, 418, "the whole CNN", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    S("rect", { x: 500, y: 340, width: 360, height: 90, rx: 8, fill: "#12271f", stroke: C.teal, "stroke-width": 2 }, g4);
    TX(g4, 680, 372, "ConSE: keep the classifier as is,", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g4, 680, 394, "train nothing further at all", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g4, 680, 418, "pure readout of softmax scores", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
    return {
      update: function (t) {
        fadeN([g1, g3, g2], t);
        g4.setAttribute("opacity", ease(clamp((t - 0.5) / 0.3, 0, 1)));
      }
    };
  });

/* ---- Scene 2: two off-the-shelf pieces ---- */
step("Scene 2 - ConSE combines two components it did not build: the CNN's top-T ranked predictions with probabilities (Eq. 1), and skip-gram word vectors - 500-d, unit-norm, trained on 5.4 billion Wikipedia words.",
  "Eq. 1: y0(x,t) = t-th most likely training label;  p0(y0(x,t)|x) = t-th largest softmax value",
  function (g) {
    var g1 = S("g", {}, g);
    S("rect", { x: 60, y: 130, width: 380, height: 220, rx: 8, fill: "#1b2430", stroke: C.blue, "stroke-width": 2 }, g1);
    TX(g1, 250, 160, "image classifier p0", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g1, 250, 186, "top-T labels + probabilities (Eq. 1)", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    var bars = [["lion", 0.6, C.orange], ["tiger", 0.4, C.orange], ["cat", 0.02, C.slate], ["...", 0.01, C.slate]];
    var by = 210, i;
    for (i = 0; i < bars.length; i++) {
      TX(g1, 100, by + 14, bars[i][0], { "font-size": 13, fill: C.ink });
      S("rect", { x: 160, y: by, width: 190 * bars[i][1] / 0.6, height: 16, rx: 3, fill: bars[i][2] }, g1);
      TX(g1, 362, by + 13, bars[i][1].toFixed(2), { "font-size": 12, fill: C.sub });
      by += 26;
    }
    TX(g1, 250, 330, "p0(lion|x) = 0.6,  p0(tiger|x) = 0.4", { "font-size": 13, "text-anchor": "middle", fill: C.orange });
    var g2 = S("g", {}, g);
    S("rect", { x: 520, y: 130, width: 380, height: 220, rx: 8, fill: "#1b2430", stroke: C.violet, "stroke-width": 2 }, g2);
    TX(g2, 710, 160, "skip-gram word vectors s(y)", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g2, 710, 186, "word2vec on 5.4B Wikipedia words", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    TX(g2, 710, 208, "500-d, normalized to unit norm", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    TX(g2, 710, 230, "synonym words averaged per label", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    S("circle", { cx: 590, cy: 290, r: 7, fill: C.orange }, g2);
    TX(g2, 605, 295, "s(lion)", { "font-size": 13, fill: C.ink });
    S("circle", { cx: 700, cy: 310, r: 7, fill: C.orange }, g2);
    TX(g2, 715, 315, "s(tiger)", { "font-size": 13, fill: C.ink });
    S("circle", { cx: 640, cy: 265, r: 7, fill: C.red }, g2);
    TX(g2, 655, 260, "s(liger) - unseen!", { "font-size": 13, fill: C.red });
    var g3 = S("g", {}, g);
    TX(g3, 480, 400, "words have vectors even for labels the classifier never saw", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g3, 480, 430, "the label space is the bridge between image and unseen class", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        fadeN([g1, g2], t);
        g3.setAttribute("opacity", ease(clamp((t - 0.55) / 0.3, 0, 1)));
      }
    };
  });/* ---- Scene 3: the convex combination (Eq. 2) ---- */
step("Scene 3 - The model: blend the top-T word vectors with the classifier's own probabilities as weights (Eq. 2). Torn between lion and tiger, f(x) lands between them - and a liger's word vector sits nearby.",
  "Eq. 2: f(x) = (1/Z) * sum over t=1..T of  p(y0(x,t)|x) * s(y0(x,t)),   Z = sum of those p",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 480, 132, "f(x)  =  0.6 * s(lion)  +  0.4 * s(tiger)      (Eq. 2 with T = 2)", { "font-size": 17, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    var g2 = S("g", {}, g);
    S("line", { x1: 160, y1: 400, x2: 820, y2: 400, stroke: C.line, "stroke-width": 2 }, g2);
    S("circle", { cx: 200, cy: 400, r: 10, fill: C.orange }, g2);
    TX(g2, 200, 432, "s(lion)", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g2, 200, 452, "weight 0.6", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    S("circle", { cx: 780, cy: 400, r: 10, fill: C.orange }, g2);
    TX(g2, 780, 432, "s(tiger)", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g2, 780, 452, "weight 0.4", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    var g3 = S("g", {}, g);
    var bx = 200 + 0.4 * 580;
    S("circle", { cx: bx, cy: 400, r: 12, fill: C.teal }, g3);
    TX(g3, bx, 372, "f(x)", { "font-size": 16, "text-anchor": "middle", fill: C.teal, "font-weight": 800 });
    var g4 = S("g", {}, g);
    S("circle", { cx: bx + 30, cy: 330, r: 9, fill: C.red }, g4);
    S("line", { x1: bx + 22, y1: 388, x2: bx + 26, y2: 342, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, g4);
    TX(g4, bx + 48, 328, "s(liger):  ~ half lion + half tiger", { "font-size": 13, fill: C.red });
    TX(g4, bx + 48, 348, "unseen label - but it lives right here", { "font-size": 12, fill: C.dim });
    var g5 = S("g", {}, g);
    TX(g5, 480, 200, "confident classifier:  f(x) ~ s(y),  one vector wins", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(g5, 480, 226, "doubtful classifier:  f(x) sits BETWEEN classes", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(g5, 480, 252, "ambiguity of the image becomes geometry of the blend", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var g6 = S("g", {}, g);
    S("rect", { x: 250, y: 470, width: 460, height: 34, rx: 8, fill: "#1b2430", stroke: C.line }, g6);
    TX(g6, 480, 492, "Z normalizes; cosine makes it optional (norm-free)", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        g2.setAttribute("opacity", ease(clamp((t - 0.1) / 0.3, 0, 1)));
        g5.setAttribute("opacity", ease(clamp((t - 0.25) / 0.3, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.45) / 0.25, 0, 1)));
        fadeN([g4, g6], clamp((t - 0.65) / 0.3, 0, 1));
      }
    };
  });

/* ---- Scene 4: cosine ranking (Eq. 3) ---- */
step("Scene 4 - Prediction is cosine nearest-neighbor search over the unseen label set (Eq. 3): the k-th largest cosine gives the k-th predicted label. No training happened anywhere in this pipeline.",
  "Eq. 3: y1(x,1) = argmax over y' in Y1 of cos(f(x), s(y'))",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 480, 130, "y1(x,1)  =  argmax over unseen y'  of  cos( f(x), s(y') )      (Eq. 3)", { "font-size": 17, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    var g2 = S("g", {}, g);
    S("circle", { cx: 150, cy: 300, r: 12, fill: C.teal }, g2);
    TX(g2, 150, 336, "f(x)", { "font-size": 16, "text-anchor": "middle", fill: C.teal, "font-weight": 800 });
    TX(g2, 150, 356, "the blend", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    var rows = [["1", "liger", true], ["2", "lion", false], ["3", "tabby", false], ["4", "leopard", false], ["5", "lynx", false]];
    var fans = S("g", {}, g2), i;
    for (i = 0; i < rows.length; i++) {
      var yy = 180 + i * 62;
      S("line", { x1: 168, y1: 292, x2: 415, y2: yy, stroke: rows[i][2] ? C.teal : C.line, "stroke-width": rows[i][2] ? 2.5 : 1.5 }, fans);
    }
    var g3 = S("g", {}, g);
    for (i = 0; i < rows.length; i++) {
      var yy2 = 180 + i * 62;
      S("rect", { x: 420, y: yy2 - 22, width: 340, height: 44, rx: 8, fill: rows[i][2] ? "#12271f" : "#1b2430", stroke: rows[i][2] ? C.teal : C.line }, g3);
      TX(g3, 448, yy2 + 6, rows[i][0] + ".", { "font-size": 15, fill: rows[i][2] ? C.teal : C.dim, "font-weight": 700 });
      TX(g3, 478, yy2 + 6, rows[i][1], { "font-size": 15, fill: rows[i][2] ? C.ink : C.sub, "font-weight": rows[i][2] ? 700 : 400 });
      TX(g3, 740, yy2 + 6, "unseen", { "font-size": 11, "text-anchor": "end", fill: C.dim });
    }
    var g4 = S("g", {}, g);
    TX(g4, 480, 480, "test labels are just words - ranking leaves the 1000 training labels behind", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        g2.setAttribute("opacity", ease(clamp((t - 0.1) / 0.3, 0, 1)));
        fadeN([g3, g4], clamp((t - 0.35) / 0.35, 0, 1));
      }
    };
  });/* ---- Scene 5: Table 1 bars ---- */
step("Scene 5 - Flat hit@k on the 2-hops zero-shot set (1,589 unseen labels), Table 1: ConSE(10) beats DeViSE at every k - 9.4% vs 6.0% at hit@1, 24.7% vs 18.1% at hit@5.",
  "Table 1: on the 2-hops and 3-hops sets (no training labels in the candidates), ConSE(1), ConSE(10), ConSE(1000) all beat DeViSE; T = 10 is best of the three",
  function (g) {
    var g1 = S("g", {}, g);
    var ks = ["1", "2", "5", "10", "20"];
    var devise = [6.0, 10.0, 18.1, 26.4, 36.4];
    var conse = [9.4, 15.1, 24.7, 32.7, 41.8];
    var ox = 150, oy = 430, maxv = 45, sc = 280 / maxv, i;
    S("line", { x1: ox, y1: oy, x2: 880, y2: oy, stroke: C.line, "stroke-width": 2 }, g1);
    for (i = 0; i <= maxv; i += 15) {
      TX(g1, ox - 10, oy - i * sc + 5, String(i), { "font-size": 11, "text-anchor": "end", fill: C.dim });
      S("line", { x1: ox, y1: oy - i * sc, x2: 880, y2: oy - i * sc, stroke: C.line, "stroke-width": 0.5, "stroke-dasharray": "2 5" }, g1);
    }
    var gb = S("g", {}, g1);
    for (i = 0; i < 5; i++) {
      var cx = ox + 75 + i * 140;
      S("rect", { x: cx - 42, y: oy - devise[i] * sc, width: 38, height: devise[i] * sc, rx: 3, fill: C.slate }, gb);
      S("rect", { x: cx + 4, y: oy - conse[i] * sc, width: 38, height: conse[i] * sc, rx: 3, fill: C.teal }, gb);
      TX(gb, cx + 23, oy - conse[i] * sc - 8, conse[i].toFixed(1), { "font-size": 12, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      TX(gb, cx - 23, oy - devise[i] * sc - 8, devise[i].toFixed(1), { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      TX(g1, cx, oy + 24, "k = " + ks[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    }
    TX(g1, 90, oy - 290, "hit@k (%)", { "font-size": 13, fill: C.dim });
    var g2 = S("g", {}, g);
    S("rect", { x: 560, y: 120, width: 300, height: 30, rx: 6, fill: "#1b2430", stroke: C.line }, g2);
    S("rect", { x: 575, y: 131, width: 14, height: 9, fill: C.slate }, g2);
    TX(g2, 596, 140, "DeViSE (fine-tuned)", { "font-size": 12.5, fill: C.sub });
    S("rect", { x: 730, y: 131, width: 14, height: 9, fill: C.teal }, g2);
    TX(g2, 751, 140, "ConSE(10)", { "font-size": 12.5, fill: C.ink });
    var g3 = S("g", {}, g);
    TX(g3, 480, 480, "same story on 3-hops (7,860) and 21K (20,841): ConSE ahead at every k", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.35, 0, 1)));
        gb.setAttribute("opacity", ease(clamp((t - 0.2) / 0.4, 0, 1)));
        fadeN([g2, g3], clamp((t - 0.55) / 0.3, 0, 1));
      }
    };
  });

/* ---- Scene 6: headline ---- */
step("Scene 6 - Headline: with zero extra training, 9.4% hit@1 and 24.7% hit@5 on 1600 unseen categories - beating DeViSE on the zero-shot sets, while (the paper argues) DeViSE's complex embedding overfits the 1000 seen labels.",
  "Takeaway: for zero-shot transfer, a simple readout beats a learned embedding",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 480, 136, "Zero extra training:  9.4% hit@1  -  24.7% hit@5  on 1600 unseen categories", { "font-size": 19, "text-anchor": "middle", fill: C.teal, "font-weight": 800 });
    var g2 = S("g", {}, g);
    S("rect", { x: 80, y: 180, width: 380, height: 130, rx: 8, fill: "#12271f", stroke: C.teal, "stroke-width": 2 }, g2);
    TX(g2, 270, 212, "ConSE", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g2, 270, 240, "convex blend of word vectors", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g2, 270, 262, "no training beyond the CNN", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g2, 270, 290, "T = 10 best of {1, 10, 1000}", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
    S("rect", { x: 500, y: 180, width: 380, height: 130, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 690, 212, "DeViSE", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g2, 690, 240, "ranking loss + fine-tuned CNN", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g2, 690, 262, "wins the standard 1K task at k >= 2", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g2, 690, 290, "but collapses zero-shot: overfitting", { "font-size": 13, "text-anchor": "middle", fill: C.red });
    var g3 = S("g", {}, g);
    S("rect", { x: 180, y: 350, width: 600, height: 76, rx: 8, fill: "#1b2430", stroke: C.orange }, g3);
    TX(g3, 480, 380, "caveat (+1K): add the 1000 training labels to the", { "font-size": 14, "text-anchor": "middle", fill: C.ink });
    TX(g3, 480, 404, "candidate set and hit@1 drops 9.4% -> 0.3% on 2-hops", { "font-size": 14, "text-anchor": "middle", fill: C.orange });
    var g4 = S("g", {}, g);
    TX(g4, 480, 468, "simple functions generalize: the blend cannot memorize label geometry", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        fadeN([g2, g3, g4], clamp((t - 0.25) / 0.35, 0, 1));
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
    TX(svg, 40, 54, "Zero-Shot Learning by Convex Combination of Semantic Embeddings", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Norouzi et al. 2013 (arXiv 1312.5650): softmax blends of word vectors beat fine-tuned zero-shot embeddings", { "font-size": 16, fill: C.sub });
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
