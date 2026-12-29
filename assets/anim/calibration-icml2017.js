/* On Calibration of Modern Neural Networks (Guo, Pleiss, Sun, Weinberger; ICML 2017).
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/svrg-nips2013.js.
 * Usage: <script src="assets/anim/calibration-icml2017.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function path(pts) {
    var d = "M", i;
    for (i = 0; i < pts.length; i++) d += pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1) + (i < pts.length - 1 ? " L " : "");
    return d;
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2],
      [x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)],
      [x2 - L * Math.cos(ang + sp), y2 - L * Math.sin(ang + sp)]];
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }
  function axes(g, x0, y0, x1, y1) {
    S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.grey, "stroke-width": 1.5 }, g);
    S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.grey, "stroke-width": 1.5 }, g);
  }

  /* ============ scene builders ============ */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: what calibration promises + how ECE measures it ---- */
  step(
    "A well-calibrated model's confidence matches its accuracy: when it says 80%, it is right 80% of the time. ECE bins test predictions by confidence and averages the |confidence − accuracy| gap, weighted by bin size.",
    "ECE = Σ (n_bin / N) · |accuracy(bin) − confidence(bin)|  —  the paper uses M = 15 bins.",
    function (g) {
      var x0 = 90, yBot = 420, W = 380, H = 230;
      axes(g, x0, yBot, x0 + W, yBot);
      var i, nB = 10, bw = W / nB;
      var bars = [], gaps = [];
      var acc = [0.05, 0.10, 0.16, 0.24, 0.33, 0.45, 0.58, 0.72, 0.85, 0.93];
      var conf = [0.05, 0.12, 0.20, 0.26, 0.35, 0.47, 0.62, 0.70, 0.87, 0.92];
      for (i = 0; i < nB; i++) {
        bars.push(S("rect", { x: x0 + i * bw + 2, y: yBot, width: bw - 4, height: 0, fill: C.blue, opacity: 0.85 }, g));
        gaps.push(S("rect", { x: x0 + i * bw + 2, y: yBot, width: bw - 4, height: 0, fill: C.red, opacity: 0.35 }, g));
      }
      for (i = 0; i <= 4; i++) TX(g, x0 + i * W / 4 - 10, yBot + 26, (i / 4).toFixed(1), { "font-size": 13, fill: C.dim });
      TX(g, x0 + W / 2 - 46, yBot + 50, "confidence bin", { "font-size": 14, fill: C.dim });
      var t1 = TX(g, x0 - 66, yBot - H / 2, "accuracy", { "font-size": 14, fill: C.dim });
      t1.setAttribute("transform", "rotate(-90 " + (x0 - 66) + " " + (yBot - H / 2) + ")");
      TX(g, 540, 160, "Well-calibrated:", { fill: C.ink, "font-size": 19, "font-weight": 700 });
      TX(g, 540, 190, "confidence = accuracy", { fill: C.teal, "font-size": 17, "font-weight": 700 });
      TX(g, 540, 240, "blue bars: share of samples", { fill: C.sub, "font-size": 15 });
      TX(g, 540, 266, "in each confidence bin", { fill: C.sub, "font-size": 15 });
      var gapTx = TX(g, 540, 300, "red sliver: gap to accuracy", { fill: C.sub, "font-size": 15 });
      S("line", { x1: 540, y1: 330, x2: 900, y2: 330, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 540, 362, "ECE = Σ (n/N)·|acc − conf|", { fill: C.orange, "font-size": 17, "font-weight": 700 });
      TX(g, 540, 392, "Small ECE = trustworthy numbers", { fill: C.sub, "font-size": 15 });
      return {
        update: function (t) {
          for (var i = 0; i < nB; i++) {
            var p = ph(t, i * 0.04, 0.35 + i * 0.04);
            var h = acc[i] * H * p, hc = conf[i] * H * p;
            bars[i].setAttribute("height", h.toFixed(1));
            bars[i].setAttribute("y", (yBot - h).toFixed(1));
            gaps[i].setAttribute("y", (yBot - Math.max(h, hc)).toFixed(1));
            gaps[i].setAttribute("height", (Math.abs(h - hc) * p).toFixed(1));
          }
        }
      };
    }
  );

  /* ---- Scene 2: the modern network is wildly overconfident ---- */
  step(
    "Plot the same diagram for a 110-layer ResNet and it breaks: almost every prediction lands in a high-confidence bin, the bars sit far below the diagonal, and average confidence races past accuracy.",
    "1998 LeNet was calibrated. A 2016 ResNet with weight decay and BatchNorm is not.",
    function (g) {
      var x0 = 110, yBot = 430, W = 330, H = 270;
      axes(g, x0, yBot, x0 + W + 16, yBot);
      S("line", { x1: x0, y1: yBot, x2: x0 + W, y2: yBot - H, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "6 6" }, g);
      TX(g, x0 + W - 30, yBot - H - 10, "y = x", { fill: C.dim, "font-size": 14 });
      var acc = [0.02, 0.19, 0.28, 0.44, 0.47, 0.58, 0.62, 0.84, 0.90];
      var conf = [0.14, 0.33, 0.43, 0.58, 0.66, 0.74, 0.80, 0.90, 0.97];
      var nB = acc.length, bw = W / nB, i;
      var blue = [], pink = [];
      for (i = 0; i < nB; i++) {
        pink.push(S("rect", { x: x0 + i * bw + 2, y: yBot, width: bw - 4, height: 0, fill: C.red, opacity: 0.30 }, g));
        blue.push(S("rect", { x: x0 + i * bw + 2, y: yBot, width: bw - 4, height: 0, fill: C.blue, opacity: 0.9 }, g));
      }
      TX(g, x0 + W / 2 - 44, yBot + 28, "confidence", { "font-size": 14, fill: C.dim });
      TX(g, 520, 150, "110-layer ResNet · CIFAR-100", { fill: C.ink, "font-size": 18, "font-weight": 700 });
      var l1 = TX(g, 520, 196, "Avg. confidence  ≈ 0.99", { fill: C.red, "font-size": 16 });
      var l2 = TX(g, 520, 226, "Accuracy            = 0.69", { fill: C.teal, "font-size": 16 });
      var l3 = TX(g, 520, 280, "The model shouts “99% sure”", { fill: C.sub, "font-size": 15 });
      var l4 = TX(g, 520, 306, "while being right only", { fill: C.sub, "font-size": 15 });
      var l5 = TX(g, 520, 332, "69% of the time.", { fill: C.sub, "font-size": 15 });
      var err = TX(g, 520, 390, "Test error = 30.6%", { fill: C.orange, "font-size": 19, "font-weight": 800 });
      return {
        update: function (t) {
          for (var i = 0; i < nB; i++) {
            var p = ph(t, i * 0.03, 0.4 + i * 0.03);
            var hb = acc[i] * H * p, hc = conf[i] * H * p;
            blue[i].setAttribute("height", hb.toFixed(1));
            blue[i].setAttribute("y", (yBot - hb).toFixed(1));
            pink[i].setAttribute("y", (yBot - hc).toFixed(1));
            pink[i].setAttribute("height", (hc - hb).toFixed(1));
          }
          l1.setAttribute("opacity", ph(t, 0.5, 0.65));
          l2.setAttribute("opacity", ph(t, 0.6, 0.75));
          l3.setAttribute("opacity", ph(t, 0.7, 0.82));
          l4.setAttribute("opacity", ph(t, 0.7, 0.82));
          l5.setAttribute("opacity", ph(t, 0.7, 0.82));
          err.setAttribute("opacity", ph(t, 0.82, 0.95));
        }
      };
    }
  );

  /* ---- Scene 3: what causes it — the paper's four diagnoses ---- */
  step(
    "The paper runs controlled experiments on depth, width, BatchNorm and weight decay (Figure 2), and shows NLL overfitting late in training (Figure 3).",
    "Figure 2: miscalibration is a side-effect of the ingredients that make modern nets accurate.",
    function (g) {
      var cards = [
        { t: "Depth ↑", s: "deeper nets miscalibrate\nslightly less", col: C.teal },
        { t: "Width ↑", s: "more filters per layer\n→ smaller ECE", col: C.teal },
        { t: "BatchNorm", s: "removing BN nearly\ndoubles ECE (ConvNet)", col: C.blue },
        { t: "Weight decay ↑", s: "strong decay →\nworst calibration", col: C.red }
      ];
      var i, apis = [];
      for (i = 0; i < 4; i++) {
        var cx = 52 + i * 222, cy = 130, cw = 200, ch = 250;
        var card = S("g", { opacity: 0 }, g);
        S("rect", { x: cx, y: cy, width: cw, height: ch, rx: 12, fill: "#141a22", stroke: C.line }, card);
        TX(card, cx + 14, cy + 34, cards[i].t, { fill: cards[i].col, "font-size": 18, "font-weight": 800 });
        var lines = cards[i].s.split("\n");
        for (var j = 0; j < lines.length; j++) TX(card, cx + 14, cy + ch - 30 + j * 22, lines[j], { fill: C.sub, "font-size": 13.5 });
        if (i < 2) {
          axes(card, cx + 30, cy + 180, cx + 170, cy + 180);
          S("line", { x1: cx + 34, y1: cy + 90, x2: cx + 166, y2: cy + 140, stroke: cards[i].col, "stroke-width": 3, "stroke-linecap": "round" }, card);
          S("circle", { cx: cx + 166, cy: cy + 140, r: 4, fill: cards[i].col }, card);
        } else if (i === 2) {
          S("rect", { x: cx + 46, y: cy + 90, width: 40, height: 90, fill: C.grey }, card);
          S("rect", { x: cx + 114, y: cy + 145, width: 40, height: 35, fill: C.teal }, card);
          TX(card, cx + 44, cy + 198, "no BN", { fill: C.dim, "font-size": 12 });
          TX(card, cx + 112, cy + 198, "with BN", { fill: C.dim, "font-size": 12 });
        } else {
          S("rect", { x: cx + 40, y: cy + 130, width: 34, height: 50, fill: C.grey }, card);
          S("rect", { x: cx + 84, y: cy + 115, width: 34, height: 65, fill: C.orange }, card);
          S("rect", { x: cx + 128, y: cy + 82, width: 34, height: 98, fill: C.red }, card);
          TX(card, cx + 40, cy + 198, "1e-5 → 1e-2", { fill: C.dim, "font-size": 12 });
        }
        apis.push(card);
      }
      TX(g, 52, 432, "All panels: CIFAR error/ECE (Figure 2). Same story across ResNets, ConvNets, DenseNets.", { fill: C.dim, "font-size": 14 });
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) apis[i].setAttribute("opacity", ph(t, i * 0.18, 0.3 + i * 0.18).toFixed(2));
        }
      };
    }
  );
  /* ---- Scene 4: NLL training overfits confidence late ---- */
  step(
    "Trained with plain NLL, accuracy keeps improving but confidence overfits: the optimal temperature keeps rising for hundreds of epochs after learning-rate drops. Early stopping on validation NLL would have caught it — modern training recipes simply run longer.",
    "110-layer ResNet with stochastic depth: LR drops 10× at epochs 250 and 375 (Figure 3).",
    function (g) {
      var x0 = 100, yBot = 420, W = 420, H = 250, n = 40;
      axes(g, x0, yBot, x0 + W, yBot);
      TX(g, x0 + W / 2 - 30, yBot + 28, "epoch", { "font-size": 14, fill: C.dim });
      TX(g, x0, yBot + 28, "0", { "font-size": 13, fill: C.dim });
      TX(g, x0 + W - 24, yBot + 28, "400", { "font-size": 13, fill: C.dim });
      var accPts = [], tPts = [], ePts = [], i, u;
      for (i = 0; i <= n; i++) {
        u = i / n;
        accPts.push([x0 + u * W, yBot - (0.35 + 0.33 * (1 - Math.exp(-3.2 * u))) * H]);
        tPts.push([x0 + u * W, yBot - (0.12 + 0.55 * Math.pow(u, 1.35)) * H]);
        ePts.push([x0 + u * W, yBot - (0.10 + 0.42 * Math.pow(u, 1.5)) * H]);
      }
      var accL = S("path", { d: path(accPts), stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
      var tL = S("path", { d: path(tPts), stroke: C.orange, "stroke-width": 3, fill: "none" }, g);
      var eL = S("path", { d: path(ePts), stroke: C.red, "stroke-width": 3, fill: "none" }, g);
      var m1 = S("line", { x1: x0 + 0.625 * W, y1: yBot, x2: x0 + 0.625 * W, y2: yBot - H, stroke: C.dim, "stroke-dasharray": "4 5" }, g);
      var m2 = S("line", { x1: x0 + 0.9375 * W, y1: yBot, x2: x0 + 0.9375 * W, y2: yBot - H, stroke: C.dim, "stroke-dasharray": "4 5" }, g);
      var lrT = TX(g, x0 + 0.60 * W, yBot - H - 12, "LR ÷ 10", { fill: C.sub, "font-size": 13 });
      var lrT2 = TX(g, x0 + 0.90 * W - 20, yBot - H - 12, "LR ÷ 10", { fill: C.sub, "font-size": 13 });
      TX(g, 580, 170, "test accuracy", { fill: C.teal, "font-size": 16 });
      TX(g, 580, 210, "optimal T", { fill: C.orange, "font-size": 16, "font-weight": 700 });
      TX(g, 580, 250, "ECE", { fill: C.red, "font-size": 16 });
      var note = TX(g, 580, 310, "Accuracy still climbs —\nconfidence keeps rotting.", { fill: C.sub, "font-size": 15 });
      note.textContent = "";
      TX(g, 580, 310, "Accuracy still climbs —", { fill: C.sub, "font-size": 15 });
      TX(g, 580, 334, "confidence keeps rotting.", { fill: C.sub, "font-size": 15 });
      var fix = TX(g, 580, 392, "Fix: fit T on held-out NLL after training.", { fill: C.teal, "font-size": 15, "font-weight": 700 });
      function draw(pth, p) {
        var len = pth.getTotalLength ? 900 : 900;
        pth.setAttribute("stroke-dasharray", len);
        pth.setAttribute("stroke-dashoffset", (len * (1 - p)).toFixed(1));
      }
      return {
        update: function (t) {
          draw(accL, ph(t, 0.0, 0.55));
          draw(tL, ph(t, 0.15, 0.75));
          draw(eL, ph(t, 0.15, 0.75));
          m1.setAttribute("opacity", ph(t, 0.5, 0.62));
          m2.setAttribute("opacity", ph(t, 0.72, 0.84));
          lrT.setAttribute("opacity", ph(t, 0.5, 0.62));
          lrT2.setAttribute("opacity", ph(t, 0.72, 0.84));
          fix.setAttribute("opacity", ph(t, 0.85, 0.97));
        }
      };
    }
  );

  /* ---- Scene 5: temperature scaling — one scalar, argmax untouched ---- */
  step(
    "The fix that works: divide all logits by a single scalar T > 1 learned on validation NLL. Predictions soften toward uniform, the ranking — and therefore accuracy — cannot change, yet confidence lands on top of accuracy.",
    "q̂ = softmax(z / T). One convex 1-D problem, a fraction of a second, one extra parameter.",
    function (g) {
      var z = [2.0, 1.0, 0.0], names = ["class A", "class B", "class C"];
      var i, bx = 110, bw = 64, gap = 26, base = 380, sc = 78;
      axes(g, 80, base, 380, base);
      var zBars = [], pBars = [], pTx = [];
      for (i = 0; i < 3; i++) {
        var x = bx + i * (bw + gap);
        zBars.push(S("rect", { x: x, y: base - z[i] * sc, width: bw, height: z[i] * sc, fill: C.grey }, g));
        TX(g, x + 4, base + 24, names[i], { fill: C.sub, "font-size": 14 });
        TX(g, x + 14, base - z[i] * sc - 10, "z = " + z[i].toFixed(1), { fill: C.dim, "font-size": 13 });
      }
      TX(g, 150, 150, "logits z", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      ARR(g, 420, 290, 520, 290, C.teal, 4);
      var tTx = TX(g, 425, 270, "÷ T", { fill: C.teal, "font-size": 22, "font-weight": 800 });
      var px = 580;
      axes(g, px - 24, base, px + 290, base);
      for (i = 0; i < 3; i++) {
        pBars.push(S("rect", { x: px + i * 92, y: base, width: 62, height: 0, fill: i === 0 ? C.teal : C.blue, opacity: 0.9 }, g));
        pTx.push(TX(g, px + i * 92 + 4, base + 24, names[i], { fill: C.sub, "font-size": 14 }));
      }
      var pLab = [TX(g, px + 4, 200, "", { fill: C.ink, "font-size": 15, "font-weight": 700 }),
        TX(g, px + 96, 200, "", { fill: C.ink, "font-size": 15, "font-weight": 700 }),
        TX(g, px + 188, 200, "", { fill: C.ink, "font-size": 15, "font-weight": 700 })];
      TX(g, px + 30, 150, "probabilities", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      var Tshow = TX(g, 425, 440, "T = 1.0", { fill: C.orange, "font-size": 20, "font-weight": 800 });
      var note = TX(g, 580, 440, "argmax unchanged → accuracy identical", { fill: C.sub, "font-size": 15 });
      return {
        update: function (t) {
          var T = 1 + 1.0 * ph(t, 0.25, 0.85);
          Tshow.textContent = "T = " + T.toFixed(2);
          var mx = Math.max(z[0] / T, z[1] / T, z[2] / T);
          var ex = [Math.exp(z[0] / T - mx), Math.exp(z[1] / T - mx), Math.exp(z[2] / T - mx)];
          var sum = ex[0] + ex[1] + ex[2];
          for (var i = 0; i < 3; i++) {
            var p = ex[i] / sum, h = p * 300;
            pBars[i].setAttribute("height", h.toFixed(1));
            pBars[i].setAttribute("y", (base - h).toFixed(1));
            pLab[i].setAttribute("x", (px + i * 92 + 62 / 2 - pLab[i].textContent.length * 4).toFixed(0));
            pLab[i].setAttribute("y", (base - h - 10).toFixed(1));
            pLab[i].textContent = (p * 100).toFixed(1) + "%";
          }
          note.setAttribute("opacity", ph(t, 0.7, 0.85));
        }
      };
    }
  );

  /* ---- Scene 6: headline — ECE 12.67 → 0.96, accuracy unchanged ---- */
  step(
    "On CIFAR-100 with a ResNet-110 (SD): temperature scaling cuts ECE from 12.67% to 0.96% — better than histogram binning (2.46) or isotonic regression (4.16) — while the test error stays exactly 29.71%.",
    "One parameter, fitted on validation data; the paper reports it as by far the fastest method and often the most effective.",
    function (g) {
      function panel(cx, title, acc, conf, ece, eceCol) {
        var x0 = cx, yBot = 380, W = 300, H = 200, nB = acc.length, bw = W / nB, i;
        TX(g, cx + W / 2 - title.length * 4.6, 130, title, { fill: C.ink, "font-size": 16, "font-weight": 700 });
        axes(g, x0, yBot, x0 + W + 10, yBot);
        S("line", { x1: x0, y1: yBot, x2: x0 + W, y2: yBot - H, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 5" }, g);
        var blue = [], pink = [];
        for (i = 0; i < nB; i++) {
          pink.push(S("rect", { x: x0 + i * bw + 1.5, y: yBot, width: bw - 3, height: 0, fill: C.red, opacity: 0.32 }, g));
          blue.push(S("rect", { x: x0 + i * bw + 1.5, y: yBot, width: bw - 3, height: 0, fill: C.blue, opacity: 0.9 }, g));
        }
        var lab = TX(g, x0 + W / 2 - 52, yBot + 34, "ECE = " + ece, { fill: eceCol, "font-size": 19, "font-weight": 800 });
        return { blue: blue, pink: pink, lab: lab, W: W, H: H, bw: bw, yBot: yBot, x0: x0 };
      }
      var acc = [0.02, 0.19, 0.28, 0.44, 0.47, 0.58, 0.62, 0.84, 0.90];
      var confBad = [0.14, 0.33, 0.43, 0.58, 0.66, 0.74, 0.80, 0.90, 0.97];
      var confGood = [0.03, 0.19, 0.28, 0.44, 0.48, 0.58, 0.62, 0.84, 0.88];
      var L = panel(70, "Uncalibrated", acc, confBad, "12.67%", C.red);
      var R = panel(560, "Temperature scaling", acc, confGood, "0.96%", C.teal);
      ARR(g, 410, 250, 520, 250, C.teal, 5);
      TX(g, 416, 226, "one scalar T", { fill: C.teal, "font-size": 15, "font-weight": 700 });
      var foot = TX(g, 240, 452, "Test error: 29.71% → 29.71% (unchanged)", { fill: C.orange, "font-size": 17, "font-weight": 700 });
      return {
        update: function (t) {
          var i, pL = ph(t, 0.0, 0.35), pR = ph(t, 0.3, 0.75);
          for (i = 0; i < acc.length; i++) {
            var hb = acc[i] * L.H * pL, hc = confBad[i] * L.H * pL;
            L.blue[i].setAttribute("height", hb.toFixed(1));
            L.blue[i].setAttribute("y", (L.yBot - hb).toFixed(1));
            L.pink[i].setAttribute("y", (L.yBot - hc).toFixed(1));
            L.pink[i].setAttribute("height", Math.max(0, hc - hb).toFixed(1));
            var hb2 = acc[i] * R.H * pR, hc2 = confGood[i] * R.H * pR;
            R.blue[i].setAttribute("height", hb2.toFixed(1));
            R.blue[i].setAttribute("y", (R.yBot - hb2).toFixed(1));
            R.pink[i].setAttribute("y", (R.yBot - hc2).toFixed(1));
            R.pink[i].setAttribute("height", Math.max(0, hc2 - hb2).toFixed(1));
          }
          L.lab.setAttribute("opacity", pL);
          R.lab.setAttribute("opacity", pR);
          foot.setAttribute("opacity", ph(t, 0.8, 0.95));
        }
      };
    }
  );

  /* ============ engine ============ */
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
    TX(svg, 40, 54, "On Calibration of Modern Neural Networks", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Guo et al. (ICML 2017): modern networks are badly overconfident — one scalar temperature fixes it.", { "font-size": 17, fill: C.sub });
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
