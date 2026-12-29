/* volsplat-eccv2026.js — animation for "VolSplat: Rethinking Feed-Forward 3D
   Gaussian Splatting with Voxel-Aligned Prediction" — Wang, Chen et al. —
   ECCV 2026. 6 scenes: pixel vs voxel contrast -> 2D stages -> lifting and
   voxels -> sparse refinement + Gaussian decode -> adaptive density ->
   RealEstate10K headline. */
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
  function vgrid(g, x, y, w, h, cols, rows, on) {
    var cw = w / cols, ch = h / rows, i, j;
    for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
      var lit = on && on.indexOf(i + "-" + j) >= 0;
      S("rect", { x: x + i * cw, y: y + j * ch, width: cw - 1.5, height: ch - 1.5,
        fill: lit ? C.teal : "#1b2430", stroke: C.line, "stroke-opacity": 0.8 }, g);
    }
  }

  /* ============ Scene 1: pixels vs voxels ============ */
  step("Feed-forward 3DGS predicts one Gaussian per pixel — VolSplat predicts them per voxel",
    "Same single forward pass, same 6 posed views; only where Gaussians come from changes.", function (g) {
    card(g, 45, 126, 420, 300, C.orange);
    TX(g, 60, 152, "(a) PIXEL-ALIGNED (pixelSplat … DepthSplat)", { "font-size": 12, "font-weight": 700, fill: C.orange });
    vgrid(g, 62, 168, 78, 58, 4, 3, null);
    vgrid(g, 152, 168, 78, 58, 4, 3, null);
    vgrid(g, 242, 168, 78, 58, 4, 3, null);
    TX(g, 101, 242, "6 views", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    blob(g, 350, 182, 16, 8, -20, C.red); blob(g, 372, 200, 14, 7, 15, C.blue);
    blob(g, 348, 214, 15, 7, 5, C.orange); blob(g, 374, 228, 12, 6, -10, C.purple);
    TX(g, 360, 250, "Gaussians", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 148, y1: 197, x2: 150, y2: 197, stroke: C.line }, g);
    arrowHead(330, 197, "r", C.orange, g);
    S("line", { x1: 322, y1: 197, x2: 330, y2: 197, stroke: C.orange, "stroke-width": 1.5 }, g);
    TX(g, 60, 282, "2D feature correlation does the matching", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 306, "-> floaters, blur on sparse views", { "font-size": 12.5, fill: C.red });
    TX(g, 60, 330, "count locked to the pixel grid:", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 354, "|S| = H x W x N, density cannot adapt", { "font-size": 12.5, fill: C.red });
    TX(g, 60, 386, "pixel-aligned post-processing (GGN,", { "font-size": 12, fill: C.sub });
    TX(g, 60, 406, "FreeSplat) patches this, still per-pixel", { "font-size": 12, fill: C.sub });

    card(g, 535, 126, 380, 300, C.teal);
    TX(g, 550, 152, "(b) Voxel-aligned (VolSplat, ours)", { "font-size": 12, "font-weight": 700, fill: C.teal });
    vgrid(g, 552, 168, 66, 50, 4, 3, null);
    TX(g, 585, 234, "6 views", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    S("line", { x1: 622, y1: 193, x2: 646, y2: 193, stroke: C.teal, "stroke-width": 1.5 }, g);
    arrowHead(646, 193, "r", C.teal, g);
    vgrid(g, 650, 166, 56, 54, 4, 4, ["1-1", "2-1", "1-2", "2-2", "3-2", "2-3", "3-1"]);
    TX(g, 678, 234, "voxel grid", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    S("line", { x1: 710, y1: 193, x2: 734, y2: 193, stroke: C.teal, "stroke-width": 1.5 }, g);
    arrowHead(734, 193, "r", C.teal, g);
    blob(g, 762, 180, 14, 7, -20, C.teal); blob(g, 782, 196, 12, 6, 15, C.blue);
    blob(g, 760, 210, 13, 6, 5, C.purple);
    TX(g, 772, 234, "Gaussians", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 550, 272, "depth + cost volumes lift features to 3D", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 296, "occupancy decides where Gaussians live", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 320, "sparse 3D U-Net sees true 3D context", { "font-size": 12.5, fill: C.ink });
    TX(g, 550, 352, "density follows scene complexity:", { "font-size": 12.5, fill: C.sub });
    TX(g, 550, 376, "dense at washbasin edges, sparse on", { "font-size": 12.5, fill: C.teal });
    TX(g, 550, 398, "flat walls (Fig. 7)", { "font-size": 12.5, fill: C.teal });
    strip(g, 462, "Question: can 3D features, not pixels, place the Gaussians?", C.line);
  });

  /* ============ Scene 2: 2D stages — features, attention, cost volumes, depth ============ */
  step("Stages 1-2: shared ViT features, cross-view attention, plane-sweep cost volumes, depth",
    "Everything before lifting still happens in 2D — but matching is now explicit geometry.", function (g) {
    card(g, 45, 126, 265, 300, C.orange);
    TX(g, 60, 152, "(1) FEATURES + ATTENTION", { "font-size": 12, "font-weight": 700, fill: C.orange });
    S("rect", { x: 62, y: 170, width: 96, height: 70, fill: "#10161d", stroke: C.line }, g);
    S("rect", { x: 190, y: 170, width: 96, height: 70, fill: "#10161d", stroke: C.line }, g);
    TX(g, 110, 166, "view i", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 238, 166, "view i+1", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    blob(g, 92, 196, 14, 8, -10, C.red); blob(g, 130, 212, 12, 7, 12, C.blue);
    blob(g, 216, 194, 13, 8, 8, C.teal); blob(g, 254, 214, 11, 7, -12, C.orange);
    S("line", { x1: 160, y1: 200, x2: 188, y2: 200, stroke: C.purple, "stroke-width": 1.5 }, g);
    arrowHead(188, 200, "r", C.purple, g);
    S("line", { x1: 188, y1: 214, x2: 160, y2: 214, stroke: C.purple, "stroke-width": 1.5 }, g);
    arrowHead(160, 214, "l", C.purple, g);
    TX(g, 174, 258, "cross-view attn", { "font-size": 11, fill: C.purple, "text-anchor": "middle" });
    TX(g, 60, 288, "weight-sharing ViT mono backbone", { "font-size": 12, fill: C.ink });
    TX(g, 60, 310, "(xFormers, init Depth Anything V2)", { "font-size": 12, fill: C.ink });
    TX(g, 60, 332, "Swin local windows, each view", { "font-size": 12, fill: C.ink });
    TX(g, 60, 354, "attends its 2 nearest neighbors", { "font-size": 12, fill: C.ink });
    TX(g, 60, 386, "cheap local multi-view context", { "font-size": 12, fill: C.teal });
    TX(g, 60, 406, "before any 3D work", { "font-size": 12, fill: C.teal });

    card(g, 330, 126, 265, 300, C.blue);
    TX(g, 345, 152, "(2) COST VOLUMES", { "font-size": 12, "font-weight": 700, fill: C.blue });
    var i;
    for (i = 0; i < 5; i++) {
      S("rect", { x: 350 + i * 9, y: 170 + i * 6, width: 150, height: 44, fill: "#10161d", stroke: C.blue, "stroke-opacity": 0.5 + i * 0.1 }, g);
    }
    TX(g, 425, 253, "D depth hypotheses", { "font-size": 11, fill: C.blue, "text-anchor": "middle" });
    TX(g, 345, 272, "plane sweep: warp view features to", { "font-size": 12, fill: C.ink });
    TX(g, 345, 294, "each depth, score by dot product", { "font-size": 12, fill: C.ink });
    TX(g, 345, 316, "vs mono features -> cost volume", { "font-size": 12, fill: C.ink });
    TX(g, 345, 348, "explicit epipolar-consistent", { "font-size": 12, fill: C.teal });
    TX(g, 345, 370, "matching, not 2D correlation", { "font-size": 12, fill: C.teal });

    card(g, 615, 126, 300, 300, C.purple);
    TX(g, 630, 152, "(3) DEPTH MODULE", { "font-size": 12, "font-weight": 700, fill: C.purple });
    S("rect", { x: 632, y: 170, width: 120, height: 76, fill: "#10161d", stroke: C.line }, g);
    var j, grd = ["#2dd4a7", "#5aa7f0", "#c084fc", "#f5a623"];
    for (i = 0; i < 4; i++) {
      S("rect", { x: 636 + i * 28, y: 174, width: 26, height: 68, fill: grd[i], opacity: 0.75 }, g);
    }
    TX(g, 692, 262, "dense depth D_i", { "font-size": 11, fill: C.purple, "text-anchor": "middle" });
    TX(g, 630, 292, "fuses mono features with the", { "font-size": 12, fill: C.ink });
    TX(g, 630, 314, "cost volume, regresses depth", { "font-size": 12, fill: C.ink });
    TX(g, 630, 336, "per view; mono prior fills thin", { "font-size": 12, fill: C.ink });
    TX(g, 630, 358, "structure, cost volume fixes scale", { "font-size": 12, fill: C.ink });
    TX(g, 630, 390, "depth quality gates all lifting:", { "font-size": 12, fill: C.sub });
    TX(g, 630, 410, "one bad D_i moves its voxels", { "font-size": 12, fill: C.red });
    strip(g, 462, "Six views at 256x256 in; six dense depth maps out", C.line);
  });
  /* ============ Scene 3: lifting, voxelization, pooling ============ */
  step("Stages 3: Eq. 4 unprojects every pixel, Eqs. 5-6 bin features into voxels",
    "The point cloud stops being pixels: a structured 3D grid of pooled features replaces H x W x N.", function (g) {
    card(g, 45, 126, 265, 300, C.orange);
    TX(g, 60, 152, "UNPROJECT (Eq. 4)", { "font-size": 12, "font-weight": 700, fill: C.orange });
    var pts = [[70, 180], [95, 195], [120, 175], [145, 200], [80, 215], [110, 225], [140, 230], [170, 190], [190, 215], [215, 200], [240, 220], [260, 190], [285, 210]];
    var i;
    for (i = 0; i < pts.length; i++) {
      S("circle", { cx: pts[i][0], cy: pts[i][1], r: 3, fill: i % 3 === 0 ? C.teal : (i % 3 === 1 ? C.blue : C.purple) }, g);
    }
    TX(g, 177, 258, "|S| = H x W x N points", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 60, 290, "P_world = R_i P_cam + T_i", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
    TX(g, 60, 312, "P_cam = D_i(u,v) K^-1 [u v 1]^T", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 342, "each 3D point carries the image", { "font-size": 12, fill: C.ink });
    TX(g, 60, 362, "feature f_p of the pixel it came from", { "font-size": 12, fill: C.ink });
    TX(g, 60, 392, "unstructured cloud P", { "font-size": 12, fill: C.sub });

    S("line", { x1: 314, y1: 250, x2: 344, y2: 250, stroke: C.teal, "stroke-width": 2 }, g);
    arrowHead(344, 250, "r", C.teal, g);
    TX(g, 329, 232, "lift", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
    TX(g, 329, 274, "Eq. 5", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });

    card(g, 348, 126, 265, 300, C.blue);
    TX(g, 363, 152, "VOXEL INDEX (Eq. 5)", { "font-size": 12, "font-weight": 700, fill: C.blue });
    TX(g, 363, 186, "i = rnd(x_p / v_s)", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 363, 208, "j = rnd(y_p / v_s)", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 363, 228, "k = rnd(z_p / v_s)", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 363, 250, "v_s = 0.1 cm default (Table 4)", { "font-size": 12, fill: C.teal });
    vgrid(g, 366, 262, 150, 100, 6, 4, ["1-1", "2-1", "3-1", "2-2", "3-2", "4-2", "1-3", "2-3", "4-3"]);
    TX(g, 441, 380, "occupied voxels only", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 363, 404, "0.05 cm fragments the grid", { "font-size": 12, fill: C.red });

    S("line", { x1: 617, y1: 250, x2: 647, y2: 250, stroke: C.teal, "stroke-width": 2 }, g);
    arrowHead(647, 250, "r", C.teal, g);
    TX(g, 632, 232, "pool", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
    TX(g, 632, 274, "Eq. 6", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });

    card(g, 651, 126, 264, 300, C.teal);
    TX(g, 666, 152, "AVERAGE POOL (Eq. 6)", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 666, 186, "V_i,j,k = mean of f_p in voxel", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
    TX(g, 666, 216, "features of all points inside one", { "font-size": 12, fill: C.ink });
    TX(g, 666, 236, "voxel are averaged along channels", { "font-size": 12, fill: C.ink });
    TX(g, 666, 266, "-> one feature vector per voxel:", { "font-size": 12, fill: C.ink });
    TX(g, 666, 296, "resolution-independent, structured,", { "font-size": 12, fill: C.teal });
    TX(g, 666, 316, "and ready for true 3D processing", { "font-size": 12, fill: C.teal });
    TX(g, 666, 356, "this is the pivot of the paper:", { "font-size": 12, fill: C.sub });
    TX(g, 666, 378, "3D features before any Gaussian", { "font-size": 12, fill: C.sub });
    strip(g, 462, "From pixels to a 0.1 cm voxel grid of pooled features", C.line);
  });

  /* ============ Scene 4: sparse 3D U-Net residual + Gaussian decode ============ */
  step("Stages 4: sparse 3D U-Net adds residuals (Eqs. 7-8), each voxel decodes its Gaussians (Eq. 9)",
    "Refinement is residual and sparse: corrections on top of pooled features, occupied voxels only.", function (g) {
    card(g, 45, 126, 420, 300, C.purple);
    TX(g, 60, 152, "SPARSE 3D U-NET REFINEMENT", { "font-size": 12, "font-weight": 700, fill: C.purple });
    vgrid(g, 62, 172, 84, 84, 4, 4, ["0-1", "1-0", "1-1", "2-2", "3-1", "1-3"]);
    TX(g, 104, 272, "V", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 150, y1: 214, x2: 178, y2: 214, stroke: C.purple, "stroke-width": 2 }, g);
    arrowHead(178, 214, "r", C.purple, g);
    S("rect", { x: 182, y: 176, width: 96, height: 76, fill: "#10161d", stroke: C.purple }, g);
    TX(g, 230, 206, "3D U-Net", { "font-size": 11.5, fill: C.purple, "text-anchor": "middle" });
    TX(g, 230, 224, "sparse convs", { "font-size": 11.5, fill: C.purple, "text-anchor": "middle" });
    TX(g, 230, 242, "U-Net + skips", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    S("line", { x1: 282, y1: 214, x2: 310, y2: 214, stroke: C.purple, "stroke-width": 2 }, g);
    arrowHead(310, 214, "r", C.purple, g);
    vgrid(g, 314, 172, 84, 84, 4, 4, ["0-1", "1-1", "2-2", "3-1"]);
    TX(g, 356, 272, "R = R(V)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("path", { d: "M 104 170 L 104 162 L 356 162 L 356 170", fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
    arrowHead(356, 170, "d", C.teal, g);
    TX(g, 412, 166, "V' = V + R (Eq. 8)", { "font-size": 10.5, fill: C.teal, "text-anchor": "middle" });
    TX(g, 60, 306, "residual form: network learns corrections", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 328, "(fine detail, consistency), not the whole", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 350, "feature content -> stable training", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 380, "hierarchical sparse blocks, encoder-", { "font-size": 12, fill: C.sub });
    TX(g, 60, 400, "decoder + skip upsampling, multi-scale", { "font-size": 12, fill: C.sub });

    card(g, 535, 126, 380, 300, C.teal);
    TX(g, 550, 152, "GAUSSIAN DECODE (Eq. 9)", { "font-size": 12, "font-weight": 700, fill: C.teal });
    vgrid(g, 552, 172, 60, 60, 3, 3, ["1-1"]);
    S("line", { x1: 616, y1: 202, x2: 644, y2: 202, stroke: C.teal, "stroke-width": 2 }, g);
    arrowHead(644, 202, "r", C.teal, g);
    blob(g, 672, 186, 16, 8, -20, C.teal); blob(g, 700, 200, 14, 7, 15, C.blue);
    blob(g, 668, 214, 13, 7, 5, C.purple); blob(g, 702, 224, 11, 6, -10, C.orange);
    TX(g, 686, 248, "per-voxel Gaussians", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 550, 282, "mu_j = r (sigma(mu_bar_j) - 0.5) + Center_j", { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g, 550, 304, "alpha_j = sigma(alpha_bar_j)", { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g, 550, 332, "38 params per voxel: center offset,", { "font-size": 12, fill: C.ink });
    TX(g, 550, 352, "opacity, covariance, SH color c_j", { "font-size": 12, fill: C.ink });
    TX(g, 550, 380, "sigmoid + -0.5 shift: symmetric moves", { "font-size": 12, fill: C.teal });
    TX(g, 550, 400, "inside the voxel; r = 3x voxel size", { "font-size": 12, fill: C.teal });
    strip(g, 462, "Refined voxel features -> renderable Gaussians, one forward pass", C.line);
  });
  /* ============ Scene 5: adaptive density ============ */
  step("Figure 7: pixel-aligned density is uniform; voxel-aligned density follows geometry",
    "Gaussian centers and density maps on the same washbasin scene, DepthSplat vs VolSplat.", function (g) {
    card(g, 45, 126, 420, 300, C.grey);
    TX(g, 60, 152, "DepthSplat: PIXEL-GRID DENSITY", { "font-size": 12, "font-weight": 700, fill: C.sub });
    var i, j;
    for (i = 0; i < 9; i++) for (j = 0; j < 5; j++) {
      S("circle", { cx: 70 + i * 42, cy: 180 + j * 34, r: 3.2, fill: C.grey }, g);
    }
    TX(g, 255, 366, "uniform grid of centers, wall or washbasin alike", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
    TX(g, 60, 396, "redundant Gaussians where the scene is flat;", { "font-size": 12, fill: C.sub });
    TX(g, 60, 416, "density cannot react to content", { "font-size": 12, fill: C.red });

    card(g, 535, 126, 380, 300, C.teal);
    TX(g, 550, 152, "VolSplat: GEOMETRY-AWARE DENSITY", { "font-size": 12, "font-weight": 700, fill: C.teal });
    var sparse = [[560, 180], [600, 176], [650, 182], [700, 178], [760, 184], [820, 180], [870, 186],
      [565, 214], [640, 218], [830, 216], [575, 250], [620, 254], [840, 252]];
    for (i = 0; i < sparse.length; i++) {
      S("circle", { cx: sparse[i][0], cy: sparse[i][1], r: 3, fill: C.blue }, g);
    }
    blob(g, 700, 250, 26, 14, 0, C.red);
    blob(g, 688, 244, 14, 8, 0, C.orange);
    blob(g, 712, 256, 12, 7, 0, C.orange);
    TX(g, 700, 282, "hotspot: washbasin boundaries", { "font-size": 11, fill: C.orange, "text-anchor": "middle" });
    TX(g, 550, 330, "centers concentrate on complex geometry,", { "font-size": 12, fill: C.ink });
    TX(g, 550, 350, "flat and empty regions stay sparse;", { "font-size": 12, fill: C.ink });
    TX(g, 550, 370, "the grid is adaptive because occupancy", { "font-size": 12, fill: C.ink });
    TX(g, 550, 390, "and 3D context decide, not pixels", { "font-size": 12, fill: C.teal });
    TX(g, 550, 414, "PGS 60523/view at 0.1 cm (Table 4)", { "font-size": 12, fill: C.sub });
    strip(g, 462, "Same scene, same budget: density spends itself where geometry is", C.line);
  });

  /* ============ Scene 6: headline results ============ */
  step("Headline: best PSNR at 6, 12 and 24 views on RealEstate10K, best zero-shot on ACID",
    "Wang, Chen et al. — ECCV 2026 — voxel-aligned feed-forward 3DGS.", function (g) {
    card(g, 45, 126, 520, 300, C.teal);
    TX(g, 60, 152, "RealEstate10K, 6 VIEWS — PSNR", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 60, 186, "VolSplat", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    hbar(g, 150, 174, 330, 0.825, C.teal, "31.30");
    TX(g, 60, 222, "DepthSplat", { "font-size": 12.5, fill: C.blue });
    hbar(g, 150, 210, 330, 0.63, C.blue, "30.52");
    TX(g, 60, 258, "TranSplat", { "font-size": 12.5, fill: C.purple });
    hbar(g, 150, 246, 330, 0.405, C.purple, "29.62");
    TX(g, 60, 294, "MVSplat", { "font-size": 12.5, fill: C.sub });
    hbar(g, 150, 282, 330, 0.2825, C.grey, "29.13");
    TX(g, 60, 330, "pixelSplat", { "font-size": 12.5, fill: C.sub });
    hbar(g, 150, 318, 330, 0.2375, C.grey, "28.95");
    TX(g, 60, 366, "bars scaled (PSNR - 28) / 4; all baselines", { "font-size": 11.5, fill: C.dim });
    TX(g, 60, 386, "retrained under the DepthSplat protocol;", { "font-size": 11.5, fill: C.dim });
    TX(g, 60, 406, "VolSplat also tops 12v (29.40) and 24v (27.21)", { "font-size": 11.5, fill: C.dim });

    card(g, 585, 126, 330, 300, C.blue);
    TX(g, 600, 152, "BEYOND REALSTATE10K", { "font-size": 12, "font-weight": 700, fill: C.blue });
    TX(g, 600, 186, "ScanNet 6v: 28.41 PSNR,", { "font-size": 12, fill: C.ink });
    TX(g, 600, 206, "vs 26.89 FreeSplat++", { "font-size": 12, fill: C.ink });
    TX(g, 600, 236, "ACID zero-shot: 32.65,", { "font-size": 12, fill: C.ink });
    TX(g, 600, 256, "vs 32.01 DepthSplat", { "font-size": 12, fill: C.ink });
    TX(g, 600, 286, "4.65 GB, 0.575 s per 6 views", { "font-size": 12, fill: C.teal });
    TX(g, 600, 306, "on one H20 GPU (Table A)", { "font-size": 12, fill: C.teal });
    TX(g, 600, 336, "voxel 0.1 cm optimal (Table 4);", { "font-size": 12, fill: C.ink });
    TX(g, 600, 356, "sparse U-Net +1.93 PSNR (Table 5)", { "font-size": 12, fill: C.ink });
    TX(g, 600, 386, "static scenes only: dynamic objects", { "font-size": 12, fill: C.red });
    TX(g, 600, 406, "ghost under consistency constraints", { "font-size": 12, fill: C.red });
    strip(g, 462, "Voxel-aligned prediction: SOTA sparse-view NVS with 3D features", C.teal);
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
    TX(svg, 40, 54, "VolSplat: Voxel-Aligned Prediction for Feed-Forward 3DGS", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wang et al. — ECCV 2026 — voxels, not pixels, place feed-forward Gaussians", { "font-size": 17, fill: C.sub });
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