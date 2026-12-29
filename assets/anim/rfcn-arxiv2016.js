/* Genie — Generative Interactive Environments (ICML 2024) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/rfcn-arxiv2016.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  step("1. The bottleneck is the per-region head, not the backbone",
    "Faster R-CNN: backbone once + a depth-10 subnetwork for each of 300 RoIs; R-FCN asks what one shared pass can do",
    function (g) {
      S("rect", { x: 50, y: 150, width: 230, height: 150, rx: 6, fill: "#101820", stroke: C.line, "stroke-width": 1.4 }, g);
      S("circle", { cx: 110, cy: 200, r: 16, fill: C.dim }, g);
      S("rect", { x: 170, y: 230, width: 60, height: 40, rx: 4, fill: C.dim }, g);
      var rois = [], R = [[70, 170, 70, 60], [150, 210, 90, 70], [60, 240, 60, 50], [180, 160, 80, 55], [120, 150, 55, 90]];
      for (var i = 0; i < R.length; i++) {
        rois.push(S("rect", { x: R[i][0], y: R[i][1], width: R[i][2], height: R[i][3], fill: "none", stroke: C.red, "stroke-width": 1.6, opacity: 0 }, g));
      }
      TX(g, 165, 330, "one image, 300 RoIs at test time", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var bb = S("rect", { x: 350, y: 150, width: 180, height: 64, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 440, 176, "shared backbone", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 440, 198, "computed once per image", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 440, y1: 214, x2: 440, y2: 244, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "434,244 440,258 446,244", fill: C.sub }, g);
      var head = S("rect", { x: 350, y: 260, width: 180, height: 76, rx: 8, fill: "#182029", stroke: C.red, "stroke-width": 1.6 }, g);
      TX(g, 440, 286, "per-RoI subnetwork", { "font-size": 15, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 440, 308, "depth 10, run for every RoI", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 440, 360, "cost grows with #regions", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      var bars = [], BW = [[150, 0.42, "Faster R-CNN", C.sub], [330, 3.36, "Faster R-CNN +++", C.dim], [60, 0.17, "R-FCN", C.teal]];
      for (var j = 0; j < BW.length; j++) {
        var by = 170 + j * 56;
        TX(g, 640, by - 8, BW[j][2] + "  " + BW[j][1].toFixed(2) + " s/img", { "font-size": 13, fill: BW[j][3], "font-family": "monospace" });
        bars.push(S("rect", { x: 640, y: by, width: 0, height: 22, rx: 4, fill: BW[j][3] }, g));
      }
      TX(g, 640, 330, "test time (K40)", { "font-size": 12, fill: C.dim });
      TX(g, 480, 430, "the head, not the backbone, is where two-stage detection pays per region", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 460, "R-FCN: zero learned layers after RoI pooling - every region reads shared maps", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      return { update: function (t) {
        var n = Math.floor(ease(t) * 5.999);
        for (var i = 0; i < rois.length; i++) rois[i].setAttribute("opacity", i < n ? 1 : 0);
        var sc = [60, 480, 24];
        for (var j = 0; j < bars.length; j++) bars[j].setAttribute("width", Math.max(2, sc[j] * ease(clamp(t * 1.6 - j * 0.2, 0, 1))));
        head.setAttribute("opacity", t > 0.35 ? 1 : 0.25);
      } };
    });

  step("2. One fully convolutional pass emits the score maps",
    "ResNet-101 minus avgpool/fc -> 1x1 conv to 1024-d -> final conv with k^2(C+1) channels",
    function (g) {
      S("rect", { x: 55, y: 160, width: 170, height: 120, rx: 6, fill: "#101820", stroke: C.line, "stroke-width": 1.4 }, g);
      S("circle", { cx: 105, cy: 205, r: 14, fill: C.dim }, g);
      S("rect", { x: 145, y: 230, width: 50, height: 32, rx: 4, fill: C.dim }, g);
      var win = S("rect", { x: 60, y: 165, width: 40, height: 40, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 140, 305, "image, 600px short side", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 225, y1: 220, x2: 268, y2: 220, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "268,214 282,220 268,226", fill: C.sub }, g);
      var b1 = S("rect", { x: 285, y: 160, width: 175, height: 70, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 372, 188, "ResNet-101 backbone", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 372, 212, "avgpool + fc removed", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var b2 = S("rect", { x: 285, y: 260, width: 175, height: 60, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 372, 285, "1x1 conv reduction", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 372, 306, "to 1024 channels", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 372, y1: 230, x2: 372, y2: 254, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "366,254 372,266 378,254", fill: C.sub }, g);
      S("line", { x1: 460, y1: 290, x2: 528, y2: 202, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "520,198 536,192 528,210", fill: C.sub }, g);
      var b3 = S("rect", { x: 535, y: 140, width: 250, height: 100, rx: 8, fill: "#182029", stroke: C.orange, "stroke-width": 1.6 }, g);
      TX(g, 660, 166, "final conv: score maps", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      var cells = [], i2;
      for (i2 = 0; i2 < 21; i2++) {
        cells.push(S("rect", { x: 552 + (i2 % 7) * 22, y: 180 + Math.floor(i2 / 7) * 18, width: 18, height: 14, rx: 2, fill: C.line }, g));
      }
      TX(g, 748, 226, "k^2(C+1)", { "font-size": 13, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      var b4 = S("rect", { x: 535, y: 270, width: 250, height: 60, rx: 8, fill: "#182029", stroke: C.line, "stroke-width": 1.4 }, g);
      TX(g, 660, 295, "sibling conv: 4k^2 channels", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 660, 316, "position-sensitive box regression", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 415, "k = 7, C = 20 VOC classes + background  ->  49 x 21 = 1029 score-map channels", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 445, "one pass over the image serves all 300 RoIs - no per-region convolutions", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 480, 473, "à trous: conv55 dilated so effective stride drops 32 -> 16 px", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        win.setAttribute("x", 60 + ease(t) * 120);
        var n = Math.floor(ease(t) * 21.999);
        for (var i = 0; i < cells.length; i++) cells[i].setAttribute("fill", i < n ? C.orange : C.line);
        b3.setAttribute("stroke-width", t > 0.6 ? 2.4 : 1.6);
      } };
    });

  step("3. Each channel is a score map for one grid cell of a box",
    "position-sensitive: z(i,j,c) fires where class-c evidence for cell (i,j) belongs (3x3 view of the k=7 design)",
    function (g) {
      S("rect", { x: 80, y: 140, width: 210, height: 210, rx: 4, fill: "#101820", stroke: C.teal, "stroke-width": 2 }, g);
      S("circle", { cx: 185, cy: 195, r: 24, fill: C.dim }, g);
      S("rect", { x: 160, y: 225, width: 50, height: 85, rx: 6, fill: C.dim }, g);
      S("line", { x1: 160, y1: 245, x2: 135, y2: 285, stroke: C.dim, "stroke-width": 8 }, g);
      S("line", { x1: 210, y1: 245, x2: 235, y2: 285, stroke: C.dim, "stroke-width": 8 }, g);
      var grid = [], i3;
      for (i3 = 1; i3 < 3; i3++) {
        S("line", { x1: 80 + i3 * 70, y1: 140, x2: 80 + i3 * 70, y2: 350, stroke: C.line, "stroke-width": 1.2 }, g);
        S("line", { x1: 80, y1: 140 + i3 * 70, x2: 290, y2: 140 + i3 * 70, stroke: C.line, "stroke-width": 1.2 }, g);
      }
      for (i3 = 0; i3 < 9; i3++) {
        grid.push(S("rect", { x: 80 + (i3 % 3) * 70, y: 140 + Math.floor(i3 / 3) * 70, width: 70, height: 70, fill: C.teal, opacity: 0 }, g));
      }
      var pick = S("rect", { x: 150, y: 140, width: 70, height: 70, fill: "none", stroke: C.orange, "stroke-width": 3, opacity: 0 }, g);
      TX(g, 185, 380, "candidate box, 3x3 grid over it", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var thumbs = [], TL = [["top-center", 0, 1], ["center", 1, 1], ["bottom-right", 2, 2]];
      for (i3 = 0; i3 < 3; i3++) {
        var tx = 420 + i3 * 170;
        thumbs.push(S("rect", { x: tx, y: 150, width: 130, height: 130, rx: 6, fill: "#101820", stroke: C.line, "stroke-width": 1.4 }, g));
        TX(g, tx + 65, 305, "z_{" + TL[i3][1] + "," + TL[i3][2] + ",c}  " + TL[i3][0], { "font-size": 12, fill: C.sub, "text-anchor": "middle", "font-family": "monospace" });
      }
      var blobs = [S("circle", { cx: 485, cy: 185, r: 16, fill: C.orange, opacity: 0 }, g),
                   S("circle", { cx: 655, cy: 215, r: 16, fill: C.orange, opacity: 0 }, g),
                   S("circle", { cx: 825, cy: 245, r: 16, fill: C.orange, opacity: 0 }, g)];
      TX(g, 640, 130, "score maps light up at their own cell", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 420, "good box: most bins vote high   |   bad box: some bins stay flat, score drops", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 452, "class and position both live in the channels - nothing is learned after pooling", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      return { update: function (t) {
        var n = Math.floor(ease(t) * 3.999);
        for (var i = 0; i < grid.length; i++) grid[i].setAttribute("opacity", i < n ? 0.16 : 0);
        for (var j = 0; j < 3; j++) {
          var on = n >= j + 1;
          thumbs[j].setAttribute("stroke", on ? C.orange : C.line);
          blobs[j].setAttribute("opacity", on ? 0.9 : 0);
        }
        pick.setAttribute("opacity", n >= 1 ? 1 : 0);
      } };
    });
  step("4. Pool each bin, sum the votes, softmax the score",
    "Eq. 1 averages a map over its bin; Eq. 2 sums k^2 votes; Eq. 3 turns them into a class probability",
    function (g) {
      var votes = [[0.6, 0.5, 0.4], [0.5, 0.6, 0.5], [0.4, 0.5, 0.2]], bins = [], vts = [], i4;
      S("rect", { x: 70, y: 150, width: 198, height: 198, rx: 4, fill: "#101820", stroke: C.teal, "stroke-width": 2 }, g);
      for (i4 = 0; i4 < 9; i4++) {
        var bx = 70 + (i4 % 3) * 66, by = 150 + Math.floor(i4 / 3) * 66;
        bins.push(S("rect", { x: bx + 3, y: by + 3, width: 60, height: 60, rx: 4, fill: C.teal, opacity: 0 }, g));
        vts.push(TX(g, bx + 33, by + 38, votes[Math.floor(i4 / 3)][i4 % 3].toFixed(1), { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-family": "monospace", opacity: 0 }));
      }
      TX(g, 169, 380, "dog votes per bin (illustrative)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var sum = TX(g, 169, 412, "r_dog = 4.1", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-family": "monospace", opacity: 0 });
      var eqs = [["Eq. 1   r_c(i,j) = mean of z over bin(i,j)", C.sub],
                 ["Eq. 2   r_dog = sum of all k^2 votes", C.sub],
                 ["Eq. 3   s_dog = softmax over C+1 classes", C.sub]];
      var eqTx = [];
      for (i4 = 0; i4 < 3; i4++) {
        eqTx.push(TX(g, 340, 180 + i4 * 40, eqs[i4][0], { "font-size": 15, fill: eqs[i4][1], "font-family": "monospace" }));
      }
      TX(g, 470, 320, "s_dog", { "font-size": 14, fill: C.sub, "font-family": "monospace" });
      S("rect", { x: 530, y: 306, width: 300, height: 22, rx: 6, fill: "#182029", stroke: C.line, "stroke-width": 1.2 }, g);
      var pbar = S("rect", { x: 530, y: 306, width: 0, height: 22, rx: 6, fill: C.teal }, g);
      var pval = TX(g, 845, 323, "0.99", { "font-size": 15, fill: C.teal, "font-family": "monospace", opacity: 0 });
      TX(g, 620, 370, "k = 7 in practice: 49 votes per class", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 430, "regression sibling: the 4k^2 maps pool and sum the same way -> dx, dy, dw, dh", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 462, "training: cross-entropy on s_c over B = 128 mined RoIs per image", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var n = Math.floor(ease(clamp(t * 1.4, 0, 1)) * 9.999), i;
        for (i = 0; i < 9; i++) {
          bins[i].setAttribute("opacity", i < n ? 0.18 : 0);
          if (vts[i]) vts[i].setAttribute("opacity", i < n ? 1 : 0);
        }
        sum.setAttribute("opacity", n >= 9 ? 1 : 0);
        for (i = 0; i < 3; i++) eqTx[i].setAttribute("fill", t > 0.3 + i * 0.2 ? C.ink : C.sub);
        pbar.setAttribute("width", 297 * ease(clamp(t * 1.5 - 0.6, 0, 1)));
        pval.setAttribute("opacity", t > 0.85 ? 1 : 0);
      } };
    });

  step("5. À trous: double the score-map resolution for small objects",
    "dilate conv55 filters (hole algorithm): effective stride 32 -> 16 px, +2.6 mAP on VOC07",
    function (g) {
      var i5, j5;
      TX(g, 165, 140, "conv55, stride 32", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      for (i5 = 0; i5 < 5; i5++) for (j5 = 0; j5 < 5; j5++) {
        S("rect", { x: 90 + j5 * 30, y: 160 + i5 * 30, width: 26, height: 26, rx: 3, fill: "#182029", stroke: C.line, "stroke-width": 1 }, g);
      }
      TX(g, 165, 340, "coarse maps miss small objects", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 140, "conv55, à trous, stride 16", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      var holes = [];
      for (i5 = 0; i5 < 9; i5++) for (j5 = 0; j5 < 9; j5++) {
        S("rect", { x: 390 + j5 * 20, y: 160 + i5 * 20, width: 17, height: 17, rx: 2, fill: "#182029", stroke: C.orange, "stroke-width": 1 }, g);
        holes.push(S("circle", { cx: 408.5 + j5 * 20, cy: 178.5 + i5 * 20, r: 1.6, fill: C.red, opacity: 0 }, g));
      }
      TX(g, 480, 368, "dilated filters keep resolution (RPN stays on conv44)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var ab = [["conv44, stride 16", 72.5, C.sub], ["conv55, stride 32", 74.0, C.sub], ["conv55, à trous, s16", 76.6, C.orange]];
      var bars5 = [];
      for (i5 = 0; i5 < 3; i5++) {
        var by5 = 170 + i5 * 62;
        TX(g, 660, by5 - 8, ab[i5][0], { "font-size": 13, fill: ab[i5][2] });
        TX(g, 920, by5 - 8, ab[i5][1].toFixed(1), { "font-size": 13, fill: ab[i5][2], "text-anchor": "end", "font-family": "monospace" });
        bars5.push(S("rect", { x: 660, y: by5, width: 0, height: 20, rx: 4, fill: ab[i5][2] }, g));
      }
      TX(g, 790, 380, "mAP on VOC07 test (7x7, no OHEM)", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var gain = TX(g, 790, 412, "+2.6", { "font-size": 20, fill: C.teal, "text-anchor": "middle", "font-family": "monospace", opacity: 0 });
      TX(g, 480, 452, "stride 32 -> 16 doubles map resolution; small-object AP on COCO: 8.9 vs 6.6", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 482, "same trick family as semantic-segmentation FCNs; proposals unaffected", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        var hn = Math.floor(ease(clamp(t * 1.5, 0, 1)) * holes.length);
        for (var i = 0; i < holes.length; i++) holes[i].setAttribute("opacity", i < hn ? 0.8 : 0);
        var sc = [110, 125, 135];
        for (var j = 0; j < 3; j++) bars5[j].setAttribute("width", sc[j] * ease(clamp(t * 1.6 - j * 0.25, 0, 1)));
        gain.setAttribute("opacity", t > 0.75 ? 1 : 0);
      } };
    });

  step("6. Headline: Faster R-CNN accuracy at up to 20x less time",
    "VOC 2007 test, ResNet-101; bar height = mAP, label = test time per image",
    function (g) {
      var data6 = [["Faster R-CNN", 76.4, "0.42 s", C.sub], ["Faster R-CNN +++", 85.6, "3.36 s", C.dim],
                   ["R-FCN", 79.5, "0.17 s", C.teal], ["R-FCN multi-sc", 80.5, "0.17 s", C.teal],
                   ["R-FCN ms +COCO", 83.6, "0.17 s", C.teal]];
      var base = 400, bars6 = [], labs6 = [], i6;
      S("line", { x1: 90, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      for (i6 = 0; i6 < 5; i6++) {
        var cx = 130 + i6 * 165, h = (data6[i6][1] - 70) * 13;
        bars6.push(S("rect", { x: cx - 42, y: base, width: 84, height: 0, rx: 4, fill: data6[i6][3], opacity: i6 === 4 ? 1 : 0.75 }, g));
        labs6.push(TX(g, cx, base - h - 12, data6[i6][1].toFixed(1), { "font-size": 15, fill: data6[i6][3], "text-anchor": "middle", "font-family": "monospace", opacity: 0 }));
        TX(g, cx, base + 24, data6[i6][0], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        TX(g, cx, base + 44, data6[i6][2], { "font-size": 12, fill: C.dim, "text-anchor": "middle", "font-family": "monospace" });
      }
      TX(g, 70, 160, "mAP", { "font-size": 13, fill: C.dim });
      var star = TX(g, 790, 150, "83.6% @ 0.17 s/img", { "font-size": 17, fill: C.teal, "text-anchor": "middle", "font-family": "monospace", opacity: 0 });
      TX(g, 480, 470, "+++ adds iterative box regression + context + multi-scale test (3.36 s/img)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 480, 496, "R-FCN needs none of that: 79.5 -> 83.6 mAP purely from better training data + multi-scale train", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return { update: function (t) {
        for (var i = 0; i < 5; i++) {
          var e = ease(clamp(t * 1.8 - i * 0.16, 0, 1)), h = (data6[i][1] - 70) * 13 * e;
          bars6[i].setAttribute("y", base - h);
          bars6[i].setAttribute("height", h);
          labs6[i].setAttribute("opacity", e > 0.95 ? 1 : 0);
        }
        star.setAttribute("opacity", t > 0.9 ? 1 : 0);
      } };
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
TX(svg, 40, 54, "R-FCN: Object Detection via Region-based FCNs", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Dai et al. · arXiv 2016 · one shared fully-convolutional pass; score maps encode class and position", { "font-size": 16, fill: C.sub });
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
