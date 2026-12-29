/* mdnet-cvpr2015.js — animation for "Learning Multi-Domain Convolutional Neural
   Networks for Visual Tracking" — Nam, Han — CVPR 2015. 6 scenes: task problem ->
   multi-domain architecture -> pretraining + branch collapse -> per-frame loop ->
   hard negative mining + update clocks -> headline results. */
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
  function numDot(g, x, y, r, color, label) {
    S("circle", { cx: x, cy: y, r: r, fill: color }, g);
    TX(g, x, y + 4.5, label, { "font-size": 13, "font-weight": 700, fill: "#0e1217", "text-anchor": "middle" });
  }

  /* ============ Scene 1: the task and why a plain CNN struggles ============ */
  step("Visual tracking: follow one annotated box through a video",
    "Every frame must output the target's bounding box — while it moves, deforms, hides.", function (g) {
    card(g, 45, 126, 420, 306, C.blue);
    TX(g, 60, 150, "THE TASK — ONE BOX PER FRAME", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 1.5 });
    /* three mini frames with the target drifting */
    var fy = 170, fw = 112, fh = 74, fx = [62, 199, 336];
    for (var i = 0; i < 3; i++) {
      S("rect", { x: fx[i], y: fy, width: fw, height: fh, fill: "#101720", stroke: C.line }, g);
      TX(g, fx[i] + fw / 2, fy + fh + 18, i === 0 ? "t−1  (given)" : i === 1 ? "t" : "t+1", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    }
    /* target box drifts right and shrinks a little */
    S("rect", { x: fx[0] + 22, y: fy + 20, width: 34, height: 40, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    S("rect", { x: fx[1] + 40, y: fy + 24, width: 30, height: 36, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    S("rect", { x: fx[2] + 58, y: fy + 27, width: 27, height: 33, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    S("rect", { x: fx[2] + 6, y: fy + 12, width: 26, height: 30, fill: "none", stroke: C.grey, "stroke-width": 1.5, "stroke-dasharray": "3 3" }, g);
    S("rect", { x: fx[2] + 96, y: fy + 40, width: 12, height: 16, fill: "none", stroke: C.grey, "stroke-width": 1.5, "stroke-dasharray": "3 3" }, g);
    arrowHead(fx[0] + fw + 12, fy + fh / 2, "r", C.dim, g);
    arrowHead(fx[1] + fw + 12, fy + fh / 2, "r", C.dim, g);
    TX(g, 450, fy + fh + 44, "grey = decoys to ignore", { "font-size": 11.5, fill: C.dim, "text-anchor": "end" });
    /* candidate cloud under frame t */
    var cx = fx[1] + 55, cy = fy + 42;
    for (var j = 0; j < 14; j++) {
      var a = (j / 14) * Math.PI * 2, rr = 26 + (j % 4) * 9;
      S("rect", { x: cx + Math.cos(a) * rr - 5, y: cy + Math.sin(a) * rr * 0.7 - 5, width: 10, height: 11, fill: "none", stroke: C.orange, "stroke-width": 1, opacity: 0.75 }, g);
    }
    TX(g, 60, 320, "MDNet's answer: sampling-based detection.", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 340, "Score ~256 candidate boxes per frame with one CNN;", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 360, "the top foreground score wins (Eq. 1).", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 392, "But a generic CNN doesn't know THIS target.", { "font-size": 13, "font-weight": 700, fill: C.red });
    TX(g, 60, 412, "It must specialise — fast, during the video.", { "font-size": 12.5, fill: C.sub });
    /* right: the tension */
    card(g, 495, 126, 420, 306, C.orange);
    TX(g, 510, 150, "WHY PRE-2015 TRACKERS STRUGGLED", { "font-size": 11, "font-weight": 700, fill: C.orange, "letter-spacing": 1.5 });
    var rows = [
      [C.teal, "Generic features", "ImageNet classes ≠ one red cup in one video."],
      [C.orange, "Appearance drift", "Pose, light and occlusion change the target's look."],
      [C.blue, "Cost", "256 candidates per frame must be scored, not hand-crafted."],
      [C.purple, "Adaptation", "Model must keep learning while the video runs."]
    ];
    for (var m = 0; m < 4; m++) {
      var ry = 176 + m * 56;
      numDot(g, 522, ry + 4, 10, rows[m][0], String(m + 1));
      TX(g, 542, ry, rows[m][1], { "font-size": 13.5, "font-weight": 700, fill: C.ink });
      TX(g, 542, ry + 19, rows[m][2], { "font-size": 12.5, fill: C.sub });
    }
    strip(g, 462, "MDNet: one CNN that scores candidates AND adapts to the target online.", C.teal);
  });

  /* ============ Scene 2: the multi-domain architecture (Fig. 1) ============ */
  step("One network, K branches: shared trunk + one classifier per video",
    "Figure 1 — shared layers learn tracking-generic features; each domain branch fc6^d learns one video.", function (g) {
    card(g, 45, 126, 500, 310, C.teal);
    TX(g, 60, 150, "SHARED LAYERS (VGG-M INIT)", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.5 });
    /* layer stack, left to right */
    var lx = 62, cy0 = 218, bw = 58, gap = 12;
    var layers = [
      ["input", "3@107×107", 120],
      ["conv1", "96@51×51", 100],
      ["conv2", "256@11×11", 80],
      ["conv3", "512@3×3", 60],
      ["fc4", "512", 48],
      ["fc5", "512", 48]
    ];
    for (var i = 0; i < layers.length; i++) {
      var h = layers[i][2];
      var x = lx + i * (bw + gap);
      var yTop = cy0 - h / 2;
      S("rect", { x: x, y: yTop, width: bw, height: h, fill: "#17323a", stroke: C.teal, rx: 3 }, g);
      TX(g, x + bw / 2, 286, layers[i][0], { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, x + bw / 2, 302, layers[i][1], { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
    }
    TX(g, 60, 330, "conv1–conv3: VGG-M conv parts, ImageNet-init.", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 350, "Input is a 107×107 RGB patch — the whole patch", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 368, "is one 3×3 cell at conv3 (75-px field + 2×16 strides).", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 402, "fc4, fc5: 512 units + ReLU + dropout — shared,", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 420, "trained on every video at once.", { "font-size": 12.5, fill: C.sub });
    /* branches */
    card(g, 575, 126, 340, 310, C.red);
    TX(g, 590, 150, "DOMAIN-SPECIFIC LAYERS", { "font-size": 11, "font-weight": 700, fill: C.red, "letter-spacing": 1.5 });
    var names = ["fc6¹  (video 1)", "fc6²  (video 2)", "⋮", "fc6ᴷ  (video K)"];
    for (var b = 0; b < 4; b++) {
      var by = 170 + b * 62;
      S("rect", { x: 592, y: by, width: 148, height: 34, fill: "#33202b", stroke: C.red, rx: 3 }, g);
      TX(g, 666, by + 22, b === 2 ? "⋮" : names[b], { "font-size": b === 2 ? 16 : 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      /* pos/neg sample chips */
      S("rect", { x: 758, y: by + 4, width: 26, height: 26, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      S("rect", { x: 790, y: by + 8, width: 18, height: 18, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      if (b !== 2) {
        S("path", { d: "M 545 260 C 565 260 565 " + (by + 17) + " 588 " + (by + 17), fill: "none", stroke: C.red, "stroke-width": 2 }, g);
        arrowHead(588, by + 17, "r", C.red, g);
      }
    }
    S("rect", { x: 750, y: 168, width: 66, height: 250, fill: "none", stroke: C.dim, "stroke-dasharray": "4 4", rx: 4 }, g);
    TX(g, 826, 200, "yellow =", { "font-size": 12, "font-weight": 700, fill: C.orange });
    TX(g, 826, 218, "positives", { "font-size": 12, fill: C.orange });
    TX(g, 826, 250, "blue =", { "font-size": 12, "font-weight": 700, fill: C.blue });
    TX(g, 826, 268, "negatives", { "font-size": 12, fill: C.blue });
    TX(g, 826, 300, "per domain", { "font-size": 11, fill: C.dim });
    TX(g, 590, 424, "Each fc6^d: binary foreground/background classifier.", { "font-size": 11.5, fill: C.sub });
    strip(g, 462, "Shared trunk = common structure; branch d = one video's appearance. No averaging them away.", C.orange);
  });
  /* ============ Scene 3: pretraining round-robin, then collapse at test ============ */
  step("Train: one branch per iteration. Test: collapse to one, fine-tune",
    "Section 3.2 + 4 — the branch trick disappears at test time and becomes the online fine-tuning hook.", function (g) {
    card(g, 45, 126, 430, 310, C.blue);
    TX(g, 60, 150, "OFFLINE — ROUND-ROBIN OVER K VIDEOS", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 1.2 });
    /* branch pills row */
    var bx = 68;
    for (var i = 0; i < 5; i++) {
      var on = i === 2;
      S("rect", { x: bx + i * 76, y: 168, width: 62, height: 30, fill: on ? "#173a2f" : "#151c25", stroke: on ? C.teal : C.grey, rx: 4 }, g);
      TX(g, bx + i * 76 + 31, 188, "fc6ⁱ" .replace("ⁱ", ["¹", "²", "³", "⁴", "ᴷ"][i]), { "font-size": 13, "font-weight": 700, fill: on ? C.teal : C.dim, "text-anchor": "middle" });
    }
    TX(g, 218, 214, "iteration k = 203 → branch fc6³ is ON, others skipped", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    /* trunk bar */
    S("rect", { x: 68, y: 236, width: 374, height: 40, fill: "#17323a", stroke: C.teal, rx: 4 }, g);
    TX(g, 255, 261, "shared trunk  (conv1–conv3, fc4, fc5)", { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    S("path", { d: "M 218 198 L 218 232", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    arrowHead(218, 232, "d", C.teal, g);
    var bullets = [
      "Iteration k: minibatch from video (k mod K).",
      "Only branch fc6^(k mod K) receives its gradient.",
      "Trunk sees every domain in turn — round-robin.",
      "100K iterations, momentum 0.9, weight decay 5e−4.",
      "50 positives (IoU≥0.7) + 200 negatives (IoU≤0.5) per frame."
    ];
    for (var j = 0; j < bullets.length; j++) {
      numDot(g, 80, 302 + j * 26, 9, C.blue, String(j + 1));
      TX(g, 98, 307 + j * 26, bullets[j], { "font-size": 12, fill: C.sub });
    }
    /* right: collapse */
    card(g, 505, 126, 410, 310, C.purple);
    TX(g, 520, 150, "TEST TIME — COLLAPSE TO ONE BRANCH", { "font-size": 11, "font-weight": 700, fill: C.purple, "letter-spacing": 1.2 });
    for (var q = 0; q < 4; q++) {
      var qx = 522 + q * 46;
      S("rect", { x: qx, y: 166, width: 38, height: 24, fill: "#151c25", stroke: C.grey, rx: 3 }, g);
      TX(g, qx + 19, 182, ["¹", "²", "⋮", "ᴷ"][q], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("path", { d: "M " + qx + " 166 L " + (qx + 38) + " 190 M " + (qx + 38) + " 166 L " + qx + " 190", stroke: C.red, "stroke-width": 1.5, fill: "none" }, g);
    }
    S("path", { d: "M 710 178 C 730 178 730 210 748 210", fill: "none", stroke: C.purple, "stroke-width": 2.5 }, g);
    arrowHead(748, 210, "r", C.purple, g);
    S("rect", { x: 752, y: 196, width: 140, height: 30, fill: "#2b2136", stroke: C.purple, rx: 4 }, g);
    TX(g, 822, 216, "fc6  (this sequence)", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var tb = [
      "Fine-tune fc4, fc5 + fc6 on the test sequence.",
      "Frame 1: 30 iterations (lr 1e−4 / 1e−3).",
      "Each later update: 10 iterations at 3× those rates.",
      "conv1–conv3 frozen — the generic backbone stays.",
      "First frame also trains a linear box regressor",
      "on conv3 features from 1000 sampled examples."
    ];
    for (var w = 0; w < tb.length; w++) {
      TX(g, 522, 256 + w * 28, tb[w], { "font-size": 12, fill: w < 4 ? C.sub : C.ink });
    }
    strip(g, 462, "The K branches are a training device — at test time they collapse into the online fine-tuner.", C.purple);
  });

  /* ============ Scene 4: the per-frame loop ============ */
  step("Every frame: sample 256 candidates, keep the top score",
    "Section 4.1 + 4.4 — Eq. (1) turns tracking into scoring; the network's own confidence guards the frame.", function (g) {
    card(g, 45, 126, 420, 310, C.orange);
    TX(g, 60, 150, "SAMPLE — N = 256 CANDIDATES", { "font-size": 11, "font-weight": 700, fill: C.orange, "letter-spacing": 1.2 });
    /* previous state box + gaussian cloud */
    var px = 150, py = 250;
    S("ellipse", { cx: px + 90, cy: py, rx: 150, ry: 62, fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 5", opacity: 0.7 }, g);
    S("rect", { x: px - 26, y: py - 30, width: 52, height: 60, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    TX(g, px - 26, py + 48, "x*ₜ₋₁ (mean)", { "font-size": 11.5, fill: C.teal });
    var pts = [[-100, -34], [-62, -18], [-24, -40], [12, -10], [-118, 8], [-28, 22], [44, 30], [92, -24], [128, 6], [-64, 44], [52, 48], [108, -40], [-8, 52], [70, -50]];
    for (var j = 0; j < pts.length; j++) {
      var xx = px + 90 + pts[j][0], yy = py + pts[j][1];
      S("rect", { x: xx - 6, y: yy - 7, width: 12, height: 14, fill: "none", stroke: C.orange, "stroke-width": 1.2 }, g);
    }
    TX(g, 60, 352, "Σ = diag(0.09r², 0.09r², 0.25)", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 60, 374, "r = mean of previous width & height,", { "font-size": 12, fill: C.sub });
    TX(g, 60, 392, "so the cloud scales with target size.", { "font-size": 12, fill: C.sub });
    TX(g, 60, 416, "Scale: each candidate × 1.05^(sᵢ) of initial size", { "font-size": 12, fill: C.sub });
    /* right: score + decide */
    card(g, 495, 126, 420, 310, C.blue);
    TX(g, 510, 150, "SCORE — Eq. (1)", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 1.2 });
    var flow = ["256 boxes", "crop 107×107", "trunk + fc6", "f⁺ scores"];
    for (var i = 0; i < 4; i++) {
      var fx = 510 + i * 102;
      S("rect", { x: fx, y: 166, width: 90, height: 30, fill: "#16222e", stroke: C.blue, rx: 4 }, g);
      TX(g, fx + 45, 186, flow[i], { "font-size": 11.5, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
      if (i < 3) { S("path", { d: "M " + (fx + 90) + " 181 L " + (fx + 100) + " 181", stroke: C.blue, "stroke-width": 2 }, g); arrowHead(fx + 100, 181, "r", C.blue, g); }
    }
    S("rect", { x: 510, y: 214, width: 400, height: 34, fill: "#17323a", stroke: C.teal, rx: 4 }, g);
    TX(g, 710, 236, "x* = argmax f⁺(xⁱ)   — the top score is the new target", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 510, 276, "Is the frame reliable?  Check the winning score itself:", { "font-size": 12.5, fill: C.sub });
    S("rect", { x: 510, y: 290, width: 400, height: 52, fill: "#151c25", stroke: C.teal, rx: 4 }, g);
    TX(g, 524, 311, "f⁺(x*) > 0.5  →  target is foreground:", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 524, 330, "adjust its location with the linear regressor.", { "font-size": 12, fill: C.sub });
    S("rect", { x: 510, y: 352, width: 400, height: 52, fill: "#151c25", stroke: C.red, rx: 4 }, g);
    TX(g, 524, 373, "f⁺(x*) < 0.5  →  classified as BACKGROUND:", { "font-size": 12.5, "font-weight": 700, fill: C.red });
    TX(g, 524, 392, "failure signal — fire the short-term update.", { "font-size": 12, fill: C.sub });
    strip(g, 462, "No extra failure detector: the classifier's own score is the tracker's alarm.", C.red);
  });
  /* ============ Scene 5: hard negative mining + the two update clocks ============ */
  step("Learn from your mistakes: hard negatives + two update clocks",
    "Section 4.2 — the network's own confusers become the training set; failures and the clock decide when.", function (g) {
    card(g, 45, 126, 420, 310, C.blue);
    TX(g, 60, 150, "HARD NEGATIVE MINING (FIG. 2)", { "font-size": 11, "font-weight": 700, fill: C.blue, "letter-spacing": 1.2 });
    /* 1024 negatives cloud -> funnel -> 96 hard + 32 pos */
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 12; c++) {
        var x = 64 + c * 24, y = 170 + r * 22;
        var hard = (r * 12 + c) % 7 === 0;
        S("rect", { x: x, y: y, width: 15, height: 15, fill: hard ? C.red : "none", stroke: hard ? C.red : C.blue, "stroke-width": 1, opacity: hard ? 0.95 : 0.45 }, g);
      }
    }
    TX(g, 208, 278, "1024 negatives  →  keep 96 hardest (highest f⁺)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 70, y: 300, width: 40, height: 40, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    TX(g, 120, 315, "32 positives (IoU ≥ 0.7)", { "font-size": 12.5, fill: C.ink });
    TX(g, 120, 335, "96 hard negatives (top f⁺ scores)", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 372, "Early: negatives are spread out and easy.", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 392, "Later: they crowd around the target —", { "font-size": 12.5, fill: C.sub });
    TX(g, 60, 410, "exactly the confusers worth learning from.", { "font-size": 12.5, fill: C.sub });
    /* right: clocks */
    card(g, 495, 126, 420, 310, C.orange);
    TX(g, 510, 150, "TWO UPDATE CLOCKS", { "font-size": 11, "font-weight": 700, fill: C.orange, "letter-spacing": 1.2 });
    S("rect", { x: 510, y: 164, width: 400, height: 116, fill: "#151c25", stroke: C.red, rx: 4 }, g);
    TX(g, 524, 186, "SHORT-TERM — failure-triggered", { "font-size": 12.5, "font-weight": 700, fill: C.red });
    TX(g, 524, 206, "Fires when f⁺(x*) < 0.5 (target scored as background).", { "font-size": 12, fill: C.sub });
    TX(g, 524, 224, "S⁺ = 50 positives (IoU ≥ 0.7), S⁻ = 200 negatives (IoU ≤ 0.3).", { "font-size": 12, fill: C.sub });
    TX(g, 524, 242, "10 SGD iters at 3× rate; caught within τs = 20 frames.", { "font-size": 12, fill: C.sub });
    TX(g, 524, 264, "Frame 1 bootstraps with S₁⁺ = 500, S₁⁻ = 5000.", { "font-size": 12, "font-weight": 600, fill: C.ink });
    S("rect", { x: 510, y: 292, width: 400, height: 92, fill: "#151c25", stroke: C.teal, rx: 4 }, g);
    TX(g, 524, 314, "LONG-TERM — every 10 frames (t mod 10 = 0)", { "font-size": 12.5, "font-weight": 700, fill: C.teal });
    TX(g, 524, 334, "50 positives collected over the τl = 100-frame window,", { "font-size": 12, fill: C.sub });
    TX(g, 524, 352, "plus 200 fresh short-term negatives (old ones go stale).", { "font-size": 12, fill: C.sub });
    TX(g, 524, 372, "Handles slow drift: lighting, pose, background changes.", { "font-size": 12, fill: C.sub });
    TX(g, 510, 412, "Both update only fc4–fc6; conv1–conv3 stay frozen.", { "font-size": 12, "font-weight": 600, fill: C.ink });
    strip(g, 462, "Hard mining feeds confusers back; the two clocks answer fast failures and slow drift.", C.orange);
  });

  /* ============ Scene 6: headline results ============ */
  step("Results: top of OTB50/100 and VOT2014 — the multi-domain net wins",
    "Precision@20px from Fig. 3; VOT2014 combined scores from Table 1; ablation from Fig. 5.", function (g) {
    card(g, 45, 126, 420, 190, C.teal);
    TX(g, 60, 148, "OTB50 — PRECISION@20PX", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.2 });
    var o50 = [["MDNet", 0.948, C.teal], ["MUSTer", 0.865, C.grey], ["CNN-SVM", 0.852, C.grey], ["KCF", 0.740, C.dim]];
    for (var i = 0; i < 4; i++) {
      var y = 162 + i * 34;
      TX(g, 60, y + 13, o50[i][0], { "font-size": 12, fill: i === 0 ? C.ink : C.sub, "font-weight": i === 0 ? 700 : 400 });
      hbar(g, 148, y, 200, o50[i][1], o50[i][2], o50[i][1].toFixed(3));
    }
    TX(g, 60, 302, "Success AUC: 0.708 (MUSTer 0.641)", { "font-size": 11.5, fill: C.sub });
    card(g, 495, 126, 420, 190, C.teal);
    TX(g, 510, 148, "OTB100 — PRECISION@20PX", { "font-size": 11, "font-weight": 700, fill: C.teal, "letter-spacing": 1.2 });
    var o100 = [["MDNet", 0.909, C.teal], ["CNN-SVM", 0.814, C.grey], ["MEEM", 0.786, C.grey], ["KCF", 0.695, C.dim]];
    for (var j = 0; j < 4; j++) {
      var y2 = 162 + j * 34;
      TX(g, 510, y2 + 13, o100[j][0], { "font-size": 12, fill: j === 0 ? C.ink : C.sub, "font-weight": j === 0 ? 700 : 400 });
      hbar(g, 600, y2, 195, o100[j][1], o100[j][2], o100[j][1].toFixed(3));
    }
    TX(g, 510, 302, "Success AUC: 0.678 (MUSTer 0.575)", { "font-size": 11.5, fill: C.sub });
    card(g, 45, 330, 420, 106, C.purple);
    TX(g, 60, 352, "VOT2014 — RANK 1ST IN BOTH SETTINGS", { "font-size": 11, "font-weight": 700, fill: C.purple, "letter-spacing": 1.2 });
    TX(g, 60, 376, "Baseline: combined 2.29 (2nd best 3.88).", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 396, "Region noise: combined 3.45 (2nd best 3.76).", { "font-size": 12.5, fill: C.ink });
    TX(g, 60, 418, "Accurate AND robust — others trade one for the other.", { "font-size": 11.5, fill: C.sub });
    card(g, 495, 330, 420, 106, C.orange);
    TX(g, 510, 352, "ABLATION (FIG. 5, OTB100 PRECISION)", { "font-size": 11, "font-weight": 700, fill: C.orange, "letter-spacing": 1.2 });
    TX(g, 510, 376, "Full MDNet 0.909  >  no box-regression 0.891", { "font-size": 12.5, fill: C.ink });
    TX(g, 510, 396, "> single-domain SDNet 0.865  >  no hard mining 0.816", { "font-size": 12.5, fill: C.ink });
    TX(g, 510, 418, "Multi-domain pretraining is the biggest ingredient.", { "font-size": 11.5, fill: C.sub });
    strip(g, 462, "0.948 / 0.909 precision, VOT2014 rank 1 — deep tracking's coming-out party.", C.teal);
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
    TX(svg, 40, 54, "MDNet: Multi-Domain Convolutional Networks for Visual Tracking", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Nam, Han — CVPR 2015 — one CNN, one branch per video, fine-tuned online on the test sequence", { "font-size": 17, fill: C.sub });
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