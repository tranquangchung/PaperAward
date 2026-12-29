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
/* SEAL scenes 1-2 */
step("Every heuristic assumes when links form - and some networks break it",
     "link prediction: score node pairs by how likely a link is, e.g. common neighbors, Katz index",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 60, y: 140, width: 380, height: 150, rx: 10, fill: C.slate, "fill-opacity": 0.35, stroke: C.blue }, gL);
  TX(gL, 78, 172, "predefined heuristics", { "font-size": 15, fill: C.blue, "font-weight": 700 });
  TX(gL, 78, 198, "CN, PA (1-hop)  -  AA, RA (2-hop)", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 220, "Katz, rooted PageRank, SimRank (global)", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 248, "CN assumes: many common neighbors", { "font-size": 12, fill: C.sub });
  TX(gL, 78, 266, "-> two nodes are more likely to link", { "font-size": 12, fill: C.sub });
  S("rect", { x: 60, y: 320, width: 380, height: 90, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.red }, gL);
  TX(gL, 78, 350, "but in protein networks (PPI):", { "font-size": 13, fill: C.red, "font-weight": 700 });
  TX(gL, 78, 374, "proteins sharing many neighbors are", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 392, "actually LESS likely to interact - CN fails", { "font-size": 12, fill: C.ink });
  arrow(gL, 452, 260, 500, 260, C.teal);
  S("rect", { x: 510, y: 140, width: 390, height: 270, rx: 10, fill: C.slate, "fill-opacity": 0.35, stroke: C.teal }, gR);
  TX(gR, 528, 172, "learn the heuristic instead", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  TX(gR, 528, 200, "1. extract a local subgraph around", { "font-size": 12, fill: C.ink });
  TX(gR, 528, 218, "   each target link (x, y)", { "font-size": 12, fill: C.ink });
  TX(gR, 528, 244, "2. train a GNN to map subgraph", { "font-size": 12, fill: C.ink });
  TX(gR, 528, 262, "   patterns -> link / no link", { "font-size": 12, fill: C.ink });
  TX(gR, 528, 292, "the learned 'heuristic' adapts to", { "font-size": 12, fill: C.sub });
  TX(gR, 528, 310, "whatever structures THIS network uses", { "font-size": 12, fill: C.sub });
  TX(gR, 528, 344, "first theory for this paradigm:", { "font-size": 12, fill: C.teal, "font-weight": 700 });
  TX(gR, 528, 366, "gamma-decaying heuristics (next scene)", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("One formula unifies the best heuristics - and they are all local",
     "Katz, rooted PageRank and SimRank all fit H(x,y) = eta * sum_l gamma^l * f(x,y,l)",
     function (g) {
  var gF = S("g", {}, g), gU = S("g", {}, g), gT = S("g", {}, g);
  TX(gF, 60, 140, "gamma-decaying heuristic (Def. 2)", { "font-size": 15, fill: C.blue, "font-weight": 700 });
  TX(gF, 60, 170, "H(x, y) = eta * sum_{l=1..inf}  gamma^l * f(x, y, l)", { "font-size": 14, fill: C.ink });
  TX(gF, 60, 196, "gamma in (0,1): shorter structures count more", { "font-size": 12, fill: C.sub });
  var rows = [
    ["Katz index", "gamma = beta,  f = |walks of length l|", C.teal],
    ["rooted PageRank", "gamma = alpha,  f = walk probability", C.blue],
    ["SimRank", "gamma = gamma,  f = meeting-walk probability", C.violet]
  ];
  for (var i = 0; i < 3; i++) {
    var y = 230 + i * 46;
    S("rect", { x: 60, y: y, width: 430, height: 36, rx: 8, fill: C.slate, "fill-opacity": 0.3, stroke: rows[i][2] }, gU);
    TX(gU, 78, y + 23, rows[i][0], { "font-size": 12, fill: rows[i][2], "font-weight": 700 });
    TX(gU, 210, y + 23, rows[i][1], { "font-size": 11, fill: C.ink });
  }
  S("rect", { x: 530, y: 140, width: 370, height: 250, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gT);
  TX(gT, 548, 170, "Theorem 2: local is enough", { "font-size": 14, fill: C.teal, "font-weight": 700 });
  TX(gT, 548, 196, "error  <=  eta * (gamma*lambda)^(ah+b+1)", { "font-size": 12, fill: C.ink });
  TX(gT, 548, 216, "               ----------", { "font-size": 12, fill: C.ink });
  TX(gT, 548, 234, "               1 - gamma*lambda", { "font-size": 12, fill: C.ink });
  TX(gT, 548, 258, "falls off exponentially in hops h", { "font-size": 12, fill: C.sub });
  TX(gT, 548, 288, "Lemma 1: every walk of length", { "font-size": 12, fill: C.ink });
  TX(gT, 548, 308, "<= 2h + 1 lies inside the h-hop", { "font-size": 12, fill: C.ink });
  TX(gT, 548, 328, "enclosing subgraph of (x, y)", { "font-size": 12, fill: C.ink });
  TX(gT, 548, 358, "so h = 2 captures all 1st/2nd-order", { "font-size": 12, fill: C.dim });
  TX(gT, 548, 376, "heuristics exactly", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gF, gU, gT], clamp(t * 1.6, 0, 1)); } };
});/* SEAL scenes 3-4 */
step("SEAL step 1: cut out the local subgraph around each target link",
     "positive links = observed edges, negative links = sampled non-edges, in equal numbers",
     function (g) {
  var gG = S("g", {}, g), gS = S("g", {}, g), gA = S("g", {}, g);
  /* left: toy network with two target pairs */
  var pts = [[150, 160], [230, 150], [300, 180], [130, 240], [210, 230], [290, 260], [370, 230], [180, 320], [270, 340], [360, 320]];
  var edges = [[0, 1], [1, 2], [0, 3], [3, 4], [1, 4], [4, 2], [2, 6], [4, 5], [5, 6], [3, 7], [4, 8], [8, 5], [5, 9], [8, 9], [7, 8]];
  for (var e = 0; e < edges.length; e++) {
    var a = pts[edges[e][0]], b = pts[edges[e][1]];
    S("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.line, "stroke-width": 1.4 }, gG);
  }
  S("ellipse", { cx: 220, cy: 195, rx: 130, ry: 90, fill: "none", stroke: C.teal, "stroke-width": 1.6, "stroke-dasharray": "6 5" }, gG);
  for (var i = 0; i < pts.length; i++) {
    var isT = (i === 1 || i === 2 || i === 7 || i === 8);
    S("circle", { cx: pts[i][0], cy: pts[i][1], r: isT ? 15 : 9, fill: isT ? C.red : C.slate, stroke: isT ? C.red : C.dim, "stroke-width": 1.5 }, gG);
  }
  TX(gG, 214, 155, "x", { "font-size": 12, fill: "#fff", "font-weight": 700 });
  TX(gG, 294, 185, "y", { "font-size": 12, fill: "#fff", "font-weight": 700 });
  TX(gG, 174, 325, "x'", { "font-size": 12, fill: "#fff", "font-weight": 700 });
  TX(gG, 264, 345, "y'", { "font-size": 12, fill: "#fff", "font-weight": 700 });
  TX(gG, 60, 410, "h-hop enclosing subgraph: nodes within h of x or of y", { "font-size": 12, fill: C.dim });
  /* right: pipeline */
  var steps = [
    ["1. extract", "subgraph around every sampled link, positive and negative", C.teal],
    ["2. build X", "node info matrix: DRNL labels + node2vec embeddings + attributes", C.blue],
    ["3. GNN", "DGCNN reads the whole subgraph -> 1 (link) or 0 (non-link)", C.violet]
  ];
  for (var j = 0; j < 3; j++) {
    var y = 150 + j * 80;
    S("rect", { x: 520, y: y, width: 380, height: 64, rx: 8, fill: C.slate, "fill-opacity": 0.3, stroke: steps[j][2] }, gA);
    TX(gA, 538, y + 26, steps[j][0], { "font-size": 13, fill: steps[j][2], "font-weight": 700 });
    TX(gA, 538, y + 48, steps[j][1], { "font-size": 11, fill: C.ink });
  }
  TX(gS, 520, 410, "h from {1, 2}: pick 2 iff AA beats CN on a 10% validation split", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gG, gS, gA], clamp(t * 1.6, 0, 1)); } };
});

