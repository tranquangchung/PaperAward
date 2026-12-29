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
/* DVN scenes 1-2 */
step("The problem: fingerprints are frozen before any learning",
     "ECFP hashing happens before any learning - the predictor never shapes the features",
     function (g) {
  var gM = S("g", {}, g), gP = S("g", {}, g), gQ = S("g", {}, g);
  /* molecule graph */
  TX(gM, 70, 140, "Molecule = graph (arbitrary size)", { "font-size": 15, fill: C.ink, "font-weight": 700 });
  var nodes = [[150, 200], [210, 170], [270, 200], [330, 170], [210, 260], [330, 260], [270, 320]];
  var edges = [[0, 1], [1, 2], [2, 3], [0, 4], [2, 4], [3, 5], [4, 6], [5, 6]];
  for (var e = 0; e < edges.length; e++) {
    S("line", { x1: nodes[edges[e][0]][0], y1: nodes[edges[e][0]][1], x2: nodes[edges[e][1]][0], y2: nodes[edges[e][1]][1], stroke: C.sub, "stroke-width": 2 }, gM);
  }
  for (var n = 0; n < nodes.length; n++) {
    S("circle", { cx: nodes[n][0], cy: nodes[n][1], r: 11, fill: C.slate, stroke: C.blue, "stroke-width": 2 }, gM);
  }
  TX(gM, 70, 370, "atoms = nodes, bonds = edges", { "font-size": 13, fill: C.dim });
  /* pipeline */
  arrow(gP, 380, 245, 430, 245, C.sub);
  S("rect", { x: 435, y: 210, width: 170, height: 70, fill: C.slate, "fill-opacity": 0.3, rx: 10, stroke: C.orange }, gP);
  TX(gP, 452, 238, "Circular FP:", { "font-size": 14, fill: C.orange, "font-weight": 700 });
  TX(gP, 452, 260, "hash + index", { "font-size": 14, fill: C.ink });
  arrow(gP, 610, 245, 660, 245, C.sub);
  var bits = [];
  for (var b = 0; b < 9; b++) bits.push(S("rect", { x: 635 + b * 17, y: 232, width: 13, height: 26, fill: [2, 5, 8].indexOf(b) >= 0 ? C.teal : C.line, stroke: C.dim }, gP));
  TX(gP, 635, 285, "fixed binary vector", { "font-size": 13, fill: C.dim });
  arrow(gP, 800, 245, 845, 245, C.sub);
  S("rect", { x: 850, y: 215, width: 70, height: 60, fill: C.slate, "fill-opacity": 0.3, rx: 8, stroke: C.blue }, gP);
  TX(gP, 866, 240, "pred.", { "font-size": 14, fill: C.blue });
  TX(gP, 858, 260, "net", { "font-size": 14, fill: C.blue });
  /* lock note */
  TX(gP, 435, 330, "frozen: no gradient reaches the fingerprint", { "font-size": 14, fill: C.red, "font-weight": 700 });
  TX(gP, 435, 352, "43,000 bits needed to avoid collisions", { "font-size": 13, fill: C.dim });
  /* question */
  TX(gQ, 70, 430, "What if the fingerprint layer itself were a small trainable neural network?", { "font-size": 16, fill: C.teal, "font-weight": 700 });
  TX(gQ, 70, 455, "Then the features adapt to the property being predicted.", { "font-size": 13, fill: C.sub });
  return { update: function (t) { fade([gM, gP, gQ], clamp(t * 1.6, 0, 1)); } };
});

