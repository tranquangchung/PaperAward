/* structured-forests-iccv2013.js — animation for "Structured Forests for Fast
   Edge Detection" — Dollár & Zitnick — ICCV 2013. 6 scenes: teaser tradeoff ->
   lookup features -> masks as pair vectors + medoid -> training -> dense
   inference -> BSDS500 headline. */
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

  /* edge-mask patterns on a 16x16 grid */
  var PAT_A = [], PAT_B = [], PAT_C = [], _i, _j;
  for (_i = 0; _i < 16; _i++) PAT_A.push(_i + "-" + _i);
  for (_i = 0; _i < 16; _i++) { PAT_B.push(_i + "-" + _i); PAT_B.push(_i + "-11"); }
  for (_j = 0; _j < 16; _j++) PAT_C.push("3-" + _j);
  PAT_B = PAT_B.concat(PAT_C);

  /* ============ Scene 1: the tradeoff in one picture ============ */
  step("The tradeoff in one picture", "Dollár & Zitnick — ICCV 2013 — Fig. 1, Table 1", function (g) {
    card(g, 45, 126, 520, 300, C.teal);
    TX(g, 60, 152, "BSDS500 — ONE FOREST, THREE SPEEDS", { "font-size": 12, "font-weight": 700, fill: C.teal });
    vgrid(g, 65, 162, 140, 140, 16, 16, PAT_A);
    vgrid(g, 230, 162, 140, 140, 16, 16, PAT_B);
    vgrid(g, 395, 162, 140, 140, 16, 16, PAT_B);
    S("rect", { x: 395, y: 162, width: 140, height: 140, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 135, 320, "SE-SS T=1", { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 300, 320, "SE-SS T=4", { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 465, 320, "SE-MS T=4", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 135, 340, ".72 ODS", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 300, 340, ".73 ODS", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 465, 340, ".74 ODS", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 135, 360, "60 Hz", { "font-size": 12.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 300, 360, "30 Hz", { "font-size": 12.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 465, 360, "6 Hz", { "font-size": 12.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 60, 392, "more trees / scales = better masks, slower:", { "font-size": 12, fill: C.sub });
    TX(g, 60, 410, "quality bought with compute, not accuracy", { "font-size": 12, fill: C.dim });

    card(g, 585, 126, 330, 300, C.blue);
    TX(g, 600, 152, "THE 2013 BASELINE", { "font-size": 12, "font-weight": 700, fill: C.blue });
    TX(g, 600, 184, "best detectors were tuned", { "font-size": 12, fill: C.ink });
    TX(g, 600, 202, "pipelines: gPb-owt-ucm .73,", { "font-size": 12, fill: C.ink });
    TX(g, 600, 220, "SCG .74 — minutes per image", { "font-size": 12, fill: C.ink });
    TX(g, 600, 250, "human reference: .80 ODS", { "font-size": 12, fill: C.sub });
    TX(g, 600, 280, "SE matches them at 6-60 fps", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 600, 298, "on a quad-core CPU, no GPU", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 600, 328, "one random forest, patches in,", { "font-size": 12, fill: C.sub });
    TX(g, 600, 346, "edge masks out", { "font-size": 12, fill: C.sub });
    strip(g, 462, "Same accuracy as the tuned pipelines, 1-4 orders of magnitude faster", C.teal);
  });

  /* ============ Scene 2: lookup features ============ */
  step("Features: lookups, not compute", "Sec. 3-4: 13 channels + pairwise diffs = 7228 features", function (g) {
    card(g, 45, 126, 430, 300, C.orange);
    TX(g, 60, 152, "FROM PATCH TO LOOKUP FEATURES", { "font-size": 12, "font-weight": 700, fill: C.orange });
    S("rect", { x: 65, y: 170, width: 64, height: 64, fill: "#233041", stroke: C.sub }, g);
    TX(g, 97, 252, "32x32", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 97, 266, "patch", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 135, y1: 202, x2: 168, y2: 202, stroke: C.orange, "stroke-width": 2 }, g);
    arrowHead(172, 202, "r", C.orange, g);
    vgrid(g, 180, 170, 64, 64, 16, 16, PAT_B);
    TX(g, 212, 252, "16x16 x 13 ch", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 212, 266, "blur r=2, /2", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    TX(g, 262, 190, "3328", { "font-size": 15, "font-weight": 700, fill: C.orange });
    TX(g, 262, 210, "pixel values", { "font-size": 11.5, fill: C.sub });
    TX(g, 262, 236, "+ 3900", { "font-size": 15, "font-weight": 700, fill: C.orange });
    TX(g, 262, 256, "pair diffs", { "font-size": 11.5, fill: C.sub });
    TX(g, 60, 296, "13 ch = 3 LUV + 2 grad mags + 8 orients;", { "font-size": 12, fill: C.ink });
    TX(g, 60, 314, "pairs: blur r=8, 5x5 avg, C(25,2)=300/ch", { "font-size": 12, fill: C.ink });
    TX(g, 60, 344, "7228 precomputed numbers per patch:", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 60, 362, "a split never computes anything new", { "font-size": 12, fill: C.dim });

    card(g, 500, 126, 415, 300, C.teal);
    TX(g, 515, 152, "THE NODE TEST (Eq. 1)", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 515, 196, "h(x, θj) = [ x(k) < τ ]", { "font-size": 19, "font-weight": 700, fill: C.ink });
    TX(g, 515, 232, "x  = the 7228-feature vector", { "font-size": 12.5, fill: C.sub });
    TX(g, 515, 252, "θj = node j of one tree", { "font-size": 12.5, fill: C.sub });
    TX(g, 515, 272, "k  = a random feature index", { "font-size": 12.5, fill: C.sub });
    TX(g, 515, 292, "τ  = its threshold", { "font-size": 12.5, fill: C.sub });
    TX(g, 515, 322, "one array lookup + one compare", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 515, 342, "sends the patch left or right", { "font-size": 12, fill: C.dim });
    strip(g, 462, "Every split is a table lookup — that is where the speed comes from", C.orange);
  });
  /* ============ Scene 3: masks as pair vectors ============ */
  step("Leaves store masks, not scores", "Sec. 3, Eq. 4: z = φ(y), medoid readout", function (g) {
    card(g, 45, 126, 430, 300, C.purple);
    TX(g, 60, 152, "A 16x16 MASK COMPRESSES", { "font-size": 12, "font-weight": 700, fill: C.purple });
    vgrid(g, 65, 168, 104, 104, 16, 16, PAT_B);
    TX(g, 117, 288, "mask y", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 178, y1: 216, x2: 210, y2: 216, stroke: C.purple, "stroke-width": 2 }, g);
    arrowHead(214, 216, "r", C.purple, g);
    TX(g, 224, 186, "z = φ(y):", { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, 224, 210, "[y(j1) = y(j2)]?", { "font-size": 12.5, fill: C.sub });
    TX(g, 224, 234, "1 0 1 1 0 1 0 0 ...", { "font-size": 13, "font-weight": 700, fill: C.purple });
    TX(g, 224, 254, "over C(256,2) = 32640 pairs", { "font-size": 12, fill: C.sub });
    TX(g, 224, 272, "sample m = 256, PCA to ≤ 5 dims", { "font-size": 12, fill: C.sub });
    TX(g, 60, 320, "why pairs? a mask's value is in its", { "font-size": 12, fill: C.ink });
    TX(g, 60, 338, "structure: which pixels share a label.", { "font-size": 12, fill: C.ink });
    TX(g, 60, 366, "5 numbers can stand in for 256 bits", { "font-size": 12.5, "font-weight": 700, fill: C.teal });

    card(g, 500, 126, 415, 300, C.teal);
    TX(g, 515, 152, "READOUT: THE MEDOID", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 515, 190, "y_k = argmin  Σ d(z, z_i)", { "font-size": 17, "font-weight": 700, fill: C.ink });
    TX(g, 515, 220, "Y_train = masks at the leaf", { "font-size": 12.5, fill: C.sub });
    TX(g, 515, 240, "z_i     = leaf's stored vectors", { "font-size": 12.5, fill: C.sub });
    TX(g, 515, 260, "d       = distance in PCA space", { "font-size": 12.5, fill: C.sub });
    TX(g, 515, 280, "cost O(nm), n masks, m dims", { "font-size": 12.5, fill: C.sub });
    TX(g, 515, 312, "output = one real training mask:", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 515, 332, "coherent edges, never gray mush", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 515, 360, "averaging pixels would blur masks;", { "font-size": 12, fill: C.dim });
    TX(g, 515, 378, "the medoid is the mean's mask", { "font-size": 12, fill: C.dim });
    strip(g, 462, "Structured output: the leaf votes with a whole mask via pair vectors", C.purple);
  });

  /* ============ Scene 4: training ============ */
  step("Training: gain splits, minutes", "Sec. 3, Eqs. 2-3: 1M patches per tree, 2T trees", function (g) {
    card(g, 45, 126, 430, 300, C.blue);
    TX(g, 60, 152, "SPLIT = MAX INFORMATION GAIN", { "font-size": 12, "font-weight": 700, fill: C.blue });
    S("line", { x1: 260, y1: 182, x2: 170, y2: 232, stroke: C.line, "stroke-width": 2 }, g);
    S("line", { x1: 260, y1: 182, x2: 350, y2: 232, stroke: C.line, "stroke-width": 2 }, g);
    S("line", { x1: 170, y1: 248, x2: 110, y2: 296, stroke: C.line, "stroke-width": 2 }, g);
    S("line", { x1: 170, y1: 248, x2: 230, y2: 296, stroke: C.line, "stroke-width": 2 }, g);
    S("line", { x1: 350, y1: 248, x2: 290, y2: 296, stroke: C.line, "stroke-width": 2 }, g);
    S("line", { x1: 350, y1: 248, x2: 410, y2: 296, stroke: C.line, "stroke-width": 2 }, g);
    dot(g, 260, 172, 10, C.blue, "", 0, 0);
    TX(g, 260, 160, "root", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    dot(g, 170, 240, 9, C.blue, "", 0, 0);
    dot(g, 350, 240, 9, C.blue, "", 0, 0);
    dot(g, 110, 302, 8, C.teal, "", 0, 0);
    dot(g, 230, 302, 8, C.teal, "", 0, 0);
    dot(g, 290, 302, 8, C.teal, "", 0, 0);
    dot(g, 410, 302, 8, C.teal, "", 0, 0);
    TX(g, 110, 326, "leaf: label", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    TX(g, 350, 326, "leaf: label", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    TX(g, 60, 356, "I = H(S) − Σ (|Sᶜ|/|S|) H(Sᶜ)   (Eq. 3)", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 60, 380, "labels per node: k=2 PCA orthant buckets", { "font-size": 12, fill: C.sub });
    TX(g, 60, 400, "H = Shannon entropy of label distribution", { "font-size": 12, fill: C.sub });

    card(g, 500, 126, 415, 300, C.orange);
    TX(g, 515, 152, "SCALE OF ONE TRAINING RUN", { "font-size": 12, "font-weight": 700, fill: C.orange });
    TX(g, 515, 190, "1,000,000", { "font-size": 20, "font-weight": 700, fill: C.orange });
    TX(g, 515, 210, "sampled patches per tree", { "font-size": 12.5, fill: C.sub });
    TX(g, 515, 240, "2T trees trained once;", { "font-size": 12.5, fill: C.ink });
    TX(g, 515, 260, "evaluate alternating T-halves", { "font-size": 12.5, fill: C.ink });
    TX(g, 515, 290, "minutes on a quad-core CPU", { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, 515, 310, "BSDS500: 200 train images", { "font-size": 12.5, fill: C.sub });
    TX(g, 515, 340, "random k and τ keep it cheap:", { "font-size": 12, fill: C.dim });
    TX(g, 515, 358, "no per-node optimization search", { "font-size": 12, fill: C.dim });
    strip(g, 462, "A forest that trains in minutes is what makes real-time edge detection credible", C.blue);
  });
  /* ============ Scene 5: dense inference ============ */
  step("Inference: dense votes, 3 scales", "Sec. 4: stride 2, 16²T/4 votes per pixel, NMS", function (g) {
    card(g, 45, 126, 430, 300, C.teal);
    TX(g, 60, 152, "EVERY PIXEL GETS 16²T/4 VOTES", { "font-size": 12, "font-weight": 700, fill: C.teal });
    S("rect", { x: 65, y: 168, width: 128, height: 128, fill: "#233041", stroke: C.sub }, g);
    S("rect", { x: 75, y: 178, width: 56, height: 56, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    S("rect", { x: 115, y: 208, width: 56, height: 56, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "4 3" }, g);
    TX(g, 129, 314, "patches at stride 2", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 202, y1: 232, x2: 236, y2: 232, stroke: C.teal, "stroke-width": 2 }, g);
    arrowHead(240, 232, "r", C.teal, g);
    vgrid(g, 248, 176, 108, 108, 16, 16, PAT_B);
    TX(g, 302, 302, "averaged", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 302, 318, "edge map", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 60, 348, "overlap: each 16x16 output covers 4 px,", { "font-size": 12, fill: C.ink });
    TX(g, 60, 366, "so T trees vote 16²T/4 times per pixel;", { "font-size": 12, fill: C.ink });
    TX(g, 60, 390, "then NMS thins the thick map", { "font-size": 12.5, "font-weight": 700, fill: C.teal });

    card(g, 500, 126, 415, 300, C.purple);
    TX(g, 515, 152, "SE-MS: THREE SCALES", { "font-size": 12, "font-weight": 700, fill: C.purple });
    TX(g, 515, 186, "original + half + double res", { "font-size": 12.5, fill: C.ink });
    TX(g, 515, 206, "3 edge maps, averaged", { "font-size": 12.5, fill: C.ink });
    TX(g, 515, 236, ".74 ODS at 6 fps", { "font-size": 14, "font-weight": 700, fill: C.teal });
    TX(g, 515, 258, "(Table 1, 480x320, quad-core)", { "font-size": 11.5, fill: C.dim });
    TX(g, 515, 288, "single scale T=1: .72 at 60 Hz", { "font-size": 12.5, fill: C.ink });
    TX(g, 515, 308, "T=4: .73 at 30 Hz", { "font-size": 12.5, fill: C.ink });
    TX(g, 515, 338, "no segmentation, no grouping,", { "font-size": 12, fill: C.dim });
    TX(g, 515, 356, "no post-processing but thinning", { "font-size": 12, fill: C.dim });
    strip(g, 462, "Dense overlapping patches turn independent mask votes into one edge map", C.teal);
  });

  /* ============ Scene 6: headline ============ */
  step("Headline: SOTA accuracy at real-time speed", "Table 1-3, Fig. 5: BSDS500 + NYU Depth v2", function (g) {
    card(g, 45, 126, 520, 300, C.teal);
    TX(g, 60, 152, "BSDS500 ODS (Table 1)", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 60, 186, "SE-MS T=4", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    hbar(g, 175, 174, 300, 0.686, C.teal, ".74");
    TX(g, 60, 222, "SCG", { "font-size": 12.5, fill: C.blue });
    hbar(g, 175, 210, 300, 0.686, C.blue, ".74");
    TX(g, 60, 258, "gPb-owt-ucm", { "font-size": 12.5, fill: C.purple });
    hbar(g, 175, 246, 300, 0.657, C.purple, ".73");
    TX(g, 60, 294, "gPb", { "font-size": 12.5, fill: C.sub });
    hbar(g, 175, 282, 300, 0.60, C.grey, ".71");
    TX(g, 60, 330, "Canny", { "font-size": 12.5, fill: C.sub });
    hbar(g, 175, 318, 300, 0.286, C.grey, ".60");
    TX(g, 60, 362, "human: .80 (Fig. 5 green dot); bars (ODS-.5)/.35", { "font-size": 11.5, fill: C.dim });
    TX(g, 60, 386, "runtime cells (Table 1): SE-MS 6 fps;", { "font-size": 11.5, fill: C.dim });
    TX(g, 60, 404, "SCG 1/280, gPb 1/240, GPU gPb 2 s", { "font-size": 11.5, fill: C.dim });

    card(g, 585, 126, 330, 300, C.blue);
    TX(g, 600, 152, "BEYOND BSDS", { "font-size": 12, "font-weight": 700, fill: C.blue });
    TX(g, 600, 184, "NYU Depth v2 (Table 2):", { "font-size": 12, fill: C.ink });
    TX(g, 600, 204, "rgb .60, depth .57, rgbd .63 ODS", { "font-size": 12, "font-weight": 700, fill: C.teal });
    TX(g, 600, 224, "beats gPb and SCG in all 3", { "font-size": 12, fill: C.ink });
    TX(g, 600, 242, "modalities (Fig. 3 curves)", { "font-size": 12, fill: C.ink });
    TX(g, 600, 272, "cross-dataset (Table 3):", { "font-size": 12, fill: C.ink });
    TX(g, 600, 292, "NYU-trained -> .55 on BSDS;", { "font-size": 12, fill: C.ink });
    TX(g, 600, 310, "BSDS-trained -> .60 on NYU", { "font-size": 12, fill: C.ink });
    TX(g, 600, 340, "limit: 16x16 context only;", { "font-size": 12, fill: C.red });
    TX(g, 600, 358, "object-level priors absent", { "font-size": 12, fill: C.red });
    strip(g, 462, "Structured forests: .74 ODS at 6 fps — the fastest state of the art in 2013", C.teal);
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
    TX(svg, 40, 54, "Structured Forests for Fast Edge Detection", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dollár & Zitnick — ICCV 2013 — patch masks from a forest, 60 fps on a CPU", { "font-size": 17, fill: C.sub });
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