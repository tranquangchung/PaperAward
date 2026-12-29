(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };
  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, size, fill, weight, anchor) {
    var t = S("text", {
      x: x, y: y, "font-size": size, fill: fill || C.ink,
      "font-weight": weight || 400, "text-anchor": anchor || "start",
      "font-family": "inherit"
    }, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function box(g, x, y, w, h, stroke, fill, r) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: r == null ? 8 : r,
      fill: fill || "#141b23", stroke: stroke || C.line, "stroke-width": 1.5
    }, g);
  }
  function arrowLine(g, x1, y1, x2, y2, color) {
    var ln = S("line", {
      x1: x1, y1: y1, x2: x2, y2: y2,
      stroke: color || C.dim, "stroke-width": 2
    }, g);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    ln.setAttribute("stroke-dasharray", ln.__len);
    ln.setAttribute("stroke-dashoffset", ln.__len);
    return ln;
  }
  function reveal(ln, e) { ln.setAttribute("stroke-dashoffset", ln.__len * (1 - e)); }
  function fade(e, o) { e.setAttribute("opacity", o); }

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }
  var DUR = 2800, HOLD = 500;

  function stagger(els, t) {
    var n = els.length || 1;
    els.forEach(function (e, i) {
      var a = i * 0.55 / n;
      fade(e, seg(t, a, a + 0.3));
      if (e.__len != null) reveal(e, seg(t, a, a + 0.3));
    });
  }

  // ---- Scene 1: two walls ----
  step("Two walls blocked \u201cone model for every language\u201d.",
       "Source: paper \u00a71, Figure 1, Table 3", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "Dense models cost too much - and thousands of chips need too much hand-written code.", 13, C.sub, 600, "middle"));
    var grp = [box(g, 60, 150, 410, 200, C.red)];
    grp.push(TX(g, 80, 180, "The compute wall", 15, C.red, 700));
    grp.push(TX(g, 80, 210, "Dense Transformer T(96L), 2.3B params:", 12, C.ink));
    grp.push(TX(g, 80, 232, "~235.5 TPU v3 core-years (~42 days, 2048 cores)", 12, C.ink));
    grp.push(TX(g, 80, 254, "for only +6.1 average \u0394BLEU", 12, C.sub));
    grp.push(TX(g, 80, 284, "A trillion-parameter dense model:", 12, C.sub));
    grp.push(TX(g, 80, 306, "simply out of reach.", 12, C.sub));
    flat = flat.concat(grp);
    grp = [box(g, 490, 150, 410, 200, C.orange)];
    grp.push(TX(g, 510, 180, "The programming wall", 15, C.orange, 700));
    grp.push(TX(g, 510, 210, "MPMD compilers emit a program per device -", 12, C.ink));
    grp.push(TX(g, 510, 232, "compile time grows with the device count.", 12, C.ink));
    grp.push(TX(g, 510, 262, "100 language pairs \u2192 100 bilingual models,", 12, C.sub));
    grp.push(TX(g, 510, 284, "29 core-years total, 30.8 average BLEU.", 12, C.sub));
    flat = flat.concat(grp);
    grp = [box(g, 60, 375, 840, 95, C.teal)];
    grp.push(TX(g, 80, 405, "GShard\u2019s answer: sparse experts + compiler-level automatic sharding", 14, C.teal, 700));
    grp.push(TX(g, 80, 432, "Each token uses only 2 of 2048 experts, and ONE program runs on all 2048 TPUs.", 12, C.sub));
    flat = flat.concat(grp);
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 2: the MoE Transformer ----
  step("One architectural change: every second feed-forward layer becomes an MoE layer.",
       "Source: paper \u00a72.1, Figure 3, Eqs. (1)-(3)", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "Attention stays the same; the shared FFN becomes a gate + 2048 expert copies.", 13, C.sub, 600, "middle"));
    // left: standard stack
    var grp = [box(g, 60, 150, 250, 250, C.line)];
    grp.push(TX(g, 80, 178, "Standard Transformer", 13, C.slate, 700));
    ["Self-Attention", "FFN (shared)", "Self-Attention", "FFN (shared)"].forEach(function (s, i) {
      var y = 196 + i * 48;
      grp.push(box(g, 90, y, 190, 36, i % 2 ? C.dim : C.blue, "#101720"));
      grp.push(TX(g, 185, y + 23, s, 12, C.ink, 600, "middle"));
    });
    flat = flat.concat(grp);
    // arrow
    var ln = arrowLine(g, 320, 275, 370, 275, C.teal);
    flat.push(ln);
    // right: MoE stack
    grp = [box(g, 380, 150, 330, 250, C.line)];
    grp.push(TX(g, 400, 178, "MoE Transformer", 13, C.teal, 700));
    grp.push(box(g, 405, 196, 280, 36, C.blue, "#101720"));
    grp.push(TX(g, 545, 219, "Self-Attention", 12, C.ink, 600, "middle"));
    grp.push(box(g, 405, 244, 280, 84, C.teal, "#0f1d1a"));
    grp.push(TX(g, 545, 268, "GATE \u2192 2048 experts", 12, C.teal, 700, "middle"));
    grp.push(TX(g, 545, 290, "token computes only 2 of them", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 545, 312, "\u2026 repeated every 2 layers \u2026", 11, C.dim, 400, "middle"));
    grp.push(box(g, 405, 340, 280, 36, C.blue, "#101720"));
    grp.push(TX(g, 545, 363, "Self-Attention", 12, C.ink, 600, "middle"));
    flat = flat.concat(grp);
    // right column: equations
    grp = [box(g, 730, 150, 190, 250, C.gold)];
    grp.push(TX(g, 750, 178, "The MoE layer", 13, C.gold, 700));
    grp.push(TX(g, 750, 206, "y\u209b = \u03a3\u2091 G\u209b,\u2091 \u00b7 FFN\u2091(x\u209b)", 12, C.ink, 600));
    grp.push(TX(g, 750, 234, "FFN\u2091(x) =", 12, C.ink, 600));
    grp.push(TX(g, 765, 254, "w\u2092\u2091 \u00b7 ReLU(w\u1d62\u2091 \u00b7 x)", 12, C.ink, 600));
    grp.push(TX(g, 750, 284, "Only the top-2 gate", 11, C.sub));
    grp.push(TX(g, 750, 302, "weights are non-zero,", 11, C.sub));
    grp.push(TX(g, 750, 320, "so the sum has 2 terms.", 11, C.sub));
    grp.push(TX(g, 750, 350, "36 layers \u00b7 2048 experts", 11, C.dim));
    grp.push(TX(g, 750, 368, "\u2192 600B parameters", 11, C.dim));
    flat = flat.concat(grp);
    grp = [box(g, 60, 420, 860, 55, C.line)];
    grp.push(TX(g, 480, 448, "Capacity grows 16\u00d7 while per-token compute stays at two FFNs - that is the whole trick.", 13, C.ink, 600, "middle"));
    flat = flat.concat(grp);
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 3: one token's journey ----
  step("One token\u2019s journey through the MoE layer.",
       "Source: paper \u00a72.1, Algorithm 1", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "Gate scores all 2048 experts \u2192 keep top-2 \u2192 check capacity \u2192 dispatch, compute, combine.", 13, C.sub, 600, "middle"));
    // flow row
    var grp = [box(g, 60, 180, 110, 60, C.blue)];
    grp.push(TX(g, 115, 205, "token x\u209b", 12, C.ink, 600, "middle"));
    grp.push(TX(g, 115, 224, "enters layer", 11, C.dim, 400, "middle"));
    flat = flat.concat(grp);
    var ln = arrowLine(g, 170, 210, 215, 210, C.dim); flat.push(ln);
    grp = [box(g, 220, 170, 180, 80, C.purple)];
    grp.push(TX(g, 310, 196, "GATE", 13, C.purple, 700, "middle"));
    grp.push(TX(g, 310, 218, "softmax(w\u1d4d \u00b7 x)", 12, C.ink, 600, "middle"));
    grp.push(TX(g, 310, 238, "scores all 2048 experts", 11, C.sub, 400, "middle"));
    flat = flat.concat(grp);
    ln = arrowLine(g, 400, 210, 445, 210, C.dim); flat.push(ln);
    grp = [box(g, 450, 170, 180, 80, C.teal)];
    grp.push(TX(g, 540, 196, "top-2 experts", 13, C.teal, 700, "middle"));
    grp.push(TX(g, 540, 218, "e\u2081 gets g\u2081/(g\u2081+g\u2082)", 12, C.ink, 600, "middle"));
    grp.push(TX(g, 540, 238, "e\u2082 gets g\u2082/(g\u2081+g\u2082)", 12, C.ink, 600, "middle"));
    flat = flat.concat(grp);
    ln = arrowLine(g, 630, 210, 675, 210, C.dim); flat.push(ln);
    grp = [box(g, 680, 170, 220, 80, C.gold)];
    grp.push(TX(g, 790, 196, "capacity check", 13, C.gold, 700, "middle"));
    grp.push(TX(g, 790, 218, "counters c\u2091 < budget?", 12, C.ink, 600, "middle"));
    grp.push(TX(g, 790, 238, "budget = tokens per expert", 11, C.sub, 400, "middle"));
    flat = flat.concat(grp);
    // overflow branch down
    ln = arrowLine(g, 790, 250, 790, 300, C.red); flat.push(ln);
    grp = [box(g, 560, 305, 340, 60, C.red)];
    grp.push(TX(g, 730, 328, "experts full \u2192 overflowed token", 12, C.red, 700, "middle"));
    grp.push(TX(g, 730, 348, "gate = 0; input passes via residual", 11, C.sub, 400, "middle"));
    flat = flat.concat(grp);
    // dispatch row
    ln = arrowLine(g, 680, 250, 500, 380, C.teal); flat.push(ln);
    grp = [box(g, 160, 385, 380, 75, C.teal)];
    grp.push(TX(g, 350, 408, "AllToAll dispatch", 13, C.teal, 700, "middle"));
    grp.push(TX(g, 350, 428, "token moves to the device holding", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 350, 445, "its experts\u2019 weights; 2 of 2048 FFNs run", 11, C.sub, 400, "middle"));
    flat = flat.concat(grp);
    ln = arrowLine(g, 540, 422, 600, 422, C.dim); flat.push(ln);
    grp = [box(g, 605, 385, 295, 75, C.blue)];
    grp.push(TX(g, 752, 408, "AllToAll back + combine", 13, C.blue, 700, "middle"));
    grp.push(TX(g, 752, 428, "y\u209b = G\u209b,\u2091\u2081 \u00b7 FFN\u2091\u2081(x\u209b)", 12, C.ink, 600, "middle"));
    grp.push(TX(g, 752, 446, "    + G\u209b,\u2091\u2082 \u00b7 FFN\u2091\u2082(x\u209b)", 12, C.ink, 600, "middle"));
    flat = flat.concat(grp);
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 4: keeping 2048 experts busy ----
  step("The gate is one cheap softmax - the machinery around it keeps experts busy.",
       "Source: paper \u00a72.1.1, Algorithm 1", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "Four mechanisms stop the gate from collapsing onto a few favorite experts.", 13, C.sub, 600, "middle"));
    var grp = [box(g, 60, 150, 410, 130, C.gold)];
    grp.push(TX(g, 80, 178, "(a) Expert capacity", 14, C.gold, 700));
    grp.push(TX(g, 80, 204, "Every expert gets a token budget per group;", 12, C.ink));
    grp.push(TX(g, 80, 224, "a counter c\u2091 tracks dispatches. Full experts", 12, C.ink));
    grp.push(TX(g, 80, 244, "reject tokens - they pass via the residual.", 12, C.sub));
    flat = flat.concat(grp);
    grp = [box(g, 490, 150, 410, 130, C.blue)];
    grp.push(TX(g, 510, 178, "(b) Local group dispatching", 14, C.blue, 700));
    grp.push(TX(g, 510, 204, "N tokens \u2192 G groups of S = N/G tokens,", 12, C.ink));
    grp.push(TX(g, 510, 224, "fractional capacity 2N/(G\u00b7E) per expert;", 12, C.ink));
    grp.push(TX(g, 510, 244, "groups are gated and run in parallel.", 12, C.sub));
    flat = flat.concat(grp);
    grp = [box(g, 60, 295, 410, 130, C.teal)];
    grp.push(TX(g, 80, 323, "(c) Auxiliary load-balancing loss", 14, C.teal, 700));
    grp.push(TX(g, 80, 349, "L = \u2113nll + k\u00b7\u2113aux,  \u2113aux = (1/E) \u03a3 (c\u2091/S)\u00b7m\u2091.", 12, C.ink));
    grp.push(TX(g, 80, 369, "c\u2091 is the load fraction, m\u2091 the mean gate - a", 12, C.ink));
    grp.push(TX(g, 80, 389, "differentiable stand-in for squared load.", 12, C.sub));
    flat = flat.concat(grp);
    grp = [box(g, 490, 295, 410, 130, C.purple)];
    grp.push(TX(g, 510, 323, "(d) Random routing", 14, C.purple, 700));
    grp.push(TX(g, 510, 349, "Dispatch the runner-up iff 2\u00b7g\u2082 > rnd,", 12, C.ink));
    grp.push(TX(g, 510, 369, "rnd ~ uniform(0,1): probability \u221d its score.", 12, C.ink));
    grp.push(TX(g, 510, 389, "Fills spare capacity, costs nothing extra.", 12, C.sub));
    flat = flat.concat(grp);
    grp = [box(g, 60, 440, 840, 45, C.line)];
    grp.push(TX(g, 480, 468, "Without (c) the gate collapses: a few experts win everything and thousands of experts die.", 12, C.sub, 600, "middle"));
    flat = flat.concat(grp);
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 5: automatic sharding ----
  step("Two annotations per tensor - the compiler does the parallel programming.",
       "Source: paper \u00a73, Figures 2 & 9, Table 4", function (g) {
    var flat = [];
    flat.push(TX(g, 480, 124, "Model authors never write device code; the sharding API and SPMD compilation do it.", 13, C.sub, 600, "middle"));
    var grp = [box(g, 60, 150, 410, 190, C.blue)];
    grp.push(TX(g, 80, 180, "The sharding API", 14, C.blue, 700));
    grp.push(TX(g, 80, 208, "Replicate - copy a tensor to all devices", 12, C.ink));
    grp.push(TX(g, 80, 230, "Split - partition a tensor along a dim", 12, C.ink));
    grp.push(TX(g, 80, 252, "Shard - keep existing per-device split", 12, C.ink));
    grp.push(TX(g, 80, 284, "Expert weights: Split. Everything else:", 12, C.sub));
    grp.push(TX(g, 80, 304, "Replicate. About one line per tensor.", 12, C.sub));
    flat = flat.concat(grp);
    grp = [box(g, 490, 150, 410, 190, C.teal)];
    grp.push(TX(g, 510, 180, "XLA SPMD partitioning", 14, C.teal, 700));
    grp.push(TX(g, 510, 208, "ONE program for all devices;", 12, C.ink));
    grp.push(TX(g, 510, 228, "compile time does not grow with", 12, C.ink));
    grp.push(TX(g, 510, 248, "the number of devices (vs MPMD).", 12, C.ink));
    grp.push(TX(g, 510, 278, "Inserts AllToAll for expert dispatch,", 12, C.sub));
    grp.push(TX(g, 510, 298, "AllReduce for attention, halo exchange", 12, C.sub));
    grp.push(TX(g, 510, 318, "for uneven partitions.", 12, C.sub));
    flat = flat.concat(grp);
    grp = [box(g, 60, 365, 270, 105, C.gold)];
    grp.push(TX(g, 195, 393, "AllToAll: O(\u221aD)", 14, C.gold, 700, "middle"));
    grp.push(TX(g, 195, 417, "16 \u2192 2048 partitions:", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 195, 435, "128\u00d7 the data, only 9\u00d7", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 195, 453, "the AllToAll time", 11, C.sub, 400, "middle"));
    flat = flat.concat(grp);
    grp = [box(g, 345, 365, 270, 105, C.purple)];
    grp.push(TX(g, 480, 393, "1.7\u00d7 time for 16\u00d7 scale", 14, C.purple, 700, "middle"));
    grp.push(TX(g, 480, 417, "experts 128 \u2192 2048 cost", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 480, 435, "only 1.7\u00d7 device time:", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 480, 453, "dispatch/combine = 36% of layer", 11, C.sub, 400, "middle"));
    flat = flat.concat(grp);
    grp = [box(g, 630, 365, 270, 105, C.teal)];
    grp.push(TX(g, 765, 393, "Memory stays flat", 14, C.teal, 700, "middle"));
    grp.push(TX(g, 765, 417, "per-device weight, activation", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 765, 435, "and optimizer memory barely", 11, C.sub, 400, "middle"));
    grp.push(TX(g, 765, 453, "change as experts grow", 11, C.sub, 400, "middle"));
    flat = flat.concat(grp);
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  // ---- Scene 6: headline ----
  step("Headline: 600B parameters trained in 4 days - beating 100 bilingual baselines.",
       "Source: paper Figure 1, Figure 6 inset, Table 3", function (g) {
    var flat = [];
    var stats = [["600B", "parameters"], ["2048", "TPU v3 cores"], ["4 days", "for 1 trillion tokens"], ["22.4", "core-years"]];
    stats.forEach(function (s, i) {
      var x = 60 + i * 218;
      flat.push(box(g, x, 140, 196, 78, i === 3 ? C.teal : C.line));
      flat.push(TX(g, x + 98, 174, s[0], 22, i === 3 ? C.teal : C.ink, 800, "middle"));
      flat.push(TX(g, x + 98, 200, s[1], 12, C.sub, 500, "middle"));
    });
    flat.push(TX(g, 60, 254, "Quality vs size (\u0394BLEU average over 100 languages)", 13, C.sub, 700));
    var bars = [
      { lab: "37B  (128E, 36L)", val: 8.2, col: C.slate, w: 8.2 / 13.5 * 420 },
      { lab: "150B (512E, 36L)", val: 12.9, col: C.blue, w: 12.9 / 13.5 * 420 },
      { lab: "600B (2048E, 36L)", val: 13.5, col: C.teal, w: 420 }
    ];
    bars.forEach(function (b, i) {
      var y = 272 + i * 40;
      flat.push(TX(g, 60, y + 17, b.lab, 12, C.ink));
      flat.push(S("rect", { x: 220, y: y, width: b.w, height: 24, rx: 4, fill: b.col, opacity: 0.85 }, g));
      flat.push(TX(g, 220 + b.w + 10, y + 17, "+" + b.val.toFixed(1), 12, b.col, 700));
    });
    var grp = [box(g, 60, 400, 840, 80, C.gold)];
    grp.push(TX(g, 480, 428, "One sparse model: 22 core-years, +13.5 \u0394BLEU", 14, C.gold, 700, "middle"));
    grp.push(TX(g, 480, 452, "vs 100 dense bilingual baselines (29 core-years, 30.8 BLEU)  \u00b7  dense T(96L): 235.5 core-years, +6.1", 12, C.sub, 500, "middle"));
    flat = flat.concat(grp);
    stagger(flat, 0);
    return function (t) { stagger(flat, t); };
  });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var qs = new URLSearchParams(location.search);
    var forced = qs.get("step");
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var idx = forced ? clamp(parseInt(forced, 10) - 1, 0, STEPS.length - 1) : 0;
    var autoplay = forced == null && !reduced;

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img",
      "aria-label": "Animated explainer: GShard: Scaling Giant Models with Conditional Computation and Automatic Sharding" });
    svg.setAttribute("style", "display:block;font-family:inherit;");
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "GShard: Scaling Giant Models", 22, C.ink, 800);
    TX(svg, 40, 84, "Lepikhin et al. \u00b7 ICLR 2021: sparse experts + compiler sharding scale multilingual translation to 600B parameters", 13, C.sub, 500);
    var stage = S("g", null, svg);
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", 13, C.dim, 500);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.innerHTML = '<div class="pwa-btns"><button class="pwa-btn" data-a="prev">Prev</button>' +
      '<button class="pwa-btn" data-a="play">Play</button>' +
      '<button class="pwa-btn" data-a="next">Next</button></div>';
    el.appendChild(ctl);
    if (!document.getElementById("pwa-anim-css")) {
      var st = document.createElement("style");
      st.id = "pwa-anim-css";
      st.textContent = ".pwa-ctl{display:flex;justify-content:flex-end;padding:8px 12px}" +
        ".pwa-btns{display:flex;gap:8px}.pwa-btn{background:#141b23;color:#9aa8b6;border:1px solid #27313d;" +
        "border-radius:6px;padding:5px 14px;font-size:13px;cursor:pointer}.pwa-btn:hover{color:#eef3f8;border-color:#3a4653}";
      document.head.appendChild(st);
    }

    var raf = null, t0 = 0, up = null;
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }
    function show(i, animate) {
      idx = (i + STEPS.length) % STEPS.length;
      stop();
      while (stage.firstChild) stage.removeChild(stage.firstChild);
      footerTx.textContent = STEPS[idx].footer;
      up = STEPS[idx].build(stage);
      if (animate && autoplay) {
        t0 = performance.now();
        var loop = function (now) {
          var t = clamp((now - t0) / DUR, 0, 1);
          if (up) up(t);
          if (t < 1) raf = requestAnimationFrame(loop);
          else raf = setTimeout(function () { raf = null; show(idx + 1, true); }, HOLD);
        };
        raf = requestAnimationFrame(loop);
      } else if (up) up(1);
    }
    ctl.addEventListener("click", function (ev) {
      var a = ev.target && ev.target.getAttribute && ev.target.getAttribute("data-a");
      if (!a) return;
      if (a === "prev") show(idx - 1, false);
      else if (a === "next") show(idx + 1, false);
      else { autoplay = !autoplay; if (autoplay) show(idx, true); else stop(); }
    });
    show(idx, autoplay);
    el._pwaDestroy = function () {
      stop();
      if (raf && typeof raf === "number") clearTimeout(raf);
      while (svg.parentNode) svg.parentNode.removeChild(svg);
      while (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      el._pwaDestroy = null;
    };
  }
  window.PaperAnim = { mount: mount };
})();