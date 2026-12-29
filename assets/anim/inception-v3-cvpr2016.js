/* inception-v3-cvpr2016.js — animation for "Rethinking the Inception
   Architecture for Computer Vision" — Szegedy, Vanhoucke, Ioffe,
   Shlens, Wojna — CVPR 2016.
   5 scenes: factorized convs -> asymmetric strips + grid reduction ->
   label smoothing -> the Table 3 ladder -> headline result. */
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

  /* ============ Scene 1: factorized convolutions ============ */
  step("Factorize big convs — keep ReLU", "A 5×5 conv sees a 5×5 window; two stacked 3×3 convs see the SAME window for 72% of the cost.", function (g) {
    var cell = 20;
    /* left: one 5x5 */
    TX(g, 160, 132, "one 5×5 convolution", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    for (var r = 0; r < 5; r++)
      for (var c = 0; c < 5; c++)
        S("rect", { x: 110 + c * cell, y: 148 + r * cell, width: cell, height: cell, fill: "#1a2431", stroke: C.line, "stroke-width": 0.5 }, g);
    S("rect", { x: 110, y: 148, width: 5 * cell, height: 5 * cell, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 160, 272, "cost: 25 weights / output", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });

    /* arrow */
    S("line", { x1: 245, y1: 198, x2: 305, y2: 198, stroke: C.teal, "stroke-width": 2 }, g);
    arrowHead(305, 198, "r", C.teal, g);
    TX(g, 275, 184, "(9+9)/25", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });

    /* middle: 3x3 + 3x3 stack, dashed 5x5 outline */
    TX(g, 435, 132, "two 3×3 convolutions", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    S("rect", { x: 385, y: 148, width: 5 * cell, height: 5 * cell, fill: "none", stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4,3" }, g);
    for (r = 0; r < 3; r++)
      for (c = 0; c < 3; c++)
        S("rect", { x: 385 + c * cell, y: 148 + r * cell, width: cell, height: cell, fill: "#173029", stroke: C.teal, "stroke-width": 0.5 }, g);
    S("rect", { x: 405, y: 168, width: 3 * cell, height: 3 * cell, fill: "#1d4437", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 435, 272, "same 5×5 window · 9+9 weights", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });

    /* right: ReLU control experiment */
    card(g, 600, 140, 300, 150, C.line);
    TX(g, 614, 166, "Control (Fig. 2): keep ReLU!", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 614, 192, "linear, linear:      76.2% top-1", { "font-size": 13, fill: C.sub });
    TX(g, 614, 214, "ReLU, ReLU:            77.2% top-1", { "font-size": 13, fill: C.teal });
    TX(g, 614, 236, "after 3.86M ops each", { "font-size": 12, fill: C.dim });
    TX(g, 614, 262, "BN between layers lets ReLU pay off", { "font-size": 12, fill: C.dim });

    /* bottom row: the other factorizations */
    TX(g, 80, 330, "Same trick, bigger windows:", { "font-size": 14, "font-weight": 700, fill: C.ink });
    card(g, 80, 344, 380, 92, C.line);
    TX(g, 94, 370, "1×7 → 7×1 strips", { "font-size": 13, "font-weight": 600, fill: C.orange });
    TX(g, 94, 392, "7×7 window at 1−n/n² of the cost;", { "font-size": 12, fill: C.sub });
    TX(g, 94, 410, "12–20 tile grids: works very well", { "font-size": 12, fill: C.sub });
    card(g, 490, 344, 390, 92, C.line);
    TX(g, 504, 370, "Asymmetric 3×3 → 3×1 + 1×3", { "font-size": 13, "font-weight": 600, fill: C.orange });
    TX(g, 504, 392, "saves 33% — two 2×2 layers", { "font-size": 12, fill: C.sub });
    TX(g, 504, 410, "would save only 11%", { "font-size": 12, fill: C.sub });
    strip(g, 462, "Factorization: identical receptive fields, ~72% of the cost — but the first layer must be ReLU, not linear", C.line);
  });
  /* ============ Scene 2: grid reduction ============ */
  step("Grid reduction without a bottleneck", "Halving the grid is the net's most repeated op. Pool+conv branches in parallel: 4× cheaper, no squeeze.", function (g) {
    var cell = 22;
    /* input grid d x d */
    TX(g, 150, 132, "input grid  d × d", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    for (var r = 0; r < 5; r++)
      for (var c = 0; c < 5; c++)
        S("rect", { x: 120 + c * cell, y: 148 + r * cell, width: cell, height: cell, fill: "#1a2431", stroke: C.line, "stroke-width": 0.5 }, g);

    /* two branches */
    S("line", { x1: 245, y1: 200, x2: 330, y2: 165, stroke: C.blue, "stroke-width": 2 }, g);
    arrowHead(330, 165, "r", C.blue, g);
    S("line", { x1: 245, y1: 210, x2: 330, y2: 250, stroke: C.teal, "stroke-width": 2 }, g);
    arrowHead(330, 250, "r", C.teal, g);

    card(g, 335, 138, 190, 56, C.blue);
    TX(g, 350, 162, "C — stride-2 conv", { "font-size": 13, "font-weight": 600, fill: C.blue });
    TX(g, 350, 182, "k filters on half-grid", { "font-size": 12, fill: C.sub });
    card(g, 335, 222, 190, 56, C.teal);
    TX(g, 350, 246, "P — stride-2 pooling", { "font-size": 13, "font-weight": 600, fill: C.teal });
    TX(g, 350, 266, "identity, k filters", { "font-size": 12, fill: C.sub });

    /* concat output */
    S("line", { x1: 528, y1: 166, x2: 600, y2: 200, stroke: C.purple, "stroke-width": 2 }, g);
    S("line", { x1: 528, y1: 250, x2: 600, y2: 216, stroke: C.purple, "stroke-width": 2 }, g);
    arrowHead(600, 208, "r", C.purple, g);
    TX(g, 700, 160, "concat (Filter Concat)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    for (var r2 = 0; r2 < 3; r2++)
      for (var c2 = 0; c2 < 3; c2++)
        S("rect", { x: 620 + c2 * cell + (c2 > 1 ? 12 : 0), y: 178 + r2 * cell, width: cell, height: cell, fill: (r2 + c2) % 2 ? "#2a2138" : "#173029", stroke: C.purple, "stroke-width": 0.5 }, g);
    TX(g, 700, 278, "(d/2) × (d/2) × 2k", { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });

    /* right/bottom: the tradeoff table as text */
    card(g, 120, 312, 720, 126, C.line);
    TX(g, 136, 338, "Why not the obvious options?", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 136, 362, "Conv(2k) then pool — classic route:", { "font-size": 13, fill: C.sub });
    TX(g, 480, 362, "cost 2d²k², no bottleneck, slowest", { "font-size": 13, fill: C.dim });
    TX(g, 136, 384, "Pool only (GoogLeNet v1):", { "font-size": 13, fill: C.sub });
    TX(g, 480, 384, "4× cheaper BUT (d/2)²k — a bottleneck", { "font-size": 13, fill: C.red });
    TX(g, 136, 406, "C ⊕ P in parallel (this paper):", { "font-size": 13, "font-weight": 600, fill: C.teal });
    TX(g, 480, 406, "≈4× cheaper, grid halved, filters expanded", { "font-size": 13, fill: C.teal });
    strip(g, 462, "Design principle 1 in action: dimension may shrink, but never in one hard squeeze (Fig. 10)", C.line);
  });

  /* ============ Scene 3: label smoothing ============ */
  step("Label smoothing: stay a little uncertain", "Train on 90% one-hot + 10% uniform. Logits stop chasing infinity; +0.2% top-1 for free.", function (g) {
    var bx = 110, bw = 44, by = 300;
    /* target distribution bars: one-hot vs smoothed */
    var classes = ["y", "c2", "c3", "c4", "…", "c1000"];
    var oh = [1, 0, 0, 0, 0, 0];
    var sm = [0.9 + 0.1 / 1000, 0.1 / 1000, 0.1 / 1000, 0.1 / 1000, 0.1 / 1000, 0.1 / 1000];
    var scale = 150;
    TX(g, bx + 3 * bw, 126, "one-hot target q", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    for (var i = 0; i < 6; i++) {
      var h1 = Math.max(2, oh[i] * scale);
      S("rect", { x: bx + i * (bw + 14), y: by - h1, width: bw, height: h1, fill: "#31506e", stroke: C.blue, "stroke-width": 1 }, g);
      TX(g, bx + i * (bw + 14) + bw / 2, by + 18, classes[i], { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    }
    TX(g, 620, 138, "smoothed target  q′(k) = (1−ε)·δ + ε/K", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 620, 162, "ε = 0.1,  K = 1000  →  u(k) = 1/1000", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    card(g, 560, 180, 320, 132, C.line);
    TX(g, 576, 208, "True class:      q′ = 0.9 + 0.0001", { "font-size": 13, fill: C.teal });
    TX(g, 576, 230, "Every other class:  q′ = 0.0001", { "font-size": 13, fill: C.sub });
    TX(g, 576, 258, "Loss split:", { "font-size": 13, "font-weight": 600, fill: C.ink });
    TX(g, 576, 280, "H(q′,p) = 0.9·H(q,p) + 0.1·H(u,p)", { "font-size": 13, fill: C.purple });
    TX(g, 576, 302, "cross-entropy + “stay uncertain”", { "font-size": 12, fill: C.dim });
    /* why */
    card(g, 110, 336, 770, 96, C.line);
    TX(g, 126, 362, "Why bother?   ∂ℓ/∂zₖ = p(k) − q(k)", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 126, 386, "One-hot targets push p(y) → 1: the true-class gradient shrinks, logits grow unbounded,", { "font-size": 13, fill: C.sub });
    TX(g, 126, 404, "and overfitting follows. A floor of ε/K on every class keeps gradients alive. Cost: +0.2% top-1 and top-5.", { "font-size": 13, fill: C.teal });
    strip(g, 462, "Regularization with zero extra FLOPs — one line of code, worth 0.2% (Table 3)", C.line);
  });
  /* ============ Scene 4: the Table 3 ladder ============ */
  step("Every edit compounds", "The cumulative ablation: 29% → 21.2% top-1, one ingredient added at a time (Table 3).", function (g) {
    var rows = [
      ["GoogLeNet", 29.0, "1.5"],
      ["BN-GoogLeNet", 26.8, "1.5"],
      ["BN-Inception", 25.2, "2.0"],
      ["Inception-v2", 23.4, "3.8"],
      ["  + RMSProp", 23.1, "3.8"],
      ["  + Label Smoothing", 22.8, "3.8"],
      ["  + Factorized 7×7", 21.6, "4.8"],
      ["Inception-v3  (+BN-aux)", 21.2, "4.8"]
    ];
    var x0 = 300, y0 = 140, rh = 36, scale = 22;
    TX(g, x0, 126, "top-1 error on ILSVRC validation, single crop", { "font-size": 13, fill: C.sub });
    TX(g, x0 + scale * 30, 126, "cost (Bn Ops) →", { "font-size": 13, fill: C.dim });
    for (var i = 0; i < rows.length; i++) {
      var y = y0 + i * rh;
      var last = i === rows.length - 1;
      var col = last ? C.teal : i < 3 ? C.grey : C.blue;
      TX(g, 60, y + 16, rows[i][0], { "font-size": 13, "font-weight": last ? 700 : 400, fill: last ? C.teal : C.sub });
      var w = (rows[i][1] - 18) * scale;
      S("rect", { x: x0, y: y, width: w, height: 22, rx: 3, fill: col, "fill-opacity": last ? 0.9 : 0.55 }, g);
      TX(g, x0 + w + 8, y + 16, rows[i][1].toFixed(1) + "%", { "font-size": 13, "font-weight": 600, fill: last ? C.teal : C.ink });
      TX(g, x0 + scale * 30 + 60, y + 16, rows[i][2], { "font-size": 12, fill: C.dim });
    }
    /* annotations */
    S("line", { x1: 292, y1: 150, x2: 292, y2: 258, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 520, 268, "← architecture edits", { "font-size": 12, fill: C.blue });
    TX(g, 470, 400, "← training + regularization (RMSProp, LSR, BN-aux)", { "font-size": 12, fill: C.teal });
    card(g, 700, 150, 220, 130, C.line);
    TX(g, 714, 176, "Reading it:", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 714, 200, "Ladder: 23.4 → 21.2 top-1", { "font-size": 13, fill: C.sub });
    TX(g, 714, 220, "one rung at a time (Table 3)", { "font-size": 13, fill: C.sub });
    TX(g, 714, 240, "recipe. No single one", { "font-size": 13, fill: C.sub });
    TX(g, 714, 260, "wins alone.", { "font-size": 13, fill: C.sub });
    strip(g, 462, "23.4 → 23.1 → 22.8 → 21.6 → 21.2: the ladder only pays when every rung is in place", C.line);
  });

  /* ============ Scene 5: headline result ============ */
  step("Headline: 21.2% / 5.6% at 4.8 Bn Ops", "Single crop 21.2% top-1, 5.6% top-5 — and a 4-model, 144-crop ensemble at 3.58% top-5.", function (g) {
    /* left: single-crop panel */
    card(g, 60, 140, 380, 150, C.teal);
    TX(g, 250, 168, "single crop", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 150, 232, "21.2%", { "font-size": 42, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 150, 258, "top-1 error", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    TX(g, 350, 232, "5.6%", { "font-size": 42, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 350, 258, "top-5 error", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    TX(g, 250, 128, "Inception-v3 · 299×299 · 4.8 vs 1.5 Bn ops (paper text: ~2.5× GoogLeNet)", { "font-size": 13, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });

    /* right: ensemble panel */
    card(g, 480, 140, 420, 150, C.purple);
    TX(g, 690, 168, "4-model ensemble · 144 crops", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 590, 232, "17.2%", { "font-size": 42, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    TX(g, 590, 258, "top-1 error", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    TX(g, 800, 232, "3.58%", { "font-size": 42, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
    TX(g, 800, 258, "top-5 error", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    TX(g, 690, 128, "vs 4.9% top-5 for the 6-model BN-Inception ensemble", { "font-size": 13, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });

    /* bottom: efficiency claims */
    card(g, 60, 316, 840, 118, C.line);
    TX(g, 76, 344, "And it is cheap — the point of the whole paper:", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 76, 372, "4.8 Bn Ops  ·  < 25M parameters  ·  42 layers", { "font-size": 16, "font-weight": 600, fill: C.orange });
    TX(g, 76, 398, "vs the dense PReLU nets: 25% relative top-5 cut, 14% top-1 cut,", { "font-size": 13, fill: C.sub });
    TX(g, 76, 418, "at ~6× less computation and ≥5× fewer parameters.", { "font-size": 13, "font-weight": 600, fill: C.teal });
    strip(g, 462, "Efficiency and accuracy moved the same direction — the template for 2016-2020 backbones", C.line);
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
    TX(svg, 40, 54, "Rethinking the Inception Architecture for Computer Vision", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Szegedy, Vanhoucke, Ioffe, Shlens, Wojna — CVPR 2016 — factorized convs + grid reduction + label smoothing", { "font-size": 17, fill: C.sub });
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