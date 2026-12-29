/* PaperAward animation: maxvit-eccv2022 — MaxViT: Multi-Axis Vision Transformer */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"};
  var DUR = 2600, HOLD = 500;
  var TITLE = "MaxViT: Multi-Axis Vision Transformer (ECCV 2022)";
  var SUBTITLE = "block attention (local) + grid attention (global), stacked into a hierarchical backbone";

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, o) {
    o = o || {};
    var el = S("text", {x: x, y: y, "font-size": o.fs || 16, "font-weight": o.w || 40, "text-anchor": o.anchor || "start", fill: o.fill || C.ink, "font-family": "ui-sans-serif, system-ui, sans-serif"}, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function rnd(i) { var x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); }

  function chip(parent, x, y, w, h, str, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: h / 2, fill: "#1a2330", stroke: col || C.line, "stroke-width": 1}, gg);
    TX(gg, x + w / 2, y + h / 2 + 4, str, {fs: 12, anchor: "middle", fill: col || C.sub});
    return gg;
  }
  function hbar(parent, x, y, w, h, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: 4, fill: "#1a2330"}, parent);
    var f = S("rect", {x: x, y: y, width: 0, height: h, rx: 4, fill: col || C.teal}, parent);
    f._w = w;
    return f;
  }
  function arrow(parent, x1, y1, x2, y2, col) {
    return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2, "marker-end": "url(#pwaArr)"}, parent);
  }
  function heading(parent, str) {
    TX(parent, 480, 118, str, {fs: 20, w: 700, fill: C.sub, anchor: "middle"});
  }
  function panel(parent, x, y, w, h, title, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1}, gg);
    if (title) TX(gg, x + 14, y + 24, title, {fs: 15, w: 700, fill: col || C.teal});
    return gg;
  }
  function fade(el, t, a, b) { el.setAttribute("opacity", ease(seg(t, a, b))); }

  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }

  /* step 1 — vanilla attention is quadratic */
  function buildQuad(parent) {
    heading(parent, "Vanilla attention: every token sees every token");
    var pL = panel(parent, 40, 140, 420, 330, "one feature map → HW tokens");
    var pR = panel(parent, 480, 140, 440, 330, "why it hurts", C.red);
    var N = 12, cs = 18, gap = 20;
    var x0 = 40 + (420 - ((N - 1) * gap + cs)) / 2, y0 = 190;
    var cells = [];
    var r, c, i;
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) {
      cells.push(S("rect", {x: x0 + c * gap, y: y0 + r * gap, width: cs, height: cs, rx: 3, fill: "#1c2733", stroke: C.line, "stroke-width": 0.5}, pL));
    }
    var fr = 5, fc = 2;
    var fx = x0 + fc * gap + cs / 2, fy = y0 + fr * gap + cs / 2;
    var lines = [];
    for (i = 0; i < N; i++) {
      if (i === fr) continue;
      lines.push(S("line", {x1: fx, y1: fy, x2: x0 + fc * gap + cs / 2, y2: y0 + i * gap + cs / 2, stroke: C.teal, "stroke-width": 0.7, opacity: 0}, pL));
      lines.push(S("line", {x1: fx, y1: fy, x2: x0 + i * gap + cs / 2, y2: y0 + fr * gap + cs / 2, stroke: C.teal, "stroke-width": 0.7, opacity: 0}, pL));
    }
    S("rect", {x: x0 + fc * gap - 1.5, y: y0 + fr * gap - 1.5, width: cs + 3, height: cs + 3, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 1.5}, pL);
    TX(pL, 250, 448, "toy: 12×12 map = 144 tokens", {fs: 12, fill: C.sub, anchor: "middle"});
    var r1 = TX(pR, 494, 204, "each token attends to all HW − 1 others", {fs: 13, fill: C.sub});
    var r2 = TX(pR, 494, 232, "pairs of connections  =  HW²", {fs: 15, w: 700});
    var r3 = TX(pR, 494, 260, "toy: 144² = 20,736 pairs", {fs: 13, fill: C.sub});
    var r4 = TX(pR, 494, 288, "56×56 features → 3,136² ≈ 9.8M pairs", {fs: 13, fill: C.sub});
    var chipE = chip(pR, 494, 308, 190, 30, "cost O(HW² · C)", C.red);
    var r5 = TX(pR, 494, 376, "compute and memory grow", {fs: 13, fill: C.dim});
    var r6 = TX(pR, 494, 396, "quadratically with pixels", {fs: 13, fill: C.dim});
    return {
      update: function (t) {
        for (var k = 0; k < cells.length; k++) fade(cells[k], t, 0.02 + (k % 60) * 0.004, 0.10 + (k % 60) * 0.004);
        for (var j = 0; j < lines.length; j++) fade(lines[j], t, 0.30 + (j % 24) * 0.008, 0.38 + (j % 24) * 0.008);
        fade(r1, t, 0.45, 0.53); fade(r2, t, 0.55, 0.63); fade(r3, t, 0.63, 0.71);
        fade(r4, t, 0.70, 0.78); fade(chipE, t, 0.78, 0.86); fade(r5, t, 0.84, 0.90); fade(r6, t, 0.88, 0.94);
      }
    };
  }

  /* step 2 — block attention: windows */
  function buildWindow(parent) {
    heading(parent, "Block attention: mix inside 4×4 windows only");
    var pL = panel(parent, 40, 140, 420, 330, "split the map into windows", C.blue);
    var pR = panel(parent, 480, 140, 440, 330, "linear cost, local reach");
    var N = 8, cs = 24, gap = 26;
    var x0 = 40 + (420 - ((N - 1) * gap + cs)) / 2, y0 = 186;
    var hues = [C.teal, C.blue, C.orange, C.red];
    var wsize = 3 * gap + cs + 8;
    var wi, wr, wc;
    for (wi = 0; wi < 4; wi++) {
      wr = Math.floor(wi / 2); wc = wi % 2;
      S("rect", {x: x0 + wc * 4 * gap - 4, y: y0 + wr * 4 * gap - 4, width: wsize, height: wsize, rx: 6, fill: hues[wi], opacity: 0.13, stroke: hues[wi], "stroke-opacity": 0.4, "stroke-width": 1}, pL);
    }
    var cells = [];
    var r, c;
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) {
      cells.push(S("rect", {x: x0 + c * gap, y: y0 + r * gap, width: cs, height: cs, rx: 3, fill: "#1c2733", stroke: C.line, "stroke-width": 0.5}, pL));
    }
    S("rect", {x: x0 - 4, y: y0 - 4, width: wsize, height: wsize, rx: 7, fill: "none", stroke: C.teal, "stroke-width": 2}, pL);
    var lines = [];
    var rr, cc;
    for (rr = 0; rr < 4; rr++) for (cc = 0; cc < 4; cc++) {
      if (rr === 0 && cc === 0) continue;
      lines.push(S("line", {x1: x0 + cc * gap + cs / 2, y1: y0 + rr * gap + cs / 2, x2: x0 + cs / 2, y2: y0 + cs / 2, stroke: C.teal, "stroke-width": 0.8, opacity: 0}, pL));
    }
    TX(pL, 250, 438, "4 windows of P×P = 4×4 = 16 tokens", {fs: 12, fill: C.sub, anchor: "middle"});
    TX(pL, 250, 458, "each token attends to its 15 window-mates", {fs: 12, fill: C.dim, anchor: "middle"});
    var rows = [
      TX(pR, 494, 204, "window P×P → P² = 16 tokens", {fs: 13, fill: C.sub}),
      TX(pR, 494, 232, "pairs inside one window = 16² = 256", {fs: 13, fill: C.sub}),
      TX(pR, 494, 260, "total pairs = (HW / P²) · 256 = HW · P²", {fs: 14, w: 700}),
      TX(pR, 494, 288, "toy: 64·16 = 1,024 vs 4,096 full", {fs: 13, fill: C.sub}),
      TX(pR, 494, 316, "cost O(HW · P² · C) — linear", {fs: 14, w: 700, fill: C.teal})
    ];
    var chipW = chip(pR, 494, 340, 250, 30, "but: blind outside the window", C.red);
    var chipN = chip(pR, 494, 382, 250, 30, "local detail, cheap and sharp", C.teal);
    return {
      update: function (t) {
        for (var k = 0; k < cells.length; k++) fade(cells[k], t, 0.02 + (k % 30) * 0.004, 0.08 + (k % 30) * 0.004);
        for (var j = 0; j < lines.length; j++) fade(lines[j], t, 0.45 + (j % 16) * 0.01, 0.53 + (j % 16) * 0.01);
        for (var m = 0; m < rows.length; m++) fade(rows[m], t, 0.50 + m * 0.07, 0.58 + m * 0.07);
        fade(chipW, t, 0.82, 0.89); fade(chipN, t, 0.88, 0.95);
      }
    };
  }

  /* step 3 — grid attention: stride-transposed points */
  function buildGrid(parent) {
    heading(parent, "Grid attention: strided points mix the whole image");
    var pL = panel(parent, 40, 140, 420, 330, "stride-transposed selection", C.orange);
    var pR = panel(parent, 480, 140, 440, 330, "global reach, same cost", C.blue);
    var N = 8, cs = 24, gap = 26;
    var x0 = 40 + (420 - ((N - 1) * gap + cs)) / 2, y0 = 186;
    var r, c, i;
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) {
      S("rect", {x: x0 + c * gap, y: y0 + r * gap, width: cs, height: cs, rx: 3, fill: "#151d27", stroke: "#1c2733", "stroke-width": 0.5}, pL);
    }
    for (i = 0; i < 4; i++) {
      var wr = Math.floor(i / 2), wc = i % 2;
      S("rect", {x: x0 + wc * 4 * gap - 4, y: y0 + wr * 4 * gap - 4, width: 3 * gap + cs + 8, height: 3 * gap + cs + 8, rx: 6, fill: "none", stroke: C.line, "stroke-width": 1, "stroke-dasharray": "3 3"}, pL);
    }
    var pts = [[1, 1], [1, 5], [5, 1], [5, 5]];
    var dots = [], edges = [], touches = [];
    var px = [], py = [];
    for (i = 0; i < 4; i++) {
      px.push(x0 + pts[i][1] * gap + cs / 2);
      py.push(y0 + pts[i][0] * gap + cs / 2);
    }
    for (i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) {
      edges.push(S("line", {x1: px[i], y1: py[i], x2: px[j], y2: py[j], stroke: C.teal, "stroke-width": 1.6, opacity: 0}, pL));
    }
    var touchCells = [[[0, 0], [3, 3], [2, 1]], [[0, 6], [3, 7], [2, 4]], [[6, 0], [7, 3], [4, 1]], [[6, 6], [7, 4], [5, 7]]];
    for (i = 0; i < 4; i++) for (var k = 0; k < 3; k++) {
      touches.push(S("line", {x1: px[i], y1: py[i], x2: x0 + touchCells[i][k][1] * gap + cs / 2, y2: y0 + touchCells[i][k][0] * gap + cs / 2, stroke: C.orange, "stroke-width": 0.8, opacity: 0}, pL));
    }
    for (i = 0; i < 4; i++) {
      dots.push(S("circle", {cx: px[i], cy: py[i], r: 0, fill: C.orange, stroke: "#0e1217", "stroke-width": 1.5}, pL));
    }
    TX(pL, 250, 438, "every window sends one strided query point", {fs: 12, fill: C.sub, anchor: "middle"});
    TX(pL, 250, 458, "those points attend globally; info returns to windows", {fs: 12, fill: C.dim, anchor: "middle"});
    var rows = [
      TX(pR, 494, 204, "queries: G² = 4 strided points (toy)", {fs: 13, fill: C.sub}),
      TX(pR, 494, 232, "each attends to all 4 → 4² = 16 pairs", {fs: 13, fill: C.sub}),
      TX(pR, 494, 260, "cost identical to block attention", {fs: 14, w: 700}),
      TX(pR, 494, 288, "O(HW · P² · C) — still linear", {fs: 14, w: 700, fill: C.teal}),
      TX(pR, 494, 316, "path: window → point → window", {fs: 13, fill: C.sub})
    ];
    var chipG = chip(pR, 494, 344, 230, 30, "grid = global context", C.blue);
    var chipB = chip(pR, 494, 386, 230, 30, "block = local detail", C.teal);
    return {
      update: function (t) {
        for (var i2 = 0; i2 < 4; i2++) dots[i2].setAttribute("r", 7 * ease(seg(t, 0.25 + i2 * 0.05, 0.38 + i2 * 0.05)));
        for (var e = 0; e < edges.length; e++) fade(edges[e], t, 0.45 + e * 0.03, 0.53 + e * 0.03);
        for (var q = 0; q < touches.length; q++) fade(touches[q], t, 0.60 + (q % 12) * 0.012, 0.68 + (q % 12) * 0.012);
        for (var m = 0; m < rows.length; m++) fade(rows[m], t, 0.50 + m * 0.07, 0.58 + m * 0.07);
        fade(chipG, t, 0.84, 0.90); fade(chipB, t, 0.89, 0.95);
      }
    };
  }
  function buildOrder(parent) {
    heading(parent, "A MaxViT block: convolution first, then the two axes");
    var chips = [["MBConv", 110, C.orange], ["Block attention", 150, C.teal], ["Grid attention", 150, C.blue], ["FFN", 80, C.sub]];
    var x = 175, y = 170, h = 42, gapX = 40;
    var chipEls = [], arrowEls = [];
    for (var i = 0; i < chips.length; i++) {
      chipEls.push(chip(parent, x, y, chips[i][1], h, chips[i][0], chips[i][2]));
      if (i > 0) arrowEls.push(arrow(parent, x - gapX + 8, y + h / 2, x - 8, y + h / 2));
      x += chips[i][1] + gapX;
    }
    var note = TX(parent, 480, 252, "MBConv is the only convolution — it supplies position before attention needs it", {fs: 14, fill: C.sub, anchor: "middle"});
    var pT = panel(parent, 180, 280, 600, 180, "Table 8 — order matters (IN-1K top-1)");
    var orders = [["C → BA → GA", 83.62, C.teal], ["C → GA → BA", 83.54, C.blue], ["BA → C → GA", 83.07, C.sub], ["GA → C → BA", 83.08, C.sub], ["BA → GA → C", 83.02, C.red]];
    var fills = [], rowGs = [];
    for (var m = 0; m < orders.length; m++) {
      var ry = 330 + m * 26;
      var rg = S("g", {}, pT);
      TX(rg, 194, ry + 4, orders[m][0], {fs: 13, fill: C.sub});
      var f = hbar(rg, 330, ry - 8, (orders[m][1] - 82.9) / 0.8 * 280, 12, orders[m][2]);
      TX(rg, 622, ry + 4, orders[m][1].toFixed(2), {fs: 13, w: 700, fill: C.ink});
      fills.push(f);
      rowGs.push(rg);
    }
    return { update: function (t) {
      for (var i = 0; i < chipEls.length; i++) fade(chipEls[i], t, 0.05 + i * 0.06, 0.15 + i * 0.06);
      for (var j = 0; j < arrowEls.length; j++) fade(arrowEls[j], t, 0.3 + j * 0.04, 0.4 + j * 0.04);
      fade(note, t, 0.42, 0.55);
      for (var m = 0; m < rowGs.length; m++) {
        fade(rowGs[m], t, 0.5 + m * 0.07, 0.6 + m * 0.07);
        fills[m].setAttribute("width", fills[m]._w * ease(seg(t, 0.55 + m * 0.07, 0.75 + m * 0.07)));
      }
    }};
  }

  function buildPyramid(parent) {
    heading(parent, "Stem + 4 stages: resolution ÷2 each stage (MaxViT-T)");
    var stages = [
      ["Stem", "112²", "2 Conv · C=64", 140],
      ["S1", "56²", "L=2 · C=64", 104],
      ["S2", "28²", "L=2 · C=128", 74],
      ["S3", "14²", "L=5 · C=256", 54],
      ["S4", "7²", "L=2 · C=512", 54]
    ];
    var cx = [130, 300, 470, 640, 810], cy = 250;
    var sqs = [];
    for (var i = 0; i < 5; i++) {
      var s = stages[i][3];
      sqs.push(S("rect", {x: cx[i] - s / 2, y: cy, width: s, height: 0, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5}, parent));
      TX(parent, cx[i], 352, stages[i][0], {fs: 16, w: 700, fill: C.ink, anchor: "middle"});
      TX(parent, cx[i], 374, stages[i][1], {fs: 13, fill: C.sub, anchor: "middle"});
      TX(parent, cx[i], 394, stages[i][2], {fs: 12, fill: C.dim, anchor: "middle"});
      if (i < 4) {
        var ax1 = cx[i] + s / 2 + 12, ax2 = cx[i + 1] - stages[i + 1][3] / 2 - 12;
        arrow(parent, ax1, cy, ax2, cy);
        TX(parent, (ax1 + ax2) / 2, cy - 10, "÷2", {fs: 12, fill: C.dim, anchor: "middle"});
      }
    }
    var note = TX(parent, 480, 448, "stem = two Conv layers; each stage = L MaxViT blocks (Table 1)", {fs: 13, fill: C.sub, anchor: "middle"});
    return { update: function (t) {
      for (var i = 0; i < 5; i++) {
        var h = stages[i][3] * ease(seg(t, 0.05 + i * 0.1, 0.22 + i * 0.1));
        sqs[i].setAttribute("height", h);
        sqs[i].setAttribute("y", cy - h / 2);
      }
      fade(note, t, 0.62, 0.78);
    }};
  }

  function buildResults(parent) {
    heading(parent, "Strong from scratch, cheaper than peers");
    var pL = panel(parent, 40, 140, 430, 330, "ImageNet-1K top-1 (from scratch)");
    var cls = [["MaxViT-T", 83.62], ["MaxViT-S", 84.45], ["MaxViT-B", 84.95], ["MaxViT-L", 85.17]];
    var fillsL = [], rowGsL = [];
    for (var i = 0; i < 4; i++) {
      var ry = 200 + i * 44;
      var rg = S("g", {}, pL);
      TX(rg, 54, ry + 4, cls[i][0], {fs: 13, fill: C.sub});
      var f = hbar(rg, 130, ry - 9, (cls[i][1] - 82.5) / 3 * 260, 14, C.teal);
      TX(rg, 398, ry + 4, cls[i][1].toFixed(2), {fs: 13, w: 700, fill: C.ink});
      fillsL.push(f);
      rowGsL.push(rg);
    }
    var nL1 = TX(pL, 54, 386, "MaxViT-L @512 → 86.7", {fs: 13, fill: C.teal});
    var nL2 = TX(pL, 54, 408, "SOTA on ImageNet-1K under all data regimes", {fs: 12, fill: C.dim});
    var pR = panel(parent, 490, 140, 430, 330, "COCO AP box @ 896²", C.blue);
    var det = [["MaxViT-T", 52.1, C.teal], ["MaxViT-S", 53.1, C.teal], ["MaxViT-B", 53.4, C.teal], ["Swin-B", 51.9, C.dim]];
    var fillsR = [], rowGsR = [];
    for (var j = 0; j < 4; j++) {
      var ry2 = 200 + j * 44;
      var rg2 = S("g", {}, pR);
      TX(rg2, 504, ry2 + 4, det[j][0], {fs: 13, fill: C.sub});
      var f2 = hbar(rg2, 580, ry2 - 9, (det[j][1] - 51) / 3 * 260, 14, det[j][2]);
      TX(rg2, 848, ry2 + 4, det[j][1].toFixed(1), {fs: 13, w: 700, fill: C.ink});
      fillsR.push(f2);
      rowGsR.push(rg2);
    }
    var nR1 = TX(pR, 504, 386, "MaxViT-B 53.4 beats Swin-B (51.9)", {fs: 13, fill: C.teal});
    var nR2 = TX(pR, 504, 408, "ConvNeXt-T only 50.4", {fs: 12, fill: C.dim});
    return { update: function (t) {
      for (var i = 0; i < 4; i++) {
        fade(rowGsL[i], t, 0.08 + i * 0.08, 0.18 + i * 0.08);
        fillsL[i].setAttribute("width", fillsL[i]._w * ease(seg(t, 0.15 + i * 0.08, 0.4 + i * 0.08)));
        fade(rowGsR[i], t, 0.3 + i * 0.08, 0.4 + i * 0.08);
        fillsR[i].setAttribute("width", fillsR[i]._w * ease(seg(t, 0.38 + i * 0.08, 0.63 + i * 0.08)));
      }
      fade(nL1, t, 0.6, 0.7);
      fade(nL2, t, 0.68, 0.78);
      fade(nR1, t, 0.76, 0.86);
      fade(nR2, t, 0.84, 0.94);
    }};
  }

  var svg, style, g, footerTx, indTx, capTx, playBtn, playing = false, raf = 0, t0 = 0, stepIx = 0;
  var current = null;
  var STEPS = [];

  step("Vanilla attention lets every one of the HW tokens talk to every other — HW² pairs, quadratic in pixels.",
    "cost — vanilla self-attention scales as O(HW²·C)", buildQuad);
  step("Block attention splits the map into P×P windows. Tokens mix only inside their window: local detail for P² pairs per token.",
    "axis 1 — block attention: windows of P×P", buildWindow);
  step("Grid attention picks one strided point per window. Those few points attend to each other across the whole image — global reach, same cost.",
    "axis 2 — grid attention: stride-transposed points", buildGrid);
  step("A MaxViT block = MBConv → block attention → grid attention → FFN. Order matters: MBConv is the only conv, so it must encode position first.",
    "block order — Table 8 ablation", buildOrder);
  step("A 2-Conv stem plus 4 MaxViT stages: resolution halves each stage while channels double — a hierarchical CNN-style backbone with transformer mixing inside.",
    "backbone — stem + stages, MaxViT-T (Table 1)", buildPyramid);
  step("ImageNet-1K from scratch: 83.6–85.2 at 224, 86.7 at 512 (L). COCO 896²: 53.4 AP box with less compute than Swin-B.",
    "results — Tables 2 & 4", buildResults);

  function show(ix) {
    stepIx = clamp(ix, 0, STEPS.length - 1);
    while (g.firstChild) g.removeChild(g.firstChild);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, g);
    S("line", {x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line, "stroke-width": 1}, g);
    TX(g, 40, 54, TITLE, {fs: 27, w: 800});
    TX(g, 40, 84, SUBTITLE, {fs: 17, fill: C.sub});
    current = STEPS[stepIx].build(g);
    footerTx = TX(g, 40, 522, STEPS[stepIx].footer, {fs: 14, fill: C.dim});
    indTx.textContent = (stepIx + 1) + " / " + STEPS.length;
    capTx.textContent = STEPS[stepIx].caption;
    t0 = 0;
    if (!playing) current.update(1);
  }
  function frame(now) {
    if (!t0) t0 = now;
    var t = clamp((now - t0) / DUR, 0, 1);
    if (current) current.update(playing ? t : 1);
    if (playing && t >= 1) {
      if (now - t0 > DUR + HOLD) {
        if (stepIx < STEPS.length - 1) show(stepIx + 1);
        else { playing = false; playBtn.textContent = "Play"; }
      }
    }
    raf = requestAnimationFrame(frame);
  }
  var CSS = ".pwa-wrap{background:#0e1217;border-radius:12px;overflow:hidden}" +
    ".pwa-cap{padding:8px 40px;font-size:14px;color:#9aa8b6;min-height:20px}" +
    ".pwa-ctl{display:flex;gap:8px;padding:4px 40px 16px;align-items:center}" +
    ".pwa-ctl button{background:#1a2330;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:4px 14px;font-size:13px;cursor:pointer}" +
    ".pwa-ind{font-size:12px;color:#66737f;margin-left:auto}";
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    var wrap = document.createElement("div");
    wrap.className = "pwa-wrap";
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim}, mk);
    g = S("g", {}, svg);
    wrap.appendChild(svg);
    var capEl = document.createElement("div");
    capEl.className = "pwa-cap";
    capTx = capEl;
    wrap.appendChild(capEl);
    var ctlEl = document.createElement("div");
    ctlEl.className = "pwa-ctl";
    var prevBtn = document.createElement("button"); prevBtn.textContent = "Prev";
    playBtn = document.createElement("button"); playBtn.textContent = "Play";
    var nextBtn = document.createElement("button"); nextBtn.textContent = "Next";
    var ind = document.createElement("span"); ind.className = "pwa-ind"; indTx = ind;
    ctlEl.appendChild(prevBtn); ctlEl.appendChild(playBtn); ctlEl.appendChild(nextBtn); ctlEl.appendChild(ind);
    wrap.appendChild(ctlEl);
    el.appendChild(wrap);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var q = new URLSearchParams(location.search).get("step");
    playing = !reduced && !q;
    show(q ? parseInt(q, 10) - 1 : 0);
    prevBtn.onclick = function () { show(stepIx - 1); };
    nextBtn.onclick = function () { show(stepIx + 1); };
    playBtn.onclick = function () {
      playing = !playing;
      playBtn.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = 0;
    };
    raf = requestAnimationFrame(frame);
    function destroy() {
      cancelAnimationFrame(raf);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (style.parentNode) style.parentNode.removeChild(style);
      el._pwaDestroy = null;
    }
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }

  window.PaperAnim = {mount: mount};
})();