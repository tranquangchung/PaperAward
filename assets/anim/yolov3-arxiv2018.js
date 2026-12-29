/* YOLOv3 (arXiv 2018) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/yolov3-arxiv2018.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }
  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }

  /* ---------- scene 1: one pass, three scales ---------- */
  step("YOLOv3 runs detection in a single pass. An image goes into Darknet-53, a 53-layer convolutional backbone built from 3x3 and 1x1 convolutions with residual shortcuts. At three feature-map resolutions it predicts boxes as offsets from anchor priors, scores objectness, and classifies with independent logistic classifiers - no second stage, no proposals.",
    "One network pass, three scales, no region proposals",
    function (g) {
      var i;
      panel(g, 40, 120, 200, 240, "", C.line);
      /* image icon */
      S("rect", { x: 70, y: 170, width: 140, height: 110, rx: 6, fill: C.bg, stroke: C.line }, g);
      S("circle", { cx: 105, cy: 200, r: 12, fill: C.orange }, g);
      S("path", { d: "M 70 280 L 120 230 L 155 262 L 185 235 L 210 280 Z", fill: C.teal, opacity: 0.7 }, g);
      TX(g, 140, 315, "image", { "text-anchor": "middle", "font-size": 14 });
      TX(g, 140, 335, "320 / 416 / 608 px", { "text-anchor": "middle", "font-size": 12, fill: C.dim });

      var a1 = arrow(g, 245, 240, 305, 240, C.sub);
      panel(g, 310, 150, 230, 180, "Darknet-53", C.teal);
      for (i = 0; i < 6; i++) {
        S("rect", { x: 330 + i * 32, y: 200, width: 24, height: 60 - i * 6, rx: 4, fill: C.teal, opacity: 0.25 + i * 0.12 }, g);
      }
      TX(g, 425, 295, "53 conv layers, 3x3 + 1x1, shortcuts", { "text-anchor": "middle", "font-size": 12, fill: C.sub });
      TX(g, 425, 313, "ResNet-152 accuracy at 2x speed", { "text-anchor": "middle", "font-size": 12, fill: C.dim });

      var a2 = arrow(g, 545, 240, 580, 240, C.sub);
      var scales = [["52x52", "small objects"], ["26x26", "medium"], ["13x13", "large"]];
      for (i = 0; i < 3; i++) {
        var bw3 = 86 - i * 14, bx3 = 590 + i * 108;
        box(g, bx3, 165 + i * 22, bw3, bw3, "", i === 0 ? C.teal : (i === 1 ? C.blue : C.purple), 13);
        TX(g, bx3 + bw3 / 2, 300, scales[i][0], { "text-anchor": "middle", "font-size": 14, fill: C.ink });
        TX(g, bx3 + bw3 / 2, 320, scales[i][1], { "text-anchor": "middle", "font-size": 11, fill: C.dim });
      }
      TX(g, 750, 358, "3 anchors per cell: box + objectness + 80 class scores", { "text-anchor": "middle", "font-size": 13, fill: C.teal });
      TX(g, 750, 378, "logistic classifiers, not softmax", { "text-anchor": "middle", "font-size": 12, fill: C.dim });

      var note = TX(g, 480, 400, "N x N x [3 x (4 + 1 + 80)] numbers per cell per scale", {
        "text-anchor": "middle", "font-size": 17, fill: C.ink, "font-weight": 700, opacity: 0
      });
      return function (t) {
        note.setAttribute("opacity", ease((t - 0.4) / 0.3));
      };
    });

  /* ---------- scene 2: boxes as offsets from priors ---------- */
  step("Each grid cell carries anchor priors: k-means cluster centroids of ground-truth box sizes (on COCO, 9 clusters like 10x13 up to 373x326). The network never regresses a box from scratch. Centers move inside the cell through sigmoids, sizes stretch from the prior exponentially. This is the whole box head.",
    "Sigmoid centers stay in-cell; exponential sizes span all scales",
    function (g) {
      var i;
      /* grid */
      var gx = 120, gy = 130, cell = 220;
      for (i = 0; i <= 2; i++) {
        S("line", { x1: gx + i * cell, y1: gy, x2: gx + i * cell, y2: gy + cell, stroke: C.line, "stroke-width": 1.4 }, g);
        S("line", { x1: gx, y1: gy + i * cell, x2: gx + cell, y2: gy + i * cell, stroke: C.line, "stroke-width": 1.4 }, g);
      }
      /* prior (dashed) */
      var px = gx + 55, py = gy + 45, pw = 110, ph = 110;
      S("rect", { x: px, y: py, width: pw, height: ph, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 5" }, g);
      TX(g, px + pw / 2, py - 10, "prior pw x ph", { "text-anchor": "middle", "font-size": 13, fill: C.orange });
      /* predicted (solid) */
      var pr = S("rect", { x: px + pw / 2, y: py + ph / 2, width: 10, height: 10, fill: "none", stroke: C.blue, "stroke-width": 2.6 }, g);
      /* cell corner marker */
      S("circle", { cx: gx, cy: gy + cell, r: 4, fill: C.red }, g);
      TX(g, gx + 10, gy + cell + 22, "cell corner (cx, cy)", { "font-size": 12, fill: C.red });

      /* offset arrows */
      var cxm = px + pw / 2, cym = py + ph / 2;
      var aX = arrow(g, gx, gy + cell, cxm, gy + cell, C.blue);
      var aY = arrow(g, gx, gy + cell, gx, cym, C.blue);
      var lX = TX(g, (gx + cxm) / 2, gy + cell - 8, "sigma(tx)", { "text-anchor": "middle", "font-size": 13, fill: C.blue, opacity: 0 });
      var lY = TX(g, gx - 14, (gy + cell + cym) / 2, "sigma(ty)", { "text-anchor": "end", "font-size": 13, fill: C.blue, opacity: 0 });

      /* equations */
      panel(g, 420, 130, 480, 220, "The four box equations", C.ink);
      var eqs = [
        ["bx = sigma(tx) + cx", "center x stays inside the cell"],
        ["by = sigma(ty) + cy", "center y stays inside the cell"],
        ["bw = pw * e^tw", "width = prior x log-space offset"],
        ["bh = ph * e^th", "height = prior x log-space offset"]
      ];
      var eqTx = [], noteTx = [];
      for (i = 0; i < 4; i++) {
        eqTx.push(TX(g, 445, 195 + i * 38, eqs[i][0], { "font-size": 19, "font-weight": 700, fill: i < 2 ? C.blue : C.teal, opacity: 0 }));
        noteTx.push(TX(g, 690, 195 + i * 38, eqs[i][1], { "font-size": 12, fill: C.dim, opacity: 0 }));
      }
      TX(g, 420, 385, "e.g. prior 16x30, tw = ln 2  ->  width doubles to 32", { "font-size": 14, fill: C.sub });
      TX(g, 420, 408, "9 k-means clusters, 3 per scale, cover COCO sizes", { "font-size": 14, fill: C.sub });

      return function (t) {
        var d = ease(clamp(t / 0.5, 0, 1));
        pr.setAttribute("x", lerp(px + pw / 2, px + 12, d));
        pr.setAttribute("y", lerp(py + ph / 2, py + 18, d));
        pr.setAttribute("width", lerp(10, pw * 0.82, d));
        pr.setAttribute("height", lerp(10, ph * 0.82, d));
        lX.setAttribute("opacity", d); lY.setAttribute("opacity", d);
        for (var i = 0; i < 4; i++) {
          var o = ease((t - 0.3 - i * 0.12) / 0.2);
          eqTx[i].setAttribute("opacity", o); noteTx[i].setAttribute("opacity", o);
        }
      };
    });

  /* ---------- scene 3: three scales fused FPN-style ---------- */
  step("Detection runs at three resolutions of the feature map. The deepest map - tiny but semantic - is upsampled 2x and concatenated with the map from two layers earlier, so one tensor carries both high-level meaning and fine spatial detail. Fine scales catch small objects; coarse scales catch large ones. Training at multiple resolutions gives a free speed/accuracy dial.",
    "Upsample deep features 2x, concatenate with earlier maps",
    function (g) {
      var i, j;
      var maps = [
        { x: 70, y: 250, w: 170, h: 170, n: 17, c: C.teal, t: "fine  (52x52)", s: "10x13  16x30  33x23" },
        { x: 330, y: 200, w: 130, h: 130, n: 9, c: C.blue, t: "mid  (26x26)", s: "30x61  62x45  59x119" },
        { x: 560, y: 160, w: 96, h: 96, n: 5, c: C.purple, t: "deep  (13x13)", s: "116x90  156x198  373x326" }
      ];
      for (i = 0; i < 3; i++) {
        var m = maps[i];
        S("rect", { x: m.x, y: m.y, width: m.w, height: m.h, rx: 6, fill: C.panel, stroke: m.c, "stroke-width": 1.8 }, g);
        for (j = 1; j < m.n; j++) {
          S("line", { x1: m.x + j * m.w / m.n, y1: m.y, x2: m.x + j * m.w / m.n, y2: m.y + m.h, stroke: m.c, opacity: 0.18 }, g);
          S("line", { x1: m.x, y1: m.y + j * m.h / m.n, x2: m.x + m.w, y2: m.y + j * m.h / m.n, stroke: m.c, opacity: 0.18 }, g);
        }
        TX(g, m.x + m.w / 2, m.y + m.h + 26, m.t, { "text-anchor": "middle", "font-size": 14, fill: m.c, "font-weight": 700 });
        TX(g, m.x + m.w / 2, m.y + m.h + 48, "anchors: " + m.s, { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      }
      var up = arrow(g, 555, 208, 470, 235, C.orange);
      var upTx = TX(g, 545, 195, "upsample 2x", { "font-size": 13, fill: C.orange, "font-weight": 700, opacity: 0 });
      var cat = arrow(g, 430, 195, 400, 195, C.sub);
      var catTx = TX(g, 60, 132, "+ concat with map from 2 layers earlier", { "font-size": 13, fill: C.sub, opacity: 0 });
      var f = box(g, 330, 110, 130, 50, "fused map", C.ink, 14);
      var fusTx = TX(g, 480, 138, "-> detect boxes at this scale too", { "font-size": 13, fill: C.dim, opacity: 0 });
      var dial = TX(g, 620, 372, "Multi-scale training: one model,", { "font-size": 14, fill: C.sub, opacity: 0 });
      var dial2 = TX(g, 620, 392, "three input sizes at inference", { "font-size": 14, fill: C.sub, opacity: 0 });
      var pts = TX(g, 620, 428, "320 px  ->  22 ms, 28.2 mAP", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 });
      var pts2 = TX(g, 620, 450, "416 px  ->  29 ms, 31.0 mAP", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 });
      var pts3 = TX(g, 620, 472, "608 px  ->  51 ms, 33.0 mAP", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 });
      return function (t) {
        upTx.setAttribute("opacity", ease((t - 0.15) / 0.2));
        catTx.setAttribute("opacity", ease((t - 0.35) / 0.2));
        fusTx.setAttribute("opacity", ease((t - 0.45) / 0.2));
        dial.setAttribute("opacity", ease((t - 0.55) / 0.2));
        dial2.setAttribute("opacity", ease((t - 0.6) / 0.2));
        pts.setAttribute("opacity", ease((t - 0.65) / 0.15));
        pts2.setAttribute("opacity", ease((t - 0.72) / 0.15));
        pts3.setAttribute("opacity", ease((t - 0.79) / 0.15));
      };
    });

  /* ---------- scene 4: Darknet-53 vs ResNets (Table 2) ---------- */
  step("The backbone itself is a contribution. On ImageNet classification, Darknet-53 - only 3x3 and 1x1 convolutions plus shortcuts - reaches 77.2% top-1 at 78 FPS, 1457 BFLOP/s. It beats ResNet-101 while running 1.5x faster and matches ResNet-152's accuracy (77.2 vs 77.6) at about twice its FPS and 18.7 vs 29.4 BnOps (Table 2).",
    "Table 2: ResNet-152 accuracy at 2x the speed",
    function (g) {
      var i;
      var data = [
        ["Darknet-19", 171, "74.1 top-1", C.dim],
        ["ResNet-101", 53, "77.1 top-1", C.dim],
        ["ResNet-152", 37, "77.6 top-1", C.dim],
        ["Darknet-53", 78, "77.2 top-1", C.teal]
      ];
      var base = 380, hmax = 220, bw2 = 80, gap = 28, x0 = 90;
      var bars = [], labs = [];
      for (i = 0; i < 4; i++) {
        var x = x0 + i * (bw2 + gap);
        bars.push(S("rect", { x: x, y: base, width: bw2, height: 0, rx: 6, fill: data[i][3] }, g));
        labs.push(TX(g, x + bw2 / 2, base - 10, "", { "text-anchor": "middle", "font-size": 16, "font-weight": 700, fill: data[i][3], opacity: 0 }));
        TX(g, x + bw2 / 2, base + 26, data[i][0], { "text-anchor": "middle", "font-size": 15, fill: C.ink });
        TX(g, x + bw2 / 2, base + 46, data[i][2], { "text-anchor": "middle", "font-size": 12, fill: C.dim });
      }
      TX(g, x0, 130, "FPS on ImageNet (higher = faster)", { "font-size": 15, fill: C.sub });
      var n1 = TX(g, 520, 180, "vs ResNet-101: better accuracy,", { "font-size": 16, fill: C.teal, "font-weight": 700, opacity: 0 });
      var n1b = TX(g, 520, 204, "1.5x faster", { "font-size": 16, fill: C.teal, "font-weight": 700, opacity: 0 });
      var n2 = TX(g, 520, 250, "vs ResNet-152: same accuracy, 2x", { "font-size": 16, fill: C.teal, "font-weight": 700, opacity: 0 });
      var n2b = TX(g, 520, 274, "faster, ~1/2 the BnOps", { "font-size": 16, fill: C.teal, "font-weight": 700, opacity: 0 });
      var n3 = TX(g, 520, 320, "highest measured FLOPS of the", { "font-size": 14, fill: C.dim, opacity: 0 });
      var n3b = TX(g, 520, 342, "group: 1457 BFLOP/s", { "font-size": 14, fill: C.dim, opacity: 0 });
      return function (t) {
        for (i = 0; i < 4; i++) {
          var d = ease(clamp((t - i * 0.08) / 0.35, 0, 1));
          var h = data[i][1] / 175 * hmax * d;
          bars[i].setAttribute("y", base - h);
          bars[i].setAttribute("height", h);
          labs[i].textContent = data[i][1] + " FPS";
          labs[i].setAttribute("y", base - h - 10);
          labs[i].setAttribute("opacity", d);
        }
        n1.setAttribute("opacity", ease((t - 0.45) / 0.2)); n1b.setAttribute("opacity", ease((t - 0.45) / 0.2));
        n2.setAttribute("opacity", ease((t - 0.55) / 0.2)); n2b.setAttribute("opacity", ease((t - 0.55) / 0.2));
        n3.setAttribute("opacity", ease((t - 0.65) / 0.2)); n3b.setAttribute("opacity", ease((t - 0.65) / 0.2));
      };
    });

  /* ---------- scene 5: speed/accuracy scatter (Figure 3) ---------- */
  step("Plot COCO AP50 against inference time and the story is one line: YOLOv3's points sit high and far left. At 608 px it reaches 57.9 AP50 in 51 ms, where RetinaNet-101 at 800 px spends 198 ms for 57.5. The authors also fixed a data-loading bug in YOLOv2 worth about 2 mAP, smuggled into this very figure.",
    "Figure 3: high and far to the left",
    function (g) {
      var i;
      /* axes */
      S("line", { x1: 100, y1: 420, x2: 880, y2: 420, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 100, y1: 420, x2: 100, y2: 120, stroke: C.line, "stroke-width": 1.5 }, g);
      function X(t) { return 100 + t * 3.8; }
      function Y(a) { return 420 - (a - 44) * 20; }
      for (i = 0; i <= 200; i += 50) TX(g, X(i), 444, i, { "text-anchor": "middle", "font-size": 13, fill: C.dim });
      for (i = 45; i <= 60; i += 5) TX(g, 88, Y(i) + 5, i, { "text-anchor": "end", "font-size": 13, fill: C.dim });
      TX(g, 490, 470, "inference time (ms)", { "text-anchor": "middle", "font-size": 14, fill: C.sub });
      var yl = TX(g, 46, 270, "COCO AP50", { "font-size": 14, fill: C.sub });
      yl.setAttribute("transform", "rotate(-90 46 270)");

      var others = [
        ["SSD321", 61, 45.4], ["DSSD321", 85, 46.1], ["R-FCN", 85, 51.9],
        ["SSD513", 125, 50.4], ["DSSD513", 156, 53.3], ["FPN FRCN", 172, 59.1],
        ["RetinaNet-50", 73, 50.9], ["RetinaNet-101-500", 90, 53.1], ["RetinaNet-101-800", 198, 57.5]
      ];
      var mine = [["YOLOv3-320", 22, 51.5], ["YOLOv3-416", 29, 55.3], ["YOLOv3-608", 51, 57.9]];
      var dots = [], lbls = [];
      for (i = 0; i < others.length; i++) {
        dots.push(S("circle", { cx: X(others[i][1]), cy: Y(others[i][2]), r: 5, fill: C.dim, opacity: 0 }, g));
        lbls.push(TX(g, X(others[i][1]) + 9, Y(others[i][2]) + 4, others[i][0], { "font-size": 11, fill: C.dim, opacity: 0 }, g));
      }
      for (i = 0; i < mine.length; i++) {
        dots.push(S("circle", { cx: X(mine[i][1]), cy: Y(mine[i][2]), r: 7, fill: C.red, opacity: 0 }, g));
        lbls.push(TX(g, X(mine[i][1]) + 11, Y(mine[i][2]) + 4, mine[i][0], { "font-size": 12, fill: C.red, "font-weight": 700, opacity: 0 }, g));
      }
      var star = TX(g, 620, 170, "", { "font-size": 15, fill: C.teal, "font-weight": 700, opacity: 0 });
      return function (t) {
        for (i = 0; i < dots.length; i++) {
          var o = ease((t - i * 0.045) / 0.12);
          dots[i].setAttribute("opacity", o);
          lbls[i].setAttribute("opacity", o);
        }
        star.textContent = "57.9 AP50 in 51 ms  vs  57.5 in 198 ms";
        star.setAttribute("opacity", ease((t - 0.7) / 0.2));
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("The headline numbers: 22 ms per image at 320x320 with SSD-level accuracy, 57.9 AP50 in 51 ms - RetinaNet-class accuracy at 3.8x the speed - and a backbone with 18.7 vs 29.4 BnOps of ResNet-152 (Table 2). None of it is one big idea; it is a stack of small, empirically-tested details.",
    "An incremental improvement, all the way down",
    function (g) {
      var i;
      panel(g, 60, 110, 840, 260, "YOLOv3: what stuck", C.ink);
      var lines = [
        ["22 ms at 320x320 - as accurate as SSD (28.2 vs 28.0 mAP)", C.teal],
        ["57.9 AP50 in 51 ms - RetinaNet 57.5 AP50 in 198 ms (3.8x faster)", C.teal],
        ["Darknet-53: ResNet-152 accuracy at 2x speed, 1457 BFLOP/s", C.blue],
        ["Kept: k-means priors, 3-scale heads, logistic classes", C.sub],
        ["Dropped: focal loss, softmax, hard-negative mining", C.sub]
      ];
      var txs = [];
      for (i = 0; i < lines.length; i++) {
        txs.push(TX(g, 90, 172 + i * 38, lines[i][0], { "font-size": 17, fill: lines[i][1], opacity: 0 }));
      }
      var counters = makeCounters(g, [
        { x: 240, label: "ms at 320x320", c: C.teal },
        { x: 480, label: "AP50 at 608 px", c: C.red },
        { x: 720, label: "faster than RetinaNet", c: C.blue }
      ]);
      return function (t) {
        for (i = 0; i < txs.length; i++) txs[i].setAttribute("opacity", ease((t - i * 0.12) / 0.2));
        counters.hide(ease((t - 0.5) / 0.2));
        counters.set([
          String(Math.round(lerp(0, 22, ease(clamp((t - 0.5) / 0.4, 0, 1))))),
          lerp(40, 57.9, ease(clamp((t - 0.5) / 0.4, 0, 1))).toFixed(1),
          lerp(1, 3.8, ease(clamp((t - 0.5) / 0.4, 0, 1))).toFixed(1) + "x"
        ]);
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var header = TX(svg, 40, 54, "YOLOv3: offsets from priors, three scales", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subtitle = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var controls = document.createElement("div");
    controls.setAttribute("style", "display:flex;gap:10px;align-items:center;margin-top:10px;font-family:inherit;");
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font-size:14px;");
      controls.appendChild(b);
      return b;
    }
    var bPrev = btn("Prev"), bPlay = btn("Pause"), bNext = btn("Next");
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;color:#9aa8b6;font-size:14px;");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "color:#66737f;font-size:13px;min-width:90px;text-align:right;");
    controls.appendChild(capTx); controls.appendChild(indTx);
    el.appendChild(controls);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function render(ts) {
      var st = STEPS[cur];
      header.textContent = headerText;
      subtitle.textContent = st.footer;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  YOLOv3 (Redmon & Farhadi, arXiv 2018)";
      capTx.textContent = st.caption;
      indTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      if (cleanup) { cleanup(); cleanup = null; }
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      var r = st.build(sceneG) || null;
      cleanup = r;
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (r) r(t);
      if (!reduced && !urlStep) {
        if (t >= 1 && playing) {
          if (ts - t0 > DUR + HOLD) { go((cur + 1) % STEPS.length); return; }
        }
        requestAnimationFrame(render);
      }
    }
    var headerText = header.textContent;
    function go(i) { cur = i; t0 = null; requestAnimationFrame(render); }
    bPrev.onclick = function () { go((cur + STEPS.length - 1) % STEPS.length); };
    bNext.onclick = function () { go((cur + 1) % STEPS.length); };
    bPlay.onclick = function () {
      playing = !playing;
      urlStep = false;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) { t0 = null; requestAnimationFrame(render); }
    };
    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; }
    requestAnimationFrame(render);
    if (reduced || urlStep) bPlay.textContent = "Play";
  }

  window.PaperAnim = { mount: mount };
})();