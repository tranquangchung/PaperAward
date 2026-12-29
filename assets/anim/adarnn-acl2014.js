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
/* ADARNN scenes 1-2 */
step("The multi-target tweet problem",
     "one tweet, three entities, three different sentiments - target must be part of the model",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 60, y: 120, width: 560, height: 120, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gL);
  TX(gL, 76, 148, "tweet (up to 140 chars):", { "font-size": 12, fill: C.dim });
  TX(gL, 76, 178, "\u201c@ballmer: windows phone is better than ios!\u201d", { "font-size": 15, fill: C.ink, "font-weight": 600 });
  TX(gL, 76, 210, "mentions three targets at once", { "font-size": 12, fill: C.sub });
  var chips = [["@ballmer", "neutral", C.slate], ["windows phone", "positive", C.teal], ["ios", "negative", C.red]];
  for (var i = 0; i < 3; i++) {
    var x = 60 + i * 190;
    S("rect", { x: x, y: 270, width: 175, height: 96, rx: 8, fill: chips[i][2], "fill-opacity": 0.18, stroke: chips[i][2] }, gL);
    TX(gL, x + 14, 296, chips[i][0], { "font-size": 13, fill: C.ink, "font-weight": 700 });
    TX(gL, x + 14, 322, chips[i][1], { "font-size": 13, fill: chips[i][2] === C.slate ? C.sub : chips[i][2], "font-weight": 700 });
    TX(gL, x + 14, 348, "same words, different feelings", { "font-size": 10, fill: C.dim });
  }
  S("rect", { x: 650, y: 120, width: 250, height: 246, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.orange }, gR);
  TX(gR, 666, 150, "why it hurts", { "font-size": 13, fill: C.orange, "font-weight": 700 });
  TX(gR, 666, 182, "40% of errors", { "font-size": 16, fill: C.orange, "font-weight": 800 });
  TX(gR, 666, 204, "come from ignoring the", { "font-size": 12, fill: C.ink });
  TX(gR, 666, 222, "target (Jiang et al.,", { "font-size": 12, fill: C.ink });
  TX(gR, 666, 240, "2011, manual eval)", { "font-size": 12, fill: C.ink });
  TX(gR, 666, 272, "classic features are", { "font-size": 12, fill: C.sub });
  TX(gR, 666, 290, "target-independent:", { "font-size": 12, fill: C.sub });
  TX(gR, 666, 308, "computed the same", { "font-size": 12, fill: C.sub });
  TX(gR, 666, 326, "for every question", { "font-size": 12, fill: C.sub });
  TX(gL, 60, 412, "task: label sentiment toward a GIVEN target as positive / neutral / negative", { "font-size": 13, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Baseline: one matrix merges everything",
     "the Socher RNN composes \u201cnot very good\u201d bottom-up with a single shared composition matrix",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  function node(parent, x, y, label, color) {
    S("rect", { x: x - 34, y: y - 14, width: 68, height: 26, rx: 13, fill: C.bg, stroke: color || C.line }, parent);
    TX(parent, x, y + 4, label, { "font-size": 11, fill: color || C.ink, "text-anchor": "middle" });
  }
  function edge(parent, x1, y1, x2, y2) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.line, "stroke-width": 1.5 }, parent);
  }
  node(gL, 250, 160, "Negative", C.red);
  node(gL, 250, 200, "Softmax", C.dim);
  node(gL, 250, 244, "not very good", C.ink);
  node(gL, 170, 300, "not", C.ink);
  node(gL, 330, 300, "very good", C.ink);
  node(gL, 280, 352, "very", C.ink);
  node(gL, 380, 352, "good", C.ink);
  edge(gL, 250, 174, 250, 186); edge(gL, 250, 214, 250, 230);
  edge(gL, 210, 258, 180, 286); edge(gL, 290, 258, 322, 286);
  edge(gL, 315, 314, 288, 338); edge(gL, 345, 314, 372, 338);
  TX(gL, 60, 412, "one shared W does every merge", { "font-size": 12, fill: C.dim });
  S("rect", { x: 520, y: 140, width: 380, height: 230, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gR);
  TX(gR, 536, 170, "Eq. 1 - the composition", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  TX(gR, 536, 204, "v = f( W [v_l ; v_r] + b )", { "font-size": 16, fill: C.ink, "font-weight": 600 });
  TX(gR, 536, 236, "children concatenated, one matrix,", { "font-size": 12, fill: C.sub });
  TX(gR, 536, 254, "tanh, parent = next input upward", { "font-size": 12, fill: C.sub });
  TX(gR, 536, 286, "weakness: a single global function", { "font-size": 12, fill: C.red });
  TX(gR, 536, 304, "\u201cvery\u201d intensifies \u201cgood\u201d ...", { "font-size": 12, fill: C.ink });
  TX(gR, 536, 322, "\u201cnot\u201d FLIPS it \u2013 same W, one job", { "font-size": 12, fill: C.ink });
  TX(gR, 536, 350, "word vectors: parameters too", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});/* ADARNN scenes 3-4 */
step("Re-root the tree at the target",
     "Algorithm 1: same sentence, two trees - sentiment flows up to whichever target you ask about",
     function (g) {
  var gL = S("g", {}, g), gM = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 60, y: 120, width: 260, height: 300, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.line }, gL);
  TX(gL, 76, 148, "dependency tree", { "font-size": 13, fill: C.sub, "font-weight": 700 });
  TX(gL, 76, 178, "ROOT", { "font-size": 12, fill: C.ink });
  TX(gL, 76, 202, "\u2514 nsubj \u2192 windows", { "font-size": 12, fill: C.blue });
  TX(gL, 76, 222, "\u251c cop \u2192 is", { "font-size": 12, fill: C.ink });
  TX(gL, 76, 242, "\u2514 prep \u2192 better", { "font-size": 12, fill: C.ink });
  TX(gL, 88, 262, "\u251c pobj \u2192 ios", { "font-size": 12, fill: C.orange });
  TX(gL, 76, 282, "\u2514 \u2192 than", { "font-size": 12, fill: C.ink });
  TX(gL, 76, 316, "\u201cwindows is better", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 334, "than ios\u201d", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 368, "convert(root, target):", { "font-size": 11, fill: C.dim });
  TX(gL, 76, 386, "1. heads-of-target first", { "font-size": 11, fill: C.dim });
  TX(gL, 76, 402, "2. then right-to-left", { "font-size": 11, fill: C.dim });
  S("rect", { x: 350, y: 120, width: 260, height: 300, rx: 10, fill: C.teal, "fill-opacity": 0.10, stroke: C.teal }, gM);
  TX(gM, 366, 148, "windows is target", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gM, 366, 186, "ios, than, better,", { "font-size": 12, fill: C.sub });
  TX(gM, 366, 204, "is  merge bottom-up", { "font-size": 12, fill: C.sub });
  TX(gM, 366, 222, "toward windows ...", { "font-size": 12, fill: C.sub });
  S("rect", { x: 390, y: 250, width: 180, height: 34, rx: 8, fill: C.teal, "fill-opacity": 0.25, stroke: C.teal }, gM);
  TX(gM, 480, 272, "root vector", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
  S("rect", { x: 390, y: 310, width: 180, height: 34, rx: 8, fill: C.teal, "fill-opacity": 0.2, stroke: C.teal }, gM);
  TX(gM, 480, 332, "Positive", { "font-size": 14, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
  TX(gM, 366, 386, "target = right child when it", { "font-size": 11, fill: C.dim });
  TX(gM, 366, 402, "is the head, else left", { "font-size": 11, fill: C.dim });
  S("rect", { x: 640, y: 120, width: 260, height: 300, rx: 10, fill: C.red, "fill-opacity": 0.10, stroke: C.red }, gR);
  TX(gR, 656, 148, "ios is target", { "font-size": 13, fill: C.red, "font-weight": 700 });
  TX(gR, 656, 186, "windows, is, better, than", { "font-size": 12, fill: C.sub });
  TX(gR, 656, 204, "merge toward ios along", { "font-size": 12, fill: C.sub });
  TX(gR, 656, 222, "different edges ...", { "font-size": 12, fill: C.sub });
  S("rect", { x: 680, y: 250, width: 180, height: 34, rx: 8, fill: C.red, "fill-opacity": 0.25, stroke: C.red }, gR);
  TX(gR, 770, 272, "root vector", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
  S("rect", { x: 680, y: 310, width: 180, height: 34, rx: 8, fill: C.red, "fill-opacity": 0.2, stroke: C.red }, gR);
  TX(gR, 770, 332, "Negative", { "font-size": 14, fill: C.red, "font-weight": 800, "text-anchor": "middle" });
  TX(gR, 656, 386, "one sentence, two trees,", { "font-size": 11, fill: C.dim });
  TX(gR, 656, 402, "two answers", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gL, gM, gR], clamp(t * 1.6, 0, 1)); } };
});

