/* localization-cvpr2014.js — animation for "Efficient Object
   Localization Using Convolutional Networks" — Tompson, Goroshin,
   Jain, LeCun, Bregler — CVPR 2014.
   6 scenes: pooling loses pixels -> coarse multi-res heat-map model ->
   Gaussian targets + one loss -> the crop module -> fine offsets +
   joint training -> 2014 scoreboard. */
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

  /* ============ Scene 1: pooling loses pixels ============ */
  step("Pooling loses pixels", "Heat-map peaks can only land on grid cells — the true joint sits between them.", function (g) {
    /* person panel */
    card(g, 80, 150, 200, 260, C.line);
    S("circle", { cx: 180, cy: 198, r: 15, fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
    var segs = [[180, 213, 180, 290], [180, 232, 138, 272], [180, 232, 228, 262],
                [180, 290, 148, 366], [180, 290, 212, 366]];
    for (var i = 0; i < segs.length; i++) {
      S("line", { x1: segs[i][0], y1: segs[i][1], x2: segs[i][2], y2: segs[i][3], stroke: C.sub, "stroke-width": 2 }, g);
    }
    S("circle", { cx: 228, cy: 262, r: 5, fill: C.red }, g);
    TX(g, 236, 258, "true wrist", { "font-size": 12, fill: C.red });
    TX(g, 180, 436, "input image", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

    /* coarse heat-map grid */
    var gx = 390, gy = 150, cell = 34;
    TX(g, gx + 119, 138, "coarse heat-map (pooled)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    for (var r = 0; r < 7; r++) {
      for (var c = 0; c < 7; c++) {
        var v = (r * 7 + c) % 3;
        S("rect", { x: gx + c * cell, y: gy + r * cell, width: cell, height: cell,
                    fill: v === 0 ? "#161e28" : v === 1 ? "#1a2431" : "#1e2a38",
                    stroke: C.line, "stroke-width": 0.5 }, g);
      }
    }
    /* peak cell with orange blob */
    var pc = 4, pr = 3, px = gx + pc * cell, py = gy + pr * cell;
    S("rect", { x: px, y: py, width: cell, height: cell, fill: "#4a3413" }, g);
    S("rect", { x: px + 5, y: py + 5, width: cell - 10, height: cell - 10, fill: "#7c5518" }, g);
    S("rect", { x: px + 10, y: py + 10, width: cell - 20, height: cell - 20, fill: C.orange }, g);
    S("circle", { cx: px + cell / 2, cy: py + cell / 2, r: 3, fill: "#fff" }, g);
    /* true joint offset from cell center */
    var txp = px + cell - 9, typ = py + 9;
    S("line", { x1: txp - 5, y1: typ - 5, x2: txp + 5, y2: typ + 5, stroke: C.red, "stroke-width": 2 }, g);
    S("line", { x1: txp - 5, y1: typ + 5, x2: txp + 5, y2: typ - 5, stroke: C.red, "stroke-width": 2 }, g);
    S("line", { x1: px + cell / 2, y1: py + cell / 2, x2: txp - 7, y2: typ + 6, stroke: C.red, "stroke-width": 1, "stroke-dasharray": "3,3" }, g);
    TX(g, px + cell / 2, py + cell + 16, "peak lands here", { "font-size": 11, fill: C.orange, "text-anchor": "middle" });
    TX(g, px + cell + 6, py + 4, "true joint (±2 px)", { "font-size": 11, fill: C.red });

    /* right annotation */
    TX(g, 660, 168, "Why it matters", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 660, 192, "Every 2×2 pool halves the", { "font-size": 13, fill: C.sub });
    TX(g, 660, 210, "grid; the peak can only sit", { "font-size": 13, fill: C.sub });
    TX(g, 660, 228, "on a cell center — the joint", { "font-size": 13, fill: C.sub });
    TX(g, 660, 246, "itself is sub-pixel.", { "font-size": 13, fill: C.sub });
    card(g, 660, 268, 250, 92, C.line);
    TX(g, 672, 292, "Coarse error (Table 1):", { "font-size": 13, "font-weight": 600, fill: C.ink });
    TX(g, 672, 314, "8× pool — wrist 3.41 px,", { "font-size": 13, fill: C.sub });
    TX(g, 672, 332, "16× pool — wrist 4.16 px", { "font-size": 13, fill: C.sub });
    TX(g, 672, 352, "label noise is only 1.57 px", { "font-size": 12, fill: C.dim });
    TX(g, 660, 388, "Full-resolution features?", { "font-size": 13, fill: C.sub });
    TX(g, 660, 406, "Too expensive. The paper:", { "font-size": 13, fill: C.sub });
    TX(g, 660, 424, "detect coarse, refine locally.", { "font-size": 13, "font-weight": 600, fill: C.teal });
    strip(g, 462, "The problem: pooled heat-map peaks are several pixels off — as off as the labels themselves", C.line);
  });
  /* ============ Scene 2: coarse multi-resolution model ============ */
  step("The coarse heat-map model", "Two overlapping stacks at different scales see the whole body, then 1×1 convs emit 14 heat-maps.", function (g) {
    /* pyramid */
    TX(g, 96, 150, "Gaussian pyramid", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var pyr = [[70, 170, 56, 42], [78, 162, 40, 30], [86, 154, 24, 18]];
    for (var i = 0; i < pyr.length; i++) {
      S("rect", { x: pyr[i][0], y: pyr[i][1], width: pyr[i][2], height: pyr[i][3],
                  fill: "#1a2431", stroke: C.blue, "stroke-width": 1.5 }, g);
    }
    TX(g, 96, 232, "3 levels", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });

    /* red stack (256x256 level) */
    var blocks = ["LCN", "conv", "pool", "conv", "pool", "conv"];
    var bx = 170;
    TX(g, 300, 138, "stack @ 256×256", { "font-size": 12, fill: C.red, "text-anchor": "middle" });
    for (var i = 0; i < blocks.length; i++) {
      card(g, bx, 150, 62, 30, C.red);
      TX(g, bx + 31, 170, blocks[i], { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
      if (i < blocks.length - 1) arrowHead(bx + 66, 165, "r", C.dim, g);
      bx += 74;
    }
    /* blue stack (128x128 level) */
    bx = 170;
    TX(g, 300, 258, "stack @ 128×128 (+upsample)", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
    for (var i = 0; i < blocks.length; i++) {
      card(g, bx, 270, 62, 30, C.blue);
      TX(g, bx + 31, 290, blocks[i], { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
      if (i < blocks.length - 1) arrowHead(bx + 66, 285, "r", C.dim, g);
      bx += 74;
    }
    S("line", { x1: 126, y1: 191, x2: 160, y2: 165, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("line", { x1: 126, y1: 191, x2: 160, y2: 285, stroke: C.dim, "stroke-width": 1.5 }, g);
    /* merge */
    var mx = 630;
    S("circle", { cx: mx, cy: 225, r: 14, fill: "#1a222c", stroke: C.sub }, g);
    TX(g, mx, 231, "+", { "font-size": 18, fill: C.ink, "text-anchor": "middle" });
    arrowHead(mx - 20, 165, "r", C.dim, g);
    S("line", { x1: 614, y1: 165, x2: mx - 16, y2: 215, stroke: C.dim, "stroke-width": 1.5 }, g);
    arrowHead(mx - 20, 285, "r", C.dim, g);
    S("line", { x1: 614, y1: 285, x2: mx - 16, y2: 235, stroke: C.dim, "stroke-width": 1.5 }, g);
    TX(g, mx, 314, "receptive fields overlap on the input", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });

    /* spatial dropout + 1x1 heads */
    arrowHead(mx + 18, 225, "r", C.teal, g);
    card(g, 672, 210, 96, 30, C.orange);
    TX(g, 720, 230, "SpatialDropout", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
    arrowHead(774, 225, "r", C.teal, g);
    var h1 = ["1×1", "1×1", "1×1"];
    for (var i = 0; i < 3; i++) {
      card(g, 780 + i * 30, 212, 24, 26, C.teal);
      TX(g, 792 + i * 30, 229, h1[i], { "font-size": 9, fill: C.ink, "text-anchor": "middle" });
    }
    /* heat-maps out */
    arrowHead(880, 225, "r", C.teal, g);
    S("rect", { x: 888, y: 195, width: 30, height: 60, fill: "#1a2431", stroke: C.teal }, g);
    TX(g, 903, 275, "14 ×", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
    TX(g, 903, 291, "32×32", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });

    /* notes */
    card(g, 70, 330, 380, 100, C.line);
    TX(g, 84, 354, "Why SpatialDropout?", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 84, 376, "Standard dropout after a 1×1 conv starves", { "font-size": 12, fill: C.sub });
    TX(g, 84, 394, "the layers below of gradients (Fig. 5).", { "font-size": 12, fill: C.sub });
    TX(g, 84, 414, "This paper: drop each whole feature map.", { "font-size": 12, fill: C.teal });
    card(g, 480, 330, 430, 100, C.line);
    TX(g, 494, 354, "Scale-invariant by construction", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 494, 376, "FLIC: 320×240 inputs, 7 conv stages.", { "font-size": 12, fill: C.sub });
    TX(g, 494, 394, "MPII: 256×256 inputs, 11 stages.", { "font-size": 12, fill: C.sub });
    TX(g, 494, 414, "One CNN sees the whole body at once.", { "font-size": 12, fill: C.sub });
    strip(g, 462, "Coarse model: overlapping stacks at two scales → SpatialDropout → 14 heat-maps of 32×32", C.line);
  });

  /* ============ Scene 3: Gaussian targets and one loss ============ */
  step("Training: Gaussian targets + MSE", "Blur the labels into Gaussians, score pixels with squared error, augment hard.", function (g) {
    /* left: target vs predicted blob */
    function blob(cx, cy, base, alpha) {
      for (var r = 48; r > 0; r -= 12) {
        S("circle", { cx: cx, cy: cy, r: r, fill: base, opacity: alpha * (1 - r / 60) + 0.05 }, g);
      }
    }
    TX(g, 165, 140, "target (Gaussian)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 105, y: 152, width: 120, height: 120, fill: "#131a23", stroke: C.line }, g);
    blob(165, 212, C.teal, 0.5);
    S("circle", { cx: 165, cy: 212, r: 3, fill: "#fff" }, g);
    TX(g, 236, 195, "σ ≈ 1.5 px", { "font-size": 12, fill: C.teal });
    TX(g, 236, 215, "soft,", { "font-size": 11, fill: C.dim });
    TX(g, 236, 231, "not a", { "font-size": 11, fill: C.dim });
    TX(g, 236, 247, "dot", { "font-size": 11, fill: C.dim });

    TX(g, 165, 300, "prediction", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 105, y: 312, width: 120, height: 120, fill: "#131a23", stroke: C.line }, g);
    for (var r2 = 34; r2 > 0; r2 -= 11) {
      S("circle", { cx: 165, cy: 372, r: r2, fill: C.orange, opacity: 0.45 * (1 - r2 / 46) + 0.05 }, g);
    }
    S("circle", { cx: 165, cy: 372, r: 3, fill: "#fff" }, g);
    S("line", { x1: 165, y1: 282, x2: 165, y2: 332, stroke: C.red, "stroke-width": 1, "stroke-dasharray": "3,3" }, g);

    /* equation card */
    card(g, 310, 150, 320, 110, C.line);
    TX(g, 326, 176, "Coarse loss — Eq. 1", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 326, 204, "E1 = (1/N) Σj Σx,y ‖H′j(x,y) − Hj(x,y)‖²", { "font-size": 15, fill: C.teal });
    TX(g, 326, 232, "plain MSE on blurred targets:", { "font-size": 12, fill: C.sub });
    TX(g, 326, 248, "robust to ±few-px label noise", { "font-size": 12, fill: C.sub });

    /* augmentation */
    card(g, 310, 285, 320, 130, C.line);
    TX(g, 326, 309, "Augmentation (small datasets!)", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 326, 333, "rotate  ±20°", { "font-size": 12, fill: C.sub });
    TX(g, 326, 353, "scale  0.5× – 1.5×", { "font-size": 12, fill: C.sub });
    TX(g, 326, 373, "flip  p = 0.5", { "font-size": 12, fill: C.sub });
    TX(g, 326, 399, "MPII ablation: scale-norm worth", { "font-size": 12, fill: C.sub });
    TX(g, 520, 399, "16 PCKh pts", { "font-size": 13, "font-weight": 700, fill: C.teal });

    /* right: test-time peak + MRF */
    card(g, 660, 150, 250, 265, C.line);
    TX(g, 676, 176, "At test time", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 676, 200, "argmax of each heat-map", { "font-size": 12, fill: C.sub });
    TX(g, 676, 218, "→ coarse (x, y) per joint.", { "font-size": 12, fill: C.sub });
    TX(g, 676, 246, "MRF spatial model:", { "font-size": 12, fill: C.sub });
    TX(g, 676, 264, "15 variables — torso +", { "font-size": 12, fill: C.sub });
    TX(g, 676, 282, "14 joints — enforce", { "font-size": 12, fill: C.sub });
    TX(g, 676, 300, "plausible body layout.", { "font-size": 12, fill: C.sub });
    TX(g, 676, 330, "But peaks are still", { "font-size": 12, fill: C.red });
    TX(g, 676, 348, "pooled. Next scene:", { "font-size": 12, fill: C.red });
    TX(g, 676, 366, "fix them for free.", { "font-size": 12, "font-weight": 600, fill: C.teal });
    strip(g, 462, "Gaussian heat-map targets, MSE loss (Eq. 1), aggressive augmentation — one dense regression", C.line);
  });
  /* ============ Scene 4: the crop module ============ */
  step("The crop module: look where it looked", "Sample the coarse net's own early conv layers around each peak — no new forward pass.", function (g) {
    /* big feature plane 256x256 */
    function plane(x, y, w, h, label, color) {
      S("path", { d: "M " + x + " " + y + " L " + (x + w) + " " + y + " L " + (x + w - 26) + " " + (y - 18) + " L " + (x - 26) + " " + (y - 18) + " Z",
                  fill: "#141c26", stroke: color, "stroke-width": 1.5 }, g);
      S("rect", { x: x, y: y, width: w, height: h, fill: "#182230", stroke: color, "stroke-width": 1.5 }, g);
      TX(g, x - 34, y + h / 2, label, { "font-size": 12, fill: C.sub, "text-anchor": "end" });
    }
    plane(190, 200, 200, 130, "256×256", C.sub);
    plane(300, 330, 100, 62, "128×128", C.sub);
    plane(370, 420, 50, 30, "64×64", C.sub);
    /* dotted projections */
    S("line", { x1: 240, y1: 330, x2: 320, y2: 368, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "2,3" }, g);
    S("line", { x1: 330, y1: 330, x2: 350, y2: 420, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "2,3" }, g);
    /* peak window on big plane */
    S("rect", { x: 300, y: 228, width: 42, height: 32, fill: "#4a3413", stroke: C.orange, "stroke-width": 1.5 }, g);
    S("circle", { cx: 321, cy: 244, r: 3, fill: C.orange }, g);
    TX(g, 352, 226, "peak (x, y)", { "font-size": 12, fill: C.orange });
    /* sampled windows -> output tensors */
    var outs = [["36×36", "14×128×36×36", 190], ["18×18", "14×128×18×18", 285], ["9×9", "14×128×9×9", 365]];
    for (var i = 0; i < outs.length; i++) {
      var oy = outs[i][2];
      S("rect", { x: 480, y: oy, width: 74, height: 44, fill: "#1c1710", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 517, oy + 27, outs[i][0], { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
      S("line", { x1: 392, y1: 250 + i * 14, x2: 472, y2: oy + 22, stroke: C.orange, "stroke-width": 1, "stroke-opacity": 0.5 }, g);
      arrowHead(474, oy + 22, "r", C.dim, g);
      TX(g, 566, oy + 27, outs[i][1], { "font-size": 11, fill: C.sub });
    }
    /* notes */
    card(g, 660, 170, 250, 130, C.line);
    TX(g, 674, 194, "Constant-scale context", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 674, 216, "Every joint sees the same", { "font-size": 12, fill: C.sub });
    TX(g, 674, 234, "pixel window around it,", { "font-size": 12, fill: C.sub });
    TX(g, 674, 252, "at every resolution of the", { "font-size": 12, fill: C.sub });
    TX(g, 674, 270, "first two conv layers.", { "font-size": 12, fill: C.sub });
    card(g, 660, 320, 250, 110, C.line);
    TX(g, 674, 344, "Free, almost", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 674, 366, "The layers already ran —", { "font-size": 12, fill: C.sub });
    TX(g, 674, 384, "cropping is just sampling.", { "font-size": 12, fill: C.sub });
    TX(g, 674, 408, "And gradients backprop through it.", { "font-size": 12, fill: C.sub });
    strip(g, 462, "Crop module: fixed pixel windows around each peak at 36/18/18/9 — the ancestor of STN", C.line);
  });

  /* ============ Scene 5: fine net + one joint loss ============ */
  step("Fine offsets, one loss", "A tiny Siamese net regresses (Δx, Δy); backprop through the crop trains both halves at once.", function (g) {
    /* fine net pipeline */
    var layers = ["7×7 conv", "9×9 conv", "5×5 conv", "upscale+add", "1×1 conv"];
    var bx = 60;
    TX(g, 250, 140, "fine net (per resolution, Siamese)", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
    for (var i = 0; i < layers.length; i++) {
      card(g, bx, 152, 86, 30, C.blue);
      TX(g, bx + 43, 172, layers[i], { "font-size": 10, fill: C.ink, "text-anchor": "middle" });
      if (i < layers.length - 1) arrowHead(bx + 90, 167, "r", C.dim, g);
      bx += 96;
    }
    TX(g, 60, 208, "7 instances (FLIC) / 14 (MPII) share weights", { "font-size": 11, fill: C.dim });
    /* offset output */
    arrowHead(550, 167, "r", C.teal, g);
    card(g, 560, 150, 130, 34, C.teal);
    TX(g, 625, 172, "(Δx, Δy)", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 625, 204, "per joint", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });

    /* correction diagram */
    S("rect", { x: 80, y: 250, width: 170, height: 130, fill: "#131a23", stroke: C.line }, g);
    TX(g, 165, 272, "one grid cell", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    S("circle", { cx: 140, cy: 320, r: 5, fill: C.orange }, g);
    TX(g, 140, 344, "coarse peak", { "font-size": 10, fill: C.orange, "text-anchor": "middle" });
    arrowHead(152, 320, "r", C.teal, g);
    S("line", { x1: 148, y1: 320, x2: 196, y2: 320, stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 176, 310, "+ (Δx,Δy)", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
    S("circle", { cx: 210, cy: 320, r: 5, fill: C.teal }, g);
    TX(g, 210, 344, "final", { "font-size": 10, fill: C.teal, "text-anchor": "middle" });
    TX(g, 290, 324, "sub-pixel correction", { "font-size": 12, fill: C.sub });

    /* joint loss card */
    card(g, 420, 250, 250, 130, C.line);
    TX(g, 436, 276, "Joint objective — Eq. 3", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 436, 304, "E3 = E1 + 0.1 · E2", { "font-size": 16, fill: C.teal });
    TX(g, 436, 330, "E1: coarse MSE   E2: offset MSE", { "font-size": 11, fill: C.sub });
    TX(g, 436, 352, "λ = 0.1 — refinement, not main loss", { "font-size": 11, fill: C.sub });

    /* gradient path */
    card(g, 700, 250, 210, 130, C.line);
    TX(g, 714, 276, "Backprop through crop", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 714, 298, "crop gradients are simply", { "font-size": 11, fill: C.sub });
    TX(g, 714, 314, "added back at the sampled", { "font-size": 11, fill: C.sub });
    TX(g, 714, 330, "pixels of the coarse net.", { "font-size": 11, fill: C.sub });
    TX(g, 714, 356, "One update trains both.", { "font-size": 12, "font-weight": 600, fill: C.purple });
    S("path", { d: "M 700 340 C 620 380, 320 420, 170 396", fill: "none", stroke: C.purple, "stroke-width": 1.5, "stroke-dasharray": "5,4" }, g);
    arrowHead(172, 396, "l", C.purple, g);
    TX(g, 400, 428, "gradient flows back into the coarse net", { "font-size": 11, fill: C.purple, "text-anchor": "middle" });
    strip(g, 462, "Fine Siamese net → (Δx, Δy); E3 = E1 + 0.1·E2 trains the whole cascade in one backprop", C.line);
  });

  /* ============ Scene 6: 2014 scoreboard ============ */
  step("Headline: 2014 state of the art", "MPII full-body PCKh 82.0 vs 44.5; FLIC wrist 60.4; the cascade costs ~20 ms.", function (g) {
    var scale = 2.6, y0 = 380;
    function bar(x, h, color, val, lbl) {
      S("rect", { x: x, y: y0 - h * scale, width: 52, height: h * scale, fill: color, rx: 2 }, g);
      TX(g, x + 26, y0 - h * scale - 8, val, { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, x + 26, y0 + 20, lbl, { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    }
    /* group A: MPII full-body */
    TX(g, 210, 132, "MPII full-body PCKh@0.5", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    bar(130, 44.5, C.blue, "44.5", "Yang&Ramanan");
    bar(230, 82.0, C.teal, "82.0", "this work");
    S("line", { x1: 90, y1: y0, x2: 320, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    /* group B: FLIC wrist */
    TX(g, 520, 132, "FLIC wrist PCK@0.05", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    bar(440, 22.3, C.blue, "22.3", "Jain et al.");
    bar(540, 60.4, C.teal, "60.4", "this work 4×");
    S("line", { x1: 400, y1: y0, x2: 630, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
    /* speed + accuracy callouts */
    card(g, 680, 160, 230, 100, C.line);
    TX(g, 694, 186, "Nearly free (Table 2)", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 694, 210, "8× cascade: 94.2 ms", { "font-size": 13, fill: C.teal });
    TX(g, 694, 230, "vs 4× coarse: 140.0 ms", { "font-size": 12, fill: C.sub });
    card(g, 680, 280, 230, 100, C.line);
    TX(g, 694, 306, "Near label noise (Fig. 11)", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 694, 330, "face STD 3.13 → 1.09 px", { "font-size": 13, fill: C.teal });
    TX(g, 694, 350, "shoulder 4.25 → 2.43 px", { "font-size": 12, fill: C.sub });
    TX(g, 90, 434, "Augmentation alone: 66.0 → 82.0 PCKh (Table 4)", { "font-size": 12, fill: C.dim });
    strip(g, 462, "MPII 82.0 vs 44.5 · FLIC wrist 60.4 · 94 ms — coarse detection + learned local refinement wins 2014", C.line);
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
    TX(svg, 40, 54, "Efficient Object Localization Using Convolutional Networks", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Tompson, Goroshin, Jain, LeCun, Bregler — CVPR 2014 — coarse heat-maps + crop module + fine offsets", { "font-size": 17, fill: C.sub });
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