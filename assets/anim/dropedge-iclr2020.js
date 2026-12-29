/* dropedge-iclr2020.js — animation for "DropEdge: Towards Deep Graph Convolutional Networks on Node Classification"
   Rong, Huang, Xu, Huang — ICLR 2020 (arXiv 1907.10903)
   5 scenes: two failure modes -> the method (drop pV edges) -> subspace theory
   -> over-smoothing diagnostic -> headline results. Engine from perceptual-losses. */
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

  /* ================= Scene 1 — two failure modes ================= */
  step("Step 1: Deep GCNs fail in two opposite ways. Shallow GCN-4 over-fits: training loss falls to ~0.15 while validation climbs to ~0.7. Deep GCN-8 over-smooths: training never gets below ~1.8 — every layer averages its neighbors so many times that all nodes' features collapse toward one smooth signal.",
    "Two failure modes, one shared root: propagation over a FIXED graph",
    function (g) {
      TX(g, 40, 124, "Deep GCNs fail in TWO opposite ways", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* left card: over-fitting */
      S("rect", { x: 46, y: 148, width: 400, height: 250, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 62, 178, "GCN-4  ·  OVER-FITTING", { "font-size": 14, "font-weight": 800, fill: C.orange });
      var x0 = 80, y0 = 372, w = 330, h = 160;
      S("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: C.dim, "stroke-width": 1.5 }, g);
      var pT = "", pV = "";
      for (var i = 0; i <= 50; i++) {
        var x = x0 + i * (w / 50);
        pT += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + (y0 - h * 0.12 - h * 0.8 * Math.exp(-i / 9)).toFixed(1);
        pV += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + (y0 - h * 0.18 - h * 0.42 * (1 - Math.exp(-i / 7)) + h * 0.28 * (i / 50)).toFixed(1);
      }
      S("path", { d: pT, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      S("path", { d: pV, fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "6 4" }, g);
      TX(g, x0 + w - 70, y0 - h * 0.82, "train ↓ 0.15", { "font-size": 12, fill: C.orange, "font-weight": 700 });
      TX(g, x0 + 150, y0 - 32, "validation ↑ 0.7", { "font-size": 12, fill: C.red, "font-weight": 700 });
      TX(g, x0, y0 + 22, "epochs", { "font-size": 11, fill: C.dim });
      /* right card: over-smoothing */
      S("rect", { x: 470, y: 148, width: 444, height: 250, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 486, 178, "GCN-8  ·  OVER-SMOOTHING", { "font-size": 14, "font-weight": 800, fill: C.blue });
      var x1 = 504, y1 = 372, w1 = 370, h1 = 160;
      S("line", { x1: x1, y1: y1, x2: x1 + w1, y2: y1, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: x1, y1: y1, x2: x1, y2: y1 - h1, stroke: C.dim, "stroke-width": 1.5 }, g);
      var pS = "M" + x1 + " " + (y1 - h1 * 0.96);
      for (var j = 1; j <= 50; j++) pS += " L" + (x1 + j * (w1 / 50)).toFixed(1) + " " + (y1 - h1 * 0.96 + j * 0.16).toFixed(1);
      S("path", { d: pS, fill: "none", stroke: C.blue, "stroke-width": 2.5, "stroke-dasharray": "6 4" }, g);
      TX(g, x1 + 60, y1 - h1 * 0.96 + 46, "stuck at ~1.8 — cannot train", { "font-size": 12, fill: C.blue, "font-weight": 700 });
      TX(g, x1, y1 + 22, "epochs", { "font-size": 11, fill: C.dim });
      TX(g, 486, 300, "each layer averages neighbors again and again:", { "font-size": 12.5, fill: C.sub });
      TX(g, 486, 320, "all nodes end up with the SAME smooth signal", { "font-size": 12.5, fill: C.sub });
      /* bottom strip */
      TX(g, 40, 448, "Both problems come from propagating over the SAME fixed graph A at every step.", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
      TX(g, 40, 472, "DropEdge: give every training step a FRESH random graph (Fig. 1).", { "font-size": 14.5, fill: C.teal, "font-weight": 700 });
    });

  /* ================= Scene 2 — the method ================= */
  step("Step 2: The whole method: at every training step, sample A′ — a uniformly random subset of pV edges — and propagate over A_drop = A − A′, re-normalized as usual (Eq. 2). Expectation is a global rescale that normalization removes, so it is an unbiased augmentation. Validation and test always use the full graph.",
    "One matrix changes: Â → Â_drop, training only",
    function (g) {
      TX(g, 40, 124, "DropEdge = Dropout for graph structure", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* left: the graph before/after */
      S("rect", { x: 46, y: 148, width: 420, height: 280, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 62, 176, "A  →  A_drop = A − A′   (Eq. 2)", { "font-size": 13.5, "font-weight": 700, fill: C.sub });
      var nodes = [[110, 230], [200, 200], [290, 240], [380, 200], [150, 320], [260, 340], [370, 310]];
      var edges = [[0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [5, 2], [5, 3], [1, 5], [3, 6], [4, 6]];
      var dropped = [1, 4, 7];
      var edgeEls = [];
      for (var e = 0; e < edges.length; e++) {
        var a = nodes[edges[e][0]], b = nodes[edges[e][1]];
        var isDrop = dropped.indexOf(e) >= 0;
        edgeEls.push(S("line", {
          x1: a[0], y1: a[1], x2: b[0], y2: b[1],
          stroke: isDrop ? C.red : C.grey, "stroke-width": isDrop ? 3 : 2.5,
          "stroke-dasharray": isDrop ? "7 5" : "none", opacity: isDrop ? 0.25 : 0.9
        }, g));
      }
      for (var n = 0; n < nodes.length; n++) S("circle", { cx: nodes[n][0], cy: nodes[n][1], r: 9, fill: C.bg, stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 62, 402, "red dashed = the pV = 40% random edges dropped this step", { "font-size": 12.5, fill: C.red });
      /* right: pipeline */
      S("rect", { x: 490, y: 148, width: 424, height: 280, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 506, 176, "one training step", { "font-size": 13.5, "font-weight": 700, fill: C.sub });
      var lines = [
        ["1. sample A′: pV random edges", C.ink],
        ["2. A_drop = A − A′", C.ink],
        ["3. Â_drop = D̂⁻¹ᐟ²(A_drop+I)D̂⁻¹ᐟ²", C.ink],
        ["4. H⁽ˡ⁺¹⁾ = σ(Â_drop H⁽ˡ⁾ W)  — train", C.teal],
        ["5. validation / test: use FULL A", C.orange]
      ];
      for (var L = 0; L < lines.length; L++) TX(g, 506, 212 + L * 34, lines[L][0], { "font-size": 15, "font-weight": 700, fill: lines[L][1] });
      TX(g, 506, 396, "unbiased: E[A_drop] = a global rescale of A,", { "font-size": 12.5, fill: C.sub });
      TX(g, 506, 414, "and normalization divides scaling out", { "font-size": 12.5, fill: C.sub });
      /* animate: dropped edges fade in/out per step */
      return {
        update: function (t) {
          var ph = (t * 3) % 1;
          var op = dropped.map(function () { return 0.15 + 0.5 * Math.abs(Math.sin(ph * Math.PI)); });
          for (var k = 0; k < dropped.length; k++) edgeEls[dropped[k]].setAttribute("opacity", op[k].toFixed(2));
        }
      };
    });

  /* ================= Scene 3 — why it works: the theory ================= */
  step("Step 3: Why deleting edges fights over-smoothing. Oono & Suzuki: each layer shrinks the component of H outside the dominant eigenspace by λ < |λ_N| (Eq. 4-5) — outputs converge into a low-dimensional subspace M. Lovász: λ ≥ 1 − (1/R_st)(1/d_s + 1/d_t) (Eq. 6), so removing edges raises resistances R_st and slows the collapse. Theorem 1: after enough drops, either collapse is slower (l̂ ≤ l̂′) or the subspace is bigger (dim M > dim M′).",
    "Over-smoothing is subspace collapse — edge removal provably degrades it",
    function (g) {
      TX(g, 40, 124, "Over-smoothing = collapse into a subspace — and edges set the speed", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* left: contracting bars */
      S("rect", { x: 46, y: 148, width: 420, height: 220, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 62, 176, "d_M(H⁽ˡ⁾) ≤ s·λ · d_M(H⁽ˡ⁻¹⁾)     (Eq. 4-5)", { "font-size": 13.5, "font-weight": 700, fill: C.sub });
      var bars = [108, 78, 56, 41, 29, 21, 15];
      for (var i = 0; i < bars.length; i++) {
        S("rect", { x: 80 + i * 52, y: 330 - bars[i], width: 30, height: bars[i], rx: 3, fill: i === 0 ? C.teal : C.blue, opacity: 0.9 - i * 0.09 }, g);
        TX(g, 95 + i * 52, 348, String(i + 1), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 62, y1: 330, x2: 450, y2: 330, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 62, 202, "each layer: component outside M shrinks by λ", { "font-size": 12.5, fill: C.ink });
      /* right: Lovász chain */
      S("rect", { x: 490, y: 148, width: 424, height: 220, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 506, 176, "λ ≥ 1 − (1/R_st)(1/d_s + 1/d_t)   (Eq. 6)", { "font-size": 13.5, "font-weight": 700, fill: C.sub });
      TX(g, 506, 212, "drop edges → R_st ↑ → λ lower bound ↑", { "font-size": 14.5, "font-weight": 700, fill: C.red });
      TX(g, 506, 248, "→ collapse toward M is SLOWER (Eq. 7: l̂ grows)", { "font-size": 14.5, "font-weight": 700, fill: C.teal });
      TX(g, 506, 288, "smaller λ = faster over-smoothing;", { "font-size": 12.5, fill: C.sub });
      TX(g, 506, 306, "poorly connected graphs (high R_st) smooth slowest", { "font-size": 12.5, fill: C.sub });
      TX(g, 506, 340, "Theorem 1 (after enough drops, at least one holds):", { "font-size": 13, "font-weight": 800, fill: C.purple });
      TX(g, 506, 362, "l̂(M,ε) ≤ l̂(M′,ε) [slower]  or  dim M > dim M′ [shallower]", { "font-size": 12, "font-weight": 700, fill: C.ink });
      /* bottom */
      TX(g, 40, 440, "M = subspace spanned by the dominant eigenvectors of Â — the 'same signal' every node converges to.", { "font-size": 13, fill: C.sub });
      TX(g, 40, 464, "DropEdge cannot compute M, but it provably degrades the collapse — no architecture change needed.", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    });

  /* ================= Scene 4 — the diagnostic ================= */
  step("Step 4: Measuring over-smoothing: Euclidean distance between consecutive layers' outputs — small = severe. GCN-8 on Cora: before training the no-drop model (p=0, blue) already decays; after 150 epochs its layer-5→6 distance is EXACTLY 0 (features collapsed). With p=0.8 (orange) the distance stays positive and training loss keeps descending (Fig. 3).",
    "After training: no-drop layers 5-6 are IDENTICAL; DropEdge keeps them apart",
    function (g) {
      TX(g, 40, 124, "The diagnostic: distance between consecutive layers' outputs", { "font-size": 19, "font-weight": 800, fill: C.ink });
      /* panel A: before training */
      S("rect", { x: 46, y: 148, width: 420, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 62, 178, "(a) before training", { "font-size": 14, "font-weight": 800, fill: C.ink });
      var draw = function (ox, oy, drop) {
        S("line", { x1: ox, y1: oy, x2: ox + 340, y2: oy, stroke: C.dim, "stroke-width": 1.5 }, g);
        S("line", { x1: ox, y1: oy, x2: ox, y2: oy - 140, stroke: C.dim, "stroke-width": 1.5 }, g);
        var pb = "", po = "";
        for (var i = 0; i <= 4; i++) {
          var x = ox + i * 85;
          var yb = oy - (drop ? Math.max(26 - i * 8.7, 0) : 100 - i * 21);
          var yo = oy - (drop ? 110 - i * 17 : 110 - i * 13.5);
          pb += (i === 0 ? "M" : "L") + x + " " + Math.max(yb, oy - 138).toFixed(1);
          po += (i === 0 ? "M" : "L") + x + " " + yo.toFixed(1);
        }
        S("path", { d: pb, fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
        S("path", { d: po, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
        for (var k = 0; k <= 4; k++) {
          S("circle", { cx: ox + k * 85, cy: Math.max(oy - (drop ? Math.max(26 - k * 8.7, 0) : 100 - k * 21), oy - 138), r: 3.5, fill: C.blue }, g);
          S("circle", { cx: ox + k * 85, cy: oy - (drop ? 110 - k * 17 : 110 - k * 13.5), r: 3.5, fill: C.orange }, g);
        }
      };
      draw(80, 372, false);
      TX(g, 62, 202, "GCN(p=0) blue · GCN(p=0.8) orange", { "font-size": 12, fill: C.sub });
      TX(g, 200, 392, "layer 2 → 6", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      /* panel B: after training */
      S("rect", { x: 490, y: 148, width: 424, height: 250, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 506, 178, "(b) after 150 epochs", { "font-size": 14, "font-weight": 800, fill: C.ink });
      draw(524, 372, true);
      TX(g, 540, 240, "blue hits 0 at layers 5-6:", { "font-size": 12.5, fill: C.blue, "font-weight": 700 });
      TX(g, 540, 258, "outputs IDENTICAL = collapsed", { "font-size": 12.5, fill: C.blue, "font-weight": 700 });
      TX(g, 524, 392, "distance", { "font-size": 11, fill: C.dim });
      /* bottom */
      TX(g, 40, 444, "Smaller distance = more serious over-smoothing. p=0.8 keeps every layer gap positive (Fig. 3c).", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      TX(g, 40, 468, "This layer-distance check is how the paper measures over-smoothing in any model — and how you can too.", { "font-size": 13, fill: C.sub });
    });

  /* ================= Scene 5 — headline results ================= */
  step("Step 5: The payoff: gains grow with depth (Fig. 2a: ~0% at 2 layers, +13.5% on Citeseer at 64). Table 1 highlights: Citeseer GraphSAGE-32 37.00 → 53.60, Pubmed IncepGCN-32 OOM → 90.50, Reddit GCN-32 45.55 → 50.51. Table 2: IncepGCN+DropEdge 88.20 Cora / 80.50 Citeseer / 91.60 Pubmed — SOTA on all four datasets.",
    "DropEdge: the one-line trick that made 32-64 layer GCNs trainable",
    function (g) {
      TX(g, 40, 124, "The payoff: gains grow with depth", { "font-size": 19, "font-weight": 800, fill: C.ink });
      var rows = [
        ["Cora · GCN-8", "78.70", "85.80", 7.1, C.blue],
        ["Citeseer · JKNet-32", "71.70", "80.00", 8.3, C.purple],
        ["Citeseer · GraphSAGE-32", "37.00", "53.60", 16.6, C.red],
        ["Pubmed · IncepGCN-32", "OOM", "90.50", 20.0, C.orange],
        ["Reddit · GCN-32", "45.55", "50.51", 5.0, C.teal]
      ];
      var y = 168;
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        TX(g, 46, y + 15, r[0], { "font-size": 14.5, "font-weight": 700, fill: C.ink });
        TX(g, 330, y + 15, r[1], { "font-size": 14.5, fill: C.dim });
        TX(g, 424, y + 15, "→  " + r[2], { "font-size": 14.5, "font-weight": 800, fill: r[4] });
        var bw = r[3] * 13;
        S("rect", { x: 540, y: y + 2, width: bw, height: 16, rx: 4, fill: r[4], opacity: 0.85 }, g);
        TX(g, 546 + bw, y + 15, "+" + (r[3] === 20 ? "unlocks" : r[3].toFixed(1) + " pts"), { "font-size": 12, fill: C.sub });
        y += 44;
      }
      TX(g, 540, 152, "gain (Table 1, orig → DropEdge)", { "font-size": 12, fill: C.dim });
      /* bottom strips */
      S("rect", { x: 46, y: 400, width: 868, height: 40, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 62, 426, "Table 2 — SOTA with DropEdge: IncepGCN+DE 88.20 Cora · 80.50 Citeseer · 91.60 Pubmed | JKNet+DE 97.02 Reddit", { "font-size": 13, "font-weight": 700, fill: C.ink });
      TX(g, 46, 472, "Same backbones, same hyperparameters — only the training graph is perturbed. Deep GCNs go from broken to state of the art.", { "font-size": 13.5, fill: C.sub });
    });
  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DropEdge: Towards Deep GCNs on Node Classification", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Rong, Huang, Xu, Huang — ICLR 2020 — drop random edges at training; full graph at test", { "font-size": 17, fill: C.sub });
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