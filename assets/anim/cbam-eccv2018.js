/* CBAM: CONVOLUTIONAL BLOCK ATTENTION MODULE - animation.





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


  C.green = "#39d98a";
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
  function cdot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }
  function note(g, l1, l2) {
    box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, l1, { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, l2, { "font-size": 12.5, fill: C.sub });
  }
  /* pseudo-3D feature cube: front face + top + side */
  function cube(g, x, y, w, h, col, fill) {
    var d = Math.min(14, w * 0.28);
    S("polygon", { points: (x + d) + "," + y + " " + (x + w) + "," + y + " " + (x + w) + "," + (y + h) + " " + (x + d) + "," + (y + h),
      fill: fill, stroke: col, "stroke-width": 1.6 }, g);
    S("polygon", { points: (x + d) + "," + y + " " + (x + w + d) + "," + (y - d) + " " + (x + w + d) + "," + (y + h - d) + " " + (x + w) + "," + (y + h),
      fill: "#0f151c", stroke: col, "stroke-width": 1.2 }, g);
    S("polygon", { points: x + "," + y + " " + (x + d) + "," + (y - d) + " " + (x + w + d) + "," + (y - d) + " " + (x + w) + "," + y,
      fill: "#1a232e", stroke: col, "stroke-width": 1.2 }, g);
  }
  function gate(g, x, y, w, h, col, l1, l2) {
    box(g, x, y, w, h, col);
    txt(g, x + w / 2, y + 24, l1, { "font-size": 13, fill: col, "font-weight": 700, "text-anchor": "middle" });
    txt(g, x + w / 2, y + 44, l2, { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
  }
  function xnode(g, x, y, col) {
    cdot(g, x, y, 13, "#0f151c");
    S("circle", { cx: x, cy: y, r: 13, fill: "none", stroke: col, "stroke-width": 1.6 }, g);
    txt(g, x, y + 5, "\u00d7", { "font-size": 15, fill: col, "text-anchor": "middle", "font-weight": 700 });
  }
  /* small attention grid; inten(i, j) -> 0..1 orange glow */
  function heat(g, x, y, cw, ch, cols, rows, inten) {
    for (var i = 0; i < rows; i++) for (var j = 0; j < cols; j++) {
      var v = inten(i, j);
      S("rect", { x: x + j * cw, y: y + i * ch, width: cw - 1, height: ch - 1,
        fill: "#101820", stroke: "#232d38", "stroke-width": 0.5 }, g);
      if (v > 0.02) S("rect", { x: x + j * cw, y: y + i * ch, width: cw - 1, height: ch - 1,
        fill: v > 0.66 ? "#e0533d" : v > 0.33 ? "#e08a3d" : "#8a6a3d", opacity: 0.25 + 0.75 * v }, g);
    }
  }

  /* ---------- scene 1: the whole module in one picture ---------- */
  step("CBAM takes one intermediate feature map and returns a refined one: gate the channels, then gate the space - two multiplications, nothing else.",
    "Eq. 1: F' = Mc(F) (x) F,  then  F'' = Ms(F') (x) F'. Inserted after the conv inside every residual block.", function (g) {
    cube(g, 70, 220, 90, 70, C.blue, "#16222e");
    txt(g, 115, 320, "F", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 115, 340, "C \u00d7 H \u00d7 W", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 200, 255, 268, 255, C.sub);
    xnode(g, 292, 255, C.teal);
    gate(g, 240, 110, 150, 62, C.teal, "Mc  (C \u00d7 1 \u00d7 1)", "'what to emphasize'");
    arrow(g, 315, 172, 296, 240, C.dim);
    txt(g, 316, 320, "F'", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    arrow(g, 316, 268, 316, 300, C.dim);
    arrow(g, 340, 255, 430, 255, C.sub);
    xnode(g, 454, 255, C.orange);
    gate(g, 400, 110, 160, 62, C.orange, "Ms  (1 \u00d7 H \u00d7 W)", "'where to look'");
    arrow(g, 470, 172, 456, 240, C.dim);
    arrow(g, 480, 255, 590, 255, C.sub);
    cube(g, 610, 220, 90, 70, C.green, "#152a22");
    txt(g, 655, 320, "F''", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 655, 340, "refined feature", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    box(g, 740, 150, 180, 210, C.line);
    txt(g, 760, 178, "gates broadcast:", { "font-size": 12, fill: C.ink, "font-weight": 700 });
    txt(g, 760, 202, "Mc: 1 scalar per channel,", { "font-size": 11, fill: C.dim });
    txt(g, 760, 220, "copied over all H \u00d7 W", { "font-size": 11, fill: C.dim });
    txt(g, 760, 246, "Ms: 1 scalar per location,", { "font-size": 11, fill: C.dim });
    txt(g, 760, 264, "copied over all C", { "font-size": 11, fill: C.dim });
    txt(g, 760, 296, "\u2297 = element-wise", { "font-size": 11, fill: C.sub });
    txt(g, 760, 314, "multiplication", { "font-size": 11, fill: C.sub });
    txt(g, 760, 344, "sigmoid \u21d2 gates \u2208 (0, 1)", { "font-size": 11, fill: C.sub });
    note(g, "Sequential on purpose: refine 'what' first, then filter 'where' - ablations show channel-first beats",
      "spatial-first (22.66 vs 22.78) and parallel (22.95) top-1 error on ResNet-50 + ImageNet-1K (Table 3).");
    return { update: function () {} };
  });

  /* ---------- scene 2: channel attention = 'what' ---------- */
  step("Channel attention squeezes space two ways - average AND max pooling - pushes both through one shared MLP, sums, and sigmoids into a gate per channel.",
    "Eq. 2: Mc(F) = sigma( W1(W0(F_avg)) + W1(W0(F_max)) ).  Reduction r = 16; both branches share one MLP.", function (g) {
    cube(g, 60, 230, 84, 66, C.blue, "#16222e");
    txt(g, 102, 322, "F", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    arrow(g, 175, 245, 240, 190, C.blue);
    arrow(g, 175, 285, 240, 310, C.orange);
    box(g, 244, 156, 190, 62, C.blue);
    txt(g, 262, 180, "AvgPool  \u2192  F_avg (C,)", { "font-size": 12, fill: C.blue, "font-weight": 700 });
    txt(g, 262, 200, "soft global channel stats", { "font-size": 10.5, fill: C.dim });
    box(g, 244, 282, 190, 62, C.orange);
    txt(g, 262, 306, "MaxPool  \u2192  F_max (C,)", { "font-size": 12, fill: C.orange, "font-weight": 700 });
    txt(g, 262, 326, "most salient response cue", { "font-size": 10.5, fill: C.dim });
    arrow(g, 438, 187, 500, 230, C.sub);
    arrow(g, 438, 313, 500, 270, C.sub);
    box(g, 504, 216, 150, 68, C.teal);
    txt(g, 579, 240, "shared MLP", { "font-size": 12.5, fill: C.teal, "font-weight": 700, "text-anchor": "middle" });
    txt(g, 579, 260, "C \u2192 C/16 \u2192 C, ReLU", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    txt(g, 579, 276, "same weights for both", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 658, 250, 706, 250, C.sub);
    cdot(g, 722, 250, 14, "#0f151c");
    S("circle", { cx: 722, cy: 250, r: 14, fill: "none", stroke: C.sub, "stroke-width": 1.6 }, g);
    txt(g, 722, 256, "+", { "font-size": 16, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
    arrow(g, 740, 250, 780, 250, C.sub);
    box(g, 784, 150, 136, 210, C.green);
    txt(g, 852, 172, "\u03c3 \u2192 Mc", { "font-size": 13, fill: C.green, "font-weight": 700, "text-anchor": "middle" });
    var gates = [0.9, 0.35, 0.75, 0.55, 0.15, 0.85, 0.45, 0.65];
    for (var i = 0; i < 8; i++) {
      var bh = gates[i] * 120;
      bar(g, 800 + i * 14, 344, 9, bh, gates[i] > 0.6 ? C.green : gates[i] > 0.35 ? "#8a9a5b" : C.dim);
    }
    txt(g, 852, 330, "", {});
    txt(g, 852, 372, "one gate per channel \u2208 (0,1)", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    note(g, "Avg-only = SENet: 23.14% top-1 err.  Max-only: 23.20%.  Both via a shared MLP: 22.80% (Table 1) -",
      "the max plane marks WHERE each channel fired hardest; averaging dilutes exactly that peak.");
    return { update: function () {} };
  });

  /* ---------- scene 3: spatial attention = 'where' ---------- */
  step("Spatial attention flips the axis: pool across channels into two H x W planes, concatenate, and run one wide 7x7 convolution before the sigmoid.",
    "Eq. 3: Ms(F) = sigma( f7x7( [AvgPool(F); MaxPool(F)] ) ).  The gate is shared by all channels - one map for 'where'.", function (g) {
    cube(g, 60, 220, 84, 66, C.teal, "#152a22");
    txt(g, 102, 312, "F'", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    arrow(g, 172, 253, 226, 253, C.sub);
    txt(g, 191, 244, "pool over C", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    heat(g, 230, 190, 16, 14, 6, 5, function (i, j) { return 0.25 + 0.2 * Math.sin(i * 1.3 + j); });
    txt(g, 278, 288, "AvgPool_c", { "font-size": 10.5, fill: C.blue, "text-anchor": "middle" });
    heat(g, 316, 190, 16, 14, 6, 5, function (i, j) { return (i < 2 && j > 1 && j < 5) ? 0.9 : 0.15; });
    txt(g, 364, 288, "MaxPool_c", { "font-size": 10.5, fill: C.orange, "text-anchor": "middle" });
    txt(g, 320, 176, "[ ; ]  concat \u2192 2 \u00d7 H \u00d7 W", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 420, 235, 486, 235, C.sub);
    heat(g, 490, 175, 20, 18, 8, 7, function (i, j) { return (i < 3 && j > 1 && j < 7) ? 0.75 : 0.1; });
    S("rect", { x: 490 + 4 * 20, y: 175 + 2 * 18, width: 40, height: 36, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    txt(g, 570, 320, "7 \u00d7 7 conv (one layer)", { "font-size": 11.5, fill: C.teal, "text-anchor": "middle" });
    arrow(g, 668, 235, 716, 235, C.sub);
    txt(g, 692, 218, "\u03c3", { "font-size": 15, fill: C.sub, "text-anchor": "middle", "font-weight": 700 });
    heat(g, 724, 175, 22, 20, 7, 6, function (i, j) { return (i < 3 && j > 0 && j < 6) ? 0.95 - i * 0.12 : 0.06; });
    txt(g, 801, 320, "Ms: bright = object,", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    txt(g, 801, 338, "dark = clutter", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    note(g, "Explicit channel pooling beats a learned 1\u00d71 conv, and k=7 beats k=3 (22.66 vs 22.68, Table 2):",
      "deciding WHERE is important needs a broad receptive field, not just local texture.");
    return { update: function () {} };
  });

  /* ---------- scene 4: every design knob, ablated ---------- */
  step("Three ablations on ResNet-50 + ImageNet-1K decide the final design: dual pooling for channels, channel-pooled planes + 7x7 kernel for space, sequential channel-first.",
    "Bars = top-1 validation error (lower is better), zoomed to 22.4-23.4%. Each row's winner is highlighted.", function (g) {
    function grp(gx, title, rows) {
      txt(g, gx, 130, title, { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      var base = 420, sc = function (v) { return (v - 22.4) / 1.0 * 250; };
      for (var i = 0; i < rows.length; i++) {
        var y = base - sc(rows[i][1]);
        bar(g, gx + i * 62, base, 46, sc(rows[i][1]), rows[i][2] ? C.green : "#3a4754");
        txt(g, gx + i * 62 + 23, y - 8, rows[i][1].toFixed(2), { "font-size": 11, fill: rows[i][2] ? C.green : C.dim, "text-anchor": "middle", "font-weight": rows[i][2] ? 700 : 400 });
        txt(g, gx + i * 62 + 23, base + 18, rows[i][0], { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
      }
    }
    grp(70, "channel pooling (Table 1)", [["avg =SE", 23.14, 0], ["max", 23.20, 0], ["both", 22.80, 1]]);
    grp(300, "spatial design (Table 2)", [["1x1,k3", 22.96, 0], ["1x1,k7", 22.90, 0], ["pool,k3", 22.68, 0], ["pool,k7", 22.66, 1]]);
    grp(600, "arrangement (Table 3)", [["parallel", 22.95, 0], ["spat>chan", 22.78, 0], ["chan>spat", 22.66, 1]]);
    S("line", { x1: 50, y1: 420, x2: 910, y2: 420, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 5" }, g);
    note(g, "Final design: avg+max pooling in both branches, 7x7 spatial conv, channel-first sequence (Tables 1-3).",
      "ResNet-50 + CBAM: 22.66% top-1 / 6.31% top-5 single-crop - 0.48 points below SENet at identical GFLOPs.");
    return { update: function () {} };
  });

  /* ---------- scene 5: the payoff across backbones ---------- */
  step("Plugged into seven backbones, CBAM beats both the plain baseline and SENet - from 12M-parameter ResNet-18 to 5M-parameter MobileNet.",
    "Top-1 error on ImageNet-1K, single crop (Tables 4-5). Taller = higher error; green CBAM wins on both.", function (g) {
    function pan(px, title, rows) {
      box(g, px, 118, 425, 310, C.line);
      txt(g, px + 212, 146, title, { "font-size": 13, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      var base = 390, sc = function (v) { return (v - 18) / 15 * 250; };
      for (var i = 0; i < rows.length; i++) {
        var gx = px + 60 + (i % 3) * 110, top = Math.floor(i / 3);
        var y = base - top * 150 - sc(rows[i][1]);
        var h = top * 150 > 0 ? sc(rows[i][1]) : sc(rows[i][1]);
        bar(g, gx, base - top * 150, 74, sc(rows[i][1]), rows[i][2]);
        txt(g, gx + 37, base - top * 150 - sc(rows[i][1]) - 8, rows[i][1].toFixed(2), { "font-size": 11.5, fill: rows[i][2], "text-anchor": "middle", "font-weight": 700 });
        txt(g, gx + 37, base - top * 150 + 18, rows[i][0], { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
      }
    }
    pan(50, "ResNet-50", [["base", 24.56, "#3a4754"], ["+SE", 23.14, C.blue], ["+CBAM", 22.66, C.green]]);
    pan(505, "MobileNet", [["base", 31.39, "#3a4754"], ["+SE", 29.97, C.blue], ["+CBAM", 29.01, C.green]]);
    note(g, "Also: ResNet-101 22.35 (SE) -> 21.51 (CBAM); MobileNet 0.7x 32.50 -> 31.51; ResNeXt/WRN improve too (Table 4).",
      "Overhead: +2.53M params and +0.006 GFLOPs on ResNet-50 - the gain is refinement, not capacity.");
    return { update: function () {} };
  });

  /* ---------- scene 6: it looks at the object, and detection agrees ---------- */
  step("Grad-CAM shows why: CBAM nets put class evidence on the target object. The same refined features lift detection on COCO and VOC 2007.",
    "Left: Grad-CAM heatmaps ('Croquet ball') with softmax score P. Right: COCO + VOC detection gains.", function (g) {
      var rowsI = [
        ["ResNet-50", "P = 0.587", function (i, j) { return (j < 3 && i > 2) ? 0.85 : (j > 4 ? 0.5 : 0.15); }],
        ["+ SE", "P = 0.900", function (i, j) { return (i > 1 && i < 4 && j > 2 && j < 5) ? 0.8 : 0.2; }],
        ["+ CBAM", "P = 0.960", function (i, j) { return (i > 0 && i < 5 && j > 1 && j < 6) ? 0.95 - Math.abs(i - 2) * 0.15 - Math.abs(j - 3.5) * 0.08 : 0.05; }]
      ];
      for (var r = 0; r < 3; r++) {
        var y = 130 + r * 105;
        txt(g, 60, y + 26, rowsI[r][0], { "font-size": 12.5, fill: r === 2 ? C.green : C.ink, "font-weight": 700 });
        heat(g, 170, y, 20, 16, 9, 6, rowsI[r][2]);
        txt(g, 372, y + 55, rowsI[r][1], { "font-size": 12, fill: r === 2 ? C.green : C.dim });
      }
      box(g, 500, 130, 420, 296, C.line);
      txt(g, 710, 160, "same module, detection mAP (%)", { "font-size": 13, fill: C.ink, "font-weight": 700, "text-anchor": "middle" });
      var det = [["COCO Faster-RCNN, R50", "27.0", "28.1"], ["COCO Faster-RCNN, R101", "29.1", "30.8"],
                 ["VOC StairNet, VGG-16", "78.9", "79.3"], ["VOC StairNet, MobileNet", "70.1", "70.5"]];
      for (var d = 0; d < det.length; d++) {
        var dy = 196 + d * 56;
        txt(g, 520, dy + 12, det[d][0], { "font-size": 11.5, fill: C.sub });
        txt(g, 790, dy + 12, det[d][1], { "font-size": 12, fill: C.dim, "text-anchor": "end" });
        arrow(g, 806, dy + 8, 842, dy + 8, C.dim);
        txt(g, 858, dy + 12, det[d][2], { "font-size": 12.5, fill: C.green, "font-weight": 700 });
      }
      note(g, "Tables 6-7: mAP@[.5,.95] +1.1 on COCO, mAP@.5 gains on VOC - with SE only +0.2 on VGG-16 StairNet.",
        "Takeaway: two pooled-statistics gates, multiplied on, applied channel-then-spatial - attention for ~free.");
      return { update: function () {} };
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
    TX(svg, 40, 54, "CBAM: CONVOLUTIONAL BLOCK ATTENTION MODULE", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ECCV 2018: two tiny gates - channel 'what' + spatial 'where' - ResNet-50 top-1 error 24.56% -> 22.66%", { "font-size": 16, fill: C.sub });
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