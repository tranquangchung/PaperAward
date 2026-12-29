/* learning-cnns-graphs-icml2016.js — animation for "Learning Convolutional Neural Networks for Graphs"
   — Niepert, Ahmed & Kutzkov — ICML 2016 (arXiv 1605.05273).
   5 scenes: node sequence -> BFS patch -> normalize + NAUTY -> channels + conv1d -> headline.
   Engine from perceptual-losses. */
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

  /* 3x3 grid graph: node ids 0..8, grid edges */
  var GX = [90, 150, 210, 90, 150, 210, 90, 150, 210];
  var GY = [170, 170, 170, 230, 230, 230, 290, 290, 290];
  var GE = [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7], [7, 8], [0, 3], [3, 6], [1, 4], [4, 7], [2, 5], [5, 8]];

  /* ================= Scene 1 — select a node sequence ================= */
  step("Step 1: A labeling (here 1-WL colors: teal, orange, grey) sorts all nodes; the top w = 3, taken in stride 1, become the roots of the receptive fields. Short sequences are zero-padded, so every graph contributes the same tensor shape.",
    "Root choice is deterministic and structure-aware — no random windows",
    function (g) {
      for (var i = 0; i < GE.length; i++) {
        S("line", { x1: GX[GE[i][0]], y1: GY[GE[i][0]], x2: GX[GE[i][1]], y2: GY[GE[i][1]], stroke: C.line, "stroke-width": 1.5 }, g);
      }
      var lab = [2, 1, 2, 1, 0, 1, 2, 1, 0];
      var col = [C.dim, C.orange, C.dim, C.dim, C.teal, C.dim, C.dim, C.dim, C.teal];
      var nodes = [];
      for (var n = 0; n < 9; n++) {
        nodes.push(S("circle", { cx: GX[n], cy: GY[n], r: 11, fill: C.bg, stroke: col[n], "stroke-width": 2.5 }, g));
        TX(g, GX[n], GY[n] + 4, String(n), { "font-size": 11, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      }
      TX(g, 60, 140, "GRAPH G  (1-WL colors)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var rings = [4, 0, 8].map(function (id) {
        return S("circle", { cx: GX[id], cy: GY[id], r: 17, fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
      });
      /* sorted list */
      var order = [4, 0, 8, 2, 6, 1, 3, 5, 7];
      TX(g, 330, 140, "SORT BY LABEL, STRIDE 1", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var chips = order.map(function (id, i) {
        var x0 = 330 + (i % 3) * 74, y0 = 160 + Math.floor(i / 3) * 46;
        var grp = S("g", {}, g);
        S("rect", { x: x0, y: y0, width: 62, height: 34, rx: 7, fill: "none", stroke: i < 3 ? C.red : C.grey, "stroke-width": 1.5 }, grp);
        TX(grp, x0 + 31, y0 + 22, "node " + id, { "font-size": 11.5, fill: i < 3 ? C.red : C.sub, "text-anchor": "middle", "font-weight": 700 });
        return grp;
      });
      arrowHead(300, 210, "r", C.grey, g);
      TX(g, 330, 330, "w = 3 roots per graph  →  red rings on the graph", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      TX(g, 330, 356, "labeling = 1-WL, degree, PageRank or centralities — anything deterministic", { "font-size": 12, fill: C.dim });
      TX(g, 60, 400, "The node sequence replaces the sliding window's starting positions of Fig. 1(a).", { "font-size": 12.5, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < nodes.length; i++) nodes[i].setAttribute("opacity", clamp(t * 4 - i * 0.06, 0, 1));
          for (var c = 0; c < chips.length; c++) chips[c].setAttribute("opacity", clamp((t - 0.3) * 5 - c * 0.08, 0, 1));
          for (var r = 0; r < rings.length; r++) rings[r].setAttribute("opacity", clamp((t - 0.65) * 6 - r * 0.3, 0, 1));
        }
      };
    });

  /* ================= Scene 2 — BFS ball around a root ================= */
  step("Step 2: Grow the receptive field by breadth-first search: N starts as {root}, the frontier L as its open neighbours; repeat N ← N ∪ L and L ← ∪ N₁(u) until |N| ≥ k. With k = 5 the ball stops at root + its four neighbours.",
    "k is both the patch size and the first conv layer's field size",
    function (g) {
      for (var i = 0; i < GE.length; i++) {
        S("line", { x1: GX[GE[i][0]], y1: GY[GE[i][0]], x2: GX[GE[i][1]], y2: GY[GE[i][1]], stroke: C.line, "stroke-width": 1.5 }, g);
      }
      var ring1 = [1, 3, 5, 7], ring2 = [0, 2, 6, 8];
      var root = S("circle", { cx: GX[4], cy: GY[4], r: 12, fill: C.red, stroke: "none" }, g);
      TX(g, GX[4], GY[4] + 4, "4", { "font-size": 11, fill: C.bg, "text-anchor": "middle", "font-weight": 800 });
      var n1 = ring1.map(function (id) {
        var gg = S("g", {}, g);
        S("circle", { cx: GX[id], cy: GY[id], r: 11, fill: C.bg, stroke: C.teal, "stroke-width": 3 }, gg);
        TX(gg, GX[id], GY[id] + 4, String(id), { "font-size": 10.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        return gg;
      });
      var n2 = ring2.map(function (id) {
        var gg = S("g", {}, g);
        S("circle", { cx: GX[id], cy: GY[id], r: 9, fill: C.bg, stroke: C.grey, "stroke-width": 1.5 }, gg);
        TX(gg, GX[id], GY[id] + 3.5, String(id), { "font-size": 9.5, fill: C.dim, "text-anchor": "middle", "font-weight": 700 });
        return gg;
      });
      var frontier = S("circle", { cx: GX[4], cy: GY[4], r: 60, fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
      TX(g, 60, 140, "ROOT v = 4,  k = 5", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var cnt = TX(g, 60, 380, "|N| = 1", { "font-size": 16, "font-weight": 800, fill: C.teal });
      /* right: algorithm lines */
      S("rect", { x: 330, y: 150, width: 300, height: 130, rx: 10, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 346, 178, "ALGORITHM 2  NEIGHASSEMB", { "font-size": 11.5, "font-weight": 800, fill: C.sub });
      var l1 = TX(g, 346, 206, "N = {v};  L = N₁(v)", { "font-size": 12.5, fill: C.ink });
      var l2 = TX(g, 346, 230, "N ← N ∪ L", { "font-size": 12.5, fill: C.ink });
      var l3 = TX(g, 346, 254, "L ← ∪ N₁(u),  u ∈ N   while |N| < k", { "font-size": 12.5, fill: C.ink });
      TX(g, 330, 320, "d = 0", { "font-size": 11.5, fill: C.red, "font-weight": 700 });
      TX(g, 372, 320, "d = 1 (teal)", { "font-size": 11.5, fill: C.teal, "font-weight": 700 });
      TX(g, 470, 320, "d = 2 (dim)", { "font-size": 11.5, fill: C.dim, "font-weight": 700 });
      TX(g, 330, 356, "The k-node ball is the graph's square window:", { "font-size": 12.5, fill: C.sub });
      TX(g, 330, 380, "same size wherever it is placed in the graph.", { "font-size": 12.5, fill: C.sub });
      return {
        update: function (t) {
          var a = ease(clamp(t * 2, 0, 1));
          for (var i = 0; i < n1.length; i++) n1[i].setAttribute("opacity", clamp(a * 2 - i * 0.35, 0, 1));
          var b = ease(clamp((t - 0.45) * 2.4, 0, 1));
          for (var j = 0; j < n2.length; j++) n2[j].setAttribute("opacity", clamp(b * 2 - j * 0.35, 0, 1));
          frontier.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1) * 0.9);
          cnt.textContent = t < 0.2 ? "|N| = 1" : t < 0.75 ? "|N| = 5" : "|N| = 5 ≥ k  →  stop";
          l2.setAttribute("fill", t > 0.15 && t < 0.7 ? C.orange : C.ink);
          l3.setAttribute("fill", t > 0.7 ? C.orange : C.ink);
        }
      };
    });

  /* ================= Scene 3 — normalize the patch ================= */
  step("Step 3: Normalize: rank nodes by the labeling subject to d(u,v) < d(w,v) ⇒ r(u) < r(w); crop or pad to exactly k; induce the subgraph; canonicalize with NAUTY using the ranking as prior coloring. Isomorphic patches then produce identical channel layouts.",
    "Canonical order is what lets conv1d share weights across graphs",
    function (g) {
      /* left: star patch with distances */
      var sx = 150, sy = 230;
      var arms = [[1, 3, 5, 7]];
      var pos = [[sx, sy], [sx, sy - 60], [sx - 56, sy + 34], [sx + 56, sy + 34], [sx, sy + 68]];
      for (var e = 1; e < pos.length; e++) S("line", { x1: pos[0][0], y1: pos[0][1], x2: pos[e][0], y2: pos[e][1], stroke: C.line, "stroke-width": 1.5 }, g);
      S("circle", { cx: pos[0][0], cy: pos[0][1], r: 12, fill: C.red }, g);
      TX(g, pos[0][0], pos[0][1] + 4, "4", { "font-size": 11, fill: C.bg, "text-anchor": "middle", "font-weight": 800 });
      for (var a = 1; a < pos.length; a++) {
        S("circle", { cx: pos[a][0], cy: pos[a][1], r: 11, fill: C.bg, stroke: C.teal, "stroke-width": 2.5 }, g);
        TX(g, pos[a][0], pos[a][1] + 4, String(arms[0][a - 1]), { "font-size": 11, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      }
      TX(g, 60, 140, "PATCH: d FROM ROOT", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* middle: ranks */
      TX(g, 300, 140, "RANK SUBJECT TO DISTANCE", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var rankIds = [4, 1, 3, 5, 7], rankD = [0, 1, 1, 1, 1];
      var chips = rankIds.map(function (id, i) {
        var x0 = 300 + i * 62;
        var grp = S("g", {}, g);
        S("rect", { x: x0, y: 160, width: 54, height: 52, rx: 8, fill: "none", stroke: i === 0 ? C.red : C.teal, "stroke-width": 1.5 }, grp);
        TX(grp, x0 + 27, 182, "r = " + (i + 1), { "font-size": 11.5, fill: i === 0 ? C.red : C.teal, "text-anchor": "middle", "font-weight": 800 });
        TX(grp, x0 + 27, 202, "n" + id + ", d" + rankD[i], { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
        return grp;
      });
      TX(g, 300, 244, "d(u,v) < d(w,v)  ⇒  r(u) < r(w)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g, 300, 268, "ties broken by labeling, then NAUTY", { "font-size": 11.5, fill: C.dim });
      /* bottom: two isomorphic patches -> identical vectors */
      TX(g, 60, 320, "ISOMORPHIC PATCHES, DIFFERENT NUMBERING", { "font-size": 12, "font-weight": 800, fill: C.sub });
      var va = [7, 2, 9, 1, 5], vb = [3, 8, 1, 6, 2];
      var rowsA = [], rowsB = [];
      for (var r = 0; r < 5; r++) {
        rowsA.push(S("rect", { x: 60 + r * 40, y: 336, width: 34, height: 26, rx: 5, fill: r === 0 ? C.red : C.bg, stroke: r === 0 ? C.red : C.teal, "stroke-width": 1.5 }, g));
        TX(g, 60 + r * 40 + 17, 354, String(va[r]), { "font-size": 11, fill: r === 0 ? C.bg : C.ink, "text-anchor": "middle", "font-weight": 700 });
        rowsB.push(S("rect", { x: 60 + r * 40, y: 372, width: 34, height: 26, rx: 5, fill: r === 0 ? C.red : C.bg, stroke: r === 0 ? C.red : C.teal, "stroke-width": 1.5 }, g));
        TX(g, 60 + r * 40 + 17, 390, String(vb[r]), { "font-size": 11, fill: r === 0 ? C.bg : C.ink, "text-anchor": "middle", "font-weight": 700 });
      }
      arrowHead(272, 370, "r", C.grey, g);
      var vec = [];
      for (var v = 0; v < 5; v++) {
        vec.push(S("rect", { x: 300 + v * 40, y: 354, width: 34, height: 26, rx: 5, fill: v === 0 ? C.red : C.teal, stroke: "none" }, g));
      }
      TX(g, 300, 336, "ONE CANONICAL CHANNEL VECTOR", { "font-size": 12, "font-weight": 800, fill: C.teal });
      TX(g, 520, 372, "same bytes for every", { "font-size": 11.5, fill: C.dim });
      TX(g, 520, 390, "isomorphic patch", { "font-size": 11.5, fill: C.dim });
      return {
        update: function (t) {
          for (var i = 0; i < chips.length; i++) chips[i].setAttribute("opacity", clamp((t - 0.25) * 4 - i * 0.25, 0, 1));
          for (var r = 0; r < 5; r++) {
            rowsA[r].setAttribute("opacity", clamp((t - 0.55) * 4 - r * 0.1, 0, 1));
            rowsB[r].setAttribute("opacity", clamp((t - 0.6) * 4 - r * 0.1, 0, 1));
          }
          for (var v = 0; v < vec.length; v++) vec[v].setAttribute("opacity", clamp((t - 0.75) * 8 - v * 0.2, 0, 1));
        }
      };
    });
  /* ================= Scene 4 — channels + conv1d ================= */
  step("Step 4: Tensorize: vertex attributes (w, k, a_v) reshape to (w·k, a_v) and edge attributes (w, k, k, a_e) to (w·k², a_e) — one channel per attribute. A conv1d with field k (k² for edges) now slides over a plain vector: an ordinary CNN on graph patches.",
    "Everything after this step is off-the-shelf image-CNN machinery",
    function (g) {
      TX(g, 60, 140, "PATCHES (w = 2, k = 5)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var vcells = [];
      for (var r = 0; r < 2; r++) {
        for (var c = 0; c < 5; c++) {
          vcells.push(S("rect", { x: 60 + c * 32, y: 156 + r * 34, width: 26, height: 26, rx: 5, fill: C.bg, stroke: C.teal, "stroke-width": 1.5 }, g));
        }
      }
      var egrid = [];
      for (var er = 0; er < 5; er++) {
        for (var ec = 0; ec < 5; ec++) {
          egrid.push(S("rect", { x: 236 + ec * 11, y: 156 + er * 11, width: 9, height: 9, rx: 2, fill: C.bg, stroke: C.blue, "stroke-width": 1 }, g));
        }
      }
      TX(g, 236, 226, "edge tensor", { "font-size": 10.5, fill: C.blue });
      arrowHead(310, 190, "r", C.grey, g);
      TX(g, 330, 140, "RESHAPE → CONV1D INPUT", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var row = [];
      for (var i = 0; i < 10; i++) {
        row.push(S("rect", { x: 330 + i * 27, y: 156, width: 23, height: 26, rx: 5, fill: C.bg, stroke: C.teal, "stroke-width": 1.5 }, g));
      }
      TX(g, 330, 202, "(w·k, a_v) = (10, a_v)", { "font-size": 11.5, fill: C.teal });
      var erow = [];
      for (var j = 0; j < 50; j++) {
        erow.push(S("rect", { x: 330 + j * 7.4, y: 216, width: 6, height: 14, rx: 2, fill: C.bg, stroke: C.blue, "stroke-width": 1 }, g));
      }
      TX(g, 330, 250, "(w·k², a_e) = (50, a_e)", { "font-size": 11.5, fill: C.blue });
      var win = S("rect", { x: 330, y: 150, width: 143, height: 38, rx: 7, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      TX(g, 330, 286, "conv1d window = field k, stride 1", { "font-size": 11.5, fill: C.orange });
      var fcell = [];
      for (var f = 0; f < 6; f++) fcell.push(S("rect", { x: 330 + f * 40, y: 316, width: 32, height: 26, rx: 5, fill: C.teal, stroke: "none" }, g));
      TX(g, 330, 362, "feature map → merge → dense 128 (dropout 0.5) → softmax → class", { "font-size": 12, fill: C.sub });
      TX(g, 60, 400, "Weight sharing now works: position (root, patch slot) means the same thing in every graph of the corpus.", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      return {
        update: function (t) {
          var grow = ease(clamp(t * 3, 0, 1));
          for (var i = 0; i < vcells.length; i++) vcells[i].setAttribute("opacity", clamp(grow * 3 - i * 0.15, 0, 1));
          for (var e = 0; e < egrid.length; e++) egrid[e].setAttribute("opacity", clamp(grow * 3 - e * 0.04, 0, 1));
          for (var r = 0; r < row.length; r++) row[r].setAttribute("opacity", clamp((t - 0.3) * 4 - r * 0.12, 0, 1));
          for (var q = 0; q < erow.length; q++) erow[q].setAttribute("opacity", clamp((t - 0.35) * 4 - q * 0.03, 0, 1));
          var slot = Math.floor(clamp((t - 0.55) * 12, 0, 5));
          win.setAttribute("x", 330 + slot * 27);
          for (var f = 0; f < fcell.length; f++) fcell[f].setAttribute("opacity", f <= slot ? 1 : 0.25);
        }
      };
    });

  /* ================= Scene 5 — headline ================= */
  step("Headline: on social graphs PATCHY-SAN significantly outperforms GK and DGK on four of six datasets and ties on the rest (Table 2), while on NCI1 it reaches 78.59% in 76 s where the WL kernel needs 375 s (Table 1).",
    "Kernel-competitive accuracy at one to two orders less compute",
    function (g) {
      var head = TX(g, 60, 152, "OUTPERFORMS ON 4 OF 6 SOCIAL DATASETS", { "font-size": 17, "font-weight": 800, fill: C.teal });
      /* left: grouped bars */
      var groups = [["RE-B", [77.34, 78.04, 86.30]], ["IMDB-B", [65.87, 66.96, 71.00]]];
      var names = ["GK", "DGK", "PSCN"];
      var bars = [], vals = [];
      for (var gi = 0; gi < 2; gi++) {
        var x0 = 90 + gi * 190;
        for (var b = 0; b < 3; b++) {
          var v = groups[gi][1][b];
          var h = (v - 60) * 7.5;
          var col = b === 2 ? C.teal : C.grey;
          bars.push(S("rect", { x: x0 + b * 40, y: 440 - h, width: 30, height: h, fill: col, rx: 3 }, g));
          vals.push(S("text", { x: x0 + b * 40 + 15, y: 440 - h - 6, "font-size": 10.5, fill: b === 2 ? C.teal : C.sub, "text-anchor": "middle", "font-weight": 700 }, g));
          vals[vals.length - 1].textContent = v.toFixed(2);
          TX(g, x0 + b * 40 + 15, 458, names[b], { "font-size": 10.5, fill: b === 2 ? C.teal : C.dim, "text-anchor": "middle", "font-weight": 700 });
        }
        TX(g, x0 + 45, 186, groups[gi][0] + "  accuracy %", { "font-size": 11.5, "font-weight": 800, fill: C.sub });
      }
      S("line", { x1: 70, y1: 440, x2: 460, y2: 440, stroke: C.line, "stroke-width": 1.5 }, g);
      /* right: NCI1 runtime */
      TX(g, 520, 186, "NCI1 runtime (s)", { "font-size": 11.5, "font-weight": 800, fill: C.sub });
      var rb = [S("rect", { x: 520, y: 210, width: 76 / 375 * 280, height: 26, fill: C.teal, rx: 3 }, g),
              S("rect", { x: 520, y: 252, width: 280, height: 26, fill: C.grey, rx: 3 }, g)];
      TX(g, 520, 202, "PSCN k=10E", { "font-size": 11, fill: C.teal, "font-weight": 700 });
      TX(g, 520, 244, "WL kernel", { "font-size": 11, fill: C.sub, "font-weight": 700 });
      var t1 = TX(g, 520 + 76 / 375 * 280 + 8, 228, "76 s", { "font-size": 11.5, fill: C.teal, "font-weight": 800 });
      var t2 = TX(g, 520 + 280 + 8, 270, "375 s", { "font-size": 11.5, fill: C.sub, "font-weight": 800 });
      TX(g, 520, 316, "78.59% vs 80.22% accuracy —", { "font-size": 12, fill: C.sub });
      TX(g, 520, 336, "5× faster; 2-8× overall vs WL", { "font-size": 12, fill: C.sub });
      TX(g, 520, 372, "Sources: Table 1, Table 2, Sec. 5-6.", { "font-size": 11, fill: C.dim });
      return {
        update: function (t) {
          head.setAttribute("opacity", clamp((t - 0.8) * 5, 0, 1));
          for (var i = 0; i < bars.length; i++) {
            var p = ease(clamp((t - 0.1) * 3 - i * 0.08, 0, 1));
            var v = groups[Math.floor(i / 3)][1][i % 3];
            var h = (v - 60) * 7.5 * p;
            bars[i].setAttribute("height", Math.max(h, 0.1));
            bars[i].setAttribute("y", 440 - Math.max(h, 0.1));
            vals[i].setAttribute("opacity", p > 0.95 ? 1 : 0);
          }
          var p2 = ease(clamp((t - 0.3) * 2.5, 0, 1));
          rb[0].setAttribute("width", 76 / 375 * 280 * p2);
          rb[1].setAttribute("width", 280 * p2);
          t1.setAttribute("opacity", p2 > 0.95 ? 1 : 0);
          t2.setAttribute("opacity", p2 > 0.95 ? 1 : 0);
        }
      };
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
    TX(svg, 40, 54, "Learning CNNs for Graphs", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Niepert, Ahmed & Kutzkov — ICML 2016 — canonical graph patches for convolutions", { "font-size": 17, fill: C.sub });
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