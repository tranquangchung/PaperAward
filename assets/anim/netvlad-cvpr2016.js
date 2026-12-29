/* netvlad-cvpr2016.js — animation for "NetVLAD: CNN Architecture for Weakly
   Supervised Place Recognition" — Arandjelović, Gronát, Torii, Pajdla, Sivic —
   CVPR 2016. 6 scenes: night query -> classic VLAD -> learnable layer ->
   Time Machine training -> compact descriptors -> headline results. */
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

  /* ============ Scene 1: the place-recognition problem ============ */
  step("Same street, different night", "Place recognition must retrieve a location across time, weather and viewpoint.", function (g) {
    card(g, 45, 126, 430, 160, C.blue);
    TX(g, 60, 150, "QUERY — NIGHT, MOBILE PHONE", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 2 });
    S("rect", { x: 60, y: 160, width: 400, height: 110, fill: "#0a0f16", stroke: C.line }, g);
    S("circle", { cx: 420, cy: 182, r: 9, fill: "#dfe7ef" }, g);
    var blds = [[64, 60], [100, 84], [140, 46], [172, 70], [210, 96], [254, 58], [290, 78], [330, 50], [366, 88], [406, 64]];
    for (var i = 0; i < blds.length; i++) {
      var bx = blds[i][0], bh = blds[i][1];
      S("rect", { x: bx, y: 270 - bh, width: 32, height: bh, fill: "#131b26", stroke: "#1f2937" }, g);
      for (var wy = 270 - bh + 8; wy < 262; wy += 14) {
        if ((bx + wy) % 3 === 0) S("rect", { x: bx + 6 + (wy % 14), y: wy, width: 4, height: 5, fill: C.orange, opacity: 0.85 }, g);
      }
    }
    S("line", { x1: 60, y1: 270, x2: 460, y2: 270, stroke: C.grey, "stroke-width": 2 }, g);
    S("line", { x1: 480, y1: 206, x2: 498, y2: 206, stroke: C.teal, "stroke-width": 2.5 }, g);
    arrowHead(501, 206, "r", C.teal, g);
    card(g, 505, 126, 410, 160, C.teal);
    TX(g, 520, 150, "DATABASE — SAME CORNER, MANY TIMES", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 2 });
    var thumbs = [[520, 158], [651, 158], [782, 158], [520, 212], [651, 212], [782, 212]];
    for (var t2 = 0; t2 < thumbs.length; t2++) {
      var tx = thumbs[t2][0], ty = thumbs[t2][1];
      var hit = (t2 === 4);
      S("rect", { x: tx, y: ty, width: 118, height: 46, fill: hit ? "#12312a" : "#182230", stroke: hit ? C.teal : C.line, "stroke-width": hit ? 2 : 1 }, g);
      S("rect", { x: tx + 12, y: ty + 26, width: 16, height: 20, fill: hit ? C.teal : "#2c3a4d" }, g);
      S("rect", { x: tx + 34, y: ty + 15, width: 20, height: 31, fill: hit ? "#20b38b" : "#33445a" }, g);
      S("rect", { x: tx + 60, y: ty + 22, width: 14, height: 24, fill: hit ? C.teal : "#2c3a4d" }, g);
      S("rect", { x: tx + 80, y: ty + 10, width: 22, height: 36, fill: hit ? "#20b38b" : "#33445a" }, g);
    }
    TX(g, 710, 278, "✓ hit: retrieved image within 25 m", { "font-size": 11.5, "font-weight": 600, fill: C.teal, "text-anchor": "middle" });
    card(g, 45, 306, 870, 130, C.line);
    TX(g, 60, 332, "THE GAP", { "font-size": 11, "font-weight": 700, fill: C.orange, "letter-spacing": 2 });
    TX(g, 480, 360, "Night vs day, seasons, weather, viewpoint — the pixels change wildly, the location does not", { "font-size": 14.5, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 388, "The descriptor must ignore lighting and key on structure; off-the-shelf ImageNet features do not", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 416, "Recall@N: a query counts only if one of its top-N database images is within 25 m of the truth", { "font-size": 13, "font-weight": 600, fill: C.teal, "text-anchor": "middle" });
    strip(g, 462, "Place recognition = image retrieval that survives day and night — the task NetVLAD trains for", C.line);
  });

  /* ============ Scene 2: classic VLAD and what breaks ============ */
  step("Classic VLAD: hard votes, fixed anchors", "Pooling descriptors around hand-chosen cluster centres — nothing here is trained.", function (g) {
    var xs = [45, 265, 485, 705], i;
    var titles = ["CONV5 MAP", "FIXED CENTRES cₖ", "HARD VOTE", "RESIDUAL SUM"];
    for (i = 0; i < 4; i++) {
      card(g, xs[i], 126, 195, 146, i === 3 ? C.orange : C.line);
      TX(g, xs[i] + 14, 150, titles[i], { "font-size": 10.5, "font-weight": 700, fill: i === 3 ? C.orange : C.sub, "letter-spacing": 1.5 });
      if (i < 3) {
        S("line", { x1: xs[i] + 195, y1: 199, x2: xs[i + 1] - 6, y2: 199, stroke: C.grey, "stroke-width": 2 }, g);
        arrowHead(xs[i + 1] - 3, 199, "r", C.grey, g);
      }
    }
    for (var r = 0; r < 5; r++) for (var c = 0; c < 10; c++) {
      S("rect", { x: 63 + c * 11, y: 162 + r * 11, width: 9, height: 9, fill: (r + c) % 4 === 0 ? "#2c3a4d" : "#1b2531" }, g);
    }
    TX(g, 142, 258, "W×H×D → N descriptors", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    var cents = [[310, 172], [392, 190], [340, 224]], cols = [C.teal, C.orange, C.blue];
    for (i = 0; i < 3; i++) {
      TX(g, cents[i][0], cents[i][1] + 5, "×", { "font-size": 16, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
      S("circle", { cx: cents[i][0] - 14 + 4 * i, cy: cents[i][1] - 6, r: 3.5, fill: cols[i], stroke: C.bg, "stroke-width": 1 }, g);
      S("circle", { cx: cents[i][0] + 12, cy: cents[i][1] + 8 - 3 * i, r: 3.5, fill: cols[i], stroke: C.bg, "stroke-width": 1 }, g);
    }
    TX(g, 362, 258, "K = 64, clustered offline", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 582, 178, "each descriptor joins", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 582, 196, "only its nearest cₖ", { "font-size": 12, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
    TX(g, 582, 220, "aₖ(xᵢ) ∈ {0, 1}", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    var bars = [18, 34, 12, 26, 40, 22];
    for (i = 0; i < 6; i++) S("rect", { x: 728 + i * 24, y: 218 - bars[i], width: 16, height: bars[i], fill: C.orange, opacity: 0.8 }, g);
    S("line", { x1: 722, y1: 218, x2: 886, y2: 218, stroke: C.grey, "stroke-width": 1.5 }, g);
    TX(g, 802, 240, "V(j,k) = Σᵢ (xᵢ − cₖ)", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 802, 258, "per cluster column", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    card(g, 45, 292, 870, 144, C.line);
    S("circle", { cx: 150, cy: 364, r: 52, fill: "none", stroke: C.grey, "stroke-dasharray": "4 4" }, g);
    TX(g, 150, 370, "×", { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    S("circle", { cx: 128, cy: 342, r: 5, fill: C.teal }, g);
    S("line", { x1: 128, y1: 342, x2: 146, y2: 362, stroke: C.teal, "stroke-width": 2 }, g);
    arrowHead(146, 362, "d", C.teal, g);
    S("circle", { cx: 178, cy: 384, r: 5, fill: C.red }, g);
    S("line", { x1: 178, y1: 384, x2: 156, y2: 367, stroke: C.red, "stroke-width": 2 }, g);
    arrowHead(156, 367, "l", C.red, g);
    TX(g, 240, 330, "THE PROBLEM (Fig. 3):", { "font-size": 11, "font-weight": 700, fill: C.red, "letter-spacing": 1.5 });
    TX(g, 240, 356, "Residuals are measured from a fixed centre, so two unrelated descriptors", { "font-size": 13.5, fill: C.ink });
    TX(g, 240, 376, "landing in the same cluster yield nearly the same vector — nothing forces", { "font-size": 13.5, fill: C.ink });
    TX(g, 240, 396, "their inner products to be small when the images do not match.", { "font-size": 13.5, fill: C.ink });
    TX(g, 240, 420, "Fix: make the assignment AND the anchor learnable.", { "font-size": 13.5, "font-weight": 700, fill: C.teal });
    strip(g, 462, "Classic VLAD pools with hard votes and fixed anchors — hand-designed, never trained", C.line);
  });
  /* ============ Scene 3: the NetVLAD layer ============ */
  step("NetVLAD: soft votes around a learnable anchor", "Three trainable sets — wₖ, bₖ, cₖ — turn pooling into plain CNN layers.", function (g) {
    var xs = [45, 265, 485, 705], i;
    var titles = ["DESCRIPTOR xᵢ", "1×1 CONV", "SOFTMAX", "WEIGHTED RESIDUAL"];
    for (i = 0; i < 4; i++) {
      card(g, xs[i], 126, 195, 160, i === 3 ? C.teal : C.line);
      TX(g, xs[i] + 14, 150, titles[i], { "font-size": 10.5, "font-weight": 700, fill: i === 3 ? C.teal : C.sub, "letter-spacing": 1.5 });
      if (i < 3) {
        S("line", { x1: xs[i] + 195, y1: 206, x2: xs[i + 1] - 6, y2: 206, stroke: C.grey, "stroke-width": 2 }, g);
        arrowHead(xs[i + 1] - 3, 206, "r", C.grey, g);
      }
    }
    S("circle", { cx: 142, cy: 196, r: 6, fill: C.blue }, g);
    S("circle", { cx: 128, cy: 212, r: 4, fill: C.blue, opacity: 0.7 }, g);
    S("circle", { cx: 158, cy: 214, r: 4, fill: C.blue, opacity: 0.7 }, g);
    TX(g, 142, 248, "D dims, L2-normed", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 142, 266, "N = W·H of them", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 362, 192, "sₖ = wₖᵀxᵢ + bₖ", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 362, 218, "K = 64 scores", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 362, 236, "per descriptor", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 362, 264, "= a 1×1×D×K conv", { "font-size": 12, "font-weight": 600, fill: C.blue, "text-anchor": "middle" });
    TX(g, 582, 188, "āₖ = softmax(sₖ)", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var seg = [[522, 0.30, C.teal], [576, 0.45, C.orange], [624, 0.25, C.blue]];
    for (i = 0; i < 3; i++) S("rect", { x: seg[i][0], y: 202, width: Math.round(52 * seg[i][1] / 0.45), height: 10, fill: seg[i][2] }, g);
    TX(g, 582, 236, "every cluster gets a share", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 582, 262, "votes become differentiable", { "font-size": 11.5, "font-weight": 600, fill: C.teal, "text-anchor": "middle" });
    TX(g, 802, 186, "V(j,k) = Σᵢ āₖ (xᵢ(j) − cₖ(j))", { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    S("circle", { cx: 768, cy: 212, r: 5, fill: C.orange }, g);
    S("line", { x1: 768, y1: 212, x2: 790, y2: 224, stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 802, 232, "★ cₖ trainable, decoupled", { "font-size": 11.5, "font-weight": 600, fill: C.teal, "text-anchor": "middle" });
    TX(g, 802, 250, "from wₖ, bₖ", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 802, 270, "output (K×D)×1 = 16k/32k", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    card(g, 45, 306, 870, 130, C.line);
    TX(g, 60, 332, "WHY THIS SOLVES FIG. 3", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 2 });
    TX(g, 270, 362, "matching pair:", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    S("circle", { cx: 250, cy: 382, r: 5, fill: C.teal }, g);
    S("circle", { cx: 270, cy: 398, r: 5, fill: C.teal }, g);
    S("line", { x1: 250, y1: 382, x2: 268, y2: 396, stroke: C.teal, "stroke-width": 2 }, g);
    S("line", { x1: 270, y1: 398, x2: 268, y2: 396, stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 270, 422, "residuals align → big product", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 460, 362, "mismatching pair:", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
    S("circle", { cx: 442, cy: 384, r: 5, fill: C.red }, g);
    S("circle", { cx: 478, cy: 390, r: 5, fill: C.blue }, g);
    S("line", { x1: 442, y1: 384, x2: 462, y2: 380, stroke: C.red, "stroke-width": 2 }, g);
    S("line", { x1: 478, y1: 390, x2: 460, y2: 382, stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 460, 422, "training shrinks this product", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    TX(g, 690, 366, "Init: cluster conv5 descriptors with large α —", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    TX(g, 690, 388, "the layer starts as classic VLAD (hard assignment)", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
    TX(g, 690, 414, "then backprop refines wₖ, bₖ, cₖ jointly.", { "font-size": 13, "font-weight": 600, fill: C.teal, "text-anchor": "middle" });
    strip(g, 462, "Conv + softmax + weighted sum — every piece a standard, differentiable layer", C.line);
  });

  /* ============ Scene 4: Time Machine training ============ */
  step("Street View Time Machine: free weak labels", "GPS gives close images (maybe-matching) and far images (definitely not).", function (g) {
    card(g, 45, 126, 430, 310, C.line);
    TX(g, 60, 150, "TUPLES AROUND ONE QUERY", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 2 });
    var qcx = 260, qcy = 296;
    S("circle", { cx: qcx, cy: qcy, r: 34, fill: "none", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "3 4" }, g);
    S("circle", { cx: qcx, cy: qcy, r: 62, fill: "none", stroke: C.grey, "stroke-width": 1, "stroke-dasharray": "3 5" }, g);
    dot(g, qcx, qcy, 6, C.blue, "q", qcx, qcy - 12);
    var pos = [[243, 279], [276, 283], [252, 312], [272, 314], [240, 297], [264, 270], [281, 301]];
    for (var i = 0; i < pos.length; i++) S("circle", { cx: pos[i][0], cy: pos[i][1], r: 4, fill: C.teal, stroke: C.bg, "stroke-width": 1 }, g);
    var amb = [[208, 250], [316, 262], [198, 330], [322, 340], [240, 358], [296, 236]];
    for (i = 0; i < amb.length; i++) S("circle", { cx: amb[i][0], cy: amb[i][1], r: 3.5, fill: C.grey }, g);
    var neg = [[120, 200], [388, 212], [96, 360], [400, 372], [150, 412], [360, 158]];
    for (i = 0; i < neg.length; i++) S("circle", { cx: neg[i][0], cy: neg[i][1], r: 4.5, fill: C.red, stroke: C.bg, "stroke-width": 1 }, g);
    TX(g, 330, 276, "≤10 m  positives", { "font-size": 11.5, "font-weight": 600, fill: C.teal });
    TX(g, 330, 344, "10–25 m  unused", { "font-size": 11.5, fill: C.dim });
    TX(g, 330, 205, ">25 m  negatives", { "font-size": 11.5, "font-weight": 600, fill: C.red });
    card(g, 505, 126, 410, 310, C.line);
    TX(g, 520, 150, "RANKING LOSS (EQ. 5, 7)", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 2 });
    TX(g, 520, 182, "i* = argminᵢ d(q, pᵢ)      — best positive picked online", { "font-size": 13, "font-weight": 600, fill: C.ink });
    TX(g, 520, 214, "L = Σⱼ hinge( d²(q,pᵢ*) + 0.1 − d²(q,nⱼ) )", { "font-size": 14, "font-weight": 700, fill: C.orange });
    TX(g, 520, 248, "Multiple-instance: GPS never says which nearby", { "font-size": 12.5, fill: C.sub });
    TX(g, 520, 266, "image truly matches — and the loss doesn't need it.", { "font-size": 12.5, fill: C.sub });
    TX(g, 520, 298, "Hard-negative mining: 10 hardest of 1000 random,", { "font-size": 12.5, fill: C.sub });
    TX(g, 520, 316, "plus the previous epoch's 10 hardest, from caches", { "font-size": 12.5, fill: C.sub });
    TX(g, 520, 334, "refreshed every 500–1000 queries.", { "font-size": 12.5, fill: C.sub });
    TX(g, 520, 372, "Ambiguous images simply never violate the hinge —", { "font-size": 12.5, "font-weight": 600, fill: C.teal });
    TX(g, 520, 390, "they generate no gradient, no harm.", { "font-size": 12.5, "font-weight": 600, fill: C.teal });
    strip(g, 462, "Panoramas shot years apart + GPS = weak supervision at city scale", C.line);
  });
  /* ============ Scene 5: compact descriptors ============ */
  step("Whitening shrinks 32k-D into 256-D — and still wins", "Compactness is the point: smaller vectors, same or better retrieval.", function (g) {
    card(g, 45, 126, 430, 180, C.line);
    TX(g, 60, 150, "COMPRESS", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 2 });
    S("rect", { x: 75, y: 164, width: 160, height: 38, fill: "#1b2531", stroke: C.grey, rx: 4 }, g);
    TX(g, 155, 188, "(K×D)×1  =  32,768-D", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    S("line", { x1: 155, y1: 202, x2: 155, y2: 218, stroke: C.grey, "stroke-width": 2 }, g);
    arrowHead(155, 221, "d", C.grey, g);
    S("rect", { x: 75, y: 224, width: 160, height: 34, fill: "#1b2531", stroke: C.blue, rx: 4 }, g);
    TX(g, 155, 246, "PCA + whiten + L2", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    S("rect", { x: 275, y: 164, width: 175, height: 38, fill: "#12312a", stroke: C.teal, rx: 4 }, g);
    TX(g, 362, 188, "4096-D  place rec", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    S("rect", { x: 275, y: 224, width: 175, height: 34, fill: "#12312a", stroke: C.teal, rx: 4 }, g);
    TX(g, 362, 246, "256-D  retrieval", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    S("line", { x1: 235, y1: 183, x2: 271, y2: 183, stroke: C.teal, "stroke-width": 2 }, g);
    arrowHead(273, 183, "r", C.teal, g);
    S("line", { x1: 235, y1: 241, x2: 271, y2: 241, stroke: C.teal, "stroke-width": 2 }, g);
    arrowHead(273, 241, "r", C.teal, g);
    TX(g, 155, 288, "intra-norm then global L2 first", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    card(g, 505, 126, 410, 180, C.line);
    TX(g, 520, 150, "TOKYO 24/7 RECALL@1 — SMALLER AND BETTER", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.5 });
    TX(g, 520, 186, "NetVLAD 128-D", { "font-size": 12.5, "font-weight": 600, fill: C.ink });
    hbar(g, 520, 194, 300, 42.9 / 50, C.teal, "42.9%");
    TX(g, 520, 244, "max pool 512-D", { "font-size": 12.5, "font-weight": 600, fill: C.sub });
    hbar(g, 520, 252, 300, 38.4 / 50, C.grey, "38.4%");
    TX(g, 520, 292, "4× more compact, higher recall", { "font-size": 12, "font-weight": 700, fill: C.teal });
    card(g, 45, 326, 870, 110, C.line);
    TX(g, 60, 350, "TRAINED SWEEP — OXFORD 5K CROP mAP %", { "font-size": 10.5, "font-weight": 700, fill: C.sub, "letter-spacing": 1.5 });
    var sweep = [["16", 29.9], ["128", 61.4], ["256", 63.5], ["1024", 69.2], ["4096", 71.6]];
    var base = 410, hmax = 42;
    for (var i = 0; i < sweep.length; i++) {
      var bx = 120 + i * 150, bh = Math.round(hmax * sweep[i][1] / 80);
      S("rect", { x: bx, y: base - bh, width: 60, height: bh, fill: i === 2 ? C.teal : C.grey, rx: 3 }, g);
      TX(g, bx + 30, base - bh - 5, String(sweep[i][1]), { "font-size": 11.5, "font-weight": 700, fill: i === 2 ? C.teal : C.sub, "text-anchor": "middle" });
      TX(g, bx + 30, base + 16, sweep[i][0] + "-D", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    }
    strip(g, 462, "128-D NetVLAD beats 512-D max pooling — the pooled sum compresses far better", C.line);
  });

  /* ============ Scene 6: headline results ============ */
  step("End-task training: +47% relative recall@1", "The same network, trained on the end task with Time Machine, jumps from 55.0 to 81.0.", function (g) {
    card(g, 45, 126, 500, 240, C.line);
    TX(g, 60, 152, "PITTS250K-TEST  RECALL@1", { "font-size": 11, "font-weight": 700, fill: C.sub, "letter-spacing": 2 });
    TX(g, 60, 190, "off-the-shelf AlexNet + VLAD", { "font-size": 12.5, fill: C.sub });
    hbar(g, 60, 198, 320, 55.0 / 100, C.grey, "55.0%");
    TX(g, 60, 254, "trained AlexNet + NetVLAD", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
    hbar(g, 60, 262, 320, 81.0 / 100, C.teal, "81.0%");
    S("rect", { x: 60, y: 300, width: 190, height: 30, fill: "#12312a", stroke: C.teal, rx: 5 }, g);
    TX(g, 155, 320, "+47% relative", { "font-size": 14, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 270, 320, "same net, same loss — just trained", { "font-size": 12, fill: C.sub });
    card(g, 565, 126, 350, 240, C.line);
    TX(g, 580, 152, "mAP, 256-D TRAINED", { "font-size": 11, "font-weight": 700, fill: C.sub, "letter-spacing": 2 });
    var m = [["Oxford 5k", 63.5], ["Paris 6k", 73.5], ["Holidays", 79.9]];
    for (var i = 0; i < 3; i++) {
      TX(g, 580, 186 + i * 56, m[i][0], { "font-size": 12.5, "font-weight": 600, fill: C.ink });
      hbar(g, 580, 194 + i * 56, 240, m[i][1] / 100, i === 2 ? C.orange : C.blue, m[i][1] + "%");
    }
    TX(g, 580, 352, "transfers beyond place recognition", { "font-size": 11.5, fill: C.sub });
    card(g, 45, 386, 870, 50, C.teal);
    TX(g, 480, 417, "Training ONLY the NetVLAD layer: recall@1 54.5 → 80.5 (Table 1) — most of the gain lives in the pooling itself", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    strip(g, 462, "One learnable pooling layer turns VLAD into the first strongly trained place descriptor", C.line);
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
    TX(svg, 40, 54, "NetVLAD: CNN architecture for weakly supervised place recognition", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Arandjelović et al. — CVPR 2016 — learnable VLAD pooling trained on Street View Time Machine", { "font-size": 17, fill: C.sub });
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