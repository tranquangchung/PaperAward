/* hypercolumns-cvpr2014.js — animation for "Hypercolumns for Object
   Segmentation and Fine-grained Localization" — Hariharan, Arbeláez,
   Girshick, Malik — CVPR 2014.
   6 scenes: one layer is not enough -> hypercolumn above a pixel ->
   grid classifiers + interpolation -> classify-then-upsample ->
   finetune as one network -> 2014 scoreboard. */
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
  /* deterministic pseudo-random cells */
  function noiseGrid(g, x, y, w, h, cell, seed, palette) {
    var s = seed;
    function rnd() { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }
    for (var yy = 0; yy < h; yy += cell) {
      for (var xx = 0; xx < w; xx += cell) {
        var p = palette[Math.floor(rnd() * palette.length)];
        S("rect", { x: x + xx, y: y + yy, width: cell, height: cell, fill: p }, g);
      }
    }
  }

  /* ============ Scene 1: one layer alone is not enough ============ */
  step("One layer alone is not enough", "Top layers know WHAT but not WHERE; early layers know WHERE but not WHAT.", function (g) {
    var IMG = ["#3a4a3a", "#44553f", "#4d5c42", "#576647", "#3f503c"];
    /* Panel A: fc7 top layer — semantic but fuzzy */
    TX(g, 200, 148, "Top layer (fc7)", { "font-size": 16, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    S("rect", { x: 90, y: 162, width: 220, height: 200, fill: "#141a21", stroke: C.line }, g);
    noiseGrid(g, 96, 168, 208, 188, 8, 11, IMG);
    var blob = S("rect", { x: 130, y: 200, width: 140, height: 130, fill: C.red, opacity: 0.4, rx: 40 }, g);
    TX(g, 200, 292, "person? maybe", { "font-size": 12, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(g, 200, 390, "semantics OK — mask is a fuzzy blob", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 200, 412, "boundary accuracy: poor", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
    /* Panel B: early layer — precise but meaningless */
    TX(g, 500, 148, "Early layer (conv)", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    S("rect", { x: 390, y: 162, width: 220, height: 200, fill: "#141a21", stroke: C.line }, g);
    noiseGrid(g, 396, 168, 208, 188, 8, 23, ["#22303e", "#2a3a4a", "#31435a"]);
    S("path", { d: "M 440 340 L 470 220 L 500 300 L 530 210 L 560 330", stroke: C.orange, "stroke-width": 2.5, fill: "none" }, g);
    S("path", { d: "M 420 260 Q 500 180 585 265", stroke: C.orange, "stroke-width": 2.5, fill: "none" }, g);
    TX(g, 500, 390, "edges are pixel-sharp", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 500, 412, "but nothing says 'object'", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
    /* merge column */
    var mg = S("g", {}, g);
    S("rect", { x: 660, y: 162, width: 240, height: 200, fill: "#131b23", stroke: C.teal, "stroke-width": 1.5, rx: 6 }, mg);
    TX(mg, 780, 192, "Hypercolumn", { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(mg, 780, 216, "keep BOTH:", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(mg, 780, 244, "all units above a pixel,", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
    TX(mg, 780, 266, "resized to one grid,", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
    TX(mg, 780, 288, "concatenated per pixel.", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
    TX(mg, 780, 322, "Eq. 1:  f_i = Σ α_ik F_k", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    arrowHead(640, 262, "r", C.teal, mg);
    arrowHead(330, 262, "r", C.dim, mg);
    arrowHead(628, 262, "r", C.orange, mg);
    TX(g, 480, 448, "Fine-grained tasks (segment, parse, keypoints) all become: classify every pixel of the box.", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    strip(g, 496 - 34, "Problem: fc7 is one global vector — it cannot say WHICH pixels are the object", C.line);
    return function (t) { mg.setAttribute("opacity", ease(clamp(t * 1.6 - 0.4, 0, 1))); };
  });
  /* ============ Scene 2: the hypercolumn above one pixel ============ */
  step("The hypercolumn above one pixel", "Every feature map is bilinearly resized to a common grid; the pixel collects every unit above it.", function (g) {
    var IMG = ["#3a4a3a", "#44553f", "#4d5c42", "#576647", "#3f503c"];
    /* input image at bottom */
    S("rect", { x: 300, y: 330, width: 220, height: 120, fill: "#141a21", stroke: C.line }, g);
    noiseGrid(g, 304, 334, 212, 112, 8, 31, IMG);
    TX(g, 410, 459, "input (detection box)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    /* conv feature map (mid layer) */
    S("rect", { x: 300, y: 226, width: 220, height: 84, fill: "#141a21", stroke: C.line }, g);
    noiseGrid(g, 304, 230, 212, 76, 10, 47, ["#1d3a52", "#245073", "#2c6491", "#173247"]);
    TX(g, 288, 270, "conv4", { "font-size": 14, fill: C.blue, "text-anchor": "end", "font-weight": 700 });
    TX(g, 288, 288, "384 ch", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
    /* fc row (top layer) */
    S("rect", { x: 300, y: 150, width: 220, height: 34, fill: "#141a21", stroke: C.line }, g);
    for (var b = 0; b < 11; b++) {
      S("rect", { x: 306 + b * 19, y: 156, width: 14, height: 22, fill: b % 3 === 0 ? C.purple : "#4a3560" }, g);
    }
    TX(g, 288, 168, "fc7", { "font-size": 14, fill: C.purple, "text-anchor": "end", "font-weight": 700 });
    TX(g, 288, 186, "4096", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
    /* pool2 hint strip on the side */
    S("rect", { x: 545, y: 226, width: 20, height: 84, fill: "#141a21", stroke: C.line }, g);
    noiseGrid(g, 547, 228, 16, 80, 8, 53, ["#173a33", "#1d4a40"]);
    TX(g, 575, 262, "pool2 256", { "font-size": 12, fill: C.teal });
    TX(g, 575, 280, "(tapped too)", { "font-size": 11, fill: C.dim });
    /* the pixel + dashed column */
    var dotx = 430, doty = 390;
    S("line", { x1: dotx, y1: doty - 8, x2: dotx, y2: 156, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
    S("circle", { cx: dotx, cy: doty, r: 5, fill: C.red }, g);
    TX(g, dotx + 12, doty + 16, "one pixel", { "font-size": 12, fill: C.red });
    /* hypercolumn bar on the right */
    var hb = S("g", {}, g);
    S("rect", { x: 700, y: 150, width: 30, height: 260, fill: "#141a21", stroke: C.line }, g);
    S("rect", { x: 702, y: 152, width: 26, height: 60, fill: C.purple }, g);
    S("rect", { x: 702, y: 214, width: 26, height: 90, fill: "#2c6491" }, g);
    S("rect", { x: 702, y: 306, width: 26, height: 102, fill: "#1d4a40" }, g);
    TX(g, 742, 180, "fc7 · 4096", { "font-size": 13, fill: C.purple });
    TX(g, 742, 258, "conv4 · 384", { "font-size": 13, fill: C.blue });
    TX(g, 742, 356, "pool2 · 256", { "font-size": 13, fill: C.teal });
    TX(g, 715, 436, "4736-d", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
    TX(g, 715, 456, "per pixel", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    arrowHead(688, 300, "r", C.red, g);
    S("path", { d: "M 525 400 Q 620 400 690 330", stroke: C.red, "stroke-width": 1.5, fill: "none", "stroke-dasharray": "5 4" }, g);
    /* notes */
    TX(g, 80, 190, "Pooling makes maps", { "font-size": 14, fill: C.ink });
    TX(g, 80, 210, "different sizes —", { "font-size": 14, fill: C.ink });
    TX(g, 80, 230, "bilinear resize", { "font-size": 14, fill: C.teal });
    TX(g, 80, 250, "resolves 'above'.", { "font-size": 14, fill: C.ink });
    TX(g, 80, 290, "Low layers stay fine;", { "font-size": 13, fill: C.sub });
    TX(g, 80, 310, "fc7 adds instance", { "font-size": 13, fill: C.sub });
    TX(g, 80, 330, "semantics.", { "font-size": 13, fill: C.sub });
    TX(g, 80, 370, "A nose-like patch:", { "font-size": 13, fill: C.orange });
    TX(g, 80, 390, "top of box = head,", { "font-size": 13, fill: C.orange });
    TX(g, 80, 410, "bottom = background.", { "font-size": 13, fill: C.orange });
    strip(g, 462, "Hypercolumn = concatenation of ALL units above the pixel, resized to one 50x50 grid (Eq. 1)", C.line);
    return function (t) { hb.setAttribute("opacity", 0.25 + 0.75 * ease(clamp(t * 1.5, 0, 1))); };
  });
  /* ============ Scene 3: grid of classifiers + interpolation ============ */
  step("A grid of classifiers, interpolated per pixel", "25 classifiers per task, blended by location — instead of 2500 per-location models.", function (g) {
    /* left: box with 5x5 grid on a fuzzy heatmap */
    var gx = 80, gy = 160, gw = 200, gh = 200;
    S("rect", { x: gx, y: gy, width: gw, height: gh, fill: "#141a21", stroke: C.line }, g);
    var heat = [[0.9, 0.8, 0.6, 0.3, 0.1], [0.9, 0.9, 0.7, 0.4, 0.1], [0.8, 0.9, 0.8, 0.5, 0.2], [0.6, 0.8, 0.9, 0.6, 0.3], [0.3, 0.5, 0.7, 0.5, 0.2]];
    for (var r = 0; r < 5; r++) {
      for (var c = 0; c < 5; c++) {
        S("rect", { x: gx + c * 40, y: gy + r * 40, width: 40, height: 40, fill: C.teal, opacity: heat[r][c] * 0.55 }, g);
      }
    }
    for (var k = 1; k < 5; k++) {
      S("line", { x1: gx + k * 40, y1: gy, x2: gx + k * 40, y2: gy + gh, stroke: C.ink, "stroke-width": 0.8, opacity: 0.5 }, g);
      S("line", { x1: gx, y1: gy + k * 40, x2: gx + gw, y2: gy + k * 40, stroke: C.ink, "stroke-width": 0.8, opacity: 0.5 }, g);
    }
    TX(g, gx + gw / 2, gy + gh + 24, "K x K = 5 x 5 grid on the 50x50 heatmap", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    /* highlight pixel at a 4-cell corner */
    var px = gx + 120, py = gy + 120;
    var hi = S("g", {}, g);
    S("circle", { cx: px, cy: py, r: 6, fill: C.orange }, g);
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(function (q) {
      S("rect", { x: px + q[0] * 40 - 40 + (q[0] ? 0 : 0), y: py + q[1] * 40 - 40, width: 40, height: 40, fill: C.orange, opacity: 0.14, stroke: C.orange, "stroke-width": 1 }, hi);
    });
    TX(g, px + 8, py - 8, "pixel i", { "font-size": 12, fill: C.orange });
    /* right: four nearby classifiers */
    var vals = [0.9, 0.55, 0.35, 0.1], ws = [0.36, 0.24, 0.24, 0.16];
    TX(g, 360, 150, "4 nearest grid classifiers:", { "font-size": 14, fill: C.ink });
    for (var n = 0; n < 4; n++) {
      var cy2 = 172 + n * 52;
      S("rect", { x: 360, y: cy2, width: 300, height: 42, fill: "#161e27", stroke: C.line, rx: 5 }, g);
      TX(g, 372, cy2 + 26, "g" + "(cell " + ["(2,2)", "(2,3)", "(3,2)", "(3,3)"][n] + ")", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      TX(g, 490, cy2 + 26, "p = " + vals[n].toFixed(2), { "font-size": 14, fill: C.ink });
      TX(g, 560, cy2 + 26, "α = " + ws[n].toFixed(2), { "font-size": 12, fill: C.dim });
    }
    /* formula + result */
    var res = S("g", {}, g);
    S("rect", { x: 700, y: 172, width: 210, height: 190, fill: "#131b23", stroke: C.teal, "stroke-width": 1.5, rx: 6 }, res);
    TX(res, 805, 204, "blend", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(res, 805, 238, "p_i = sum_k", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(res, 805, 262, "alpha_ik p_ik", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    TX(res, 805, 300, "= 0.62", { "font-size": 20, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
    TX(res, 805, 332, "Eq. 3", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    arrowHead(680, 260, "r", C.teal, g);
    /* notes */
    TX(g, 80, 420, "One classifier per pixel location would mean 2500 models,", { "font-size": 14, fill: C.sub });
    TX(g, 80, 442, "too few samples each - the coarse grid shares data and stays smooth.", { "font-size": 14, fill: C.sub });
    strip(g, 462, "Train K x K logistic classifiers per grid cell; at test time blend their outputs per pixel (Eqs. 2-3)", C.line);
    return function (t) {
      res.setAttribute("opacity", ease(clamp(t * 1.6 - 0.3, 0, 1)));
      hi.setAttribute("opacity", 0.4 + 0.6 * ease(clamp(t * 1.4, 0, 1)));
    };
  });

  /* ============ Scene 4: classify-then-upsample ============ */
  step("Classify first, upsample later", "A linear classifier on a feature map is a 1x1 convolution — run it small, upsample the score.", function (g) {
    /* naive path (top) */
    TX(g, 70, 156, "NAIVE", { "font-size": 14, fill: C.red, "font-weight": 800 });
    var nb = [["upsample 4736-d", 0], ["maps to 50x50", 170], ["then classify", 360]];
    nb.forEach(function (b, i) {
      S("rect", { x: 160 + b[1], y: 138, width: 160, height: 40, fill: "#161e27", stroke: C.red, rx: 5, opacity: 0.9 }, g);
      TX(g, 240 + b[1], 163, b[0], { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      if (i < 2) arrowHead(326 + b[1], 158, "r", C.red, g);
    });
    TX(g, 720, 163, "expensive", { "font-size": 14, fill: C.red, "font-weight": 700 });
    TX(g, 800, 163, "X", { "font-size": 20, fill: C.red, "font-weight": 800 });
    /* our path (bottom): per-map rows */
    TX(g, 70, 246, "OURS", { "font-size": 14, fill: C.teal, "font-weight": 800 });
    var maps = [["pool2 map", 268, "#1d4a40", 60], ["conv4 map", 312, "#245073", 44], ["fc7 (1x1)", 356, C.purple, 16]];
    maps.forEach(function (m, i) {
      S("rect", { x: 250, y: m[1], width: m[3], height: 30, fill: m[2], rx: 3 }, g);
      TX(g, 250 + m[3] + 12, m[1] + 20, m[0], { "font-size": 13, fill: C.sub });
      S("rect", { x: 470, y: m[1], width: 130, height: 30, fill: "#161e27", stroke: C.teal, rx: 5 }, g);
      TX(g, 535, m[1] + 20, "1x1 conv", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      arrowHead(462, m[1] + 15, "r", C.teal, g);
      S("rect", { x: 650, y: m[1], width: 120, height: 30, fill: "#161e27", stroke: C.line, rx: 5 }, g);
      TX(g, 710, m[1] + 20, "score map", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      arrowHead(642, m[1] + 15, "r", C.teal, g);
      S("line", { x1: 770, y1: m[1] + 15, x2: 784, y2: 320, stroke: C.dim, "stroke-width": 1 }, g);
    });
    /* sum node */
    S("circle", { cx: 800, cy: 320, r: 18, fill: "#161e27", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 800, 327, "+", { "font-size": 20, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
    TX(g, 640, 424, "upsample each score map,", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 640, 442, "then sum", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 760, y: 400, width: 80, height: 34, fill: "#131b23", stroke: C.teal, rx: 5 }, g);
    TX(g, 800, 422, "heatmap", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    arrowHead(800, 392, "d", C.teal, g);
    TX(g, 80, 300, "w^T f_i =", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    TX(g, 80, 322, "sum_j w_j^T f_j", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    TX(g, 80, 356, "Eq. 4-6: upsampling is", { "font-size": 13, fill: C.sub });
    TX(g, 80, 374, "linear, so classify at", { "font-size": 13, fill: C.sub });
    TX(g, 80, 392, "native resolution first.", { "font-size": 13, fill: C.sub });
    strip(g, 462, "1x1 conv per map at native res, upsample the 1-channel score maps, sum — same result, far cheaper", C.line);
    return function (t) { return undefined; };
  });
  /* ============ Scene 5: one finetunable network ============ */
  step("Grafted back into one network", "The whole method is a neural net — so the CNN itself can be finetuned end-to-end.", function (g) {
    /* CNN blocks row (red) */
    var blocks = [["conv1", 120], ["conv2", 210], ["conv3", 300], ["conv4", 390], ["pool3", 480], ["fc7", 570]];
    blocks.forEach(function (b, i) {
      S("rect", { x: b[1], y: 150, width: 76, height: 46, fill: "#161e27", stroke: C.red, rx: 5 }, g);
      TX(g, b[1] + 38, 178, b[0], { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      if (i < 5) arrowHead(b[1] + 84, 173, "r", C.red, g);
    });
    /* taps down to blue boxes (elbows where needed) */
    S("line", { x1: 428, y1: 196, x2: 428, y2: 236, stroke: C.blue, "stroke-width": 1.2 }, g);
    S("path", { d: "M 518 196 V 282 H 405 V 296", fill: "none", stroke: C.blue, "stroke-width": 1.2 }, g);
    S("path", { d: "M 608 196 V 342 H 405 V 356", fill: "none", stroke: C.blue, "stroke-width": 1.2 }, g);
    TX(g, 60, 210, "blue =", { "font-size": 12, fill: C.blue });
    TX(g, 60, 226, "added layers", { "font-size": 12, fill: C.blue });
    /* blue pipeline rows */
    var rows = [["1x1 conv (conv4)", 250], ["bilinear resize", 310], ["1x1 conv (fc7)", 370]];
    rows.forEach(function (r, i) {
      S("rect", { x: 330, y: r[1] - 14, width: 150, height: 30, fill: "#161e27", stroke: C.blue, rx: 5 }, g);
      TX(g, 405, r[1] + 6, r[0], { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      if (i < 2) arrowHead(405, r[1] + 24, "d", C.blue, g);
    });
    /* merge */
    S("circle", { cx: 560, cy: 310, r: 16, fill: "#161e27", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 560, 317, "+", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
    S("line", { x1: 480, y1: 310, x2: 544, y2: 310, stroke: C.teal, "stroke-width": 1.2 }, g);
    S("line", { x1: 480, y1: 258, x2: 552, y2: 302, stroke: C.teal, "stroke-width": 1 }, g);
    S("line", { x1: 480, y1: 378, x2: 552, y2: 318, stroke: C.teal, "stroke-width": 1 }, g);
    /* classifier interpolation -> sigmoid -> heatmap */
    S("rect", { x: 610, y: 292, width: 150, height: 36, fill: "#161e27", stroke: C.purple, rx: 5 }, g);
    TX(g, 685, 315, "grid classifiers", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
    S("line", { x1: 576, y1: 310, x2: 610, y2: 310, stroke: C.teal, "stroke-width": 1.2 }, g);
    arrowHead(606, 310, "r", C.teal, g);
    S("rect", { x: 800, y: 292, width: 110, height: 36, fill: "#131b23", stroke: C.teal, rx: 5 }, g);
    TX(g, 855, 315, "heatmap", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    S("line", { x1: 760, y1: 310, x2: 800, y2: 310, stroke: C.teal, "stroke-width": 1.2 }, g);
    arrowHead(796, 310, "r", C.teal, g);
    /* backprop dashed arrow */
    var bp = S("g", {}, g);
    S("path", { d: "M 855 292 C 855 220, 700 240, 350 214 L 158 200", fill: "none", stroke: C.orange, "stroke-width": 1.4, "stroke-dasharray": "5 4" }, bp);
    arrowHead(164, 200, "l", C.orange, bp);
    TX(bp, 762, 276, "backprop: finetune CNN with small lr", { "font-size": 13, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
    TX(bp, 560, 400, "loss = sum of logistic losses over 2500 sampled pixels", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 70, 440, "Finetuning lifts SDS mean APr@0.5 from 51.2 to 52.8 (Table 1).", { "font-size": 14, fill: C.sub });
    strip(g, 462, "Fig. 2: red = original CNN layers, blue = grafted ones — the whole thing trains as one network", C.line);
    return function (t) {
      bp.setAttribute("opacity", ease(clamp(t * 1.5 - 0.25, 0, 1)));
    };
  });

  /* ============ Scene 6: 2014 scoreboard ============ */
  step("The 2014 scoreboard", "Three tasks, one representation: hypercolumns moved the state of the art each time.", function (g) {
    var tasks = [
      ["Figure-ground segmentation (VOC 2012)", "mean APr@0.5", 49.7, 60.0, "Table 1-2", C.blue],
      ["Keypoint prediction (VOC 2009)", "mean APK", 15.2, 18.5, "Table 3", C.purple],
      ["Part labeling (VOC 2010)", "mean APr@0.5", 21.9, 28.5, "Table 4", C.teal]
    ];
    var scale = 7.0, x0 = 430, y = 170;
    tasks.forEach(function (tk, i) {
      var yy = y + i * 96;
      TX(g, 70, yy + 16, tk[0], { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 70, yy + 38, tk[1] + "  ·  " + tk[4], { "font-size": 12, fill: C.dim });
      /* baseline bar */
      S("rect", { x: x0, y: yy, width: tk[2] * scale, height: 30, fill: C.grey, rx: 3 }, g);
      TX(g, x0 + tk[2] * scale + 10, yy + 20, tk[2].toFixed(1), { "font-size": 15, fill: C.sub, "font-weight": 700 });
      /* ours bar */
      var ob = S("rect", { x: x0, y: yy + 36, width: tk[3] * scale, height: 30, fill: tk[5], rx: 3 }, g);
      TX(g, x0 + tk[3] * scale + 10, yy + 56, tk[3].toFixed(1), { "font-size": 15, fill: tk[5], "font-weight": 800 });
      ob.setAttribute("data-w", tk[3] * scale);
      TX(g, x0 - 14, yy + 20, "base", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(g, x0 - 14, yy + 56, "ours", { "font-size": 12, fill: C.sub, "text-anchor": "end" });
    });
    /* delta callout */
    var dlt = S("g", {}, g);
    S("rect", { x: 700, y: 400, width: 220, height: 50, fill: "#131b23", stroke: C.teal, "stroke-width": 1.5, rx: 6 }, dlt);
    TX(dlt, 810, 422, "SDS +10.3 mAPr", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
    TX(dlt, 810, 442, "parts +6.6 · APK +3.3", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    strip(g, 462, "SDS 49.7 -> 60.0 · APK 15.2 -> 18.5 · parts +6.6 — the 2014 state of the art", C.line);
    return function (t) {
      dlt.setAttribute("opacity", ease(clamp(t * 1.6 - 0.5, 0, 1)));
    };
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
    TX(svg, 40, 54, "Hypercolumns: One Pixel, Every Layer of the CNN", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hariharan, Arbeláez, Girshick, Malik — CVPR 2014 — all layers above a pixel", { "font-size": 17, fill: C.sub });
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