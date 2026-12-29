/* STRUCTURE-FROM-MOTION REVISITED - animation.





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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }
  function poly(g, pts, col, w) {
    return S("polyline", { points: pts, fill: "none", stroke: col, "stroke-width": w || 2.4 }, g);
  }

  /* ---------- scene 1: the chicken-and-egg problem ---------- */
  step("Incremental SfM grows a 3D model one image at a time - but every step depends on the other. One bad start poisons it all.",
    "Schönberger & Frahm, CVPR 2016: five structural bottlenecks kept this loop from surviving real Internet photo collections.", function (g) {
    var ab = box(g, 40, 130, 300, 90, C.blue);
    txt(g, 60, 158, "Register an image", { "font-size": 13.5, fill: C.blue, "font-weight": 700 });
    txt(g, 60, 182, "PnP+RANSAC against existing", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 198, "3D structure points", { "font-size": 11.5, fill: C.sub });
    var bb = box(g, 40, 300, 300, 90, C.teal);
    txt(g, 60, 328, "Triangulate points", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
    txt(g, 60, 352, "3D positions from measurements", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 368, "in already-registered images", { "font-size": 11.5, fill: C.sub });
    arrow(g, 150, 220, 150, 300, C.dim);
    arrow(g, 250, 300, 250, 220, C.dim);
    txt(g, 200, 268, "⇄", { "font-size": 26, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 40, 428, "needs structure", { "font-size": 10.5, fill: C.dim });
    txt(g, 40, 444, "needs poses", { "font-size": 10.5, fill: C.dim });
    var rb = box(g, 380, 130, 540, 260, C.line);
    txt(g, 400, 158, "Five bottlenecks on real collections", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
    var rows = [
      ["1", "one geometric model can't fit photos + panoramas + planes + overlays"],
      ["2", "next-view heuristics ignore WHERE structure already is"],
      ["3", "triangulating tracks by all view pairs explodes combinatorially"],
      ["4", "bundle adjustment grows cubically - unaffordable at 75K images"],
      ["5", "dense collections are full of near-duplicate views"]
    ];
    for (var i = 0; i < 5; i++) {
      txt(g, 404, 190 + i * 38, rows[i][0] + ".", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      txt(g, 426, 190 + i * 38, rows[i][1], { "font-size": 11.5, fill: C.sub });
    }
    var nb = box(g, 380, 410, 540, 90, C.teal);
    txt(g, 400, 436, "The fix: one targeted component per bottleneck,", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 400, 456, "all inside one incremental loop - released as open-source COLMAP.", { "font-size": 12, fill: C.ink });
    txt(g, 400, 480, "Result: the most complete reconstruction on all 13 test collections.", { "font-size": 11.5, fill: C.sub });
    var lb2 = box(g, 40, 460, 300, 40, C.line);
    txt(g, 60, 485, "17 datasets, 144,953 unordered photos", { "font-size": 11.5, fill: C.sub });
  });

  /* ---------- scene 2: the pipeline (Figure 2) ---------- */
  step("The whole system in one picture: correspondence search feeds an incremental loop that registers, triangulates, adjusts, filters.",
    "Figure 2: green = correspondence search, blue = incremental reconstruction; the loop repeats until images run out.", function (g) {
    var ib = box(g, 40, 170, 110, 160, C.line);
    txt(g, 95, 240, "images", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 95, 260, "(unordered)", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    var gb = box(g, 180, 140, 240, 220, C.teal, "#0f1f1a");
    txt(g, 300, 166, "Correspondence search", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    var steps1 = ["Feature extraction", "Matching (100-NN)", "Geometric verification"];
    for (var i = 0; i < 3; i++) {
      box(g, 200, 182 + i * 52, 200, 40, C.teal, "#141b23");
      txt(g, 300, 207 + i * 52, steps1[i], { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
    }
    arrow(g, 150, 250, 180, 250, C.dim);
    var bb = box(g, 450, 120, 330, 260, C.blue, "#101a26");
    txt(g, 615, 146, "Incremental reconstruction", { "font-size": 12.5, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
    box(g, 470, 160, 130, 36, C.blue, "#141b23");
    txt(g, 535, 183, "Initialize", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
    box(g, 470, 212, 130, 36, C.blue, "#141b23");
    txt(g, 535, 235, "Register image", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
    box(g, 470, 264, 130, 36, C.blue, "#141b23");
    txt(g, 535, 287, "Triangulate", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
    box(g, 470, 316, 130, 36, C.blue, "#141b23");
    txt(g, 535, 339, "Local / global BA", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
    box(g, 630, 212, 130, 88, C.orange, "#141b23");
    txt(g, 695, 248, "Outlier", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
    txt(g, 695, 264, "filtering", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
    txt(g, 695, 286, "+ re-triangulate", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 600, 230, 630, 240, C.dim);
    arrow(g, 630, 278, 600, 282, C.dim);
    arrow(g, 420, 250, 450, 250, C.dim);
    var rb = box(g, 810, 170, 110, 160, C.line);
    txt(g, 865, 240, "3D model", { "font-size": 12, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 865, 260, "poses + points", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 780, 250, 810, 250, C.dim);
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Every box in blue is reworked by one of the five contributions; the dashed loop (register → triangulate →", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "BA → filter) is exactly the chicken-and-egg cycle from the previous scene - now made robust.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 3: adaptive verification ---------- */
  step("Fix 1: a multi-model scene graph. Verify with F first, then let ratios and angles decide what the pair really is.",
    "Section 4.1: NH/NF, NE/NF, median angle αm and a similarity-transform test route every pair to the right model.", function (g) {
    var qb = box(g, 40, 130, 250, 70, C.blue);
    txt(g, 60, 156, "candidate pair", { "font-size": 12.5, fill: C.blue, "font-weight": 700 });
    txt(g, 60, 178, "fit F → NF inliers", { "font-size": 11.5, fill: C.sub });
    arrow(g, 290, 165, 340, 165, C.dim);
    var cases = [
      [340, 122, C.teal, "NH/NF < εHF", "general scene:", "keep the F pair"],
      [340, 202, C.blue, "NE/NF > εEF", "calibrated pair:", "keep essential matrix"],
      [340, 282, C.orange, "αm small", "panoramic:", "flag, no triangulation"],
      [340, 362, C.red, "similarity wins", "WTF overlay:", "reject the pair"]
    ];
    for (var i = 0; i < 4; i++) {
      var cse = cases[i];
      box(g, cse[0], cse[1], 270, 66, cse[2]);
      txt(g, cse[0] + 16, cse[1] + 24, cse[3], { "font-size": 12, fill: cse[2], "font-weight": 700 });
      txt(g, cse[0] + 16, cse[1] + 44, cse[4], { "font-size": 11, fill: C.ink });
      txt(g, cse[0] + 16, cse[1] + 60, cse[5], { "font-size": 11, fill: C.sub });
    }
    var eb = box(g, 650, 130, 270, 150, C.line);
    txt(g, 670, 156, "Why one model fails", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    txt(g, 670, 180, "Panorama: epipolar geometry is", { "font-size": 11, fill: C.sub });
    txt(g, 670, 196, "degenerate - F fits noise.", { "font-size": 11, fill: C.sub });
    txt(g, 670, 216, "Facade: scene is planar - H fits,", { "font-size": 11, fill: C.sub });
    txt(g, 670, 232, "F is under-determined.", { "font-size": 11, fill: C.sub });
    txt(g, 670, 252, "Timestamp bar: matches under a", { "font-size": 11, fill: C.sub });
    txt(g, 670, 268, "similarity transform, not 3D.", { "font-size": 11, fill: C.sub });
    var fb = box(g, 650, 300, 270, 128, C.teal);
    txt(g, 670, 326, "Result: the scene graph", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
    txt(g, 670, 350, "remembers WHICH model verified", { "font-size": 11.5, fill: C.ink });
    txt(g, 670, 366, "each edge, so registration picks", { "font-size": 11.5, fill: C.ink });
    txt(g, 670, 382, "the right solver per pair - and", { "font-size": 11.5, fill: C.ink });
    txt(g, 670, 398, "one run mixes photos, panoramas,", { "font-size": 11.5, fill: C.ink });
    txt(g, 670, 414, "planes and calibrated cameras.", { "font-size": 11.5, fill: C.ink });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Ratios are cheap statistics over inlier counts already computed - the adaptivity costs almost nothing,", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "and it removes the dataset-specific tuning previous pipelines needed.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 4: next-best-view pyramid ---------- */
  step("Fix 2: score candidates by how uniformly they would fill the model - empty cells at fine levels dominate.",
    "Section 4.2 + Figures 3 and 5: weight wl = Kl² per level; the ordering, not the image set, drives accuracy.", function (g) {
    function grid(gx, gy, pts, col) {
      box(g, gx, gy, 120, 120, C.line);
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 4; c++) {
          S("rect", { x: gx + c * 30, y: gy + r * 30, width: 30, height: 30, fill: "none",
            stroke: C.line, "stroke-width": 1 }, g);
        }
      }
      for (var p = 0; p < pts.length; p++) {
        S("circle", { cx: gx + pts[p][0] * 30 + 15, cy: gy + pts[p][1] * 30 + 15, r: 5, fill: col }, g);
      }
    }
    txt(g, 60, 140, "clustered points", { "font-size": 12, fill: C.red, "font-weight": 700 });
    grid(60, 152, [[0, 0], [1, 0], [0, 1], [1, 1], [0, 0]], C.red);
    txt(g, 60, 300, "score 66 → 200", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 318, "(grows with L: empty", { "font-size": 10.5, fill: C.dim });
    txt(g, 60, 332, "fine cells dominate)", { "font-size": 10.5, fill: C.dim });
    txt(g, 240, 140, "spread points", { "font-size": 12, fill: C.teal, "font-weight": 700 });
    grid(240, 152, [[0, 0], [2, 1], [1, 3], [3, 2], [3, 0]], C.teal);
    txt(g, 240, 300, "score flat in L:", { "font-size": 11.5, fill: C.sub });
    txt(g, 240, 318, "no empty fine cells", { "font-size": 10.5, fill: C.dim });
    txt(g, 240, 332, "to reward", { "font-size": 10.5, fill: C.dim });
    arrow(g, 390, 212, 440, 212, C.dim);
    var sb = box(g, 450, 130, 230, 210, C.line);
    txt(g, 470, 158, "The score", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    txt(g, 470, 184, "L pyramid levels,", { "font-size": 11.5, fill: C.sub });
    txt(g, 470, 200, "level l has Kl = 2^l cells", { "font-size": 11.5, fill: C.sub });
    txt(g, 470, 220, "weight wl = Kl²", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
    txt(g, 470, 244, "empty cell at level l →", { "font-size": 11.5, fill: C.sub });
    txt(g, 470, 260, "the image would cover it:", { "font-size": 11.5, fill: C.sub });
    txt(g, 470, 276, "big contribution.", { "font-size": 11.5, fill: C.sub });
    txt(g, 470, 300, "Figure 3: L = 3 scores", { "font-size": 11, fill: C.dim });
    txt(g, 470, 316, "66 / 80 / 146 / 200.", { "font-size": 11, fill: C.dim });
    var vb = box(g, 700, 130, 220, 210, C.teal);
    txt(g, 720, 158, "Why ordering matters", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
    txt(g, 720, 184, "Quad (ground-truth cams):", { "font-size": 11.5, fill: C.ink });
    txt(g, 720, 204, "all strategies converge to", { "font-size": 11, fill: C.sub });
    txt(g, 720, 220, "the same image set (Fig. 5,", { "font-size": 11, fill: C.sub });
    txt(g, 720, 236, "IoU → 1)...", { "font-size": 11, fill: C.sub });
    txt(g, 720, 256, "median camera error:", { "font-size": 11.5, fill: C.ink });
    txt(g, 720, 276, "Ours 0.85 m", { "font-size": 12, fill: C.teal, "font-weight": 700 });
    txt(g, 720, 296, "VSFM 0.89, Bundler 1.01,", { "font-size": 10.5, fill: C.sub });
    txt(g, 720, 310, "DISCO 1.16", { "font-size": 10.5, fill: C.sub });
    var nb = box(g, 40, 370, 880, 62, C.line);
    txt(g, 60, 394, "Same endpoint, different path: which image you register next decides how accurate the reconstruction", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 414, "becomes when it arrives - uniform coverage first, raw point count second.", { "font-size": 12.5, fill: C.sub });
    var nb2 = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Cheap too: rasterizing a few thousand points into a handful of grids is negligible next to BA -", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "initialization + view selection are <0.1% of runtime (Fig. 7).", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 5: RANSAC on tracks ---------- */
  step("Fix 3: treat triangulation like RANSAC itself - sample one unique camera pair per hypothesis, check three constraints.",
    "Table 2 + Figure 6 on Dubrovnik (2.9M tracks, 47M matches): equal-or-better points at 10-40x fewer samples.", function (g) {
    txt(g, 60, 136, "one feature track, merged outliers", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    var cells = [0, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1];
    for (var i = 0; i < 16; i++) {
      S("rect", { x: 60 + i * 26, y: 148, width: 24, height: 24, rx: 4,
        fill: cells[i] ? "#33210f" : "#12233a", stroke: cells[i] ? C.orange : C.blue, "stroke-width": 1.2 }, g);
    }
    txt(g, 60, 194, "blue = inlier views", { "font-size": 10.5, fill: C.blue });
    txt(g, 200, 194, "orange = outlier views merged in", { "font-size": 10.5, fill: C.orange });
    txt(g, 470, 194, "→ most tracks are >50% junk (Fig. 6 left)", { "font-size": 10.5, fill: C.dim });
    var hb = box(g, 60, 214, 400, 190, C.line);
    txt(g, 80, 240, "A hypothesis must pass three checks:", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 80, 266, "1. angle (Eq. 3): rays from ta, tb to Xab", { "font-size": 11.5, fill: C.sub });
    txt(g, 80, 282, "   wide enough (> 2°) - panos excluded", { "font-size": 11.5, fill: C.sub });
    txt(g, 80, 302, "2. cheirality (Eq. 4): positive depth in", { "font-size": 11.5, fill: C.sub });
    txt(g, 80, 318, "   both views - no points behind cams", { "font-size": 11.5, fill: C.sub });
    txt(g, 80, 338, "3. reprojection (Eq. 5): lands within", { "font-size": 11.5, fill: C.sub });
    txt(g, 80, 354, "   t = 8 px of each observation", { "font-size": 11.5, fill: C.sub });
    txt(g, 80, 380, "unique pair per sample + adaptive η +", { "font-size": 11, fill: C.dim });
    txt(g, 80, 394, "recursive consensus → recovered points", { "font-size": 11, fill: C.dim });
    var tb = box(g, 500, 214, 420, 190, C.teal);
    txt(g, 520, 240, "Dubrovnik, samples spent (Table 2)", { "font-size": 12, fill: C.teal, "font-weight": 700 });
    var tr = [
      ["exhaustive, recursive", "145.22M", "894,294 pts"],
      ["RANSAC rec., η = 0.99", "12.69M", "902,844 pts"],
      ["RANSAC rec., η = 0.5", "7.82M", "906,501 pts"],
      ["Bundler baseline", "136.34M", "713,824 pts"]
    ];
    for (var r2 = 0; r2 < 4; r2++) {
      txt(g, 520, 270 + r2 * 32, tr[r2][0], { "font-size": 11, fill: C.sub });
      txt(g, 720, 270 + r2 * 32, tr[r2][1], { "font-size": 11.5, fill: r2 === 2 ? C.teal : C.ink, "font-weight": 700 });
      txt(g, 800, 270 + r2 * 32, tr[r2][2], { "font-size": 10.5, fill: C.dim });
    }
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Sampling unique pairs turns a combinatorial problem into a linear one: the adaptive stopping rule keeps", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "raising the inlier bar once a bigger consensus appears - speed without sacrificing completeness.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 6: BA amortization + the payoff ---------- */
  step("Fixes 4-5: amortize bundle adjustment and collapse near-duplicate views. The payoff is Table 1's Ours column.",
    "Figures 7-8 + Table 1: global BA shrinks, runtime drops >50x vs Bundler, completeness wins everywhere.", function (g) {
    txt(g, 60, 136, "relative runtime (Fig. 7)", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    var segs1 = [[6, C.purple, "init"], [10, C.blue, "reg"], [24, C.teal, "tri"], [44, C.orange, "gBA"], [16, C.red, "filt"]];
    var segs2 = [[6, C.purple, "init"], [10, C.blue, "reg"], [8, C.teal, "tri"], [32, C.orange, "gBA"], [14, C.red, "filt"]];
    function stack(bx, by, segs, lbl) {
      txt(g, bx - 10, by + 16, lbl, { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      var x = bx;
      for (var s = 0; s < segs.length; s++) {
        S("rect", { x: x, y: by, width: segs[s][0] * 3.2, height: 26, fill: segs[s][1] }, g);
        x += segs[s][0] * 3.2;
      }
    }
    stack(70, 150, segs1, "1: old");
    stack(70, 196, segs2, "2: new");
    txt(g, 70, 250, "old: global BA + exhaustive triangulation dominate;", { "font-size": 11, fill: C.sub });
    txt(g, 70, 266, "new: grouped BA + RANSAC recursion shrink both.", { "font-size": 11, fill: C.sub });
    var vb = box(g, 430, 122, 490, 160, C.line);
    txt(g, 450, 148, "Grouped BA (Fig. 8): speed vs accuracy", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 450, 174, "V = 0.6 → 5% faster, 0.27 px", { "font-size": 11.5, fill: C.sub });
    txt(g, 450, 192, "V = 0.3 → 14% faster, 0.28 px", { "font-size": 11.5, fill: C.sub });
    txt(g, 450, 210, "V = 0.1 → 32% faster, 0.29 px   (base 0.26 px)", { "font-size": 11.5, fill: C.sub });
    txt(g, 450, 234, "Colosseum at V = 0.4: 36% faster, equivalent model.", { "font-size": 11.5, fill: C.teal });
    txt(g, 450, 256, "Local BA after each registration; global BA only when", { "font-size": 10.5, fill: C.dim });
    txt(g, 450, 270, "the model grew by a set percentage → linear amortized cost.", { "font-size": 10.5, fill: C.dim });
    var rb = box(g, 60, 296, 860, 118, C.teal);
    txt(g, 80, 322, "Table 1, the payoff - largest component per collection:", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
    txt(g, 80, 348, "Rome: 20,918 / 74,394 registered (Bundler 13,455, VisualSFM 14,797) - 27x faster than Bundler", { "font-size": 11.5, fill: C.ink });
    txt(g, 80, 368, "Trafalgar: 5,211 (Bundler 1,257)      Quad: 5,860, best median camera error 0.85 m", { "font-size": 11.5, fill: C.ink });
    txt(g, 80, 388, "Roman Forum: 1,041 s vs 587,451 s for Bundler (>50x faster)   Gendarmenmarkt: 861 vs 302 images", { "font-size": 11.5, fill: C.ink });
    txt(g, 80, 406, "Longer tracks everywhere (Quad avg 8.7 vs 7.1) → more redundancy for BA to exploit.", { "font-size": 11, fill: C.sub });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "All five fixes ship as open-source COLMAP - now the default pose back-end for photogrammetry and", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "NeRF / 3D Gaussian Splatting pipelines: ~9,000 citations and counting.", { "font-size": 12.5, fill: C.sub });
  });

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "STRUCTURE-FROM-MOTION REVISITED", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "CVPR 2016 + COLMAP: five fixes that make incremental SfM general - Rome from 21K of 75K photos", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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