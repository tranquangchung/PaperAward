/* gaussian-grouping-eccv2024.js — animation for "Gaussian Grouping: Segment
   and Edit Anything in 3D Scenes" — Ye, Danelljan, Yu, Ke — ECCV 2024.
   6 scenes: blind splatting -> mask prep -> identity encoding -> two losses
   -> grouped editing -> segmentation + efficiency headline. */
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
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color || C.line, "stroke-opacity": 0.55 }, g);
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
  function numDot(g, x, y, r, color, label) {
    S("circle", { cx: x, cy: y, r: r, fill: color }, g);
    TX(g, x, y + 4.5, label, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }
  function blob(g, x, y, rx, ry, rot, color) {
    S("ellipse", { cx: x, cy: y, rx: rx, ry: ry, fill: color, opacity: 0.85, transform: "rotate(" + rot + " " + x + " " + y + ")" }, g);
  }

  /* ============ Scene 1: splatting is blind to objects ============ */
  step("Gaussian Splatting renders, but cannot answer 'which blob is the chair?'",
    "Segmentation lived in separate NeRF feature fields — slow, per-object.", function (g) {
    card(g, 45, 126, 420, 310, C.orange);
    TX(g, 60, 152, "3DGS: FAST BUT OBJECT-BLIND", { "font-size": 12.5, "font-weight": 700, fill: C.orange });
    blob(g, 150, 230, 46, 20, -8, C.grey);
    blob(g, 260, 210, 34, 16, 10, C.grey);
    blob(g, 350, 250, 40, 18, -4, C.grey);
    blob(g, 200, 300, 30, 14, 6, C.grey);
    blob(g, 320, 320, 36, 16, -10, C.grey);
    TX(g, 60, 372, "every Gaussian = centroid, size, rotation,", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 396, "opacity, color — nothing says 'object'", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 420, "ask for 'the chair': no answer", { "font-size": 12.5, fill: C.red });

    card(g, 535, 126, 380, 310, C.blue);
    TX(g, 550, 152, "SEMANTIC FIELDS: SLOW FIX", { "font-size": 12.5, "font-weight": 700, fill: C.blue });
    TX(g, 550, 186, "LERF / DFF: CLIP features on NeRF", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 210, "blurry heatmaps, rough localization", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 240, "SA3D: inverse rendering per target", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 264, "~35 min TRAIN + RENDER per object", { "font-size": 12.5, fill: C.red });
    TX(g, 550, 288, "no concurrent multi-object editing", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 330, "the question this paper asks:", { "font-size": 12.5, fill: C.sub });
    TX(g, 550, 356, "can identity live INSIDE the splats?", { "font-size": 13, "font-weight": 700, fill: C.teal });
    strip(g, 462, "Goal: reconstruct AND segment AND edit anything — in one model", C.line);
  });

  /* ============ Scene 2: masks in, consistent IDs out ============ */
  step("Step 1-2: SAM everything-masks per view, then a video tracker links them",
    "Multi-view photos treated as a video — association done once, offline.", function (g) {
    card(g, 45, 126, 260, 300, C.orange);
    TX(g, 60, 152, "(a) SAM PER VIEW", { "font-size": 12.5, "font-weight": 700, fill: C.orange });
    var vs = [0, 1], i;
    for (i = 0; i < 2; i++) {
      S("rect", { x: 62 + i * 118, y: 170, width: 104, height: 76, fill: "#10161d", stroke: C.line }, g);
      TX(g, 114 + i * 118, 166, "View " + (i + 1), { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    }
    blob(g, 96, 200, 20, 12, 0, C.red); blob(g, 140, 216, 16, 10, 0, C.blue); blob(g, 108, 232, 14, 9, 0, C.teal);
    blob(g, 214, 196, 18, 11, 0, C.teal); blob(g, 252, 214, 16, 10, 0, C.orange); blob(g, 226, 232, 14, 9, 0, C.red);
    TX(g, 96, 268, "ids: 7,2,5", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    TX(g, 214, 268, "ids: 3,9,7", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    TX(g, 60, 300, "dense masks, no prompts,", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 322, "no identity links between", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 344, "views — numbers are noise", { "font-size": 12.5, fill: C.red });
    TX(g, 60, 376, "1 min (not 1 h) at 2K iter", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 60, 396, "= over 60x faster than", { "font-size": 12, fill: C.sub });
    TX(g, 60, 414, "per-iteration linear assign", { "font-size": 12, fill: C.sub });

    card(g, 368, 126, 244, 300, C.teal);
    TX(g, 383, 152, "(b) CONSISTENT IDs", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    for (i = 0; i < 2; i++) {
      S("rect", { x: 385 + i * 112, y: 170, width: 98, height: 76, fill: "#10161d", stroke: C.line }, g);
      TX(g, 434 + i * 112, 166, "View " + (i + 1), { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    }
    blob(g, 418, 200, 19, 12, 0, C.red); blob(g, 460, 216, 15, 10, 0, C.blue); blob(g, 428, 232, 13, 9, 0, C.teal);
    blob(g, 532, 196, 17, 11, 0, C.teal); blob(g, 568, 214, 15, 10, 0, C.orange); blob(g, 542, 232, 13, 9, 0, C.red);
    TX(g, 418, 268, "ids: 1,2,3", { "font-size": 11.5, fill: C.teal, "text-anchor": "middle" });
    TX(g, 532, 268, "ids: 3,4,1", { "font-size": 11.5, fill: C.teal, "text-anchor": "middle" });
    TX(g, 383, 300, "same color = same object", { "font-size": 12.5, fill: C.ink });
    TX(g, 383, 322, "in every view; tracker also", { "font-size": 12.5, fill: C.ink });
    TX(g, 383, 344, "counts K = 4 identities here", { "font-size": 12.5, fill: C.ink });

    card(g, 640, 126, 275, 300, C.purple);
    TX(g, 655, 152, "WHY OFFLINE WORKS", { "font-size": 12.5, "font-weight": 700, fill: C.purple });
    TX(g, 655, 186, "linear assignment inside the", { "font-size": 12.5, fill: C.ink });
    TX(g, 655, 208, "loop has unstable gradients", { "font-size": 12.5, fill: C.ink });
    TX(g, 655, 230, "early, when masks are random", { "font-size": 12.5, fill: C.ink });
    TX(g, 655, 260, "it also hurts reconstruction", { "font-size": 12.5, fill: C.ink });
    TX(g, 655, 282, "(rope detail lost, Fig. 4)", { "font-size": 12.5, fill: C.ink });
    TX(g, 655, 316, "tracker errors are recoverable:", { "font-size": 12.5, fill: C.sub });
    TX(g, 655, 338, "shared 3D re-labels lost masks", { "font-size": 12.5, fill: C.teal });
    TX(g, 655, 360, "during multi-view render", { "font-size": 12.5, fill: C.teal });
    S("line", { x1: 313, y1: 250, x2: 356, y2: 250, stroke: C.teal, "stroke-width": 2 }, g);
    arrowHead(356, 250, "r", C.teal, g);
    TX(g, 336, 232, "zero-shot", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
    TX(g, 336, 274, "tracker", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
    strip(g, 462, "Supervision ready: K identities, consistent across all training views", C.line);
  });
  /* ============ Scene 3: identity lives inside the Gaussians ============ */
  step("Step 3-4: each Gaussian hides a 16-dim identity encoding, learned",
    "Identity is just another attribute — optimized jointly with shape and color.", function (g) {
    card(g, 45, 126, 300, 300, C.orange);
    TX(g, 60, 152, "A SPLAT GAINS ONE ATTRIBUTE", { "font-size": 12.5, "font-weight": 700, fill: C.orange });
    TX(g, 60, 186, "position  p,  scale  s,", { "font-size": 13, fill: C.ink });
    TX(g, 60, 208, "rotation  q,  opacity  a,", { "font-size": 13, fill: C.ink });
    TX(g, 60, 230, "color  c   (spherical harmonics)", { "font-size": 13, fill: C.ink });
    TX(g, 60, 262, "+  identity encoding  e", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 60, 286, "16 coefficients, SH degree 0:", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 308, "smooth across neighbors, no", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 330, "per-splat random codes", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 362, "one shared MLP f maps a pixel", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 384, "to a distribution over K IDs", { "font-size": 12.5, fill: C.sub });

    card(g, 370, 126, 265, 300, C.teal);
    TX(g, 385, 152, "RENDER AN ID MAP", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 385, 184, "splat e like color —", { "font-size": 12.5, fill: C.ink });
    TX(g, 385, 206, "alpha-blend it (Eq. 1):", { "font-size": 12.5, fill: C.ink });
    TX(g, 385, 240, "E_id = sum_i  T_i a_i e_i", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
    TX(g, 385, 262, "T_i = transmittance before i", { "font-size": 11.5, fill: C.dim });
    TX(g, 385, 300, "pixel -> f(E_id) -> softmax", { "font-size": 12.5, fill: C.ink });
    TX(g, 385, 322, "-> probability for each ID", { "font-size": 12.5, fill: C.ink });
    TX(g, 385, 356, "argmax = the object at", { "font-size": 12.5, fill: C.sub });
    TX(g, 385, 378, "that pixel, in any view", { "font-size": 12.5, fill: C.sub });

    card(g, 660, 126, 255, 300, C.blue);
    TX(g, 675, 152, "INIT: RANDOM-SHAPED", { "font-size": 12.5, "font-weight": 700, fill: C.blue });
    var pts = [[700, 190], [760, 175], [830, 195], [715, 240], [790, 235], [855, 250], [735, 285], [810, 290]];
    var cols = [C.red, C.red, C.teal, C.red, C.teal, C.orange, C.orange, C.blue], i;
    for (i = 0; i < pts.length; i++) blob(g, pts[i][0], pts[i][1], 20, 12, (i * 23) % 40 - 20, cols[i]);
    TX(g, 675, 330, "encodings initialized small and", { "font-size": 12.5, fill: C.ink });
    TX(g, 675, 352, "near-identical, then pulled apart", { "font-size": 12.5, fill: C.ink });
    TX(g, 675, 374, "by the two losses (next scene)", { "font-size": 12.5, fill: C.red });
    strip(g, 462, "No masks needed at inference time — identities are baked into the Gaussians", C.teal);
  });

  /* ============ Scene 4: two losses, one joint optimization ============ */
  step("Step 5-7: two losses pull encodings apart in 2D and in 3D",
    "One A100, 30K iterations — reconstruction and segmentation train together.", function (g) {
    card(g, 45, 126, 420, 160, C.teal);
    TX(g, 60, 152, "2D: CROSS-ENTROPY ON THE ID MAP", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 60, 184, "L2d = - sum_pixels  log f(E_id)_correct", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 60, 212, "supervision = tracker labels re-rendered", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 234, "into each training view (Eq. 2); weights", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 256, "the identity map where masks are sure", { "font-size": 12.5, fill: C.ink });

    card(g, 45, 300, 420, 126, C.orange);
    TX(g, 60, 326, "3D: kNN CONSISTENCY (Eq. 3)", { "font-size": 12.5, "font-weight": 700, fill: C.orange });
    var pts2 = [[95, 358], [120, 350], [107, 378], [135, 370], [185, 356], [210, 368], [195, 390], [225, 382]];
    var cols2 = [C.red, C.red, C.red, C.red, C.teal, C.teal, C.teal, C.teal], i;
    for (i = 0; i < pts2.length; i++) dot(g, pts2[i][0], pts2[i][1], 5, cols2[i]);
    S("circle", { cx: 115, cy: 364, r: 30, fill: "none", stroke: C.orange, "stroke-dasharray": "4 3" }, g);
    S("circle", { cx: 205, cy: 372, r: 27, fill: "none", stroke: C.orange, "stroke-dasharray": "4 3" }, g);
    TX(g, 268, 350, "sample m = 1000 points, k = 5", { "font-size": 11.5, fill: C.ink });
    TX(g, 268, 368, "nearest neighbors; KL between", { "font-size": 11.5, fill: C.ink });
    TX(g, 268, 386, "their identity distributions", { "font-size": 11.5, fill: C.ink });
    TX(g, 268, 408, "-> no see-through bear pixels", { "font-size": 11.5, "font-weight": 700, fill: C.orange });

    card(g, 495, 126, 420, 300, C.purple);
    TX(g, 510, 152, "JOINT OBJECTIVE (Eq. 4)", { "font-size": 12.5, "font-weight": 700, fill: C.purple });
    TX(g, 510, 186, "L = L_photo + l2d L2d + l3d L3d", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
    TX(g, 510, 212, "l2d = 1.0,  l3d = 2.0", { "font-size": 12.5, fill: C.ink });
    TX(g, 510, 234, "(3D weight higher: it stops color", { "font-size": 12, fill: C.dim });
    TX(g, 510, 252, "leaking identity across objects)", { "font-size": 12, fill: C.dim });
    TX(g, 510, 286, "all splat attributes update together:", { "font-size": 12.5, fill: C.sub });
    TX(g, 510, 308, "geometry keeps rendering well while", { "font-size": 12.5, fill: C.sub });
    TX(g, 510, 328, "encodings sharpen into objects", { "font-size": 12.5, fill: C.sub });
    TX(g, 510, 362, "density control still runs as in 3DGS,", { "font-size": 12.5, fill: C.sub });
    TX(g, 510, 382, "so the scene never gets chunky", { "font-size": 12.5, fill: C.sub });
    TX(g, 510, 408, "30K iters, one A100 — same budget", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    strip(g, 462, "Result: sharp, view-consistent instance segmentation falls out of plain 3DGS training", C.purple);
  });
  /* ============ Scene 5: the Gaussian Operation List ============ */
  step("Step 8-9: delete, move, or repaint Gaussians — no retraining",
    "Segmentation is just argmax of the identity map; editing is list surgery.", function (g) {
    card(g, 45, 126, 470, 300, C.teal);
    TX(g, 60, 152, "GAUSSIAN OPERATION LIST", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    var ops = [
      ["1", "delete all Gaussians of one ID", "object removal", C.red],
      ["2", "delete + fill holes with a 2D generator", "inpainting", C.orange],
      ["3", "retune the ID's spherical-harmonic colors", "style change", C.purple],
      ["4", "move / swap Gaussians between IDs", "recomposition", C.blue]
    ];
    var i, y;
    for (i = 0; i < ops.length; i++) {
      y = 186 + i * 52;
      numDot(g, 74, y - 4, 10, ops[i][3], ops[i][0]);
      TX(g, 94, y, ops[i][1], { "font-size": 12.5, fill: C.ink });
      TX(g, 94, y + 20, "-> " + ops[i][2], { "font-size": 12, "font-weight": 700, fill: ops[i][3] });
    }
    TX(g, 60, 398, "all edits are concurrent: one model, several", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 416, "objects edited at once, nothing retrained", { "font-size": 12.5, fill: C.sub });

    card(g, 545, 126, 370, 300, C.orange);
    TX(g, 560, 152, "WHAT THE EDITS BUY", { "font-size": 12.5, "font-weight": 700, fill: C.orange });
    TX(g, 560, 186, "inpainting: 1 h train + 20 min fine-tune", { "font-size": 12.5, fill: C.ink });
    TX(g, 560, 206, "(SPIn-NeRF needed ~5 h)", { "font-size": 12, fill: C.dim });
    TX(g, 560, 236, "CLIP edit score, baseline -> ours:", { "font-size": 12.5, fill: C.ink });
    TX(g, 560, 258, "Kitchen inpaint   0.126 -> 0.153", { "font-size": 12.5, fill: C.teal });
    TX(g, 560, 278, "Bear -> panda      0.171 -> 0.178", { "font-size": 12.5, fill: C.teal });
    TX(g, 560, 298, "Truck removal      0.166 -> 0.183", { "font-size": 12.5, fill: C.teal });
    TX(g, 560, 322, "(higher = edit follows the 2D", { "font-size": 12, fill: C.dim });
    TX(g, 560, 340, "model's target better)", { "font-size": 12, fill: C.dim });
    TX(g, 560, 372, "new objects in later frames still", { "font-size": 12.5, fill: C.sub });
    TX(g, 560, 392, "get IDs: grouping extends to video", { "font-size": 12.5, fill: C.sub });
    strip(g, 462, "Edit the scene like a document: pick an ID, run an operation, keep rendering", C.teal);
  });

  /* ============ Scene 6: headline results ============ */
  step("Headline: beat specialized segmenters — reconstruction barely moves",
    "Table 3 mIoU (open-world, higher is better) + efficiency and quality checks.", function (g) {
    card(g, 45, 126, 450, 300, C.teal);
    TX(g, 60, 152, "mIoU, 'figurines' SCENE (TABLE 3)", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    var rows = [
      ["Gaussian Grp.", 69.7, C.teal],
      ["LangSplat", 52.8, C.blue],
      ["DEVA", 46.2, C.purple],
      ["LERF", 33.5, C.grey],
      ["SA3D", 24.9, C.grey]
    ];
    var i, y;
    for (i = 0; i < rows.length; i++) {
      y = 184 + i * 42;
      TX(g, 172, y + 13, rows[i][0], { "font-size": 12.5, fill: rows[i][2] === C.grey ? C.sub : rows[i][2], "text-anchor": "end" });
      hbar(g, 182, y, 210, rows[i][1] / 100, rows[i][2], String(rows[i][1]));
    }
    TX(g, 60, 396, "ramen scene: GG 77.0 vs LERF 28.3,", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 414, "SA3D 7.4 — the gap only grows", { "font-size": 12.5, fill: C.ink });

    card(g, 525, 126, 390, 300, C.orange);
    TX(g, 540, 152, "AND IT COSTS ALMOST NOTHING", { "font-size": 12.5, "font-weight": 700, fill: C.orange });
    TX(g, 540, 188, "render quality (Table 1):", { "font-size": 12.5, fill: C.sub });
    TX(g, 540, 212, "PSNR 28.43 vs 28.69 baseline", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 540, 234, "~170 FPS, still interactive", { "font-size": 12.5, fill: C.ink });
    TX(g, 540, 266, "segmentation speed (Fig. 13):", { "font-size": 12.5, fill: C.sub });
    TX(g, 540, 290, "9 min for ALL objects", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 540, 312, "vs ~35 min PER OBJECT for SA3D", { "font-size": 12.5, fill: C.ink });
    TX(g, 540, 344, "identity encoding adds 16 dims:", { "font-size": 12.5, fill: C.sub });
    TX(g, 540, 366, "32 dims would cost 1.3x time —", { "font-size": 12.5, fill: C.ink });
    TX(g, 540, 386, "16 is enough", { "font-size": 12.5, fill: C.ink });
    strip(g, 462, "One model: 3DGS-speed rendering + open-world instance segmentation + concurrent editing", C.teal);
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
    TX(svg, 40, 54, "Gaussian Grouping: Segment and Edit Anything in 3D Scenes", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ye et al. — ECCV 2024 — identity-encoded Gaussians segment and edit any 3D scene", { "font-size": 17, fill: C.sub });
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