step("At every node: a C-way selector",
     "softmax over C composition matrices, chosen by the child vectors AND the dependency type",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 60, y: 120, width: 520, height: 300, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gL);
  TX(gL, 76, 150, "Eq. 3 - who merges here?", { "font-size": 13, fill: C.violet, "font-weight": 700 });
  TX(gL, 76, 182, "p = softmax( \u03b2 S [ v_l ; v_r ; e ] )", { "font-size": 15, fill: C.ink, "font-weight": 600 });
  TX(gL, 76, 210, "e = one-hot dependency type", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 228, "(nsubj / cop / prep / pobj ...)", { "font-size": 12, fill: C.sub });
  var bars = [0.9, 0.55, 0.3, 0.18, 0.1, 0.07];
  for (var i = 0; i < 6; i++) {
    var y = 254 + i * 22;
    TX(gL, 76, y + 11, "g" + (i + 1), { "font-size": 11, fill: C.dim });
    S("rect", { x: 112, y: y, width: 240 * bars[i], height: 14, rx: 3, fill: i === 0 ? C.violet : C.slate, "fill-opacity": i === 0 ? 0.8 : 0.5 }, gL);
    TX(gL, 364, y + 12, "p(g" + (i + 1) + ")", { "font-size": 10, fill: C.dim });
  }
  TX(gL, 452, 268, "C = 10", { "font-size": 12, fill: C.violet, "font-weight": 700 });
  TX(gL, 452, 290, "matrices W_h,", { "font-size": 11, fill: C.sub });
  TX(gL, 452, 306, "same form as Eq. 1", { "font-size": 11, fill: C.sub });
  TX(gL, 76, 400, "Eq. 2:  v = f( \u03a3_h  p(g_h) \u00b7 g_h(v_l, v_r) )", { "font-size": 14, fill: C.ink });
  S("rect", { x: 610, y: 120, width: 290, height: 300, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.orange }, gR);
  TX(gR, 626, 150, "the \u03b2 knob", { "font-size": 13, fill: C.orange, "font-weight": 700 });
  TX(gR, 626, 182, "\u03b2 = 0: uniform mixture", { "font-size": 12, fill: C.ink });
  TX(gR, 626, 200, "all C used equally - no gain", { "font-size": 11, fill: C.dim });
  TX(gR, 626, 224, "\u03b2 = 1: plain softmax", { "font-size": 12, fill: C.ink });
  TX(gR, 626, 248, "\u03b2 = 2\u00b9: best (\u2248 65%)", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gR, 626, 266, "sharp but stable", { "font-size": 11, fill: C.dim });
  TX(gR, 626, 290, "\u03b2 \u2192 \u221e: winner-take-all", { "font-size": 12, fill: C.ink });
  TX(gR, 626, 308, "argmax only - unstable", { "font-size": 11, fill: C.red });
  TX(gR, 626, 340, "Boltzmann temperature,", { "font-size": 11, fill: C.sub });
  TX(gR, 626, 356, "imported from statistical", { "font-size": 11, fill: C.sub });
  TX(gR, 626, 372, "mechanics (Gibbs measure)", { "font-size": 11, fill: C.sub });
  TX(gR, 626, 400, "Figure 3: peak at 2\u00b9", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});/* ADARNN scenes 5-6 */
