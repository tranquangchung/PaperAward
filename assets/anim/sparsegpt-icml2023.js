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
/* SparseGPT scenes 1-2 */
step("Magnitude pruning collapses on OPT-175B; SparseGPT barely moves",
     "Perplexity on raw-WikiText2 vs uniform sparsity (Figure 1): dense is 8.35",
     function (g) {
  var gAx = S("g", {}, g), gMag = S("g", {}, g), gSg = S("g", {}, g), gNote = S("g", {}, g);
  var X = function (s) { return 260 + s * 800; }, Y = function (p) { return 415 - (p - 8) * 29; };
  /* axes */
  S("line", { x1: X(0), y1: Y(8), x2: X(0.85), y2: Y(8), stroke: C.line, "stroke-width": 1.5 }, gAx);
  S("line", { x1: X(0), y1: Y(8), x2: X(0), y2: Y(17.5), stroke: C.line, "stroke-width": 1.5 }, gAx);
  TX(gAx, X(0) - 34, Y(8) + 5, "8", { "font-size": 13, fill: C.dim });
  TX(gAx, X(0) - 40, Y(12), "12", { "font-size": 13, fill: C.dim });
  TX(gAx, X(0) - 40, Y(16), "16", { "font-size": 13, fill: C.dim });
  TX(gAx, X(0) - 46, Y(8) - 20, "PPL", { "font-size": 13, fill: C.dim });
  TX(gAx, X(0.78), Y(8) + 24, "sparsity", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  /* dense dotted line */
  S("line", { x1: X(0), y1: Y(8.35), x2: X(0.82), y2: Y(8.35), stroke: C.sub, "stroke-width": 2, "stroke-dasharray": "3 5" }, gAx);
  TX(gAx, X(0.62), Y(8.35) - 8, "dense 8.35", { "font-size": 13, fill: C.sub });
  /* magnitude: rises off the chart */
  var mag = [[0, 8.35], [0.1, 8.66], [0.2, 9.87], [0.3, 11.63]];
  var dM = "M";
  for (var i = 0; i < mag.length; i++) dM += (i ? " L" : "") + X(mag[i][0]) + " " + Y(mag[i][1]);
  S("path", { d: dM + " L" + X(0.34) + " " + Y(17.4), stroke: C.blue, "stroke-width": 3, fill: "none" }, gMag);
  for (i = 0; i < mag.length; i++) S("circle", { cx: X(mag[i][0]), cy: Y(mag[i][1]), r: 5, fill: C.blue }, gMag);
  TX(gMag, X(0.04), Y(14.6), "magnitude: 4.3e4 at 50%", { "font-size": 14, fill: C.blue, "font-weight": 700 });
  /* sparsegpt: flat then gentle rise */
  var sg = [[0, 8.35], [0.1, 8.35], [0.2, 8.32], [0.3, 8.25], [0.4, 8.21], [0.5, 8.33], [0.6, 8.63], [0.7, 9.9], [0.8, 16.8]];
  var dS = "M";
  for (i = 0; i < sg.length; i++) dS += (i ? " L" : "") + X(sg[i][0]) + " " + Y(sg[i][1]);
  S("path", { d: dS, stroke: C.orange, "stroke-width": 3, fill: "none" }, gSg);
  for (i = 0; i < sg.length; i++) S("circle", { cx: X(sg[i][0]), cy: Y(sg[i][1]), r: 4.5, fill: C.orange }, gSg);
  TX(gSg, X(0.28), Y(11.8), "SparseGPT: 8.21 at 50%", { "font-size": 14, fill: C.orange, "font-weight": 700 });
  /* takeaway */
  TX(gNote, 60, 130, "Deleting the smallest weights breaks the layer output; correcting the survivors keeps it.", { "font-size": 16, fill: C.ink });
  return { update: function (t) { fade([gAx, gMag, gSg, gNote], clamp(t * 1.6, 0, 1)); } };
});

step("The fix: prune against real activations, then compensate with the inverse Hessian",
     "Layer-wise objective (Eq. 1) + OBS update (Eq. 3): each deletion is exactly optimal for the layer",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g), gC = S("g", {}, g);
  /* objective panel */
  TX(gA, 60, 150, "One-shot pruning as regression", { "font-size": 17, fill: C.ink, "font-weight": 700 });
  S("rect", { x: 60, y: 170, width: 400, height: 120, fill: C.slate, "fill-opacity": 0.25, rx: 10, stroke: C.line }, gA);
  TX(gA, 80, 205, "min || W X  -  (M . W) X ||^2", { "font-size": 19, fill: C.teal, "font-family": "monospace" });
  TX(gA, 80, 238, "X = calibration activations (128 C4 segments)", { "font-size": 13, fill: C.sub });
  TX(gA, 80, 260, "M = binary sparsity mask; W = weights to find", { "font-size": 13, fill: C.sub });
  /* OBS panel */
  TX(gB, 500, 150, "OBS: delete, then nudge neighbours", { "font-size": 17, fill: C.ink, "font-weight": 700 });
  S("rect", { x: 500, y: 170, width: 400, height: 120, fill: C.slate, "fill-opacity": 0.25, rx: 10, stroke: C.line }, gB);
  TX(gB, 520, 205, "delta_m = -(w_m/[H^-1]_mm) H^-1_:,m", { "font-size": 15, fill: C.orange, "font-family": "monospace" });
  TX(gB, 520, 238, "H = X X^T : curvature from the data", { "font-size": 13, fill: C.sub });
  TX(gB, 520, 260, "error price of w_m:  eps_m = w_m^2 / [H^-1]_mm", { "font-size": 13, fill: C.sub });
  /* why naive OBS fails */
  TX(gC, 60, 350, "Naive OBS is exact but costs O(d^4) per row - one Hessian inverse per weight.", { "font-size": 16, fill: C.ink });
  TX(gC, 60, 380, "SparseGPT: process one COLUMN at a time, all rows share one shrinking inverse.", { "font-size": 16, fill: C.teal, "font-weight": 700 });
  TX(gC, 60, 412, "Cost per layer drops to O(d_col^3 + d_row d_col^2) - cubic in the column dimension only.", { "font-size": 14, fill: C.dim });
  return { update: function (t) { fade([gA, gB, gC], clamp(t * 1.6, 0, 1)); } };
});/* SparseGPT scenes 3-4 */
step("Column by column: prune, compensate, eliminate, freeze - one shared Hessian",
     "The SparseGPT sweep (Figure 4, left): dark cells are just-pruned; their row-neighbours absorb the error",
     function (g) {
  var gW = S("g", {}, g), gH = S("g", {}, g), gT = S("g", {}, g);
  var nc = 10, nr = 8, cs = 32, x0 = 110, y0 = 168;
  TX(gT, 60, 132, "Weight matrix W - columns pruned left to right", { "font-size": 15, fill: C.sub });
  var cells = [];
  for (var r = 0; r < nr; r++) for (var c = 0; c < nc; c++) {
    var mask = ((r * 7 + c * 3) % 4) < 2 ? 1 : 0; /* deterministic mask */
    var rect = S("rect", { x: x0 + c * cs, y: y0 + r * cs, width: cs - 4, height: cs - 4, rx: 4, fill: C.slate, stroke: C.line }, gW);
    var mkX = mask ? null : S("text", { x: x0 + c * cs + (cs - 4) / 2, y: y0 + r * cs + 21, "font-size": 15, fill: C.red, "text-anchor": "middle" }, gW);
    if (mkX) mkX.textContent = "x";
    cells.push({ rect: rect, r: r, c: c, mask: mask, x: mkX });
  }
  S("rect", { x: x0 - 2, y: y0 - 2, width: nc * cs + 2, height: nr * cs + 2, fill: "none", stroke: C.sub, "stroke-width": 1.5, rx: 6 }, gW);
  TX(gW, x0, y0 + nr * cs + 28, "W  (d_row x d_col)", { "font-size": 14, fill: C.sub });
  /* Hessian panel */
  var hx = 560, hy = 180, hs = 210;
  TX(gH, hx, 132, "Hessian H_U for remaining cols", { "font-size": 15, fill: C.sub });
  var hRect = S("rect", { x: hx, y: hy, width: hs, height: hs, fill: C.blue, "fill-opacity": 0.18, stroke: C.blue, rx: 6 }, gH);
  var hStep = TX(gH, hx + hs / 2, hy + hs / 2 + 6, "", { "font-size": 17, fill: C.blue, "font-weight": 700, "text-anchor": "middle" });
  TX(gH, hx, hy + hs + 28, "Gaussian elimination step per column -", { "font-size": 13, fill: C.dim });
  TX(gH, hx, hy + hs + 48, "never a fresh O(d^3) inverse each time", { "font-size": 13, fill: C.dim });
  /* legend + status */
  TX(gT, 60, 482, "red x = pruned    slate = frozen    orange = current column    blue = shrinking Hessian", { "font-size": 13, fill: C.dim });
  return {
    update: function (t) {
      var k = Math.min(nc, Math.floor(ease(t) * (nc + 0.4)));
      for (var i = 0; i < cells.length; i++) {
        var cl = cells[i], done = cl.c < k, cur = cl.c === k;
        cl.rect.setAttribute("fill", done ? (cl.mask ? C.red : C.slate) : (cur ? C.orange : C.slate));
        cl.rect.setAttribute("fill-opacity", done ? (cl.mask ? 0.55 : 0.45) : (cur ? 0.85 : 0.35));
        cl.rect.setAttribute("stroke", cur ? C.orange : C.line);
        if (cl.x) cl.x.setAttribute("opacity", done ? 1 : 0.35);
      }
      var frac = (nc - k) / nc;
      hRect.setAttribute("width", Math.max(28, hs * frac));
      hRect.setAttribute("height", Math.max(28, hs * frac));
      hStep.textContent = "cols left: " + (nc - k);
      fade([gW, gH, gT], clamp(t * 6, 0, 1));
    }
  };
});

