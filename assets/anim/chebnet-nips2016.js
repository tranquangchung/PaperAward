/* chebnet-nips2016.js — animation for "Convolutional Neural Networks on Graphs
   with Fast Localized Spectral Filtering" — Defferrard, Bresson, Vandergheynst — NIPS 2016.
   5 scenes: grids vs graphs -> O(n^2) spectral filter -> Chebyshev recurrence &
   K-localization -> Graclus coarsening + tree pooling -> headline results. */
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

  /* ================= Scene 1 — grids vs graphs ================= */
  step("Step 1: On a grid, convolution means sliding one small kernel over a regular lattice - every position is a shift of every other, and that translation symmetry is what makes weights shareable. A graph has no lattice and no shifts: vertices sit wherever the data puts them, with arbitrary degrees. The first spectral CNNs answered by changing the domain of the filter: decompose the signal into the eigenvectors of the graph Laplacian - its Fourier modes - and multiply there. That works, but it carries a heavy price, which is where this paper comes in.",
    "Convolution needs a grid; graphs have neither lattice nor translation",
    function (g) {
      TX(g, 60, 132, "ON A GRID", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* 6x6 grid */
      var gx = 70, gy = 152, cs = 26;
      for (var i = 0; i <= 6; i++) {
        S("line", { x1: gx, y1: gy + i * cs, x2: gx + 6 * cs, y2: gy + i * cs, stroke: C.line, "stroke-width": 1 }, g);
        S("line", { x1: gx + i * cs, y1: gy, x2: gx + i * cs, y2: gy + 6 * cs, stroke: C.line, "stroke-width": 1 }, g);
      }
      /* kernel at cell (1,1) and ghost at (3,2) */
      S("rect", { x: gx + cs, y: gy + cs, width: 3 * cs, height: 3 * cs, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal, "stroke-width": 1.6, rx: 2 }, g);
      S("rect", { x: gx + 3 * cs, y: gy + 2 * cs, width: 3 * cs, height: 3 * cs, fill: "none", stroke: C.dim, "stroke-width": 1.2, "stroke-dasharray": "4 3", rx: 2 }, g);
      arrowHead(gx + 4.2 * cs, gy + 2.2 * cs, "r", C.teal, g);
      S("line", { x1: gx + 2.6 * cs, y1: gy + 2.2 * cs, x2: gx + 4.05 * cs, y2: gy + 2.2 * cs, stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 60, 350, "kernel slides; every cell is a", { "font-size": 11.5, fill: C.sub });
      TX(g, 60, 366, "translation of every other", { "font-size": 11.5, fill: C.sub });
      TX(g, 60, 382, "-> weights are shared", { "font-size": 11.5, fill: C.teal });
      /* right: graph */
      TX(g, 520, 132, "ON A GRAPH", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var P = [[580, 170], [665, 148], [750, 175], [835, 152], [620, 240], [710, 258], [800, 240], [680, 330]];
      var E = [[0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 5], [3, 6], [4, 5], [5, 6], [4, 7], [5, 7], [7, 6]];
      E.forEach(function (e) {
        S("line", { x1: P[e[0]][0], y1: P[e[0]][1], x2: P[e[1]][0], y2: P[e[1]][1], stroke: C.grey, "stroke-width": 1.6 }, g);
      });
      P.forEach(function (p, idx) {
        S("circle", { cx: p[0], cy: p[1], r: 7.5, fill: idx === 5 ? C.orange : C.blue, stroke: C.bg, "stroke-width": 1.5 }, g);
      });
      TX(g, 520, 350, "arbitrary positions, arbitrary degrees -", { "font-size": 11.5, fill: C.sub });
      TX(g, 520, 366, "no lattice, no shift operator", { "font-size": 11.5, fill: C.sub });
      TX(g, 520, 382, "-> convolution undefined", { "font-size": 11.5, fill: C.red });
      strip(g, 424, "First fix (Bruna et al.): filter in the graph Fourier basis - the Laplacian's eigenvectors. Price: see next scene.", C.orange);
    });

  /* ================= Scene 2 — spectral filter, O(n^2) ================= */
  step("Step 2: The spectral definition of convolution: rotate the signal into the Laplacian eigenbasis with x_hat = U transpose x, multiply element-wise by the filter g(Lambda), rotate back. Any filter diagonal in this basis is a convolution, so designing one means choosing a function of Lambda. The first CNN took the freest choice - one coefficient per frequency, theta in R to the n - and paid for it twice: the dense n by n basis U must be eigen-decomposed once and stored, and every single forward and backward pass multiplies by it, O(n squared). Worse, nothing in this picture ties the kernel to a neighborhood: the filter can reach the whole graph, so 'localized' was never a guarantee.",
    "A free filter diagonal in the Fourier basis costs O(n squared) per pass",
    function (g) {
      TX(g, 60, 132, "SPECTRAL CONVOLUTION  (Eq. 1)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var boxes = [[50, "x"], [165, "Uᵀ x"], [300, "g(Λ) ·"], [430, "U ·"], [555, "y"]];
      boxes.forEach(function (b, i) {
        var wide = b[1].length > 2;
        S("rect", { x: b[0], y: 160, width: wide ? 100 : 70, height: 48, fill: i === 2 ? "#12241f" : "#1a222c", rx: 4, stroke: i === 2 ? C.teal : C.line }, g);
        TX(g, b[0] + (wide ? 50 : 35), 189, b[1], { "font-size": 14, "font-weight": 700, fill: i === 2 ? C.teal : C.ink, "text-anchor": "middle" });
        if (i < 4) {
          var x1 = b[0] + (wide ? 100 : 70), x2 = boxes[i + 1][0];
          S("line", { x1: x1 + 2, y1: 184, x2: x2 - 6, y2: 184, stroke: C.sub, "stroke-width": 1.5 }, g);
          arrowHead(x2 - 4, 184, "r", C.sub, g);
        }
      });
      /* dense matrix icons under U^T and U */
      [[165, "Uᵀ"], [430, "U"]].forEach(function (m) {
        var mx = m[0] + 22;
        for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
          S("rect", { x: mx + c * 9, y: 226 + r * 9, width: 8, height: 8, fill: C.red, "fill-opacity": 0.5, stroke: C.bg, "stroke-width": 0.5 }, g);
        }
        TX(g, mx + 18, 276, m[1] + " dense  n×n", { "font-size": 10.5, fill: C.red, "text-anchor": "middle" });
      });
      TX(g, 50, 306, "eigen-decomposition once, stored, and", { "font-size": 11.5, fill: C.sub });
      TX(g, 50, 322, "multiplied every pass:  O(n²)", { "font-size": 12.5, "font-weight": 700, fill: C.red });
      /* right card: free filter */
      S("rect", { x: 640, y: 140, width: 280, height: 190, fill: "#1a222c", rx: 6, stroke: C.line }, g);
      TX(g, 660, 168, "THE FREE FILTER  (Eq. 2)", { "font-size": 12, "font-weight": 800, fill: C.sub });
      TX(g, 660, 196, "g(Λ) = diag(θ),   θ ∈ ℝⁿ", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 660, 226, "• one coefficient per frequency: n params", { "font-size": 11.5, fill: C.sub });
      TX(g, 660, 246, "• grows with the graph size", { "font-size": 11.5, fill: C.sub });
      TX(g, 660, 266, "• kernel spreads over ALL vertices", { "font-size": 11.5, fill: C.red });
      TX(g, 660, 286, "• localization: never guaranteed", { "font-size": 11.5, fill: C.red });
      TX(g, 660, 312, "vs. what a CNN kernel gives you:", { "font-size": 11, fill: C.dim });
      S("rect", { x: 640, y: 352, width: 280, height: 40, fill: "#12241f", rx: 5, stroke: C.teal, "stroke-opacity": 0.5 }, g);
      TX(g, 780, 377, "small kernel · small support", { "font-size": 11.5, "font-weight": 600, fill: C.teal, "text-anchor": "middle" });
      strip(g, 424, "Diagonal filters are convolutions - but this one is dense, global and unbounded.", C.red);
    });
  /* ================= Scene 3 — Chebyshev recurrence, K hops ================= */
  step("Step 3: The fix is algebra, not approximation. Rescale the Laplacian so its spectrum lies in [-1, 1], and expand the filter in Chebyshev polynomials: g = sum over k of theta_k T_k(L_tilde). Chebyshev polynomials obey a two-term recurrence, so applied to a signal they need only x_bar_0 = x, x_bar_1 = L_tilde x, then x_bar_k = 2 L_tilde x_bar_{k-1} - x_bar_{k-2}: one sparse matrix-vector product per order, K in total, O(K|E|) - linear in the edges. The same buffers serve both backpropagation gradients. And the support is now a theorem: a degree-(K-1) polynomial of L is exactly zero beyond K hops, so the kernel lives in a K-hop ball - the left panel, with K = 2 on a path graph.",
    "K sparse mat-vecs give a filter that provably cannot see beyond K hops",
    function (g) {
      TX(g, 60, 132, "K-LOCALIZATION, K = 2", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* path graph of 5 */
      var P = [[110, 250], [210, 210], [310, 250], [410, 210], [480, 260]];
      for (var i = 0; i < 4; i++) {
        S("line", { x1: P[i][0], y1: P[i][1], x2: P[i + 1][0], y2: P[i + 1][1], stroke: i < 3 ? C.teal : C.grey, "stroke-width": i < 3 ? 2.2 : 1.6, "stroke-opacity": i < 3 ? 0.9 : 0.6 }, g);
      }
      P.forEach(function (p, idx) {
        var inBall = idx <= 2;
        S("circle", { cx: p[0], cy: p[1], r: 9, fill: idx === 0 ? C.orange : (inBall ? C.teal : C.grey), stroke: C.bg, "stroke-width": 1.5 }, g);
        TX(g, p[0], p[1] + 4, String(idx + 1), { "font-size": 10, "font-weight": 700, fill: C.bg, "text-anchor": "middle" });
      });
      /* hop arcs */
      S("path", { d: "M 110 232 Q 210 160 310 232", stroke: C.teal, "stroke-width": 1.2, fill: "none", "stroke-dasharray": "4 3" }, g);
      TX(g, 330, 224, "1 hop", { "font-size": 10.5, fill: C.teal });
      S("path", { d: "M 110 226 Q 260 120 410 196", stroke: C.blue, "stroke-width": 1.2, fill: "none", "stroke-dasharray": "4 3" }, g);
      TX(g, 424, 182, "2 hops", { "font-size": 10.5, fill: C.blue });
      TX(g, 60, 320, "vertex 1 (orange) reads only vertices 1-3:", { "font-size": 11.5, fill: C.sub });
      TX(g, 60, 338, "(Lᴷ)ᵢⱼ = 0 whenever d(i, j) > K  — a theorem, not a trick", { "font-size": 12, "font-weight": 700, fill: C.teal });
      TX(g, 440, 300, "out of reach", { "font-size": 10.5, fill: C.dim });
      /* right: recurrence pipeline */
      TX(g, 560, 132, "CHEBYSHEV RECURRENCE  (Eq. 4)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var labels = ["x̄₀ = x", "x̄₁ = L̃ x̄₀", "x̄₂ = 2 L̃ x̄₁ − x̄₀", "⋮", "x̄_K−1"];
      for (var r = 0; r < 5; r++) {
        S("rect", { x: 560, y: 150 + r * 44, width: 200, height: 34, fill: r === 2 ? "#12241f" : "#1a222c", rx: 4, stroke: r === 2 ? C.teal : C.line }, g);
        TX(g, 660, 172 + r * 44, labels[r], { "font-size": 13, "font-weight": 700, fill: r === 2 ? C.teal : C.ink, "text-anchor": "middle" });
        if (r < 4) { S("line", { x1: 660, y1: 184 + r * 44, x2: 660, y2: 188 + r * 44, stroke: C.sub, "stroke-width": 1.4 }, g); arrowHead(660, 190 + r * 44, "d", C.sub, g); }
      }
      S("rect", { x: 790, y: 150, width: 130, height: 214, fill: "#12241f", rx: 6, stroke: C.teal, "stroke-opacity": 0.5 }, g);
      TX(g, 855, 200, "y =", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 855, 226, "Σ θₖ x̄ₖ", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 855, 262, "θ ∈ ℝᴷ", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 855, 286, "the only", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(g, 855, 302, "learned params", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(g, 855, 336, "1 sparse mat-vec", { "font-size": 11, "font-weight": 600, fill: C.teal, "text-anchor": "middle" });
      TX(g, 855, 352, "per order  →  O(K|E|)", { "font-size": 11, "font-weight": 600, fill: C.teal, "text-anchor": "middle" });
      strip(g, 424, "No eigenvectors. No Fourier basis. K passes over the edges - reused for the gradients.", C.teal);
    });

  /* ================= Scene 4 — Graclus coarsening + pooling ================= */
  step("Step 4: Depth needs pooling, and pooling needs neighborhoods of similar vertices - which graph clustering supplies. Graclus runs greedily: pick an unmarked vertex, pair it with the unmarked neighbor maximizing W_ij (1/d_i + 1/d_j) - a normalized-cut objective - and sum their weights; each pass roughly halves the node count, building a hierarchy G0, G1, G2. Singleton leftovers are paired with fake, disconnected vertices so every node has exactly two children: the coarsening history is a balanced binary tree. Order vertices so node k's children sit at 2k and 2k+1, and matched values become adjacent in memory - pooling is then a plain 1D max over contiguous blocks, no match table, no gather, GPU-friendly.",
    "Coarsen with Graclus, pad singletons into a binary tree, then pool like a 1D signal",
    function (g) {
      TX(g, 60, 132, "COARSENING  (Graclus)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var levels = [
        { y: 160, n: 8, lab: "G₀  (n₀ = 8 real + 4 fake)", fake: [8, 9, 10, 11], single: [2, 5] },
        { y: 260, n: 5, lab: "G₁  (n₁ = 5 + 1 fake)", fake: [5], single: [1] },
        { y: 360, n: 3, lab: "G₂  (n₂ = 3)" }
      ];
      levels.forEach(function (L, li) {
        TX(g, 60, L.y - 12, L.lab, { "font-size": 11, fill: C.sub });
        for (var i = 0; i < L.n + (L.fake ? L.fake.length : 0); i++) {
          var isFake = L.fake && L.fake.indexOf(i) >= 0;
          var isSingle = L.single && L.single.indexOf(i) >= 0;
          var x = 70 + i * 36;
          S("circle", { cx: x, cy: L.y + 14, r: 9, fill: isFake ? C.blue : (isSingle ? C.orange : C.grey), stroke: C.bg, "stroke-width": 1.5 }, g);
        }
        if (li < 2) {
          S("line", { x1: 240, y1: L.y + 30, x2: 240, y2: L.y + 66, stroke: C.sub, "stroke-width": 1.4 }, g);
          arrowHead(240, L.y + 70, "d", C.sub, g);
          TX(g, 256, L.y + 54, "Graclus: pair best neighbor,  Wᵢⱼ(1/dᵢ + 1/dⱼ)", { "font-size": 10.5, fill: C.sub });
        }
      });
      TX(g, 60, 420, "orange = singletons,  blue = fake neutral nodes", { "font-size": 10.5, fill: C.dim });
      /* right: tree + 1D pooling */
      TX(g, 560, 132, "TREE ORDER  →  1D POOLING", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var tree = [[700, 160], [640, 210], [760, 210], [610, 260], [670, 260], [730, 260], [790, 260]];
      var te = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
      te.forEach(function (e) {
        S("line", { x1: tree[e[0]][0], y1: tree[e[0]][1] + 8, x2: tree[e[1]][0], y2: tree[e[1]][1] - 8, stroke: C.grey, "stroke-width": 1.5 }, g);
      });
      tree.forEach(function (p, i) {
        S("circle", { cx: p[0], cy: p[1], r: 8, fill: i === 0 ? C.teal : C.grey, stroke: C.bg, "stroke-width": 1.5 }, g);
      });
      TX(g, 560, 190, "node k has", { "font-size": 10.5, fill: C.sub });
      TX(g, 560, 204, "children 2k, 2k+1", { "font-size": 10.5, fill: C.sub });
      /* pooling bars */
      var vals = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8];
      vals.forEach(function (v, i) {
        var h = 8 + v * 3.2;
        S("rect", { x: 560 + i * 28, y: 380 - h, width: 20, height: h, fill: i < 2 ? C.teal : (i > 9 ? C.blue : C.grey), "fill-opacity": 0.85, rx: 2 }, g);
      });
      TX(g, 560, 400, "z = [max(x₀,x₁),  max(x₄,x₅,x₆),  max(x₈,x₉,x₁₀)]  ∈ ℝ³", { "font-size": 11.5, "font-weight": 600, fill: C.ink });
      TX(g, 560, 420, "x₂, x₃, x₇, x₁₁ (fakes) are neutral and drop out of the max", { "font-size": 10.5, fill: C.dim });
      strip(g, 444, "Fake nodes pad singletons so the tree stays balanced; pooling becomes contiguous-memory ops.", C.sub);
    });

  /* ================= Scene 5 — headline results ================= */
  step("Step 5: The scoreboard. On the deep MNIST graph CNN, Chebyshev beats the spline basis and the free filter - 99.14 versus 97.15 versus 96.28 percent - and Figure 4 shows faster validation convergence (curve values read from the figure, not stated in the text). The classical grid CNN gets 99.33, so the transported convolution loses 0.19 points. Cost scales as claimed: on 20NEWS, mini-batch time grows linearly with the word count for Chebyshev while the basis methods curve upward together. On GPU the graph layer takes 200 ms per batch of 100 with an 8x speedup. And the ablations warn: swap the structured graph for a random one and the deep CNN falls to 95.39 - on graphs, the input graph is the hyperparameter that matters most.",
    "Chebyshev 99.14% vs Spline 97.15% vs grid CNN 99.33% - at linear cost",
    function (g) {
      TX(g, 60, 132, "MNIST DEEP CNN, TEST ACCURACY  (Table 3)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var rows = [["Chebyshev", 99.14, C.teal], ["Spline basis", 97.15, C.blue], ["Non-Param", 96.28, C.red], ["Grid CNN (ref.)", 99.33, C.grey]];
      rows.forEach(function (r, i) {
        var y = 160 + i * 52;
        TX(g, 60, y + 16, r[0], { "font-size": 12, fill: C.ink });
        var w = (r[1] - 95.5) / (99.6 - 95.5) * 330;
        S("rect", { x: 210, y: y, width: w, height: 24, fill: r[2], "fill-opacity": i === 3 ? 0.55 : 0.9, rx: 3 }, g);
        TX(g, 210 + w + 10, y + 17, r[1].toFixed(2) + "%", { "font-size": 12.5, "font-weight": 700, fill: i === 0 ? C.teal : C.sub });
      });
      TX(g, 60, 380, "Chebyshev also converges faster (Fig. 4): ~90% val. acc. within 200 of 2000 iterations", { "font-size": 11, fill: C.dim });
      /* right: timing curves */
      TX(g, 560, 132, "TIME PER MINI-BATCH vs GRAPH SIZE  (Fig. 3)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var ox = 600, oy = 350, wdt = 300, hgt = 170;
      S("line", { x1: ox, y1: oy, x2: ox + wdt, y2: oy, stroke: C.dim, "stroke-width": 1.2 }, g);
      S("line", { x1: ox, y1: oy, x2: ox, y2: oy - hgt, stroke: C.dim, "stroke-width": 1.2 }, g);
      TX(g, ox + wdt, oy + 18, "n: words 2000 → 12000", { "font-size": 10, fill: C.dim, "text-anchor": "end" });
      TX(g, ox - 8, oy - hgt + 4, "time", { "font-size": 10, fill: C.dim, "text-anchor": "end" });
      /* quadratic red dashed */
      var q = "M " + ox + " " + oy;
      for (var t = 0; t <= 1.001; t += 0.05) {
        q += " L " + (ox + t * wdt) + " " + (oy - 8 - t * t * (hgt - 24));
      }
      S("path", { d: q, stroke: C.red, "stroke-width": 2, fill: "none", "stroke-dasharray": "6 4" }, g);
      /* linear teal */
      S("line", { x1: ox, y1: oy - 8, x2: ox + wdt, y2: oy - 8 - (hgt - 24) * 0.34, stroke: C.teal, "stroke-width": 2.4 }, g);
      TX(g, ox + wdt - 6, oy - 66, "Chebyshev: O(K|E|) linear", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
      TX(g, ox + wdt - 6, oy - hgt + 16, "Spline / Non-Param: O(n²)", { "font-size": 11, "font-weight": 700, fill: C.red, "text-anchor": "end" });
      strip(g, 424, "99.14% vs 99.33% for the grid CNN - but linear cost, and 8.00x GPU speedup (Table 4).", C.teal);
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
    TX(svg, 40, 54, "Graph Convolutions, K Hops at a Time", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Defferrard, Bresson, Vandergheynst — NIPS 2016 — Chebyshev filters on graphs", { "font-size": 17, fill: C.sub });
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