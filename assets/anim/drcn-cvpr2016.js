/* drcn-cvpr2016.js — animation for "Deeply-Recursive Convolutional Network for
   Image Super-Resolution" — Kim, Lee, Lee — CVPR 2016. 6 scenes: context problem
   -> basic recursive model -> why naive depth fails -> recursive-supervision +
   skip -> training -> headline results. */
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
  function dot(g, x, y, r, color, label, lx, ly) {
    S("circle", { cx: x, cy: y, r: r, fill: color, stroke: C.bg, "stroke-width": 1.5 }, g);
    TX(g, lx, ly, label, { "font-size": 14, "font-weight": 700, fill: color, "text-anchor": "middle" });
  }
  function hbar(g, x, y, wmax, frac, color, valTxt) {
    S("rect", { x: x, y: y, width: Math.round(wmax * frac), height: 16, fill: color, rx: 3 }, g);
    TX(g, x + Math.round(wmax * frac) + 8, y + 13, valTxt, { "font-size": 13, "font-weight": 700, fill: color });
  }

  /* ============ Scene 1: context is the bottleneck ============ */
  step("Super-resolution needs context, but SRCNN sees too little",
    "One output pixel must guess fine texture — that guess depends on the surrounding region.", function (g) {
    card(g, 45, 126, 420, 300, C.blue);
    TX(g, 60, 150, "LOW-RES PATCH → ONE OUTPUT PIXEL", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 1.5 });
    /* pixel grid: 20 cols x 12 rows, cell 17 */
    var gx = 70, gy = 168, cs = 17;
    for (var r = 0; r < 12; r++) {
      for (var c = 0; c < 20; c++) {
        var edge = (c === 9 || c === 10) && r > 0 && r < 11;
        var shade = edge ? "#28405c" : (r + c) % 2 === 0 ? "#141c27" : "#121924";
        S("rect", { x: gx + c * cs, y: gy + r * cs, width: cs - 1, height: cs - 1, fill: shade }, g);
      }
    }
    /* SRCNN window (orange, inset) vs DRCN window (teal dashed, whole grid) */
    S("rect", { x: gx + 2 * cs - 2, y: gy - 2, width: 12 * cs + 3, height: 12 * cs + 3, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
    S("rect", { x: gx - 4, y: gy - 4, width: 20 * cs + 7, height: 12 * cs + 7, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
    TX(g, gx + 8 * cs, gy + 6 * cs - 8, "SRCNN:", { "font-size": 12.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, gx + 8 * cs, gy + 6 * cs + 10, "13×13", { "font-size": 12.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, gx + 20 * cs, gy + 12 * cs + 14, "DRCN: 41×41", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
    S("circle", { cx: gx + 14 * cs, cy: gy + 3 * cs, r: 6, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
    TX(g, 60, 400, "Guessing the edge under the red circle needs far-away pixels:", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 418, "wider context → fewer blurry, wobbly lines.", { "font-size": 12.5, fill: C.sub });
    /* right: why not just stack layers? */
    card(g, 495, 126, 420, 140, C.orange);
    TX(g, 510, 150, "STACKING LAYERS FOR CONTEXT", { "font-size": 11, "font-weight": 700, fill: C.orange, "letter-spacing": 1.5 });
    TX(g, 510, 174, "SRCNN: 3 conv layers, 13×13 field", { "font-size": 13, fill: C.ink });
    TX(g, 510, 196, "more layers = more parameters AND", { "font-size": 13, fill: C.sub });
    TX(g, 510, 216, "worse training — the old trade-off.", { "font-size": 13, fill: C.sub });
    TX(g, 510, 240, "Recurrent models existed… but stopped", { "font-size": 13, fill: C.sub });
    TX(g, 510, 258, "at 3 recursions (Liang & Hu).", { "font-size": 13, fill: C.sub });
    card(g, 495, 286, 420, 140, C.red);
    TX(g, 510, 310, "WHY DOES DEEP RECURSION FAIL?", { "font-size": 11, "font-weight": 700, fill: C.red, "letter-spacing": 1.5 });
    TX(g, 510, 336, "· gradients multiply the SAME Jacobian", { "font-size": 13, fill: C.ink });
    TX(g, 510, 358, "   D times → explode or vanish", { "font-size": 13, fill: C.sub });
    TX(g, 510, 382, "· an exact copy of x fades over recursions", { "font-size": 13, fill: C.ink });
    TX(g, 510, 404, "· optimal depth unknown — many trainings", { "font-size": 13, fill: C.ink });
    strip(g, 462, "The bottleneck is context, not parameters — if one filter could be applied many times.", C.line);
  });

  /* ============ Scene 2: the basic recursive model (Fig. 1 + Fig. 2) ============ */
  step("One 3×3 filter, applied 16 times",
    "Depth without new weights: the inference net is g composed with itself D times.", function (g) {
    /* embedding */
    card(g, 45, 150, 150, 190, C.blue);
    TX(g, 120, 172, "EMBEDDING f₁", { "font-size": 11, "font-weight": 700, fill: C.blue, "text-anchor": "middle", "letter-spacing": 1 });
    S("rect", { x: 60, y: 186, width: 120, height: 60, fill: "#182230", stroke: C.line }, g);
    TX(g, 120, 212, "2 conv layers", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 120, 230, "x → H₀", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 120, 268, "two plain convs", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    TX(g, 120, 286, "(256 filters, 3×3)", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    S("line", { x1: 195, y1: 245, x2: 223, y2: 245, stroke: C.grey, "stroke-width": 2 }, g);
    arrowHead(226, 245, "r", C.grey, g);
    /* recursive layer self-loop */
    card(g, 230, 150, 190, 190, C.orange);
    TX(g, 325, 172, "INFERENCE f₂ — RECURSION", { "font-size": 10, "font-weight": 700, fill: C.orange, "text-anchor": "middle", "letter-spacing": 0.5 });
    S("rect", { x: 285, y: 196, width: 80, height: 66, fill: "#2a2312", stroke: C.orange, "stroke-width": 2, rx: 6 }, g);
    TX(g, 325, 224, "W, b", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 325, 246, "3×3 conv + ReLU", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
    /* self-loop arrow (right side, clear of the caption text) */
    S("path", { d: "M 367 208 C 404 192 404 248 367 236", fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
    arrowHead(367, 236, "d", C.orange, g);
    TX(g, 325, 292, "H_d = max(0, W∗H_{d−1}+b)", { "font-size": 10.5, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
    TX(g, 325, 314, "same W every time — Eq. (4)", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 420, y1: 245, x2: 448, y2: 245, stroke: C.grey, "stroke-width": 2 }, g);
    arrowHead(451, 245, "r", C.grey, g);
    /* reconstruction */
    card(g, 455, 150, 150, 190, C.teal);
    TX(g, 530, 172, "RECONSTRUCTION f₃", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "middle", "letter-spacing": 1 });
    S("rect", { x: 470, y: 186, width: 120, height: 60, fill: "#122b24", stroke: C.line }, g);
    TX(g, 530, 212, "2 conv layers", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 530, 230, "H_D → ŷ", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 530, 268, "inverse of embedding:", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    TX(g, 530, 286, "features → pixels", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    /* unfolded chain */
    card(g, 625, 150, 290, 190, C.purple);
    TX(g, 770, 172, "UNFOLDED = 20-LAYER DEEP", { "font-size": 11, "font-weight": 700, fill: C.purple, "text-anchor": "middle", "letter-spacing": 1 });
    var bx0 = 645;
    for (var i = 0; i < 5; i++) {
      S("rect", { x: bx0 + i * 46, y: 196, width: 36, height: 40, fill: "#241b33", stroke: C.purple, "stroke-width": 1.5, rx: 4 }, g);
      TX(g, bx0 + i * 46 + 18, 221, "W", { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      if (i < 4) { S("line", { x1: bx0 + i * 46 + 38, y1: 216, x2: bx0 + i * 46 + 44, y2: 216, stroke: C.grey, "stroke-width": 2 }, g); }
    }
    TX(g, bx0 + 5 * 46 - 2, 221, "…", { "font-size": 16, "font-weight": 700, fill: C.sub });
    S("rect", { x: bx0 + 5 * 46 + 14, y: 196, width: 36, height: 40, fill: "#241b33", stroke: C.purple, "stroke-width": 1.5, rx: 4 }, g);
    TX(g, bx0 + 5 * 46 + 32, 221, "W", { "font-size": 13, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    TX(g, 770, 266, "H₀ → H₁ → … → H₁₆", { "font-size": 12.5, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
    TX(g, 770, 290, "f₂(H) = gᴰ(H)   — Eq. (5)", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 770, 314, "16 recursions × 3×3 filter", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    /* bottom takeaway */
    card(g, 45, 360, 870, 76, C.teal);
    TX(g, 60, 386, "RECEPTIVE FIELD GROWS ONE PIXEL RING PER RECURSION", { "font-size": 11.5, "font-weight": 700, fill: C.teal, "letter-spacing": 1.5 });
    TX(g, 60, 410, "SRCNN: 13×13 after 3 unshared layers      DRCN: 41×41 after 16 shared recursions", { "font-size": 13.5, fill: C.ink });
    TX(g, 60, 428, "…and the inference net carries the parameters of a SINGLE convolution.", { "font-size": 12, fill: C.sub });
    strip(g, 462, "The whole model: embed, recurse with one filter, reconstruct.", C.line);
  });
  /* ============ Scene 3: why the naive chain fails ============ */
  step("The basic model would not train deeply",
    "Backprop through 16 applications of the same layer multiplies the same Jacobian 16 times.", function (g) {
    /* gradient multiplication visual */
    card(g, 45, 126, 500, 190, C.red);
    TX(g, 60, 150, "BACKPROP THROUGH THE CHAIN", { "font-size": 11, "font-weight": 700, fill: C.red, "letter-spacing": 1.5 });
    var bx = 70;
    for (var i = 0; i < 6; i++) {
      S("rect", { x: bx + i * 70, y: 170, width: 52, height: 34, fill: "#2a1620", stroke: C.red, rx: 4, "stroke-width": 1.5 }, g);
      TX(g, bx + i * 70 + 26, 192, "g", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      if (i < 5) TX(g, bx + i * 70 + 60, 192, "×", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    }
    TX(g, bx + 5 * 70 + 44, 192, "…", { "font-size": 15, fill: C.sub });
    TX(g, 60, 232, "∂L/∂H₀ ∝ J·J·…·J  (16 factors of the SAME Jacobian)", { "font-size": 13, fill: C.ink });
    TX(g, 60, 258, "‖J‖ > 1  →  explodes exponentially   (long-term components blow up)", { "font-size": 12.5, fill: C.orange });
    TX(g, 60, 280, "‖J‖ < 1  →  vanishes to the zero vector (distant pixels unlearnable)", { "font-size": 12.5, fill: C.blue });
    TX(g, 60, 304, "Result: the basic recursive net FAILED to train deeply.", { "font-size": 13, "font-weight": 700, fill: C.red });
    /* input copy card */
    card(g, 565, 126, 350, 190, C.orange);
    TX(g, 580, 150, "AND THE INPUT ITSELF", { "font-size": 11, "font-weight": 700, fill: C.orange, "letter-spacing": 1.5 });
    TX(g, 580, 176, "ŷ ≈ x in super-resolution — the output is", { "font-size": 13, fill: C.ink });
    TX(g, 580, 196, "nearly a copy of the input.", { "font-size": 13, fill: C.ink });
    TX(g, 580, 220, "But a recursive layer cannot store an", { "font-size": 13, fill: C.sub });
    TX(g, 580, 240, "exact copy of x through 16 forwards:", { "font-size": 13, fill: C.sub });
    TX(g, 580, 260, "each conv-ReLU attenuates and shifts it.", { "font-size": 13, fill: C.sub });
    TX(g, 580, 286, "Optimal depth D? Unknown a priori —", { "font-size": 13, fill: C.sub });
    TX(g, 580, 306, "finding it means training many nets.", { "font-size": 13, fill: C.sub });
    /* two fixes preview */
    card(g, 45, 332, 870, 108, C.teal);
    TX(g, 60, 356, "DRCN'S TWO FIXES  (Section 3.2)", { "font-size": 11.5, "font-weight": 700, fill: C.teal, "letter-spacing": 1.5 });
    S("circle", { cx: 80, cy: 384, r: 10, fill: C.teal }, g);
    TX(g, 80, 389, "1", { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
    TX(g, 100, 382, "RECURSIVE-SUPERVISION — supervise the prediction of EVERY recursion,", { "font-size": 13, fill: C.ink });
    TX(g, 100, 402, "so each depth gets its own gradient path (kills explode/vanish).", { "font-size": 13, fill: C.sub });
    S("circle", { cx: 80, cy: 422, r: 10, fill: C.purple }, g);
    TX(g, 80, 427, "2", { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
    TX(g, 100, 426, "SKIP-CONNECTION — feed x straight into reconstruction:  ŷ_d = x + f₃(H_d).", { "font-size": 13, fill: C.ink });
    strip(g, 462, "Depth is cheap; DEPTH IS HARD. Two changes make it trainable.", C.line);
  });

  /* ============ Scene 4: the advanced model (Fig. 3a) ============ */
  step("Recursive-supervision + skip-connection",
    "Every intermediate state gets decoded by ONE shared reconstruction net and supervised.", function (g) {
    /* input */
    S("rect", { x: 45, y: 250, width: 64, height: 34, fill: "#182230", stroke: C.line }, g);
    TX(g, 77, 272, "x", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    S("line", { x1: 109, y1: 267, x2: 129, y2: 267, stroke: C.grey, "stroke-width": 2 }, g);
    arrowHead(132, 267, "r", C.grey, g);
    /* embed */
    S("rect", { x: 135, y: 250, width: 66, height: 34, fill: "#14232f", stroke: C.blue }, g);
    TX(g, 168, 272, "f₁", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    S("line", { x1: 201, y1: 267, x2: 221, y2: 267, stroke: C.grey, "stroke-width": 2 }, g);
    arrowHead(224, 267, "r", C.grey, g);
    /* recursion chain H1 H3 H5 ... HD */
    var hs = [235, 315, 395];
    var labs = ["H₁", "H₃", "H_D"];
    for (var i = 0; i < 3; i++) {
      S("rect", { x: hs[i], y: 245, width: 46, height: 44, fill: "#2a2312", stroke: C.orange, "stroke-width": 1.5, rx: 4 }, g);
      TX(g, hs[i] + 23, 272, labs[i], { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    }
    TX(g, 296, 272, "→", { "font-size": 15, fill: C.dim });
    TX(g, 376, 272, "→", { "font-size": 15, fill: C.dim });
    TX(g, 456, 234, "W", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 456, 248, "…×16", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 441, y1: 267, x2: 465, y2: 267, stroke: C.grey, "stroke-width": 2 }, g);
    arrowHead(468, 267, "r", C.grey, g);
    /* shared recon net */
    S("rect", { x: 472, y: 222, width: 76, height: 90, fill: "#122b24", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 510, 258, "Recon", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 510, 276, "Net f₃", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 510, 300, "SHARED", { "font-size": 10, "font-weight": 700, fill: C.dim, "text-anchor": "middle", "letter-spacing": 1.5 });
    /* outputs from each state */
    S("line", { x1: 258, y1: 245, x2: 258, y2: 172, stroke: C.teal, "stroke-width": 1.5 }, g);
    arrowHead(258, 169, "u", C.teal, g);
    S("line", { x1: 548, y1: 240, x2: 580, y2: 186, stroke: C.teal, "stroke-width": 1.5 }, g);
    arrowHead(582, 183, "u", C.teal, g);
    var outs = [[230, 138, "ŷ₁"], [330, 138, "ŷ_d−1"], [430, 138, "ŷ_d"], [530, 138, "ŷ_D"]];
    for (var o = 0; o < outs.length; o++) {
      S("rect", { x: outs[o][0], y: outs[o][1], width: 64, height: 30, fill: "#122b24", stroke: C.teal, rx: 4 }, g);
      TX(g, outs[o][0] + 32, outs[o][1] + 20, outs[o][2], { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    }
    /* weights + sum */
    var ws = [262, 362, 462, 562];
    var wl = ["w₁", "w_d−1", "w_d", "w_D"];
    for (var w = 0; w < 4; w++) {
      TX(g, ws[w], 196, wl[w], { "font-size": 11.5, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
      S("line", { x1: ws[w], y1: 168, x2: 700, y2: 258, stroke: C.purple, "stroke-width": 1.2, "stroke-opacity": 0.6 }, g);
    }
    S("circle", { cx: 700, cy: 267, r: 15, fill: "#241b33", stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 700, 273, "Σ", { "font-size": 16, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    S("line", { x1: 715, y1: 267, x2: 750, y2: 267, stroke: C.grey, "stroke-width": 2 }, g);
    arrowHead(753, 267, "r", C.grey, g);
    S("rect", { x: 758, y: 248, width: 80, height: 38, fill: "#1a222c", stroke: C.ink, rx: 4 }, g);
    TX(g, 798, 272, "ŷ final", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 798, 306, "Σ w_d·ŷ_d — Eq. (10)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    /* skip connection arc from x under the chain into Recon Net */
    S("path", { d: "M 77 286 C 90 338 320 344 498 322", fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
    arrowHead(500, 318, "u", C.red, g);
    TX(g, 520, 333, "SKIP-CONNECTION:  f₃(x, H_d) = x + f₃(H_d) — Eq. (9)", { "font-size": 12.5, "font-weight": 700, fill: C.red });
    /* bottom: loss */
    card(g, 45, 340, 870, 96, C.blue);
    TX(g, 60, 364, "ONE LOSS SUPERVISES EVERYTHING — Eq. (13)", { "font-size": 11.5, "font-weight": 700, fill: C.blue, "letter-spacing": 1.5 });
    TX(g, 60, 392, "L = α·l₁ + (1−α)·l₂ + β‖θ‖²", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 340, 392, "l₁: all D single predictions vs ground truth (Eq. 11)  →  gradient at every depth", { "font-size": 12.5, fill: C.sub });
    TX(g, 340, 414, "l₂: the ensemble prediction (Eq. 12)     β‖θ‖²: weight decay     α: high early, decays", { "font-size": 12.5, fill: C.sub });
    strip(g, 462, "Supervise every recursion, share one decoder, add the input back — deep recursion trains.", C.line);
  });
  /* ============ Scene 5: training recipe ============ */
  step("Training a 20-layer recurrent net",
    "Small data, careful init, patient optimization — about 6 days on one Titan X.", function (g) {
    card(g, 45, 126, 420, 300, C.blue);
    TX(g, 60, 150, "DATA & PATCHES", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 1.5 });
    TX(g, 60, 178, "91 training images (Yang et al.)", { "font-size": 13, fill: C.ink });
    TX(g, 60, 202, "41×41 patches, stride 21, batch 64", { "font-size": 13, fill: C.ink });
    TX(g, 60, 226, "Luminance channel only", { "font-size": 13, fill: C.ink });
    TX(g, 60, 250, "16 recursions by default", { "font-size": 13, fill: C.ink });
    /* patch sketch */
    S("rect", { x: 60, y: 268, width: 150, height: 150, fill: "#141c27", stroke: C.line }, g);
    for (var r = 0; r < 6; r++) for (var c = 0; c < 6; c++) {
      S("rect", { x: 63 + c * 24, y: 271 + r * 24, width: 22, height: 22, fill: (r + c) % 2 === 0 ? "#182230" : "#141c27" }, g);
    }
    S("rect", { x: 63, y: 271, width: 24 * 3 - 2, height: 24 * 3 - 2, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    S("rect", { x: 63 + 24, y: 271 + 24, width: 24 * 3 - 2, height: 24 * 3 - 2, fill: "none", stroke: C.teal, "stroke-width": 2 });
    TX(g, 230, 300, "stride 21 < patch 41:", { "font-size": 12.5, fill: C.sub });
    TX(g, 230, 320, "patches OVERLAP —", { "font-size": 12.5, fill: C.sub });
    TX(g, 230, 340, "91 images become", { "font-size": 12.5, fill: C.sub });
    TX(g, 230, 360, "plenty of training data.", { "font-size": 12.5, fill: C.sub });
    TX(g, 230, 396, "blue square = one patch,", { "font-size": 12.5, fill: C.sub });
    TX(g, 230, 414, "teal = the next, shifted.", { "font-size": 12.5, fill: C.sub });
    /* init card */
    card(g, 495, 126, 420, 140, C.orange);
    TX(g, 510, 150, "INITIALIZATION THAT SAVES TRAINING", { "font-size": 11, "font-weight": 700, fill: C.orange, "letter-spacing": 1.5 });
    TX(g, 510, 178, "Recursive conv: weights = 0 (except self-connections),", { "font-size": 13, fill: C.ink });
    TX(g, 510, 198, "biases = 0  →  chain starts near identity.", { "font-size": 13, fill: C.ink });
    TX(g, 510, 226, "Non-recursive convs: He initialization.", { "font-size": 13, fill: C.sub });
    TX(g, 510, 250, "Without this, epoch 1 already explodes.", { "font-size": 13, fill: C.sub });
    /* optimization card */
    card(g, 495, 286, 420, 140, C.teal);
    TX(g, 510, 310, "OPTIMIZATION", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.5 });
    TX(g, 510, 338, "SGD, momentum 0.9, weight decay 1e-4, batch 64", { "font-size": 13, fill: C.ink });
    TX(g, 510, 362, "lr 0.01; ÷10 if val error stalls 5 epochs;", { "font-size": 13, fill: C.ink });
    TX(g, 510, 382, "stop below 1e-6.  ≈ 6 days, one Titan X.", { "font-size": 13, fill: C.ink });
    TX(g, 510, 410, "MatConvNet · α decays from high to blend l₁ → l₂", { "font-size": 12.5, fill: C.sub });
    strip(g, 462, "Tiny dataset, overlapping patches, zero-init recursion — deep recursion becomes trainable.", C.line);
  });

  /* ============ Scene 6: headline results ============ */
  step("Headline: +1 dB over SRCNN on Set5, best on all 12 cells",
    "Table 1 (PSNR/SSIM) — DRCN leads every dataset × scale combination.", function (g) {
    /* Set5 x2 bars */
    card(g, 45, 126, 430, 176, C.blue);
    TX(g, 60, 150, "SET5, ×2 — PSNR (dB)", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 1.5 });
    hbar(g, 170, 164, 200, 0.72, C.grey, "Bicubic 33.66");
    hbar(g, 170, 190, 200, 0.90, C.grey, "SRCNN 36.66");
    hbar(g, 170, 216, 200, 0.86, C.grey, "SelfEx 36.49");
    hbar(g, 170, 246, 200, 1.0, C.teal, "DRCN 37.63");
    TX(g, 60, 262, "+0.97 dB", { "font-size": 14, "font-weight": 700, fill: C.teal });
    TX(g, 60, 284, "over the best", { "font-size": 11.5, fill: C.sub });
    TX(g, 60, 298, "prior method", { "font-size": 11.5, fill: C.sub });
    /* Urban100 x4 bars */
    card(g, 495, 126, 420, 176, C.purple);
    TX(g, 510, 150, "URBAN100, ×4 — PSNR (dB)", { "font-size": 11, "font-weight": 700, fill: C.purple, "letter-spacing": 1.5 });
    hbar(g, 620, 164, 195, 0.80, C.grey, "SRCNN 24.52");
    hbar(g, 620, 190, 195, 0.82, C.grey, "SelfEx 24.79");
    hbar(g, 620, 220, 195, 1.0, C.teal, "DRCN 25.14");
    TX(g, 510, 262, "+0.35 dB", { "font-size": 14, "font-weight": 700, fill: C.teal });
    TX(g, 510, 284, "on the hardest", { "font-size": 11.5, fill: C.sub });
    TX(g, 510, 298, "urban benchmark", { "font-size": 11.5, fill: C.sub });
    /* recursion sweep */
    card(g, 45, 322, 430, 114, C.orange);
    TX(g, 60, 346, "MORE RECURSIONS = BETTER (Fig. 8, Set5 ×3)", { "font-size": 11, "font-weight": 700, fill: C.orange, "letter-spacing": 1.2 });
    var pts = [[90, 414, 32.6], [170, 386, 33.3], [250, 356, 33.8], [330, 352, 33.8]];
    for (var p = 0; p < pts.length - 1; p++) {
      S("line", { x1: pts[p][0], y1: pts[p][1], x2: pts[p + 1][0], y2: pts[p + 1][1], stroke: C.orange, "stroke-width": 2.5 }, g);
    }
    for (var q = 0; q < pts.length; q++) {
      S("circle", { cx: pts[q][0], cy: pts[q][1], r: 4, fill: C.orange }, g);
      TX(g, pts[q][0], 430, "D=" + [1, 6, 11, 16][q], { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    }
    TX(g, 380, 372, "same", { "font-size": 11.5, fill: C.dim });
    TX(g, 380, 388, "params", { "font-size": 11.5, fill: C.dim });
    TX(g, 380, 404, "at every", { "font-size": 11.5, fill: C.dim });
    TX(g, 380, 420, "depth →", { "font-size": 11.5, fill: C.dim });
    /* ensemble card */
    card(g, 495, 322, 420, 114, C.teal);
    TX(g, 510, 346, "ENSEMBLE BEATS EVERY SINGLE DEPTH (Fig. 9)", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.2 });
    TX(g, 510, 370, "No recursion depth is best at all scales:", { "font-size": 12.5, fill: C.sub });
    TX(g, 510, 390, "×2 peaks near d=5, ×4 keeps climbing.", { "font-size": 12.5, fill: C.sub });
    TX(g, 510, 410, "Blending ŷ₁…ŷ₁₆ with learned w_d wins", { "font-size": 12.5, fill: C.ink });
    TX(g, 510, 428, "at every scale — 37.63 / 33.82 / 31.53 dB.", { "font-size": 12.5, fill: C.ink });
    strip(g, 462, "Table 1: DRCN wins all 12 dataset×scale cells — recursion + supervision = 2016's SR state of the art.", C.line);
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
    TX(svg, 40, 54, "Deeply-Recursive Convolutional Network for Image Super-Resolution", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kim, Lee, Lee — CVPR 2016 — one 3x3 filter applied 16 times with recursive supervision", { "font-size": 17, fill: C.sub });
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