step("Masks and quantization ride the same machinery",
     "2:4 patterns by OBS cost (Eq. 6 area); quantization error corrected by the same Hessian update (Eq. 7)",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g), gC = S("g", {}, g);
  /* 2:4 pattern */
  TX(gA, 60, 150, "Semi-structured 2:4", { "font-size": 17, fill: C.ink, "font-weight": 700 });
  var xs = 60, ys = 170;
  for (var i = 0; i < 8; i++) {
    var keep = (i % 4) < 2;
    S("rect", { x: xs + i * 52, y: ys, width: 46, height: 46, rx: 6, fill: keep ? C.teal : C.red, "fill-opacity": keep ? 0.75 : 0.35 }, gA);
    if (!keep) TX(gA, xs + i * 52 + 23, ys + 30, "x", { "font-size": 18, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
  }
  TX(gA, 60, 252, "2 of every 4 weights survive; the best group mask is chosen", { "font-size": 13, fill: C.sub });
  TX(gA, 60, 274, "by its closed-form OBS deletion cost eps_m.", { "font-size": 13, fill: C.sub });
  TX(gA, 60, 306, "2:4 runs on sparse tensor cores:", { "font-size": 14, fill: C.teal });
  TX(gA, 60, 328, "1.54-1.79x faster matmuls on OPT-175B shapes.", { "font-size": 14, fill: C.teal });
  /* joint quantization */
  TX(gB, 520, 150, "Sparsity + quantization = one correction", { "font-size": 17, fill: C.ink, "font-weight": 700 });
  S("rect", { x: 520, y: 170, width: 380, height: 96, fill: C.slate, "fill-opacity": 0.25, rx: 10, stroke: C.line }, gB);
  TX(gB, 540, 205, "50% sparse + 4-bit weights", { "font-size": 16, fill: C.violet, "font-weight": 700 });
  TX(gB, 540, 232, "= same memory as dense 3-bit", { "font-size": 16, fill: C.sub });
  TX(gB, 540, 254, "quantize first, correct survivors with H^-1", { "font-size": 13, fill: C.dim });
  /* numbers */
  TX(gC, 520, 310, "OPT-175B perplexity:", { "font-size": 15, fill: C.sub });
  TX(gC, 520, 342, "50% + 4-bit:  8.29", { "font-size": 18, fill: C.teal, "font-weight": 800 });
  TX(gC, 520, 372, "GPTQ 3-bit:  8.68", { "font-size": 18, fill: C.dim });
  TX(gC, 520, 402, "50% + 3-bit:  8.60   vs GPTQ 2.5-bit: 8.94", { "font-size": 14, fill: C.sub });
  TX(gC, 60, 380, "More compression, same trick:", { "font-size": 15, fill: C.sub });
  TX(gC, 60, 410, "the update equation does not care whether the", { "font-size": 14, fill: C.dim });
  TX(gC, 60, 432, "perturbation is a zero or a rounded value.", { "font-size": 14, fill: C.dim });
  return { update: function (t) { fade([gA, gB, gC], clamp(t * 1.6, 0, 1)); } };
});/* SparseGPT scenes 5-6 */
step("Results: halved weights, intact quality - across models, tasks, and metrics",
     "Table 1 perplexity and Table 2 ZeroShot average on OPT-175B",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g), gT = S("g", {}, g);
  /* left: 175B perplexity bars (log-ish note) */
  TX(gL, 60, 140, "OPT-175B perplexity (raw-WikiText2)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
  var base = 400, bw = 86, rows = [
    { lab: "Dense", v: 8.35, h: 60, col: C.sub },
    { lab: "Mag. 50%", v: null, h: 170, col: C.red },
    { lab: "SparseGPT 50%", v: 8.21, h: 58, col: C.teal },
    { lab: "2:4", v: 8.74, h: 74, col: C.orange }
  ];
  for (var i = 0; i < rows.length; i++) {
    var x = 70 + i * (bw + 34), r = rows[i];
    S("rect", { x: x, y: base - r.h, width: bw, height: r.h, fill: r.col, "fill-opacity": 0.8, rx: 6 }, gL);
    TX(gL, x + bw / 2, base - r.h - 10, r.v === null ? "4.3e4 !" : String(r.v), { "font-size": 16, fill: r.col, "font-weight": 800, "text-anchor": "middle" });
    TX(gL, x + bw / 2, base + 24, r.lab, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  }
  TX(gL, 70, 452, "Bar heights not to scale for magnitude (4.3e4).", { "font-size": 12, fill: C.dim });
  /* right: ZeroShot average */
  TX(gR, 560, 140, "ZeroShot avg. (5 tasks)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
  var zs = [
    { lab: "Dense", v: "70.29", h: 210, col: C.sub },
    { lab: "Magnitude 50%", v: "31.10", h: 93, col: C.red },
    { lab: "SparseGPT 50%", v: "70.52", h: 211, col: C.teal }
  ];
  var zb = 400;
  for (i = 0; i < zs.length; i++) {
    var zx = 580 + i * 118;
    S("rect", { x: zx, y: zb - zs[i].h, width: 84, height: zs[i].h, fill: zs[i].col, "fill-opacity": 0.8, rx: 6 }, gR);
    TX(gR, zx + 42, zb - zs[i].h - 10, zs[i].v, { "font-size": 16, fill: zs[i].col, "font-weight": 800, "text-anchor": "middle" });
    TX(gR, zx + 42, zb + 24, zs[i].lab, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
  }
  /* takeaway */
  TX(gT, 60, 478, "Same ordering on PTB and C4; 60% unstructured already near-negligible; BLOOM-176B behaves the same.", { "font-size": 14, fill: C.sub });
  return { update: function (t) { fade([gL, gR, gT], clamp(t * 1.6, 0, 1)); } };
});

step("Headline: 175B parameters, 50% sparsity, one pass on a single GPU",
     "OPT-175B & BLOOM-176B compressed in under 4.5 hours; no retraining anywhere",
     function (g) {
  var g1 = S("g", {}, g), g2 = S("g", {}, g), g3 = S("g", {}, g);
  var bigs = [
    { x: 180, v: "50%", lab: "unstructured sparsity", col: C.teal },
    { x: 480, v: "8.21", lab: "PPL vs 8.35 dense (175B)", col: C.orange },
    { x: 780, v: "~4.5 h", lab: "on one 80GB A100", col: C.blue }
  ];
  for (var i = 0; i < bigs.length; i++) {
    var b = bigs[i];
    TX(g1, b.x, 200, b.v, { "font-size": 52, "font-weight": 800, fill: b.col, "text-anchor": "middle" });
    TX(g1, b.x, 236, b.lab, { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
  }
  S("line", { x1: 120, y1: 270, x2: 840, y2: 270, stroke: C.line, "stroke-width": 1 }, g1);
  TX(g2, 120, 315, "128 calibration segments of 2048 tokens are all it takes - no gradients, no labels.", { "font-size": 16, fill: C.ink });
  TX(g2, 120, 345, "Downstream: ZeroShot avg 70.52 vs 70.29 dense (Table 2).", { "font-size": 15, fill: C.sub });
  TX(g2, 120, 375, "Compounds with quantization: 50% + 4-bit = 8.29, beating dense 3-bit storage baselines.", { "font-size": 15, fill: C.sub });
  TX(g3, 120, 430, "One-shot pruning stopped being a research curiosity: it became the standard", { "font-size": 16, fill: C.dim });
  TX(g3, 120, 456, "compression pass for OPT / BLOOM / LLaMA-class checkpoints.", { "font-size": 16, fill: C.dim });
  return { update: function (t) { fade([g1, g2, g3], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "SparseGPT: Massive Language Models Can Be Accurately Pruned in One-Shot", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Frantar & Alistarh - ICML 2023: Hessian-aware one-shot pruning takes OPT-175B to 50% sparsity, no retraining", { "font-size": 16, fill: C.sub });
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
