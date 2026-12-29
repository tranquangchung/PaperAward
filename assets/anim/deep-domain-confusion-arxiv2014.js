/* deep-domain-confusion-arxiv2014.js — animation for "Deep Domain
   Confusion: Maximizing for Domain Invariance" — Tzeng, Hoffman, Zhang,
   Saenko, Darrell — arXiv 2014.
   7 scenes: dataset bias -> confusion idea -> architecture -> MMD model
   selection -> training curves -> Office results -> headline. */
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
  /* deterministic pseudo-random cells for domain thumbnails */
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

  /* ================= Scene 1 — dataset bias ================= */
  step("Step 1: The problem — dataset bias. Office has three photos of the SAME 31 office categories taken in three domains: Amazon product images, DSLR photos, webcam photos. A CNN trained on one domain learns features that quietly encode 'which monitor', and its accuracy collapses on the others.",
    "Office: 3 domains, 31 categories — appearance shift kills transfer",
    function (g) {
      TX(g, 60, 130, "Same categories. Different cameras. The network notices the camera.", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* three domain cards */
      var doms = [
        { x: 60, name: "Amazon", tag: "product photos, white bg", cell: 8, seed: 3, pal: ["#e8e8e8", "#c9c9c9", "#8f8f8f", "#f4f4f4"] },
        { x: 370, name: "DSLR", tag: "camera photos, rich color", cell: 6, seed: 11, pal: ["#7a94b8", "#c2a06a", "#5d7a52", "#b06a5d", "#3f4a5a"] },
        { x: 680, name: "Webcam", tag: "low-res, color cast", cell: 12, seed: 23, pal: ["#5f8a5f", "#8a7f4f", "#4f6f8a", "#6f5f4f"] }
      ];
      doms.forEach(function (d) {
        S("rect", { x: d.x, y: 150, width: 220, height: 150, rx: 8, fill: "#171d26", stroke: C.grey, "stroke-width": 1.4 }, g);
        var clip = S("clipPath", { id: "dcg" + d.x }, g);
        S("rect", { x: d.x + 8, y: 158, width: 204, height: 106 }, clip);
        var sg = S("g", { "clip-path": "url(#dcg" + d.x + ")" }, g);
        noiseGrid(sg, d.x + 8, 158, 204, 106, d.cell, d.seed, d.pal);
        TX(g, d.x + 110, 282, d.name, { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, d.x + 110, 296, d.tag, { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      });
      /* leak arrow */
      var leak = S("g", { opacity: 0 }, g);
      S("line", { x1: 284, y1: 225, x2: 366, y2: 225, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, leak);
      arrowHead(366, 225, "r", C.red, leak);
      TX(g, 325, 212, "domain", { "font-size": 10.5, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(g, 325, 245, "leaks in", { "font-size": 10.5, fill: C.red, "text-anchor": "middle" });
      /* consequence card */
      var cons = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 320, width: 400, height: 64, rx: 8, fill: "#141a22", stroke: C.red, "stroke-opacity": 0.7 }, cons);
      TX(g, 76, 344, "Result: Amazon\u2192Webcam, no adaptation:", { "font-size": 12, fill: C.sub });
      TX(g, 76, 368, "best 2014 method (GFK) reaches only 15.0%", { "font-size": 13.5, "font-weight": 700, fill: C.red });
      S("rect", { x: 500, y: 320, width: 420, height: 64, rx: 8, fill: "#141a22", stroke: C.line }, cons);
      TX(g, 516, 344, "But minor pose/lighting shifts barely hurt:", { "font-size": 12, fill: C.sub });
      TX(g, 516, 368, "96% accuracy is kept \u2014 it is the DATASET that shifts", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
      strip(g, 410, "Office dataset: 31 categories \u2022 largest domain has 2,817 labeled images \u2022 tasks A\u2192W, D\u2192W, W\u2192D \u2022 5 random train/test splits", C.line);
      return {
        update: function (t) {
          leak.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)));
          cons.setAttribute("opacity", ease(clamp((t - 0.55) * 3, 0, 1)));
        }
      };
    });

  /* ================= Scene 2 — the confusion idea ================= */
  step("Step 2: The fix — maximize domain confusion. Pull source and target features into the SAME region (right), while a decision boundary still separates the classes. Both goals at once: L = classification loss on labeled data + \u03bb\u00b7MMD\u00b2, the MMD being the distance between mean source and mean target features. \u03bb = 0.25 keeps classification in charge.",
    "Discriminative AND domain invariant — the two goals together",
    function (g) {
      TX(g, 60, 130, "Biased features (left) vs confused features (right)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* LEFT panel: biased */
      S("rect", { x: 50, y: 148, width: 380, height: 220, rx: 10, fill: "#121821", stroke: C.line }, g);
      S("circle", { cx: 150, cy: 210, r: 62, fill: "none", stroke: C.red, "stroke-width": 1.6 }, g);
      S("circle", { cx: 300, cy: 300, r: 62, fill: "none", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 96, 178, "Source", { "font-size": 12, "font-weight": 700, fill: C.red });
      TX(g, 330, 356, "Target", { "font-size": 12, "font-weight": 700, fill: C.blue });
      var srcPts = [[128, 196], [162, 188], [140, 224], [176, 214], [150, 240], [190, 232], [132, 250], [170, 252]];
      var tgtPts = [[282, 284], [312, 278], [296, 306], [326, 300], [280, 318], [312, 326], [338, 322], [294, 334]];
      srcPts.forEach(function (p) { TX(g, p[0], p[1], "\u00d7", { "font-size": 14, "font-weight": 700, fill: C.red }); });
      tgtPts.forEach(function (p) { TX(g, p[0], p[1], "+", { "font-size": 14, "font-weight": 700, fill: C.blue }); });
      S("line", { x1: 108, y1: 348, x2: 344, y2: 172, stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "6 4" }, g);
      TX(g, 60, 390, "Domains are separable \u2192 classifier learns the domain, fails on target", { "font-size": 11.5, fill: C.dim });
      /* arrow between panels */
      S("line", { x1: 442, y1: 258, x2: 508, y2: 258, stroke: C.teal, "stroke-width": 2.2 }, g);
      arrowHead(508, 258, "r", C.teal, g);
      TX(g, 475, 240, "confuse", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 475, 278, "the domains", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
      /* RIGHT panel: confused (animated drift) */
      S("rect", { x: 520, y: 148, width: 390, height: 220, rx: 10, fill: "#121821", stroke: C.line }, g);
      var rSrc = S("circle", { cx: 660, cy: 250, r: 70, fill: "none", stroke: C.red, "stroke-width": 1.6 }, g);
      var rTgt = S("circle", { cx: 830, cy: 258, r: 70, fill: "none", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 600, 172, "Source", { "font-size": 12, "font-weight": 700, fill: C.red });
      TX(g, 848, 172, "Target", { "font-size": 12, "font-weight": 700, fill: C.blue });
      var mixed = [
        [640, 230, "s"], [676, 222, "t"], [700, 244, "s"], [660, 262, "t"], [724, 232, "s"],
        [688, 276, "t"], [740, 262, "s"], [712, 292, "t"], [760, 240, "s"], [748, 288, "t"],
        [780, 258, "s"], [796, 244, "t"], [772, 282, "s"], [812, 268, "t"], [700, 254, "s"]
      ];
      var mEls = mixed.map(function (p) {
        return TX(g, p[0], p[1], p[2] === "s" ? "\u00d7" : "+", { "font-size": 14, "font-weight": 700, fill: p[2] === "s" ? C.red : C.blue });
      });
      S("line", { x1: 760, y1: 344, x2: 700, y2: 164, stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "6 4" }, g);
      TX(g, 530, 390, "One overlapping cloud: classes separable, domain invisible", { "font-size": 11.5, fill: C.dim });
      /* equation card */
      var eq = S("g", { opacity: 0 }, g);
      S("rect", { x: 150, y: 408, width: 660, height: 56, rx: 8, fill: "#141a22", stroke: C.teal, "stroke-opacity": 0.6 }, eq);
      TX(g, 480, 432, "L  =  L_C(X_L, y)  +  \u03bb \u00b7 MMD\u00b2(X_S, X_T)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 452, "classification loss on labeled data  +  domain penalty   (\u03bb = 0.25;  MMD = norm of mean-feature difference, Eq. 1)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var k = ease(clamp(t * 1.6, 0, 1));
          rTgt.setAttribute("cx", 830 - 90 * k);
          mEls.forEach(function (el, i) {
            var p = mixed[i];
            if (p[2] === "t") el.setAttribute("x", p[0] - 80 * k);
          });
          eq.setAttribute("opacity", ease(clamp((t - 0.45) * 3, 0, 1)));
        }
      };
    });
  /* ================= Scene 3 — architecture ================= */
  step("Step 3: The architecture (Fig. 1). Pre-train the Krizhevsky-style CNN on source, cut it after fc7, and insert the adaptation layer fc_adapt (width 256). Two data streams fine-tune it: labeled data trains the classifier; ALL source and target images — labeled or not — train the MMD penalty. fc_adapt and the classifier get a 10x learning rate.",
    "One trunk, one new layer, two data streams",
    function (g) {
      TX(g, 60, 132, "Pre-trained trunk  \u2192  fork after fc7  \u2192  new adaptation layer", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var boxes = [
        { x: 60, w: 90, label: "image", sub: "227\u00d7227", col: C.grey },
        { x: 180, w: 150, label: "conv1 \u2026 pool5", sub: "pre-trained", col: C.grey },
        { x: 360, w: 66, label: "fc6", sub: "4096", col: C.grey },
        { x: 456, w: 66, label: "fc7", sub: "4096", col: C.orange },
        { x: 552, w: 128, label: "fc_adapt", sub: "width 256 (NEW)", col: C.teal },
        { x: 710, w: 130, label: "softmax", sub: "31 classes", col: C.blue }
      ];
      boxes.forEach(function (b) {
        S("rect", { x: b.x, y: 168, width: b.w, height: 64, rx: 8, fill: "#141a22", stroke: b.col, "stroke-width": b.col === C.grey ? 1.2 : 2 }, g);
        TX(g, b.x + b.w / 2, 196, b.label, { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, b.x + b.w / 2, 218, b.sub, { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      });
      for (var i = 0; i < boxes.length - 1; i++) {
        var x0 = boxes[i].x + boxes[i].w, x1 = boxes[i + 1].x;
        S("line", { x1: x0 + 2, y1: 200, x2: x1 - 10, y2: 200, stroke: C.sub, "stroke-width": 1.6 }, g);
        arrowHead(x1 - 4, 200, "r", C.sub, g);
      }
      /* cut marker between fc7 and fc_adapt */
      S("line", { x1: 536, y1: 150, x2: 536, y2: 250, stroke: C.red, "stroke-width": 1.4, "stroke-dasharray": "4 4" }, g);
      TX(g, 536, 144, "cut here", { "font-size": 10.5, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      /* stream cards */
      var s1 = S("g", { opacity: 0 }, g);
      S("rect", { x: 640, y: 292, width: 260, height: 62, rx: 8, fill: "#141a22", stroke: C.blue, "stroke-opacity": 0.7 }, s1);
      TX(g, 770, 314, "Labeled stream \u2192 classifier", { "font-size": 12, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
      TX(g, 770, 334, "source + 3 target/category (supervised)", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 770, 348, "or source only (unsupervised)", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 775, y1: 290, x2: 775, y2: 240, stroke: C.blue, "stroke-width": 1.8 }, s1);
      arrowHead(775, 236, "u", C.blue, s1);
      var s2 = S("g", { opacity: 0 }, g);
      S("rect", { x: 380, y: 292, width: 230, height: 62, rx: 8, fill: "#141a22", stroke: C.teal, "stroke-opacity": 0.7 }, s2);
      TX(g, 495, 314, "ALL data \u2192 MMD branch", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 495, 334, "every source + target image,", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 495, 348, "labeled or not \u2014 no labels used", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 560, y1: 290, x2: 606, y2: 240, stroke: C.teal, "stroke-width": 1.8 }, s2);
      arrowHead(608, 238, "u", C.teal, s2);
      /* loss + LR strips */
      strip(g, 386, "Fine-tune jointly:   L = L_C(X_L, y) + 0.25 \u00b7 MMD\u00b2(X_S, X_T)", C.line);
      strip(g, 430, "fc_adapt + softmax: learning rate 10\u00d7 the pre-trained layers   |   MMD compares mean feature vectors at fc_adapt", C.line);
      return {
        update: function (t) {
          s1.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)));
          s2.setAttribute("opacity", ease(clamp((t - 0.55) * 3, 0, 1)));
        }
      };
    });

  /* ================= Scene 4 — MMD model selection ================= */
  step("Step 4: MMD does model selection with zero target labels (Figs. 3-4). Which layer to adapt? Discrepancy and target accuracy run inversely across fc6/fc7/fc8 \u2014 MMD's lowest-discrepancy layer, fc7, is the most accurate. What width? Sweeping 64\u20134096, minimum discrepancy lands at 256.",
    "The label-free proxy picks fc7 and width 256 — correctly",
    function (g) {
      TX(g, 60, 132, "Two label-free decisions, one signal: MMD (lower = more domain-invariant)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      function panel(x0, title) {
        S("rect", { x: x0, y: 150, width: 400, height: 250, rx: 10, fill: "#121821", stroke: C.line }, g);
        TX(g, x0 + 200, 176, title, { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      }
      function polyline(x0, y0, w, h, pts, color, dash) {
        var d = pts.map(function (p, i) { return (i ? "L" : "M") + (x0 + p[0] * w).toFixed(1) + " " + (y0 + h - p[1] * h).toFixed(1); }).join(" ");
        return S("path", { d: d, fill: "none", stroke: color, "stroke-width": 2, "stroke-dasharray": dash || "none" }, g);
      }
      function dots(x0, y0, w, h, pts, color) {
        pts.forEach(function (p) { S("circle", { cx: x0 + p[0] * w, cy: y0 + h - p[1] * h, r: 3, fill: color }, g); });
      }
      /* LEFT: layer choice */
      panel(50, "Which layer?  fc6 / fc7 / fc8  (Fig. 3)");
      var lx = 100, ly = 196, lw = 310, lh = 160;
      S("line", { x1: lx, y1: ly + lh, x2: lx + lw + 16, y2: ly + lh, stroke: C.dim, "stroke-width": 1 }, g);
      var accL = [[0, 0.06], [0.5, 0.85], [1, 0.12]];
      var mmdL = [[0, 0.86], [0.5, 0.08], [1, 0.14]];
      polyline(lx, ly, lw, lh, mmdL, C.blue, "5 4");
      polyline(lx, ly, lw, lh, accL, C.red);
      dots(lx, ly, lw, lh, mmdL, C.blue);
      dots(lx, ly, lw, lh, accL, C.red);
      S("circle", { cx: lx + 0.5 * lw, cy: ly + lh - 0.85 * lh, r: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      ["fc6", "fc7", "fc8"].forEach(function (n, i) { TX(g, lx + i * 0.5 * lw, ly + lh + 18, n, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" }); });
      TX(g, lx + 0.5 * lw + 14, ly + lh - 0.85 * lh - 6, "MMD picks fc7 \u2713", { "font-size": 11, "font-weight": 700, fill: C.teal });
      TX(g, lx + 10, ly + lh + 34, "red: accuracy 80\u201385%  \u00b7  blue: MMD 20\u201390 (lower = better)", { "font-size": 9.5, fill: C.dim });
      /* RIGHT: width choice */
      panel(490, "What width?  64 \u2026 4096  (Fig. 4)");
      var rx = 545, ry = 196, rw = 310, rh = 160;
      S("line", { x1: rx, y1: ry + rh, x2: rx + rw + 10, y2: ry + rh, stroke: C.dim, "stroke-width": 1 }, g);
      var widths = [64, 128, 256, 512, 1024, 2048, 4096];
      var mmdW = [[0, 0.78], [1 / 6, 0.72], [2 / 6, 0.16], [3 / 6, 0.28], [4 / 6, 0.52], [5 / 6, 0.80], [1, 1.0]];
      var accW = [[0, 0.32], [1 / 6, 0.20], [2 / 6, 0.40], [3 / 6, 0.96], [4 / 6, 0.52], [5 / 6, 0.68], [1, 0.0]];
      polyline(rx, ry, rw, rh, mmdW, C.blue, "5 4");
      polyline(rx, ry, rw, rh, accW, C.red);
      dots(rx, ry, rw, rh, mmdW, C.blue);
      S("circle", { cx: rx + 2 / 6 * rw, cy: ry + rh - 0.16 * rh, r: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      widths.forEach(function (n, i) {
        if (n === 512 || n === 2048) return;
        TX(g, rx + i / 6 * rw, ry + rh + 18, String(n), { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
      });
      TX(g, rx + 2 / 6 * rw - 16, ry + rh - 0.16 * rh + 18, "min MMD \u2192 256 \u2713", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
      TX(g, rx - 35, ry + rh + 34, "red: accuracy  \u00b7  blue: MMD (lower = better)", { "font-size": 9.5, fill: C.dim });
      strip(g, 424, "Neither choice touches a target label: MMD ranks layers and widths, and its picks coincide with the best accuracy.", C.line);
      return { update: function () {} };
    });

  /* ================= Scene 5 — training curves ================= */
  step("Step 5: Why the penalty changes dynamics (Fig. 5). On unsupervised Amazon\u2192Webcam, the unregularized fine-tune (red) climbs faster \u2014 it is memorizing source-specific cues \u2014 then plateaus near 0.57. With \u03bb = 0.25 (green) learning is slower at first but ends clearly higher: the MMD term trades short-term fit for transfer.",
    "Regularization costs early speed, buys final accuracy",
    function (g) {
      TX(g, 60, 132, "Unsupervised Amazon\u2192Webcam: test accuracy over the first 700 fine-tuning iterations", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var px = 120, py = 160, pw = 760, ph = 260;
      S("rect", { x: px, y: py, width: pw, height: ph, fill: "#121821", stroke: C.line }, g);
      /* axes + gridlines */
      [0, 0.2, 0.4, 0.6].forEach(function (v) {
        var yy = py + ph - v / 0.7 * ph;
        S("line", { x1: px, y1: yy, x2: px + pw, y2: yy, stroke: C.line, "stroke-width": 0.7 }, g);
        TX(g, px - 10, yy + 4, v.toFixed(1), { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      });
      for (var it = 0; it <= 700; it += 100) {
        var xx = px + it / 700 * pw;
        TX(g, xx, py + ph + 20, String(it), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 60, py + ph / 2, "test accuracy", { "font-size": 12, fill: C.sub, "text-anchor": "middle", transform: "rotate(-90 60 " + (py + ph / 2) + ")" });
      var redPts = [[0, 0], [40, 0.45], [100, 0.56], [150, 0.575], [200, 0.58], [250, 0.575], [300, 0.585], [350, 0.565], [400, 0.575], [450, 0.57], [500, 0.565], [550, 0.57], [600, 0.56], [650, 0.575], [700, 0.565]];
      var grnPts = [[0, 0], [40, 0.43], [80, 0.435], [120, 0.50], [160, 0.535], [200, 0.57], [250, 0.575], [300, 0.585], [350, 0.59], [400, 0.595], [450, 0.60], [500, 0.605], [550, 0.61], [600, 0.60], [650, 0.605], [700, 0.60]];
      function toPath(pts) {
        return pts.map(function (p, i) {
          return (i ? "L" : "M") + (px + p[0] / 700 * pw).toFixed(1) + " " + (py + ph - p[1] / 0.7 * ph).toFixed(1);
        }).join(" ");
      }
      var clip = S("clipPath", { id: "dcCurve" }, g);
      var clipRect = S("rect", { x: px, y: py - 10, width: 0, height: ph + 20 }, clip);
      var cg = S("g", { "clip-path": "url(#dcCurve)" }, g);
      S("path", { d: toPath(redPts), fill: "none", stroke: C.red, "stroke-width": 2 }, cg);
      S("path", { d: toPath(grnPts), fill: "none", stroke: C.teal, "stroke-width": 2 }, cg);
      /* legend — bottom-right, below the curves */
      S("line", { x1: 640, y1: 372, x2: 672, y2: 372, stroke: C.red, "stroke-width": 2 }, g);
      TX(g, 680, 376, "unregularized", { "font-size": 12, fill: C.sub });
      S("line", { x1: 640, y1: 396, x2: 672, y2: 396, stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 680, 400, "regularized (\u03bb = 0.25)", { "font-size": 12, fill: C.sub });
      var ann = S("g", { opacity: 0 }, g);
      TX(g, 240, 310, "early (red): climbs faster \u2014 but memorizing source-specific cues", { "font-size": 12, "font-weight": 700, fill: C.red });
      TX(g, 240, 338, "late (green): regularized ends higher  \u2248 0.60  vs  \u2248 0.57", { "font-size": 12, "font-weight": 700, fill: C.teal });
      strip(g, 452, "Same 700-iteration budget: no penalty \u2192 overfit source;  \u03bb = 0.25 \u2192 slower start, better transfer", C.line);
      return {
        update: function (t) {
          clipRect.setAttribute("width", (pw * clamp(t * 1.15, 0, 1)).toFixed(1));
          ann.setAttribute("opacity", ease(clamp((t - 0.75) * 4, 0, 1)));
        }
      };
    });
  /* ================= Scene 6 — Office results bars ================= */
  step("Step 6: Results on Office (31 categories, Tables 1-2). Supervised — 20 source examples per category plus 3 labeled target examples — our average is 91.9% vs 69.4% for DaNN and 53.0% for GFK. Unsupervised — source only — 81.2% average vs 60.0% for DLID, with zero target labels.",
    "One method, two settings, both ahead by double digits",
    function (g) {
      TX(g, 60, 132, "Office-31 average accuracy (%) — supervised: +3 target labels/category  vs  unsupervised: none", { "font-size": 15, "font-weight": 700, fill: C.ink });
      function bars(x0, title, rows, color) {
        TX(g, x0 + 130, 168, title, { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var y = 196, out = [];
        rows.forEach(function (r, i) {
          TX(g, x0, y + 15, r[0], { "font-size": 12, "font-weight": r[3] ? 700 : 400, fill: r[3] ? color : C.sub });
          var maxW = 240, w = r[1] / 100 * maxW;
          var rect = S("rect", { x: x0 + 96, y: y, width: 0, height: 20, rx: 4, fill: r[3] ? color : C.grey, "fill-opacity": r[3] ? 0.9 : 0.75 }, g);
          var val = TX(g, x0 + 96 + 8, y + 15, "", { "font-size": 12, "font-weight": 700, fill: r[3] ? color : C.sub });
          out.push({ rect: rect, val: val, w: w, label: r[1].toFixed(1), t0: 0.15 + i * 0.12, x0: x0 + 96 });
          y += 40;
        });
        return out;
      }
      var sup = bars(60, "Supervised (Table 1)", [
        ["Ours", 91.9, 0, true], ["DLID", 73.3], ["DaNN", 69.4], ["DA-NBNN", 68.5], ["SA", 59.9], ["GFK", 53.0]
      ], C.teal);
      var uns = bars(510, "Unsupervised (Table 2)", [
        ["Ours", 81.2, 0, true], ["DLID", 60.0], ["DaNN", 59.9], ["DA-NBNN", 52.6], ["SA", 40.8], ["GFK", 36.4]
      ], C.teal);
      strip(g, 452, "\u00b10.3\u20130.8 std over 5 splits; +18.5 over best prior supervised method, with only 20 source labels/category", C.line);
      return {
        update: function (t) {
          sup.concat(uns).forEach(function (b) {
            var p = ease(clamp((t - b.t0) * 3, 0, 1));
            b.rect.setAttribute("width", (b.w * p).toFixed(1));
            if (p > 0.6) {
              b.val.setAttribute("x", (b.x0 + b.w * p + 8).toFixed(1));
              b.val.textContent = b.label;
            }
          });
        }
      };
    });

  /* ================= Scene 7 — headline ================= */
  step("Step 7: The headline result. t-SNE of fc_adapt activations (Fig. 6) shows the domains no longer separate — source and target interleave, which is exactly the domain-invariance the classifier needs. On Office-31: 91.9% supervised and 81.2% unsupervised averages, then the idea generalizes: DANN and beyond.",
    "Domain invariance, learned from an unlabeled data stream",
    function (g) {
      TX(g, 60, 132, "What domain invariance looks like — and what it buys", { "font-size": 15, "font-weight": 700, fill: C.ink });
      /* left: tsne-style mixture */
      S("rect", { x: 60, y: 156, width: 360, height: 268, rx: 10, fill: "#121821", stroke: C.line }, g);
      TX(g, 240, 182, "t-SNE at fc_adapt (Fig. 6)", { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var s = 987654321;
      function rnd() { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }
      var pts = [];
      for (var i = 0; i < 46; i++) {
        var a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 96;
        var cx = 240 + Math.cos(a) * r * 1.45, cy = 300 + Math.sin(a) * r * 0.86;
        var blue = rnd() < 0.5;
        var c = S("circle", { cx: cx, cy: cy, r: 4.2, fill: blue ? C.blue : C.teal, opacity: 0 }, g);
        pts.push({ c: c, t0: 0.05 + rnd() * 0.5 });
      }
      TX(g, 240, 404, "blue = source, teal = target — fully interleaved", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      /* right: headline numbers */
      var n1 = S("g", { opacity: 0 }, g);
      TX(g, 640, 216, "91.9%", { "font-size": 52, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 640, 246, "supervised Office average (Table 1)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 640, 268, "best prior method: DaNN 69.4%", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      var n2 = S("g", { opacity: 0 }, g);
      TX(g, 640, 330, "81.2%", { "font-size": 40, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
      TX(g, 640, 356, "unsupervised Office average (Table 2)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 640, 378, "best prior: DLID 60.0%  \u00b7  zero target labels", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
      strip(g, 448, "One penalty term made CNN features domain-invariant \u2014 the seed of DANN and modern domain adaptation", C.line);
      return {
        update: function (t) {
          pts.forEach(function (p) {
            var k = ease(clamp((t - p.t0) * 2.5, 0, 1));
            p.c.setAttribute("opacity", (0.85 * k).toFixed(2));
          });
          n1.setAttribute("opacity", ease(clamp((t - 0.55) * 3, 0, 1)));
          n2.setAttribute("opacity", ease(clamp((t - 0.75) * 3, 0, 1)));
        }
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
    TX(svg, 40, 54, "Deep Domain Confusion: Maximizing for Domain Invariance", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Tzeng et al. — arXiv 2014 — confuse the domains with MMD; CNN features transfer", { "font-size": 17, fill: C.sub });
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