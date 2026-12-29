/* occnet-cvpr2018.js — animation for "Occupancy Networks: Learning 3D Reconstruction
   in Function Space" — Mescheder et al. — CVPR 2018. 6 scenes: discretization limits ->
   conditional architecture -> MISE extraction -> IoU vs resolution -> benchmarks ->
   headline. */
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
  function numDot(g, x, y, r, color, label) {
    S("circle", { cx: x, cy: y, r: r, fill: color }, g);
    TX(g, x, y + 4.5, label, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }

  /* ============ Scene 1: discretization limits vs a continuous classifier ============ */
  step("Four ways to represent a 3D object — three discretize first",
    "Voxels, points and meshes each fix a discrete structure before learning; occupancy networks fix nothing.", function (g) {
    card(g, 45, 126, 420, 306, C.blue);
    TX(g, 60, 150, "THREE CLASSIC DISCRETIZATIONS", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 1.5 });
    /* (a) voxel grid */
    var pat = ["..###..", ".#####.", ".#####.", "..####.", "..###..", "...#..."];
    for (var r = 0; r < pat.length; r++) {
      for (var c = 0; c < 7; c++) {
        S("rect", { x: 66 + c * 13, y: 176 + r * 13, width: 12, height: 12, fill: pat[r][c] === "#" ? "#1d4a5c" : "none", stroke: pat[r][c] === "#" ? C.teal : C.line, "stroke-width": pat[r][c] === "#" ? 0 : 1 }, g);
      }
    }
    /* (b) point set */
    for (var j = 0; j < 14; j++) {
      var a = (j / 14) * Math.PI * 2;
      S("circle", { cx: 253 + Math.cos(a) * 30, cy: 215 + Math.sin(a) * 30, r: 2.6, fill: C.orange }, g);
    }
    /* (c) mesh */
    var pts = [];
    for (var k = 0; k < 9; k++) {
      var a2 = (k / 9) * Math.PI * 2 - 0.4;
      pts.push([383 + Math.cos(a2) * 30, 215 + Math.sin(a2) * 30]);
    }
    var pd = "M " + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L ") + " Z";
    S("path", { d: pd, fill: "#20304a", "fill-opacity": 0.5, stroke: C.purple, "stroke-width": 1.6 }, g);
    for (var m = 0; m < pts.length; m++) S("circle", { cx: pts[m][0], cy: pts[m][1], r: 2.6, fill: C.purple }, g);
    var caps = [[62, "(a) voxels", "O(res³) memory", C.teal], [190, "(b) point sets", "no closed surface", C.orange], [318, "(c) meshes", "fixed vertices", C.purple]];
    for (var i = 0; i < 3; i++) {
      TX(g, caps[i][0], 284, caps[i][1], { "font-size": 12, "font-weight": 700, fill: caps[i][3] });
      TX(g, caps[i][0], 302, caps[i][2], { "font-size": 11, fill: C.dim });
    }
    TX(g, 60, 340, "Discretizing up front caps the resolution,", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 358, "burns memory, and can still leave holes.", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 396, "This paper: keep it continuous.", { "font-size": 13.5, "font-weight": 700, fill: C.red });
    /* right: occupancy classifier */
    card(g, 495, 126, 420, 306, C.teal);
    TX(g, 510, 150, "(d) OCCUPANCY NETWORK — THIS PAPER", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.5 });
    S("path", { d: "M 640 300 C 618 248 642 196 702 190 C 772 184 802 236 792 276 C 782 316 702 332 640 300 Z", fill: "#f5a623", "fill-opacity": 0.07, stroke: C.orange, "stroke-width": 2.5 }, g);
    var inside = [[670, 232], [712, 216], [748, 242], [702, 266], [662, 272], [732, 286], [692, 296], [756, 266], [722, 246]];
    for (var n1 = 0; n1 < inside.length; n1++) S("circle", { cx: inside[n1][0], cy: inside[n1][1], r: 4, fill: C.red }, g);
    var outside = [[560, 192], [852, 202], [572, 312], [842, 302], [700, 168], [612, 168]];
    for (var n2 = 0; n2 < outside.length; n2++) {
      S("rect", { x: outside[n2][0] - 4.5, y: outside[n2][1] - 4.5, width: 9, height: 9, fill: C.blue, transform: "rotate(45 " + outside[n2][0] + " " + outside[n2][1] + ")" }, g);
    }
    S("circle", { cx: 516, cy: 356, r: 4.5, fill: C.red }, g);
    TX(g, 528, 360, "fθ(p) ≥ τ  →  inside", { "font-size": 12.5, fill: C.sub });
    S("rect", { x: 706, y: 351, width: 9, height: 9, fill: C.blue, transform: "rotate(45 710 356)" }, g);
    TX(g, 722, 360, "fθ(p) < τ  →  outside", { "font-size": 12.5, fill: C.sub });
    TX(g, 510, 396, "Surface = τ-level set {p : fθ(p) = τ}", { "font-size": 13.5, "font-weight": 700, fill: C.ink });
    TX(g, 510, 418, "Query at any resolution → watertight mesh.", { "font-size": 12.5, fill: C.sub });
    strip(g, 462, "A 3D object = one binary classifier over all of R³ — the mesh is its decision boundary.", C.teal);
  });

  /* ============ Scene 2: the conditional architecture ============ */
  step("One conditional classifier: encoder → z → CBN-decoder → occupancy",
    "The same decoder serves images, point clouds and voxels — the encoding modulates every layer.", function (g) {
    card(g, 45, 126, 500, 310, C.purple);
    TX(g, 60, 150, "ONE CONDITIONAL CLASSIFIER, THREE INPUTS", { "font-size": 11, "font-weight": 700, fill: C.purple, "letter-spacing": 1.5 });
    var chips = [["image", 62, 84], ["point cloud", 154, 96], ["32³ voxels", 258, 90]];
    for (var i = 0; i < 3; i++) {
      S("rect", { x: chips[i][1], y: 166, width: chips[i][2], height: 26, fill: "#241d33", stroke: C.purple, rx: 4 }, g);
      TX(g, chips[i][1] + chips[i][2] / 2, 183, chips[i][0], { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    }
    S("line", { x1: 104, y1: 194, x2: 104, y2: 216, stroke: C.dim, "stroke-width": 1.6 }, g);
    arrowHead(104, 220, "d", C.dim, g);
    S("rect", { x: 62, y: 222, width: 200, height: 56, fill: "#17323a", stroke: C.teal, rx: 4 }, g);
    TX(g, 162, 244, "ENCODER", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 162, 262, "ResNet-18 · PointNet · 3D-CNN", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 162, y1: 280, x2: 162, y2: 296, stroke: C.dim, "stroke-width": 1.6 }, g);
    arrowHead(162, 300, "d", C.dim, g);
    S("rect", { x: 62, y: 302, width: 200, height: 32, fill: "#1a222c", stroke: C.line, rx: 4 }, g);
    TX(g, 162, 323, "encoding z  (512-dim)", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
    S("line", { x1: 264, y1: 318, x2: 306, y2: 318, stroke: C.dim, "stroke-width": 1.6 }, g);
    arrowHead(310, 318, "r", C.dim, g);
    S("rect", { x: 312, y: 236, width: 214, height: 116, fill: "#33202b", stroke: C.red, rx: 4 }, g);
    TX(g, 419, 258, "DECODER  fθ", { "font-size": 12.5, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
    TX(g, 419, 278, "5 fully-connected ResNet blocks", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 419, 296, "CBN: z shifts & scales", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 419, 314, "every layer's statistics", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 419, 338, "→ one point p, one probability", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    S("line", { x1: 419, y1: 354, x2: 419, y2: 372, stroke: C.dim, "stroke-width": 1.6 }, g);
    arrowHead(419, 376, "d", C.dim, g);
    S("rect", { x: 312, y: 378, width: 214, height: 34, fill: "#1a222c", stroke: C.teal, rx: 4 }, g);
    TX(g, 419, 400, "query p ∈ R³  →  fθ(p | x)", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 60, 424, "No grid, no connectivity — only weights.", { "font-size": 12, fill: C.dim });
    /* right: training */
    card(g, 575, 126, 340, 310, C.orange);
    TX(g, 590, 150, "TRAINING — EQ. (3)", { "font-size": 11, "font-weight": 700, fill: C.orange, "letter-spacing": 1.5 });
    TX(g, 590, 180, "Sample K = 2048 points per object,", { "font-size": 12.5, fill: C.sub });
    TX(g, 590, 198, "uniformly in the bounding box;", { "font-size": 12.5, fill: C.sub });
    TX(g, 590, 216, "ground truth: 1 inside, 0 outside.", { "font-size": 12.5, fill: C.sub });
    TX(g, 590, 250, "loss = Σ BCE(ō(p), fθ(p | x))", { "font-size": 13, "font-weight": 700, fill: C.orange });
    TX(g, 590, 272, "binary cross-entropy on sampled points;", { "font-size": 11.5, fill: C.dim });
    TX(g, 590, 288, "early stop on IoU / Chamfer-L1.", { "font-size": 11.5, fill: C.dim });
    TX(g, 590, 322, "The CBN trick:", { "font-size": 13, "font-weight": 700, fill: C.purple });
    TX(g, 590, 344, "z supplies shift/scale for every", { "font-size": 12.5, fill: C.sub });
    TX(g, 590, 362, "decoder layer — one network,", { "font-size": 12.5, fill: C.sub });
    TX(g, 590, 380, "three modalities (Table 4b: −CBN", { "font-size": 12.5, fill: C.sub });
    TX(g, 590, 398, "costs 0.049 mean IoU).", { "font-size": 12.5, fill: C.sub });
    strip(g, 462, "Encoder summarizes the input; the CBN-conditioned decoder answers occupancy queries anywhere.", C.purple);
  });
  /* ============ Scene 3: MISE — octree isosurface extraction ============ */
  step("MISE: refine an octree only where the surface is",
    "Figure 2 — subdivide mixed voxels, re-evaluate new points, repeat; then polygonize the level set.", function (g) {
    card(g, 45, 126, 460, 310, C.red);
    TX(g, 60, 150, "MISE — MULTiresolution IsoSurface Extraction", { "font-size": 11, "font-weight": 700, fill: C.red, "letter-spacing": 1.5 });
    /* coarse grid 10x10, cell 13, origin (62,168) */
    for (var r = 0; r < 10; r++) {
      for (var c = 0; c < 10; c++) {
        var dx = c - 4.5, dy = r - 4.5, d = Math.sqrt(dx * dx + dy * dy);
        var x = 62 + c * 13, y = 168 + r * 13;
        if (d < 3) {
          S("rect", { x: x, y: y, width: 13, height: 13, fill: "#1d4a5c", "fill-opacity": 0.35, stroke: C.line, "stroke-width": 0.6 }, g);
          S("circle", { cx: x + 6.5, cy: y + 6.5, r: 2.6, fill: C.red }, g);
        } else if (d < 4.3) {
          S("rect", { x: x, y: y, width: 13, height: 13, fill: C.red, "fill-opacity": 0.18, stroke: C.red, "stroke-width": 0.6 }, g);
        } else {
          S("rect", { x: x, y: y, width: 13, height: 13, fill: "none", stroke: C.line, "stroke-width": 0.6 }, g);
        }
      }
    }
    TX(g, 127, 316, "coarse grid 32³", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    S("line", { x1: 202, y1: 233, x2: 232, y2: 233, stroke: C.dim, "stroke-width": 1.6 }, g);
    arrowHead(236, 233, "r", C.dim, g);
    /* zoomed active voxel subdivided 2D-ish */
    S("rect", { x: 244, y: 168, width: 130, height: 130, fill: "#151c25", stroke: C.red, "stroke-width": 1.6, rx: 3 }, g);
    for (var q = 1; q < 3; q++) {
      S("line", { x1: 244 + q * 130 / 3, y1: 168, x2: 244 + q * 130 / 3, y2: 298, stroke: C.red, "stroke-width": 0.8, "stroke-opacity": 0.5 }, g);
      S("line", { x1: 244, y1: 168 + q * 130 / 3, x2: 374, y2: 168 + q * 130 / 3, stroke: C.red, "stroke-width": 0.8, "stroke-opacity": 0.5 }, g);
    }
    for (var e = 0; e < 2; e++) {
      for (var e2 = 0; e2 < 2; e2++) {
        S("circle", { cx: 266 + e * 43.3 + e2 * 43.3, cy: 190 + e * 43.3 + e2 * 21, r: 0, fill: "none" }, g);
      }
    }
    S("circle", { cx: 287, cy: 212, r: 4, fill: C.red }, g);
    S("circle", { cx: 330, cy: 255, r: 4, fill: "none", stroke: C.ink, "stroke-width": 1.4 }, g);
    TX(g, 309, 316, "one active voxel → 8 subvoxels", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var steps = [
      ["1. evaluate the coarse grid → occupied (red) / empty", C.sub],
      ["2. active = voxels with mixed corners → split into 8", C.red],
      ["3. re-evaluate the new grid points (open circles)", C.sub],
      ["4. repeat until the desired output resolution", C.sub]
    ];
    for (var s = 0; s < 4; s++) TX(g, 60, 348 + s * 21, steps[s][0], { "font-size": 12, fill: steps[s][1] });
    /* right: field to mesh */
    card(g, 545, 126, 370, 310, C.teal);
    TX(g, 560, 150, "FROM FIELD TO MESH", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.5 });
    var rows = [
      ["marching cubes at level τ", "polygons the fine MISE grid"],
      ["simplify", "fewer triangles, same shape"],
      ["gradient refinement", "snap vertices onto fθ = τ (λ = 0.01)"],
      ["≈ 3 seconds per mesh", "at any resolution you ask for"]
    ];
    for (var m = 0; m < 4; m++) {
      var ry = 186 + m * 60;
      numDot(g, 568, ry, 10, m === 3 ? C.teal : C.blue, String(m + 1));
      TX(g, 588, ry - 1, rows[m][0], { "font-size": 13, "font-weight": 700, fill: m === 3 ? C.teal : C.ink });
      TX(g, 588, ry + 18, rows[m][1], { "font-size": 12, fill: C.sub });
    }
    strip(g, 462, "MISE spends network evaluations where the surface is — cost tracks area, not volume.", C.red);
  });

  /* ============ Scene 4: IoU vs resolution (Fig. 4) ============ */
  step("The representation's edge: flat 0.89 IoU at fixed cost",
    "Figure 4 — voxel IoU climbs toward ~0.88 with cubic parameters; occupancy networks sit at 0.89 with 6M.", function (g) {
    card(g, 45, 126, 500, 310, C.blue);
    TX(g, 60, 150, "IoU vs. RESOLUTION (FIG. 4)", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 1.5 });
    /* axes: x 100..490 at y400; y: iou 0.5 -> 400, 1.0 -> 180 */
    S("line", { x1: 100, y1: 400, x2: 490, y2: 400, stroke: C.grey, "stroke-width": 1.4 }, g);
    S("line", { x1: 100, y1: 400, x2: 100, y2: 172, stroke: C.grey, "stroke-width": 1.4 }, g);
    var xt = [["32³", 130], ["64³", 220], ["128³", 320], ["256³", 452]];
    for (var i = 0; i < 4; i++) TX(g, xt[i][1], 418, xt[i][0], { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    TX(g, 92, 186, "1.0", { "font-size": 10, fill: C.dim, "text-anchor": "end" });
    TX(g, 92, 404, "0.5", { "font-size": 10, fill: C.dim, "text-anchor": "end" });
    /* occupancy: flat 0.89 -> y = 400 - 0.39*440 = 228 */
    S("line", { x1: 115, y1: 228, x2: 480, y2: 228, stroke: C.orange, "stroke-width": 2.6 }, g);
    /* voxel: rising curve */
    S("path", { d: "M 115 392 C 180 330 240 272 330 242 C 400 224 440 228 480 226", fill: "none", stroke: C.blue, "stroke-width": 2.4 }, g);
    /* parameter curves (dashed) */
    S("path", { d: "M 115 396 C 200 390 300 362 390 302 C 440 268 460 240 472 214", fill: "none", stroke: C.blue, "stroke-width": 1.6, "stroke-dasharray": "5 4", "stroke-opacity": 0.8 }, g);
    S("line", { x1: 115, y1: 388, x2: 480, y2: 388, stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "5 4", "stroke-opacity": 0.8 }, g);
    TX(g, 300, 222, "0.89 — occupancy nets", { "font-size": 11.5, "font-weight": 700, fill: C.orange });
    TX(g, 356, 252, "voxel IoU → ~0.88", { "font-size": 11, fill: C.blue });
    TX(g, 476, 208, "params ↑ res³", { "font-size": 10.5, fill: C.blue, "text-anchor": "end" });
    TX(g, 300, 382, "6M params — resolution-independent", { "font-size": 10.5, fill: C.orange });
    /* right: why it matters */
    card(g, 575, 126, 340, 310, C.teal);
    TX(g, 590, 150, "WHY THIS MATTERS", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.5 });
    TX(g, 590, 182, "Mean IoU 0.89 over all 4746", { "font-size": 12.5, fill: C.sub });
    TX(g, 590, 200, "training chairs (Fig. 4).", { "font-size": 12.5, fill: C.sub });
    TX(g, 590, 232, "6M parameters total; growing", { "font-size": 12.5, fill: C.sub });
    TX(g, 590, 250, "them buys nothing — output", { "font-size": 12.5, fill: C.sub });
    TX(g, 590, 268, "resolution is free.", { "font-size": 12.5, fill: C.sub });
    TX(g, 590, 300, "Voxels need 256³ grids", { "font-size": 12.5, fill: C.sub });
    TX(g, 590, 318, "(≈ 10⁷ cells) to approach it,", { "font-size": 12.5, fill: C.sub });
    TX(g, 590, 336, "and still fall short.", { "font-size": 12.5, fill: C.sub });
    TX(g, 590, 380, "Quality decoupled from memory.", { "font-size": 13, "font-weight": 700, fill: C.red });
    strip(g, 462, "The orange line is flat because nothing is stored per voxel — the network IS the shape.", C.blue);
  });
  /* ============ Scene 5: benchmark results ============ */
  step("State of the art where it counts: geometry metrics",
    "Tables 1-2 — mean IoU, Chamfer-L1 and normal consistency against high-resolution meshes.", function (g) {
    card(g, 45, 126, 460, 310, C.blue);
    TX(g, 60, 150, "SINGLE-IMAGE RECONSTRUCTION — TABLE 1", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 1.5 });
    var rows = [["3D-R2N2 (voxel)", 0.493, C.grey], ["Pix2Mesh (mesh)", 0.480, C.grey], ["ONet (ours)", 0.571, C.teal]];
    for (var i = 0; i < 3; i++) {
      var ry = 186 + i * 40;
      TX(g, 60, ry + 13, rows[i][0], { "font-size": 12.5, fill: i === 2 ? C.teal : C.sub });
      hbar(g, 208, ry, 190, rows[i][1], rows[i][2], rows[i][1].toFixed(3));
    }
    TX(g, 60, 322, "Mean volumetric IoU, 13 ShapeNet categories.", { "font-size": 12, fill: C.dim });
    TX(g, 60, 354, "Chamfer-L1 0.215 ties the best point-set", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 372, "and mesh baselines; normal consistency", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 390, "0.834 — the best of every method.", { "font-size": 12.5, fill: C.sub });
    card(g, 545, 126, 370, 310, C.teal);
    TX(g, 560, 150, "POINT-CLOUD COMPLETION — TABLE 2", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.5 });
    var rows2 = [["3D-R2N2", 0.565, C.grey], ["DMC", 0.674, C.grey], ["ONet (ours)", 0.778, C.teal]];
    for (var j = 0; j < 3; j++) {
      var ry2 = 186 + j * 40;
      TX(g, 560, ry2 + 13, rows2[j][0], { "font-size": 12.5, fill: j === 2 ? C.teal : C.sub });
      hbar(g, 668, ry2, 150, rows2[j][1], rows2[j][2], rows2[j][1].toFixed(3));
    }
    TX(g, 560, 322, "300 points, Gaussian noise σ = 0.05.", { "font-size": 12, fill: C.dim });
    TX(g, 560, 354, "Chamfer-L1 0.079 — best of all;", { "font-size": 12.5, fill: C.sub });
    TX(g, 560, 372, "normal consistency 0.895 — best of all,", { "font-size": 12.5, fill: C.sub });
    TX(g, 560, 390, "vs DMC, the prior state of the art.", { "font-size": 12.5, fill: C.sub });
    strip(g, 462, "Best mean IoU in both settings — evaluated against high-resolution watertight meshes.", C.teal);
  });

  /* ============ Scene 6: headline ============ */
  step("Occupancy networks: 3D reconstruction in function space",
    "The headline — resolution-free geometry from one conditional classifier.", function (g) {
    card(g, 45, 126, 870, 310, C.teal);
    TX(g, 480, 158, "THE HEADLINE", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle", "letter-spacing": 2.5 });
    var stats = [["0.571", "mean IoU — single image (Table 1)", C.blue], ["0.778", "IoU — point-cloud completion (Table 2)", C.teal], ["0.89", "representation IoU @ 6M params (Fig. 4)", C.orange]];
    for (var i = 0; i < 3; i++) {
      var sx = 85 + i * 290;
      TX(g, sx + 120, 232, stats[i][0], { "font-size": 44, "font-weight": 800, fill: stats[i][2], "text-anchor": "middle" });
      TX(g, sx + 120, 262, stats[i][1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      if (i < 2) S("line", { x1: sx + 240, y1: 190, x2: sx + 240, y2: 268, stroke: C.line, "stroke-width": 1.4 }, g);
    }
    S("line", { x1: 85, y1: 296, x2: 875, y2: 296, stroke: C.line, "stroke-width": 1.2 }, g);
    var bullets = [
      "•  Watertight mesh at ANY resolution — extracted with MISE in ≈ 3 s",
      "•  One architecture for images, point clouds and voxel inputs",
      "•  Geometry as a continuous function → DeepSDF, NeRF, driving occupancy models"
    ];
    for (var b = 0; b < 3; b++) TX(g, 85, 336 + b * 30, bullets[b], { "font-size": 13.5, fill: b === 2 ? C.ink : C.sub, "font-weight": b === 2 ? 700 : 400 });
    strip(g, 462, "The mesh is never stored — it is the network's level set, computed whenever you need it.", C.orange);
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
    TX(svg, 40, 54, "Occupancy Networks: Learning 3D Reconstruction in Function Space", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Mescheder et al. — CVPR 2018 — a 3D object as one continuous classifier; mesh = its level set", { "font-size": 17, fill: C.sub });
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