step("Train it all end to end",
     "cross-entropy at the root, back-prop to the leaves, AdaGrad updates everything - vectors included",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 60, y: 120, width: 470, height: 130, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gL);
  TX(gL, 76, 150, "Eq. 4 - the objective", { "font-size": 13, fill: C.blue, "font-weight": 700 });
  TX(gL, 76, 182, "min  -\u03a3_j t_j log y_j  +  \u03a3 \u03bb_\u03b8 \u2016\u03b8\u2016\u00b2", { "font-size": 15, fill: C.ink, "font-weight": 600 });
  TX(gL, 76, 212, "cross-entropy vs one-hot label  +  L2 penalty", { "font-size": 12, fill: C.sub });
  S("rect", { x: 60, y: 270, width: 470, height: 150, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gL);
  TX(gL, 76, 300, "back-prop root \u2192 leaves", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gL, 76, 328, "errors flow down the converted tree;", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 346, "AdaGrad updates the W_h, the selector S,", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 364, "the classifier U \u2014 and the 25-d word", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 382, "vectors, all randomly initialized, all learned", { "font-size": 12, fill: C.sub });
  TX(gL, 76, 408, "f = tanh,  C = 10 composition matrices", { "font-size": 12, fill: C.dim });
  S("rect", { x: 560, y: 120, width: 340, height: 300, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.orange }, gR);
  TX(gR, 576, 150, "the dataset (new, released)", { "font-size": 13, fill: C.orange, "font-weight": 700 });
  TX(gR, 576, 184, "6,248 train tweets", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  TX(gR, 576, 206, "692 test tweets", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  TX(gR, 576, 236, "classes balanced 25% neg /", { "font-size": 12, fill: C.sub });
  TX(gR, 576, 254, "50% neu / 25% pos", { "font-size": 12, fill: C.sub });
  TX(gR, 576, 282, "82.5% two-annotator", { "font-size": 12, fill: C.sub });
  TX(gR, 576, 300, "agreement on samples", { "font-size": 12, fill: C.sub });
  TX(gR, 576, 330, "queried via keywords: \u201cbill gates\u201d,", { "font-size": 11, fill: C.dim });
  TX(gR, 576, 346, "\u201ctaylor swift\u201d, \u201cxbox\u201d,", { "font-size": 11, fill: C.dim });
  TX(gR, 576, 362, "\u201cwindows 7\u201d, \u201cgoogle\u201d", { "font-size": 11, fill: C.dim });
  TX(gR, 576, 392, "largest hand-annotated set of", { "font-size": 11, fill: C.dim });
  TX(gR, 576, 408, "its kind at the time", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Headline: adaptive composition wins",
     "Table 1 - learned selection beats hand-crafted rules; the best AdaRNN tops the table at 66.3%",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  var rows = [
    ["SVM-indep", "62.7", "60.2", C.sub],
    ["SVM-dep (7 rules)", "63.4", "63.3", C.sub],
    ["SVM-conn", "60.0", "59.6", C.sub],
    ["RNN", "63.0", "62.8", C.sub],
    ["AdaRNN-w/oE", "64.9", "64.4", C.violet],
    ["AdaRNN-w/E", "65.8", "65.5", C.violet],
    ["AdaRNN-comb", "66.3", "65.9", C.teal]
  ];
  TX(gL, 76, 146, "Method", { "font-size": 12, fill: C.dim, "font-weight": 700 });
  TX(gL, 400, 146, "Acc.", { "font-size": 12, fill: C.dim, "font-weight": 700, "text-anchor": "end" });
  TX(gL, 480, 146, "Macro-F1", { "font-size": 12, fill: C.dim, "font-weight": 700, "text-anchor": "end" });
  S("line", { x1: 70, y1: 156, x2: 490, y2: 156, stroke: C.line, "stroke-width": 1 }, gL);
  for (var i = 0; i < rows.length; i++) {
    var y = 182 + i * 34;
    var best = rows[i][0] === "AdaRNN-comb";
    if (best) S("rect", { x: 66, y: y - 18, width: 428, height: 28, rx: 6, fill: C.teal, "fill-opacity": 0.14 }, gL);
    TX(gL, 76, y, rows[i][0], { "font-size": 13, fill: rows[i][3], "font-weight": best ? 800 : 600 });
    TX(gL, 400, y, rows[i][1], { "font-size": 13, fill: rows[i][3], "text-anchor": "end", "font-weight": best ? 800 : 400 });
    TX(gL, 480, y, rows[i][2], { "font-size": 13, fill: rows[i][3], "text-anchor": "end", "font-weight": best ? 800 : 400 });
  }
  TX(gL, 76, 432, "test set: 692 tweets, classes balanced", { "font-size": 11, fill: C.dim });
  S("rect", { x: 540, y: 130, width: 360, height: 300, rx: 10, fill: C.teal, "fill-opacity": 0.10, stroke: C.teal }, gR);
  TX(gR, 556, 162, "+5.3 macro-F1", { "font-size": 17, fill: C.teal, "font-weight": 800 });
  TX(gR, 556, 186, "AdaRNN-w/E over SVM-indep (65.5 vs 60.2)", { "font-size": 11, fill: C.sub });
  TX(gR, 556, 220, "the seven hand-crafted rules gained", { "font-size": 12, fill: C.sub });
  TX(gR, 556, 238, "only +3.1: noisy Twitter parses rarely", { "font-size": 12, fill: C.sub });
  TX(gR, 556, 256, "trigger them. Learned selection", { "font-size": 12, fill: C.sub });
  TX(gR, 556, 274, "degrades gracefully instead.", { "font-size": 12, fill: C.sub });
  TX(gR, 556, 308, "dep types help: w/E > w/oE", { "font-size": 12, fill: C.violet });
  TX(gR, 556, 332, "\u03b2 = 2\u00b9 beats uniform and argmax", { "font-size": 12, fill: C.violet });
  TX(gR, 556, 368, "conditional computation,", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  TX(gR, 556, 388, "a decade before MoE", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "Adaptive Recursive Neural Network for Target-dependent Twitter Sentiment", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dong et al. - ACL 2014: re-root the tree at the target, then compose with a softmax over C matrices", { "font-size": 16, fill: C.sub });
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