step("Circular fingerprints: a hash-and-index pipeline",
     "Algorithm 1: concat -> hash -> mod -> set bit; sparse and fully non-differentiable",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  /* pipeline boxes */
  var bx = [[70, 150, 150, "graph + atom feats g(a)"], [255, 150, 160, "concat neighbours"], [450, 150, 100, "hash(v)"], [585, 150, 90, "mod S"], [710, 150, 150, "set f_j = 1"]];
  for (var i = 0; i < bx.length; i++) {
    S("rect", { x: bx[i][0], y: bx[i][1], width: bx[i][2], height: 58, fill: C.slate, "fill-opacity": 0.3, rx: 8, stroke: C.line }, gA);
  }
  for (var w = 0; w < bx.length; w++) {
    var words = bx[w][3].split(" ");
    TX(gA, bx[w][0] + 10, bx[w][1] + 25, words.slice(0, 2).join(" "), { "font-size": 13, fill: C.ink });
    TX(gA, bx[w][0] + 10, bx[w][1] + 44, words.slice(2).join(" ") || " ", { "font-size": 13, fill: C.ink });
    if (w < bx.length - 1) arrow(gA, bx[w][0] + bx[w][2], 179, bx[w + 1][0] - 4, 179, C.sub);
  }
  TX(gA, 80, 240, "repeat for R layers (the 'radius'); each index denotes one substructure", { "font-size": 13, fill: C.dim });
  /* properties */
  var chips = [["canonical by sorting neighbours", C.blue], ["sparse binary vector", C.teal], ["hash + mod: NOT differentiable", C.red]];
  for (var c = 0; c < chips.length; c++) {
    var cw = chips[c][0].length * 7.6 + 24;
    S("rect", { x: 80, y: 280 + c * 44, width: cw, height: 32, fill: C.slate, "fill-opacity": 0.25, rx: 16, stroke: chips[c][1] }, gB);
    TX(gB, 94, 301 + c * 44, chips[c][0], { "font-size": 14, fill: chips[c][1] });
  }
  TX(gB, 420, 301, "The predictor trains - the fingerprint cannot.", { "font-size": 14, fill: C.sub });
  TX(gB, 420, 325, "Tiny fragment change flips the index:", { "font-size": 13, fill: C.dim });
  TX(gB, 420, 345, "no notion of similar molecules.", { "font-size": 13, fill: C.dim });
  TX(gB, 80, 445, "Idea: keep the architecture, swap every discrete operation for a smooth one.", { "font-size": 16, fill: C.teal, "font-weight": 700 });
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
});/* DVN scenes 3-4 */
step("The fix: replace every discrete op with a smooth one",
     "Three swaps: sort -> sum, hash -> tanh, index -> softmax-pool; large weights recover ECFP",
     function (g) {
  var gH = S("g", {}, g), gR = S("g", {}, g), gL = S("g", {}, g);
  TX(gH, 80, 135, "circular (Alg 1)", { "font-size": 14, fill: C.dim, "font-weight": 700 });
  TX(gH, 540, 135, "neural (Alg 2)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
  var rows = [
    ["sort neighbours (canonicalize)", "sum:  v = r_a + sum_i r_i", "permutation-invariant"],
    ["r_a <- hash([r_a, r_1..r_N])", "r_a <- tanh(v H_L^N)", "smooth 'hash', one matrix per bond count"],
    ["i <- mod(r_a, S);  f_i <- 1", "i <- softmax(r_a W_L);  f <- f + i", "each atom softly picks slots; sum = pooling"]
  ];
  for (var i = 0; i < rows.length; i++) {
    var y = 160 + i * 72;
    S("rect", { x: 80, y: y, width: 360, height: 54, fill: C.slate, "fill-opacity": 0.25, rx: 8, stroke: C.line }, gH);
    TX(gH, 95, y + 32, rows[i][0], { "font-size": 14, fill: C.sub });
    arrow(gH, 448, y + 27, 528, y + 27, C.teal);
    S("rect", { x: 535, y: y, width: 350, height: 54, fill: C.teal, "fill-opacity": 0.12, rx: 8, stroke: C.teal }, gH);
    TX(gH, 550, y + 24, rows[i][1], { "font-size": 14, fill: C.ink, "font-weight": 700 });
    TX(gH, 550, y + 45, rows[i][2], { "font-size": 12, fill: C.sub });
  }
  S("rect", { x: 80, y: 388, width: 805, height: 52, fill: C.orange, "fill-opacity": 0.12, rx: 8, stroke: C.orange }, gL);
  TX(gL, 95, 410, "As weights grow large:  tanh -> step (a hash),  softmax -> one-hot (indexing)", { "font-size": 15, fill: C.orange, "font-weight": 700 });
  TX(gL, 95, 430, "=> circular fingerprints are exactly the large-random-weight special case (Sec. 3).", { "font-size": 13, fill: C.sub });
  return { update: function (t) { fade([gH, gL], clamp(t * 1.6, 0, 1)); } };
});

step("Train the featurizer end-to-end with the predictor",
     "All fingerprint weights train with the predictor: Adam, batchnorm, relu, 10000 minibatches x 100",
     function (g) {
  var gF = S("g", {}, g), gB = S("g", {}, g), gT = S("g", {}, g);
  var bx = [[70, 170, 150, "molecular graph"], [260, 170, 190, "x R layers: sum -> tanh -> softmax"], [495, 170, 130, "fingerprint f"], [670, 170, 190, "linear or 1-hidden net"]];
  for (var i = 0; i < bx.length; i++) {
    var hl = (i === 3);
    S("rect", { x: bx[i][0], y: bx[i][1], width: bx[i][2], height: 56, fill: C.slate, "fill-opacity": 0.3, rx: 8, stroke: hl ? C.blue : C.line }, gF);
    var words = bx[i][3].split(" ");
    TX(gF, bx[i][0] + 10, bx[i][1] + 24, words.slice(0, 4).join(" "), { "font-size": 13, fill: C.ink });
    TX(gF, bx[i][0] + 10, bx[i][1] + 43, words.slice(4).join(" ") || " ", { "font-size": 13, fill: C.ink });
    if (i < 3) arrow(gF, bx[i][0] + bx[i][2], 198, bx[i + 1][0] - 4, 198, C.sub);
  }
  arrow(gB, 800, 242, 120, 242, C.teal, "7 5");
  TX(gF, 70, 266, "backprop through every fingerprint layer", { "font-size": 14, fill: C.teal, "font-weight": 700 });
  TX(gB, 520, 266, "gradients shape sum, tanh and softmax weights jointly", { "font-size": 13, fill: C.sub });
  var chips = [["Autograd (while loops, indexing)", C.blue], ["Adam + batchnorm + relu", C.blue], ["depth up to 6, random search x 50", C.blue], ["dropconnect tried - hurt", C.red]];
  for (var c = 0; c < chips.length; c++) {
    var cx = 70 + (c % 2) * 440, cy = 310 + Math.floor(c / 2) * 46;
    S("rect", { x: cx, y: cy, width: 410, height: 34, fill: C.slate, "fill-opacity": 0.25, rx: 17, stroke: chips[c][1] }, gT);
    TX(gT, cx + 16, cy + 22, chips[c][0], { "font-size": 14, fill: chips[c][1] });
  }
  TX(gT, 70, 430, "Cost: O(RNFL + RNF^2) - same asymptotics as ECFP; ~1 hour to train fingerprints + net.", { "font-size": 14, fill: C.dim });
  return { update: function (t) { fade([gF, gB, gT], clamp(t * 1.6, 0, 1)); } };
});/* DVN scenes 5-6 */
step("Sanity check: random weights interpolate between ECFP and better",
     "Large random weights track ECFP (r = 0.823); small random weights already beat it",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  /* left: scatter */
  TX(gL, 95, 140, "neural vs circular distances", { "font-size": 14, fill: C.ink, "font-weight": 700 });
  S("rect", { x: 90, y: 155, width: 330, height: 240, fill: "none", stroke: C.line }, gL);
  var seed = 7;
  for (var i = 0; i < 60; i++) {
    seed = (seed * 16807) % 2147483647;
    var u = seed / 2147483647;
    seed = (seed * 16807) % 2147483647;
    var v = seed / 2147483647;
    var px = 100 + u * 300, py = 385 - (0.5 * u + 0.35 * v + 0.15) * 220;
    S("circle", { cx: px, cy: py, r: 3.4, fill: C.blue, "fill-opacity": 0.55 }, gL);
  }
  TX(gL, 105, 425, "correlation r = 0.823 (fingerprints of length 2048)", { "font-size": 13, fill: C.sub });
  /* right: RMSE curves */
  TX(gR, 530, 140, "RMSE vs fingerprint radius", { "font-size": 14, fill: C.ink, "font-weight": 700 });
  S("line", { x1: 560, y1: 395, x2: 890, y2: 395, stroke: C.dim, "stroke-width": 2 }, gR);
  S("line", { x1: 560, y1: 395, x2: 560, y2: 165, stroke: C.dim, "stroke-width": 2 }, gR);
  TX(gR, 555, 415, "0", { "font-size": 12, fill: C.dim });
  TX(gR, 872, 415, "6", { "font-size": 12, fill: C.dim });
  TX(gR, 500, 290, "RMSE", { "font-size": 12, fill: C.dim });
  var red = "570,192 622,285 673,278 725,270 777,264 828,262 880,258";
  var grn = "570,225 622,287 673,283 725,272 777,258 828,255 880,254";
  var blu = "570,289 622,320 673,330 725,338 777,342 828,343 880,343";
  S("polyline", { points: red, fill: "none", stroke: C.red, "stroke-width": 2.5 }, gR);
  S("polyline", { points: grn, fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "6 4" }, gR);
  S("polyline", { points: blu, fill: "none", stroke: C.blue, "stroke-width": 2.5 }, gR);
  TX(gR, 600, 185, "circular (red)", { "font-size": 12, fill: C.red });
  TX(gR, 600, 205, "random, large weights (green)", { "font-size": 12, fill: C.teal });
  TX(gR, 600, 225, "random, small weights (blue)", { "font-size": 12, fill: C.blue });
  TX(gL, 530, 448, "Theory pays off: smooth weights generalize best.", { "font-size": 14, fill: C.orange, "font-weight": 700 });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("Headline: learned fingerprints win - 0.52 vs 1.40 RMSE on solubility",
     "Table 1: solubility RMSE 0.52 vs 1.40; neural fingerprints also win EC50 and PCE",
     function (g) {
  var gB = S("g", {}, g), gC = S("g", {}, g);
  /* bar chart: baseline y=430 = RMSE 0, 70px per unit */
  var ticks = [0, 1, 2, 3, 4];
  for (var k = 0; k < ticks.length; k++) {
    var ty = 430 - ticks[k] * 60;
    S("line", { x1: 95, y1: ty, x2: 700, y2: ty, stroke: C.line, "stroke-width": 1 }, gB);
    TX(gB, 62, ty + 4, String(ticks[k]), { "font-size": 12, fill: C.dim });
  }
  S("line", { x1: 95, y1: 430, x2: 95, y2: 170, stroke: C.dim, "stroke-width": 2 }, gB);
  TX(gB, 100, 130, "solubility RMSE (log Mol/L) - lower is better", { "font-size": 13, fill: C.sub });
  var bars = [[130, 4.29, "predict mean", C.slate, "4.29"], [270, 1.71, "circ + linear", C.slate, "1.71"], [410, 1.40, "circ + NN", C.red, "1.40"], [550, 0.52, "neural + NN", C.teal, "0.52"]];
  for (var i = 0; i < bars.length; i++) {
    var h = bars[i][1] * 60;
    S("rect", { x: bars[i][0], y: 430 - h, width: 100, height: h, fill: bars[i][3], "fill-opacity": 0.75, rx: 4, stroke: bars[i][3] }, gB);
    TX(gB, bars[i][0] + 22, 420 - h, bars[i][4], { "font-size": 17, fill: bars[i][3], "font-weight": 700 });
    TX(gB, bars[i][0] + 6, 452, bars[i][2], { "font-size": 12, fill: C.sub });
  }
  /* right cards */
  var cards = [
    ["Wins all 6 cells of Table 1", C.teal],
    ["EC50: 1.16 vs 1.36; PCE: 1.43 vs 2.00", C.teal],
    ["Features readable: R-OH = soluble", C.blue],
    ["Seed of graph neural networks", C.violet]
  ];
  for (var c = 0; c < cards.length; c++) {
    var cy = 160 + c * 62;
    S("rect", { x: 720, y: cy, width: 200, height: 50, fill: C.slate, "fill-opacity": 0.3, rx: 8, stroke: cards[c][1] }, gC);
    var words = cards[c][0].split(" ");
    TX(gC, 732, cy + 21, words.slice(0, Math.ceil(words.length / 2)).join(" "), { "font-size": 12, fill: cards[c][1], "font-weight": 700 });
    TX(gC, 732, cy + 39, words.slice(Math.ceil(words.length / 2)).join(" "), { "font-size": 12, fill: C.sub });
  }
  TX(gC, 95, 480, "Fingerprint training takes ~1 hour - and buys the best row of Table 1.", { "font-size": 13, fill: C.dim });
  return { update: function (t) { fade([gB, gC], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "Convolutional Networks on Graphs for Learning Molecular Fingerprints", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Duvenaud, Maclaurin et al. - NeurIPS 2015: the fingerprint layer itself becomes trainable", { "font-size": 16, fill: C.sub });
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
