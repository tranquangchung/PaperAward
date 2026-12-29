/* ICML 2019 "Self-Attention Graph Pooling" (Lee, Lee & Kang).
 * Graph CNNs had convolutions but no pooling layer. SAGPool scores every
 * node with ONE graph-convolution propagation (Eq 3) - so scores see both
 * features and topology - keeps the top ceil(kN) nodes (Eq 4), masks their
 * features and prunes the adjacency (Eq 5). Beats Set2Set/SortPool/DiffPool/
 * gPool on 5 benchmarks (Table 3) with a flat parameter count (Fig 3).
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/sagpool-icml2019.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
  }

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

  function stagger(els, t) {
    var e = ease(t), kk, st = 1.15 / els.length;
    for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
  }

  /* horizontal bar row helper: label left, bar, value at end. returns {set(t)} */
  function barRow(parent, x, y, wMax, row, scale, col) {
    TX(parent, x, y + 4, row.lab, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    var bar = S("rect", { x: x + 12, y: y - 11, width: 0, height: 18, rx: 3, fill: col || C.blue, opacity: 0.9 }, parent);
    var val = TX(parent, x + 20, y + 4, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return {
      set: function (t) {
        var w = row.v * scale * ease(t);
        bar.setAttribute("width", w.toFixed(1));
        val.setAttribute("x", (x + 12 + w + 8).toFixed(1));
        val.textContent = row.dis || row.v;
      }
    };
  }

  /* tiny 7-node graph used in scenes 2-3. returns draw(g, kept) -> els */
  var GPOS = [[100, 170], [190, 150], [270, 190], [120, 260], [210, 240], [280, 300], [150, 340]];
  var GEDG = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 4], [2, 5], [3, 4], [3, 6], [4, 5], [4, 6], [5, 6]];
  var GSCORE = [0.9, 0.2, 0.7, 0.4, 0.1, 0.8, 0.5];
  function drawGraph(g, keptSet) {
    var els = [], e, i;
    for (i = 0; i < GEDG.length; i++) {
      e = GEDG[i];
      var live = !keptSet || (keptSet[e[0]] && keptSet[e[1]]);
      els.push(S("line", {
        x1: GPOS[e[0]][0], y1: GPOS[e[0]][1], x2: GPOS[e[1]][0], y2: GPOS[e[1]][1],
        stroke: live ? C.sub : C.dim, "stroke-width": 1.4,
        opacity: live ? 0.9 : 0.45, "stroke-dasharray": live ? "" : "3 4"
      }, g));
    }
    for (i = 0; i < GPOS.length; i++) {
      var keep = !keptSet || keptSet[i];
      els.push(S("circle", {
        cx: GPOS[i][0], cy: GPOS[i][1], r: 11,
        fill: keep ? C.teal : "#141b23",
        stroke: keep ? C.teal : C.dim, "stroke-width": keep ? 0 : 1.6,
        opacity: keep ? 1 : 0.7, "stroke-dasharray": keep ? "" : "3 3"
      }, g));
      els.push(TX(g, GPOS[i][0], GPOS[i][1] + 4, "n" + (i + 1), {
        "font-size": 10, "text-anchor": "middle", fill: keep ? "#0e1217" : C.dim, "font-weight": 700
      }));
    }
    return els;
  }

  /* ============ scene 1 — the missing half of a graph CNN ============ */
  step("A CNN alternates convolution and pooling; the pooling layer is what shrinks representations, cuts parameters, and builds hierarchy. Graph nets got the first half (spectral and non-spectral convolutions won recommender systems, chemistry, NLP) but never the second. Topology-only coarsening ignores features; global pooling never learns intermediate graphs. The two hierarchical fixes each fail halfway: DiffPool learns a softmax assignment matrix - storage O(k|V|^2), parameters that grow with the LARGEST graph (D&D: max 5748 nodes, so a 10% cluster is 574 nodes for graphs whose average is 284) - and gPool scores nodes by a learnable projection of features alone, so topology never enters the selection. SAGPool's question: can pooling be cheap like gPool yet topology-aware like a GNN?",
    "Convolution had been generalized to graphs - pooling had not.",
    function (g) {
      var els = [];
      /* left: image CNN */
      els.push(S("rect", { x: 55, y: 118, width: 410, height: 250, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 75, 146, "image CNN - both halves exist", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var chain = ["conv", "pool", "conv", "pool", "class"];
      var bx, i;
      for (i = 0; i < chain.length; i++) {
        bx = 75 + i * 76;
        els.push(S("rect", { x: bx, y: 180, width: 62, height: 40, rx: 7, fill: "#0e1217", stroke: chain[i] === "pool" ? C.teal : C.blue, opacity: 0 }, g));
        els.push(TX(g, bx + 31, 205, chain[i], { "font-size": 13, "text-anchor": "middle", fill: chain[i] === "pool" ? C.teal : C.blue }));
        if (i < 4) els.push.apply(els, ARW(g, bx + 64, 200, bx + 74, 200, C.dim));
      }
      els.push(TX(g, 75, 258, "pooling shrinks maps, cuts parameters,", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 75, 278, "and stacks conv layers into a hierarchy -", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 75, 298, "that is WHY CNNs work with few parameters.", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 75, 340, "small maps -> big features -> fewer layers", { "font-size": 13, fill: C.dim }));
      /* right: graph nets */
      els.push(S("rect", { x: 505, y: 118, width: 415, height: 250, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 525, 146, "graph nets - second half missing", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var gchain = ["GCN", "GCN", "GCN", "???"];
      for (i = 0; i < gchain.length; i++) {
        bx = 525 + i * 96;
        var bad = gchain[i] === "???";
        els.push(S("rect", { x: bx, y: 180, width: 76, height: 40, rx: 7, fill: "#0e1217", stroke: bad ? C.red : C.blue, opacity: 0 }, g));
        els.push(TX(g, bx + 38, 205, gchain[i], { "font-size": 14, "text-anchor": "middle", "font-weight": bad ? 800 : 400, fill: bad ? C.red : C.blue }));
        if (i < 3) els.push.apply(els, ARW(g, bx + 78, 200, bx + 94, 200, C.dim));
      }
      els.push(TX(g, 525, 258, "DiffPool: dense O(k|V|^2) assignment matrix;", { "font-size": 13.5, fill: C.red }));
      els.push(TX(g, 525, 278, "parameters grow with the largest graph.", { "font-size": 13.5, fill: C.red }));
      els.push(TX(g, 525, 302, "gPool: top-rank on feature dot-products -", { "font-size": 13.5, fill: C.orange }));
      els.push(TX(g, 525, 322, "graph topology never enters the scores.", { "font-size": 13.5, fill: C.orange }));
      els.push(TX(g, 525, 350, "SAGPool: cheap like gPool, topology-aware like a GNN", { "font-size": 13.5, "font-weight": 700, fill: C.teal }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "graph nets had no pooling layer" },
        { x: 530, c: C.orange, label: "DiffPool: dense, size-dependent" },
        { x: 800, c: C.teal, label: "gPool: fast but topology-blind" }
      ]);
      return {
        update: function (t) { stagger(els, clamp(t * 1.6, 0, 1)); cnt.set(["no pooling", "O(k|V|²)", "features only"]); }
      };
    });

  /* ============ scene 2 — score every node with ONE graph convolution ============ */
  step("The layer's whole idea is Equation 3: run a graph convolution, but project to a single score column Z. Every node's grade is an activation-weighted mixture of its OWN features and its NEIGHBORS' projected features - so a node attached to informative hubs inherits a high score even if it looks plain alone. The Laplacian term D-tilde^-1/2 A-tilde D-tilde^-1/2 is not extra machinery: the GCN in the same block already computed it. And the layer's only new parameter is Theta_att, one F x 1 vector - one parameter vector against DiffPool's dense matrix.",
    "One graph convolution, projected to one score per node.",
    function (g) {
      var els = [];
      els.push(TX(g, 60, 132, "input graph (X, A)  -  7 nodes, F features each", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push.apply(els, drawGraph(g, null));
      els.push.apply(els, ARW(g, 310, 230, 360, 230, C.teal));
      els.push(TX(g, 335, 214, "1 GCN", { "font-size": 12, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 335, 252, "propagation", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      /* equation box */
      els.push(S("rect", { x: 375, y: 140, width: 545, height: 96, rx: 8, fill: "#141b23", stroke: C.teal, opacity: 0 }, g));
      els.push(TX(g, 395, 172, "Z = sigma( D-tilde^-1/2 A-tilde D-tilde^-1/2 X Theta_att )", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 395, 198, "A-tilde = A + I (self-loops)   sigma: e.g. tanh   Z: one score per node", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 395, 220, "Theta_att is F x 1 - the layer's ONLY new parameter", { "font-size": 13, fill: C.teal }));
      /* score bars */
      els.push(TX(g, 395, 268, "self-attention scores Z:", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var rows = [], i;
      for (i = 0; i < 7; i++) {
        rows.push(barRow(g, 440, 292 + i * 18, 300, { lab: "n" + (i + 1), v: GSCORE[i], dis: GSCORE[i].toFixed(1) }, 260, C.blue));
      }
      els.push(TX(g, 60, 382, "neighborhood mixing is the point:", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 60, 402, "a plain node next to good hubs scores high", { "font-size": 13, fill: C.dim }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "scores from features AND neighbors" },
        { x: 530, c: C.teal, label: "F x 1: the only new parameter" },
        { x: 800, c: C.orange, label: "Laplacian term: already computed" }
      ]);
      return {
        update: function (t) {
          stagger(els, clamp(t * 1.6, 0, 1));
          for (var k = 0; k < rows.length; k++) rows[k].set(clamp(t * 1.5 - k * 0.06, 0, 1));
          cnt.set(["X + neighbors", "F x 1", "free"]);
        }
      };
    });

  /* ============ scene 3 — top-rank, mask, prune (Equations 4-5) ============ */
  step("Selection is a discrete cut (Equation 4): top-rank returns the indices of the ceil(kN) highest scores, with pooling ratio k = 1/2 keeping ceil(7/2) = 4 of 7 nodes - n1, n6, n3, n7 here. Equation 5 then does the pooling itself: row-index X to keep the survivors, multiply their features elementwise by their scores (the mask is a soft gate - confidently-kept nodes pass stronger signals), and index the adjacency in BOTH dimensions so only survivor-to-survivor edges remain. Dropped nodes and every edge touching them vanish - the output is a genuine smaller SPARSE graph, which is why storage stays O(|V| + |E|).",
    "Grade, cut, mask, prune - the graph gets smaller, not blurrier.",
    function (g) {
      var kept = [true, false, true, false, false, true, true];
      var els = [];
      els.push(TX(g, 60, 132, "top-rank: keep ceil(kN) = 4 of 7", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push.apply(els, drawGraph(g, kept));
      els.push(TX(g, 60, 385, "dashed = dropped: features and all their edges disappear", { "font-size": 13, fill: C.dim }));
      /* right: the three operations */
      els.push(S("rect", { x: 360, y: 120, width: 560, height: 128, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 380, 150, "idx = top-rank(Z, ceil(kN)),   Z_mask = Z_idx", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 380, 172, "(Eq 4)  kept: n1 .9   n6 .8   n3 .7   n7 .5", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 380, 202, "X_out = X_idx  (x)  Z_mask", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 380, 224, "(Eq 5)  keep survivors, gate by score", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 640, 202, "A_out = A_idx,idx", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 640, 224, "(Eq 5)  only survivor-survivor edges", { "font-size": 13, fill: C.sub }));
      /* output graph mini */
      els.push(TX(g, 400, 282, "output graph - 4 nodes, 3 edges:", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var OP = [[430, 330], [560, 305], [620, 370], [480, 385]];
      var OE = [[0, 1], [1, 2], [2, 3]];
      var i, e;
      for (i = 0; i < OE.length; i++) {
        e = OE[i];
        els.push(S("line", { x1: OP[e[0]][0], y1: OP[e[0]][1], x2: OP[e[1]][0], y2: OP[e[1]][1], stroke: C.sub, "stroke-width": 1.4, opacity: 0 }, g));
      }
      var onames = ["n1", "n6", "n3", "n7"];
      for (i = 0; i < 4; i++) {
        els.push(S("circle", { cx: OP[i][0], cy: OP[i][1], r: 12, fill: C.teal, opacity: 0 }, g));
        els.push(TX(g, OP[i][0], OP[i][1] + 4, onames[i], { "font-size": 10, "text-anchor": "middle", fill: "#0e1217", "font-weight": 700 }));
      }
      els.push(TX(g, 680, 340, "next GCN block", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 680, 360, "propagates over", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 680, 380, "real edges only", { "font-size": 13, fill: C.sub }));
      els.push.apply(els, ARW(g, 640, 348, 672, 348, C.dim));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "k fixes the keep-fraction" },
        { x: 530, c: C.blue, label: "mask gates features by score" },
        { x: 800, c: C.orange, label: "O(|V|+|E|): stays sparse" }
      ]);
      return {
        update: function (t) { stagger(els, clamp(t * 1.6, 0, 1)); cnt.set(["k = 1/2", "4 of 7", "sparse"]); }
      };
    });

  /* ============ scene 4 — a real hierarchy (POOL_h, Eq 11) ============ */
  step("Stacked three times, the layer gives graph nets the CNN-style hierarchy they were missing: each [GCN + SAGPool] block halves the graph (k = 1/2) while doubling receptive-field depth, and the next block propagates over the coarser graph. For classification, Equation 11 reads out EVERY level - mean- and max-pooled node features of each level go into the MLP and the results are summed (the POOL_h variant) - so the classifier sees both the fine graph and the coarse summaries. POOL_g keeps only the final graph. Every intermediate graph stays sparse: no learned assignment matrix anywhere.",
    "Conv -> pool -> conv -> pool -> ... on graphs, at last.",
    function (g) {
      var els = [], i, j;
      /* architecture chain */
      var blocks = [48, 214, 380];
      for (i = 0; i < 3; i++) {
        els.push(S("rect", { x: blocks[i], y: 150, width: 130, height: 44, rx: 8, fill: "#0e1217", stroke: C.teal, opacity: 0 }, g));
        els.push(TX(g, blocks[i] + 65, 170, "GCN", { "font-size": 14, "text-anchor": "middle", fill: C.blue, "font-weight": 700 }));
        els.push(TX(g, blocks[i] + 65, 187, "+ SAGPool", { "font-size": 12, "text-anchor": "middle", fill: C.teal }));
        if (i < 2) els.push.apply(els, ARW(g, blocks[i] + 132, 172, blocks[i] + 180, 172, C.sub));
      }
      els.push(TX(g, 314, 218, "x 3 blocks,  k = 1/2 each", { "font-size": 13, "text-anchor": "middle", fill: C.dim }));
      els.push.apply(els, ARW(g, 512, 172, 556, 172, C.sub));
      els.push(S("rect", { x: 558, y: 150, width: 118, height: 44, rx: 8, fill: "#0e1217", stroke: C.orange, opacity: 0 }, g));
      els.push(TX(g, 617, 170, "readouts", { "font-size": 14, "text-anchor": "middle", fill: C.orange, "font-weight": 700 }));
      els.push(TX(g, 617, 187, "all 3 levels (Eq 11)", { "font-size": 11, "text-anchor": "middle", fill: C.sub }));
      els.push.apply(els, ARW(g, 678, 172, 716, 172, C.sub));
      els.push(S("rect", { x: 718, y: 150, width: 92, height: 44, rx: 8, fill: "#0e1217", stroke: C.blue, opacity: 0 }, g));
      els.push(TX(g, 764, 177, "MLP", { "font-size": 14, "text-anchor": "middle", fill: C.blue, "font-weight": 700 }));
      els.push.apply(els, ARW(g, 812, 172, 850, 172, C.sub));
      els.push(S("rect", { x: 852, y: 150, width: 64, height: 44, rx: 8, fill: "#0e1217", stroke: C.ink, opacity: 0 }, g));
      els.push(TX(g, 884, 177, "class", { "font-size": 13, "text-anchor": "middle", fill: C.ink }));
      /* shrinking graphs */
      els.push(TX(g, 70, 262, "graph size through the stack:", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var lv = [[70, 7], [270, 4], [440, 2]];
      var dots = [
        [[95, 305], [130, 298], [160, 315], [110, 335], [145, 340], [170, 345], [125, 315]],
        [[295, 305], [330, 300], [305, 335], [340, 330]],
        [[462, 308], [492, 330]]
      ];
      for (i = 0; i < 3; i++) {
        els.push(S("rect", { x: lv[i][0], y: 285, width: 120, height: 75, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        for (j = 0; j < dots[i].length; j++) {
          els.push(S("circle", { cx: dots[i][j][0], cy: dots[i][j][1], r: 7, fill: C.teal, opacity: 0 }, g));
        }
        els.push(TX(g, lv[i][0] + 60, 378, lv[i][1] + " nodes", { "font-size": 13, "text-anchor": "middle", fill: C.sub }));
        if (i < 2) els.push.apply(els, ARW(g, lv[i][0] + 124, 322, lv[i + 1][0] - 6, 322, C.dim));
      }
      /* right notes */
      els.push(TX(g, 610, 262, "POOL_h: sum of per-level MLP readouts", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 610, 284, "POOL_g: only the final pooled graph", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 610, 306, "every intermediate graph stays sparse", { "font-size": 13.5, fill: C.teal }));
      els.push(TX(g, 610, 328, "no assignment matrices anywhere", { "font-size": 13.5, fill: C.teal }));
      els.push(TX(g, 70, 405, "Eq 11:  Y = sum over levels of MLP( mean(X_l) || max(X_l) )", { "font-size": 13.5, "font-weight": 700, fill: C.ink }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "blocks: depth grows as graphs shrink" },
        { x: 530, c: C.orange, label: "k = 1/2: 7 -> 4 -> 2 nodes" },
        { x: 800, c: C.blue, label: "Eq 11: every level feeds the classifier" }
      ]);
      return {
        update: function (t) { stagger(els, clamp(t * 1.6, 0, 1)); cnt.set(["x 3", "7 -> 4 -> 2", "Eq 11"]); }
      };
    });

  /* ============ scene 5 — parameters stay flat (Fig 3) ============ */
  step("Figure 3 is the cost argument. DiffPool's learned assignment is a dense k x |V| matrix per node, so its parameter count grows linearly with the LARGEST graph in the dataset: at k = 0.8 on D&D (max 5748 nodes) it needs ~1.65M parameters just for pooling, and the paper hits out-of-memory above ratio 0.5. But graph datasets are wildly uneven - D&D graphs average 284 nodes with a minimum of 30 - so tiny graphs pay the huge-graph budget. SAGPool and gPool add no dense parameters at all: the line is flat near 0.1M no matter the graph size, because scoring is one F x 1 vector and the kept graph is stored sparsely.",
    "DiffPool: parameters scale with the largest graph. SAGPool: flat.",
    function (g) {
      var els = [], i;
      function PX(n) { return 80 + (n - 1000) / 5000 * 440; }
      function PY(m) { return 380 - m / 1.7 * 250; }
      /* axes + gridlines */
      els.push(S("line", { x1: 80, y1: 130, x2: 80, y2: 380, stroke: C.dim, "stroke-width": 1.2, opacity: 0 }, g));
      els.push(S("line", { x1: 80, y1: 380, x2: 525, y2: 380, stroke: C.dim, "stroke-width": 1.2, opacity: 0 }, g));
      var yt = [0, 0.5, 1.0, 1.5];
      for (i = 0; i < yt.length; i++) {
        els.push(S("line", { x1: 80, y1: PY(yt[i]), x2: 520, y2: PY(yt[i]), stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, 72, PY(yt[i]) + 4, yt[i].toFixed(1), { "font-size": 11, "text-anchor": "end", fill: C.dim }));
      }
      for (i = 0; i <= 5; i++) {
        els.push(TX(g, PX(1000 + i * 1000), 398, (1000 + i * 1000) / 1000 + "k", { "font-size": 11, "text-anchor": "middle", fill: C.dim }));
      }
      els.push(TX(g, 300, 418, "nodes per graph", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, 30, 255, "pooling params (M)", { "font-size": 12, fill: C.dim, transform: "rotate(-90 30 255)", "text-anchor": "middle" }));
      /* lines: one per series, grown left->right in update() */
      var series = [
        { c: C.teal, w: 2.6, a: 0.1, b: 0.1 },
        { c: C.dim, w: 1.6, a: 0.18, b: 0.32 },
        { c: C.sub, w: 1.6, a: 0.22, b: 0.62 },
        { c: C.blue, w: 1.6, a: 0.30, b: 1.05 },
        { c: C.red, w: 1.8, a: 0.40, b: 1.65 }
      ];
      var lines = [];
      for (i = 0; i < series.length; i++) {
        var ln = S("line", {
          x1: PX(1000), y1: PY(series[i].a), x2: PX(1000), y2: PY(series[i].a),
          stroke: series[i].c, "stroke-width": series[i].w, opacity: 0
        }, g);
        lines.push(ln);
        els.push(ln);
      }
      /* legend */
      var leg = [[C.teal, "SAGPool / gPool - flat ~0.1M"], [C.red, "DiffPool k = 0.8 -> 1.65M"], [C.blue, "k = 0.6"], [C.sub, "k = 0.4"], [C.dim, "k = 0.2"]];
      for (i = 0; i < leg.length; i++) {
        els.push(S("line", { x1: 575, y1: 152 + i * 22, x2: 601, y2: 152 + i * 22, stroke: leg[i][0], "stroke-width": 2.4, opacity: 0 }, g));
        els.push(TX(g, 609, 156 + i * 22, leg[i][1], { "font-size": 12.5, fill: C.sub }));
      }
      els.push(TX(g, 575, 292, "DiffPool storage: O(k|V|^2) per graph", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 575, 312, "D&D: max 5748, min 30, avg 284 nodes", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 575, 332, "10% cluster = 574 nodes even for tiny graphs", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 575, 356, "OOM above ratio 0.5 on D&D", { "font-size": 13, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 575, 380, "SAGPool adds ONE F x 1 vector per layer", { "font-size": 13, "font-weight": 700, fill: C.teal }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "DiffPool k=0.8 at 6000 nodes" },
        { x: 530, c: C.teal, label: "SAGPool: flat, any graph size" },
        { x: 800, c: C.orange, label: "1 F x 1 vector per layer" }
      ]);
      return {
        update: function (t) {
          var e = ease(clamp(t * 1.4, 0, 1));
          stagger(els, clamp(t * 1.6, 0, 1));
          for (var s = 0; s < lines.length; s++) {
            var sp = series[s];
            lines[s].setAttribute("x2", (PX(1000) + (PX(6000) - PX(1000)) * e).toFixed(1));
            lines[s].setAttribute("y2", (PY(sp.a) + (PY(sp.b) - PY(sp.a)) * e).toFixed(1));
          }
          cnt.set(["1.65M", "0.1M", "F x 1"]);
        }
      };
    });

  /* ============ scene 6 — headline results (Table 3) ============ */
  step("Table 3: SAGPool wins on ALL five datasets, averaged over 20 seeds x 10-fold splits (200 runs per cell). Hierarchical SAGPool_h tops D&D at 76.45 and PROTEINS at 71.86, beating every global baseline (Set2Set, SortPool) and every hierarchical one (DiffPool, gPool); the gap over DiffPool on D&D is nearly 10 points while DiffPool's cost explodes. The ablations (Table 4) confirm the recipe generalizes: any convolution works (Chebyshev, SAGE, GAT all within a point), node-feature augmentation and serial two-layer blocks push D&D to 77.07.",
    "One pooling layer, five benchmarks, first place.",
    function (g) {
      var els = [], i;
      els.push(TX(g, 55, 140, "D&D  -  test accuracy (%)", { "font-size": 14.5, "font-weight": 700, fill: C.ink }));
      var L = [
        { lab: "SAGPool_h", v: 76.45, dis: "76.45", c: C.teal },
        { lab: "gPool_h", v: 75.01, dis: "75.01", c: C.blue },
        { lab: "SortPool_g", v: 72.53, dis: "72.53", c: C.dim },
        { lab: "Set2Set_g", v: 71.27, dis: "71.27", c: C.dim },
        { lab: "DiffPool_h", v: 66.95, dis: "66.95", c: C.red }
      ];
      var Lr = [];
      for (i = 0; i < L.length; i++) Lr.push(barRow(g, 165, 172 + i * 34, 300, L[i], 2.6, L[i].c));
      els.push(TX(g, 545, 140, "PROTEINS  -  test accuracy (%)", { "font-size": 14.5, "font-weight": 700, fill: C.ink }));
      var R = [
        { lab: "SAGPool_h", v: 71.86, dis: "71.86", c: C.teal },
        { lab: "gPool_h", v: 71.10, dis: "71.10", c: C.blue },
        { lab: "SAGPool_g", v: 70.04, dis: "70.04", c: C.teal },
        { lab: "DiffPool_h", v: 68.20, dis: "68.20", c: C.red },
        { lab: "SortPool_g", v: 66.72, dis: "66.72", c: C.dim }
      ];
      var Rr = [];
      for (i = 0; i < R.length; i++) Rr.push(barRow(g, 655, 172 + i * 34, 300, R[i], 2.6, R[i].c));
      els.push(TX(g, 55, 372, "20 seeds x 10-fold = 200 runs per cell; SAGPool best on all 5 datasets (Table 3)", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 55, 394, "ablations (Table 4): augmentation variant reaches 77.07 on D&D", { "font-size": 13, fill: C.dim }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "D&D best: SAGPool_h" },
        { x: 530, c: C.teal, label: "PROTEINS best: SAGPool_h" },
        { x: 800, c: C.orange, label: "datasets won: SAGPool sweep" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < Lr.length; k++) Lr[k].set(clamp(e * 1.3 - k * 0.05, 0, 1));
          for (var m = 0; m < Rr.length; m++) Rr[m].set(clamp(e * 1.3 - m * 0.05, 0, 1));
          stagger(els, clamp(t * 1.6, 0, 1));
          cnt.set(["76.45", "71.86", "5 / 5"]);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "12px";
    root.style.padding = "10px 10px 8px";
    root.style.boxShadow = "0 2px 18px rgba(0,0,0,0.45)";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 24, 54, "SAGPool: Self-Attention Graph Pooling", {
      "font-size": 30, "font-weight": 800, fill: C.ink
    });
    TX(svg, 24, 84, "Lee, Lee & Kang (ICML 2019) - score nodes with one graph convolution, keep the top k fraction, prune the rest", {
      "font-size": 15, fill: C.sub
    });
    S("line", { x1: 24, y1: 496, x2: 936, y2: 496, stroke: C.line }, svg);
    var capTx = null, indTx = null, btnPrev, btnPause, btnNext;
    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var ft = TX(g, 24, 522, st.footer, { "font-size": 14.5, fill: C.dim });
      var scene = st.build(g);
      return { g: g, scene: scene, st: st, ft: ft };
    });
    var DUR = 2600, HOLD = 500;
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    function mkBtn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      return b;
    }
    btnPrev = mkBtn("Prev"); btnPause = mkBtn("Pause"); btnNext = mkBtn("Next");
    capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13.5px;line-height:1.4;";
    indTx = document.createElement("span");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(btnPrev); bar.appendChild(btnPause); bar.appendChild(btnNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);
    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].scene.update(clamp(state.t, 0, 1));
      scenes[state.idx].ft.setAttribute("opacity", 1);
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      btnPause.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }
    btnPrev.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnNext.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnPause.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };
    state.raf = requestAnimationFrame(tick);
    render();
    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();