step("SEAL step 2: tell the GNN who the targets are - DRNL + negative injection",
     "without labels a GNN cannot see WHERE the question mark link sits",
     function (g) {
  var gL = S("g", {}, g), gF = S("g", {}, g), gN = S("g", {}, g);
  /* left: double-radius labels on a small subgraph (fig 2 replica) */
  var lp = [[120, 200], [200, 160], [280, 200], [120, 290], [200, 330], [280, 290], [200, 240]];
  var ll = [["x", "1", C.red, 0], ["2", null, C.orange, 1], ["y", "1", C.red, 2], ["7", null, C.blue, 3], ["5", null, C.blue, 4], ["6", null, C.blue, 5], ["2", null, C.orange, 6]];
  var le = [[0, 1], [1, 2], [0, 3], [3, 4], [4, 5], [5, 2], [6, 1], [6, 4]];
  for (var e = 0; e < le.length; e++) {
    var a = lp[le[e][0]], b = lp[le[e][1]];
    S("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.line, "stroke-width": 1.4 }, gL);
  }
  for (var i = 0; i < ll.length; i++) {
    var p = lp[i], lab = ll[i];
    S("circle", { cx: p[0], cy: p[1], r: 17, fill: lab[2] === C.red ? C.red : C.slate, stroke: lab[2], "stroke-width": 1.6 }, gL);
    if (lab[0] === "x" || lab[0] === "y") {
      TX(gL, p[0] - 15, p[1] + 4, lab[0], { "font-size": 11, fill: C.ink, "text-anchor": "end" });
      TX(gL, p[0] - 2, p[1] + 5, lab[1], { "font-size": 12, fill: "#fff", "font-weight": 700 });
    } else {
      TX(gL, p[0], p[1] + 5, lab[0], { "font-size": 12, fill: lab[2], "font-weight": 700, "text-anchor": "middle" });
    }
  }
  TX(gL, 60, 390, "label 1 = targets; equal (dx, dy) pairs share a label", { "font-size": 12, fill: C.dim });
  /* formula */
  TX(gF, 400, 160, "perfect hashing (Eq. 10):", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gF, 400, 188, "fl(i) = 1 + min(dx, dy)", { "font-size": 13, fill: C.ink });
  TX(gF, 400, 210, "       + (d/2)[(d/2) + (d%2) - 1]", { "font-size": 13, fill: C.ink });
  TX(gF, 400, 236, "d = dx + dy; labels via one-hot rows of X", { "font-size": 11, fill: C.sub });
  /* right: negative injection */
  S("rect", { x: 400, y: 270, width: 500, height: 120, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.orange }, gN);
  TX(gN, 418, 298, "negative injection trick", { "font-size": 13, fill: C.orange, "font-weight": 700 });
  TX(gN, 418, 322, "embeddings come from G' = (V, E + En), NOT from E:", { "font-size": 12, fill: C.ink });
  TX(gN, 418, 344, "otherwise node2vec already memorizes which links exist", { "font-size": 12, fill: C.ink });
  TX(gN, 418, 366, "and the GNN fits only that - generalization collapses", { "font-size": 12, fill: C.sub });
  TX(gN, 418, 384, "", { "font-size": 12, fill: C.sub });
  return { update: function (t) { fade([gL, gF, gN], clamp(t * 1.6, 0, 1)); } };
});/* SEAL scenes 5-6 */
step("SEAL step 3: a graph-level GNN reads the whole subgraph",
     "DGCNN with SortPooling: sort nodes by DRNL label, convolve, pool, classify",
     function (g) {
  var gP = S("g", {}, g), gC = S("g", {}, g);
  var chips = ["sort nodes by label", "graph conv layers", "SortPooling", "dense layers", "link / non-link"];
  for (var i = 0; i < 5; i++) {
    var x = 60 + i * 172;
    S("rect", { x: x, y: 150, width: 152, height: 44, rx: 22, fill: C.slate, "fill-opacity": 0.35, stroke: i === 4 ? C.red : C.blue }, gP);
    TX(gP, x + 14, 177, chips[i], { "font-size": 12, fill: i === 4 ? C.red : C.ink, "font-weight": 700 });
    if (i < 4) arrow(gP, x + 155, 172, x + 169, 172, C.dim);
  }
  TX(gP, 60, 240, "graph-LEVEL: one prediction per subgraph (contrast: VGAE is node-level)", { "font-size": 12, fill: C.sub });
  S("rect", { x: 60, y: 270, width: 840, height: 130, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gC);
  TX(gC, 80, 300, "flexible by design - X can concatenate:", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gC, 80, 328, "1. DRNL structural labels (always)     2. node embeddings (node2vec, 128-dim)", { "font-size": 12, fill: C.ink });
  TX(gC, 80, 352, "3. node attributes, if the network has any (X is a free concatenation)", { "font-size": 12, fill: C.ink });
  TX(gC, 80, 380, "any GNN can drop in; DGCNN is the paper's default", { "font-size": 12, fill: C.dim });
  return { update: function (t) { fade([gP, gC], clamp(t * 1.6, 0, 1)); } };
});

step("Headline: learned heuristics beat every predefined one - often by miles",
     "8 networks, 10% links held out, AUC averaged over 10 runs (Table 1)",
     function (g) {
  var gT = S("g", {}, g), gK = S("g", {}, g);
  var rows = [
    ["Router", "56.43", "94.41", "96.38"],
    ["Power", "76.15", "84.76", "87.61"],
    ["Yeast", "92.76", "95.62", "97.91"],
    ["NS", "94.89", "98.61", "98.85"],
    ["E.coli", "95.95", "97.21", "97.64"]
  ];
  var x0 = 60, wCol = [130, 170, 150, 140], y0 = 150;
  var heads = ["dataset", "best heuristic", "WLNM", "SEAL"];
  for (var c = 0; c < 4; c++) {
    var cx = x0; for (var k = 0; k < c; k++) cx += wCol[k];
    TX(gT, cx, y0, heads[c], { "font-size": 12, fill: c === 3 ? C.teal : C.sub, "font-weight": 700 });
  }
  for (var r = 0; r < rows.length; r++) {
    var y = y0 + 30 + r * 34;
    for (var cc = 0; cc < 4; cc++) {
      var cxx = x0; for (var kk = 0; kk < cc; kk++) cxx += wCol[kk];
      TX(gT, cxx, y, rows[r][cc], { "font-size": 12, fill: cc === 0 ? C.ink : (cc === 3 ? C.teal : C.sub), "font-weight": cc === 3 ? 700 : 400 });
    }
  }
  TX(gT, x0, y0 + 30 + 5 * 34 + 14, "5 of 8 shown; best predefined heuristic vs prior learner WLNM vs SEAL (AUC).", { "font-size": 11, fill: C.dim });
  /* right cards */
  var cards = [
    ["Router: 56 -> 96", "heuristics are near random there,", "SEAL finds structure anyway", C.teal],
    ["Also vs embeddings", "Router AUC 95.68 vs VGAE 61.51,", "node2vec 65.46 (Table 2)", C.blue],
    ["Robust when data shrinks", "50% training links: SEAL still", "tops every baseline (Table 8)", C.orange]
  ];
  for (var j = 0; j < 3; j++) {
    var cy = 150 + j * 100;
    S("rect", { x: 660, y: cy, width: 240, height: 84, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: cards[j][3] }, gK);
    TX(gK, 676, cy + 24, cards[j][0], { "font-size": 12, fill: cards[j][3], "font-weight": 700 });
    TX(gK, 676, cy + 46, cards[j][1], { "font-size": 11, fill: C.ink });
    TX(gK, 676, cy + 64, cards[j][2], { "font-size": 11, fill: C.ink });
  }
  return { update: function (t) { fade([gT, gK], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "Link Prediction Based on Graph Neural Networks", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhang & Chen - NeurIPS 2018: SEAL learns link prediction heuristics from local subgraphs", { "font-size": 16, fill: C.sub });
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
