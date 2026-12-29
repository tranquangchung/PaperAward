/* cpc-vision-icml2020 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/deepsvdd-icml2018.js.
 * Usage: <script src="assets/anim/cpc-vision-icml2020.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - the label-scarcity gap (Figure 1) ============ */
  step("Step 1 - Cut ImageNet supervision to 1% of the labels and a fully supervised ResNet-200 falls off a cliff: 23.1% Top-1, 44.1% Top-5 (red, Figure 1). Pre-train on ALL unlabeled images with Contrastive Predictive Coding first, then train only the classifier on the same 1% (blue): 78.3% Top-5. The horizontal arrows say the same thing in reverse — CPC matches fully supervised accuracy with 5x, then 2x, fewer labels. Labels are the bottleneck; the question is what to do with the unlabeled 99%.",
    "1% of labels: pixels 44.1 vs CPC 78.3 Top-5 — the gap this paper attacks",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      var xs = [100, 155, 210, 265, 320, 375, 430];
      var pct = [1, 2, 5, 10, 20, 50, 100];
      var redV = [44.1, 59.9, 75.2, 83.9, 89.4, 93.1, 95.2];
      var bluV = [78.3, 83.9, 88.8, 91.2, 93.3, 95.6, 96.5];
      function py(v) { return 420 - (v - 40) / 60 * 280; }
      /* axes */
      a.push(S("line", { x1: 80, y1: 420, x2: 80, y2: 120, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: 80, y1: 420, x2: 470, y2: 420, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 40, 116, "Top-5 %", { "font-size": 12, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 452, 438, "% labels", { "font-size": 12, fill: C.dim, opacity: 0 }));
      var tv = [40, 60, 80, 100];
      for (i = 0; i < tv.length; i++) a.push(TX(g, 72, py(tv[i]) + 4, String(tv[i]), { "font-size": 11, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      for (i = 0; i < pct.length; i++) a.push(TX(g, xs[i], 436, String(pct[i]), { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* curves */
      for (i = 0; i < 6; i++) {
        a.push(S("line", { x1: xs[i], y1: py(redV[i]), x2: xs[i + 1], y2: py(redV[i + 1]), stroke: C.red, "stroke-width": 2.5, opacity: 0 }, g));
        a.push(S("line", { x1: xs[i], y1: py(bluV[i]), x2: xs[i + 1], y2: py(bluV[i + 1]), stroke: C.blue, "stroke-width": 2.5, opacity: 0 }, g));
      }
      for (i = 0; i < 7; i++) {
        a.push(S("circle", { cx: xs[i], cy: py(redV[i]), r: 4, fill: C.red, opacity: 0 }, g));
        a.push(S("circle", { cx: xs[i], cy: py(bluV[i]), r: 4, fill: C.blue, opacity: 0 }, g));
      }
      /* equivalence arrows */
      arrow(110, py(44.1) - 6, 300, py(44.1) - 6, C.red, g);
      a.push(TX(g, 150, py(44.1) - 14, "5x fewer labels", { "font-size": 12.5, fill: C.red, "font-weight": 700, opacity: 0 }));
      arrow(110, py(78.3) - 6, 250, py(78.3) - 6, C.blue, g);
      a.push(TX(g, 130, py(78.3) - 14, "2x fewer labels", { "font-size": 12.5, fill: C.blue, "font-weight": 700, opacity: 0 }));
      /* right card */
      a.push(S("rect", { x: 520, y: 120, width: 390, height: 250, rx: 10, fill: "rgba(45,212,167,0.04)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 545, 152, "at 1% of ImageNet labels", { "font-size": 14.5, "font-weight": 800, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 545, 188, "supervised ResNet-200 (pixels):", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 545, 210, "23.1 Top-1 / 44.1 Top-5", { "font-size": 15, "font-weight": 700, fill: C.red, opacity: 0 }));
      a.push(TX(g, 545, 246, "CPC pre-trained + ResNet-33:", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 545, 268, "52.7 Top-1 / 78.3 Top-5", { "font-size": 15, "font-weight": 700, fill: C.blue, opacity: 0 }));
      a.push(TX(g, 545, 306, "same labels, same classifier capacity —", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 545, 324, "the difference is what the encoder saw", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 545, 352, "before any label was used.", { "font-size": 13, fill: C.dim, opacity: 0 }));
      makeCounters(g, [
        { x: 620, c: C.red, label: "supervised Top-5 @ 1%" },
        { x: 810, c: C.blue, label: "CPC Top-5 @ 1%" }
      ]).set(["44.1", "78.3"]);
      return { update: makeFader(a) };
    });

  /* ============ scene 2 - stage 1a: patches in, feature field out ============ */
  step("Step 2 - Stage one starts by chopping every image into a 6x6 grid of overlapping 80x80-pixel patches (resize to 300x300, random 260x260 crop, stride 36x36). A patched ResNet-161 — a ResNet-101 whose third residual stack is doubled to 46 blocks with 4096-dim maps — encodes each patch INDEPENDENTLY and terminates in mean-pooling, giving one 4096-dimensional vector per patch. The whole image becomes a 6x6 field of feature vectors. Pre-training runs on the full unlabeled ImageNet ILSVRC-2012 train set: 100% images, 0% labels.",
    "image -> 6x6 patch grid -> one 4096-d vector per patch (0% labels)",
    function (g) {
      var a = [], arrow = arrowFn(a), i, j;
      /* image */
      a.push(S("rect", { x: 60, y: 170, width: 130, height: 130, rx: 6, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 125, 230, "image x", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 125, 250, "300x300 -> crop 260x260", { "font-size": 10.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 125, 330, "overlapping patches", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 125, 346, "80x80 px, stride 36", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      arrow(200, 235, 268, 235, C.sub, g);
      /* patch grid */
      for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) {
        a.push(S("rect", { x: 280 + j * 24, y: 150 + i * 24, width: 22, height: 22, rx: 2, fill: "rgba(90,167,240,0.22)", stroke: C.blue, "stroke-width": 0.8, opacity: 0 }, g));
      }
      a.push(TX(g, 352, 316, "6x6 grid", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      arrow(440, 235, 508, 235, C.sub, g);
      /* encoder */
      a.push(S("rect", { x: 516, y: 180, width: 150, height: 110, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 591, 216, "patched", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 591, 234, "ResNet-161", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 591, 256, "+ mean-pool", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 591, 316, "encodes each patch alone —", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 591, 332, "no patch talks to another", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      arrow(676, 235, 744, 235, C.sub, g);
      /* feature field: 6x6 small vector glyphs */
      for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) {
        a.push(S("line", { x1: 760 + j * 28, y1: 158 + i * 24, x2: 780 + j * 28, y2: 150 + i * 24, stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g));
        a.push(S("circle", { cx: 780 + j * 28, cy: 150 + i * 24, r: 2.5, fill: C.teal, opacity: 0 }, g));
      }
      a.push(TX(g, 838, 316, "z_i,j  (4096-d)", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 838, 332, "a field of vectors", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 240, y: 380, width: 480, height: 40, rx: 8, fill: "rgba(245,166,35,0.06)", stroke: C.orange, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 480, 405, "pre-training signal: 100% unlabeled images, 0% labels", { "font-size": 13.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 3 - masked context and the prediction task ============ */
  step("Step 3 - A masked convolutional network (a pixel-CNN) g_phi reads the field of vectors. Its masks are built so that each context vector c_i,j sees ONLY feature vectors above it (rows u <= i): 'above' is the past, 'below' is the future. From each context the network must predict the feature vector k levels below with a purely LINEAR map, z_hat = W_k c — no nonlinear head, so all predictive power must live in the representation itself. In v2 the prediction runs in four directions (up, down, left, right); adding bottom-up predictions alone was worth +2%.",
    "context sees only what is above; a linear head predicts below",
    function (g) {
      var a = [], arrow = arrowFn(a), i, j;
      /* left: 6x6 grid of vectors, visibility mask */
      var GX = 90, GY = 140, GS = 30;
      for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) {
        var fill, stroke;
        if (i < 3) { fill = "rgba(90,167,240,0.25)"; stroke = C.blue; }
        else if (i === 3) { fill = "rgba(244,88,122,0.30)"; stroke = C.red; }
        else { fill = "rgba(61,73,86,0.25)"; stroke = C.grey; }
        a.push(S("rect", { x: GX + j * GS, y: GY + i * GS, width: GS - 4, height: GS - 4, rx: 3, fill: fill, stroke: stroke, "stroke-width": 1, opacity: 0 }, g));
      }
      a.push(TX(g, GX + 3 * GS + 13, GY + 3 * GS + 21, "c", { "font-size": 14, "font-weight": 800, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, GX + 3 * GS + 13, GY + 46 + 3 * GS - 6, "?", { "font-size": 16, "font-weight": 800, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 180, 356, "blue: visible ('past', above)", { "font-size": 12, fill: C.blue, opacity: 0 }));
      a.push(TX(g, 180, 374, "red: context c_i,j   |   grey: future, hidden", { "font-size": 12, fill: C.sub, opacity: 0 }));
      /* masked conv arrows into c */
      arrow(GX + 2 * GS + 11, GY + 2 * GS + 8, GX + 3 * GS + 6, GY + 3 * GS - 2, C.red, g);
      arrow(GX + 3 * GS + 11, GY + 2 * GS + 8, GX + 3 * GS + 13, GY + 3 * GS - 2, C.red, g);
      /* right: the two equations */
      a.push(S("rect", { x: 500, y: 130, width: 400, height: 84, rx: 8, fill: "rgba(244,88,122,0.05)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 520, 160, "c_i,j = g_phi( { z_u,v : u <= i } )", { "font-size": 15, "font-weight": 700, fill: C.red, opacity: 0 }));
      a.push(TX(g, 520, 188, "masked conv: receptive field only ABOVE", { "font-size": 12, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 500, y: 234, width: 400, height: 84, rx: 8, fill: "rgba(90,167,240,0.05)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 520, 264, "z_hat_i+k,j = W_k · c_i,j", { "font-size": 15, "font-weight": 700, fill: C.blue, opacity: 0 }));
      a.push(TX(g, 520, 292, "purely LINEAR predictor — one matrix per offset k", { "font-size": 12, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 520, 348, "if the context is good, a line can read the future", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 520, 366, "out of it; extra nonlinearity would cheat.", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 240, y: 400, width: 480, height: 40, rx: 8, fill: "rgba(245,166,35,0.06)", stroke: C.orange, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 480, 425, "v2: predict in 4 directions — bottom-up alone: +2%", { "font-size": 13.5, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 4 - InfoNCE: win the lineup or learn nothing ============ */
  step("Step 4 - Quality is judged by contrast, not regression. A softmax must give the TRUE target feature z_i+k,j a higher dot-product score with the prediction z_hat than all sampled negatives z_l — drawn from other locations in the image AND other images in the mini-batch — and this cross-entropy, summed over locations and offsets, is L_CPC (InfoNCE). Why not mean squared error? A constant encoder makes every prediction error identical and small: MSE is minimized by learning nothing. In the lineup, a constant vector cannot beat the real feature, so the encoder must capture genuine structure. InfoNCE also lower-bounds the mutual information between context and target.",
    "InfoNCE: the true future must beat a lineup of negatives — collapse can't win",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      /* left: prediction + candidates */
      a.push(S("circle", { cx: 150, cy: 170, r: 10, fill: C.blue, opacity: 0 }, g));
      a.push(TX(g, 170, 176, "z_hat  (prediction from context)", { "font-size": 13, fill: C.blue, opacity: 0 }));
      a.push(S("circle", { cx: 150, cy: 240, r: 10, fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 170, 246, "z  true target (k levels below)", { "font-size": 13, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 120, 300, "negatives z_l:", { "font-size": 13, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 5; i++) {
        a.push(S("circle", { cx: 130 + i * 42, cy: 330, r: 8, fill: C.red, "fill-opacity": 0.8, opacity: 0 }, g));
      }
      a.push(TX(g, 90, 366, "other locations in the image + other images in the batch", { "font-size": 11.5, fill: C.dim, opacity: 0 }));
      arrow(150, 186, 150, 224, C.sub, g);
      a.push(TX(g, 162, 210, "score = dot", { "font-size": 11, fill: C.dim, opacity: 0 }));
      /* middle: softmax bars */
      var bx = 430, by = 330, bw = 34;
      var vals = [0.62, 0.07, 0.05, 0.08, 0.04, 0.06];
      a.push(S("line", { x1: bx - 20, y1: by, x2: bx + 250, y2: by, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      for (i = 0; i < 6; i++) {
        var hgt = vals[i] * 220;
        a.push(S("rect", { x: bx + i * (bw + 12), y: by - hgt, width: bw, height: hgt, rx: 3, fill: i === 0 ? C.teal : C.red, "fill-opacity": 0.85, opacity: 0 }, g));
      }
      a.push(TX(g, bx + 14, by + 22, "target", { "font-size": 11.5, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, bx + 150, by + 22, "negatives", { "font-size": 11.5, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, bx + 100, 116, "softmax must crown the true feature", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 430, 398, "L_CPC = -log p(target | z_hat, {z_l})", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 }));
      /* right: why not MSE */
      a.push(S("rect", { x: 720, y: 140, width: 190, height: 130, rx: 8, fill: "rgba(244,88,122,0.05)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 735, 166, "MSE regression:", { "font-size": 12.5, "font-weight": 700, fill: C.red, opacity: 0 }));
      a.push(TX(g, 735, 188, "constant map = small", { "font-size": 11.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 735, 204, "error everywhere ->", { "font-size": 11.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 735, 220, "learns nothing", { "font-size": 11.5, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 720, y: 290, width: 190, height: 130, rx: 8, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 735, 316, "InfoNCE:", { "font-size": 12.5, "font-weight": 700, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 735, 338, "constant vector", { "font-size": 11.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 735, 354, "can't win the lineup", { "font-size": 11.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 735, 378, "+ lower bound on", { "font-size": 11.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 735, 394, "mutual information", { "font-size": 11.5, fill: C.dim, opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 5 - throw away the heads, keep the encoder ============ */
  step("Step 5 - After pre-training the predictor W_k and the context net g_phi are thrown away. What remains — the patched encoder — is frozen or lightly tuned and judged three ways. Linear evaluation (Table 1): freeze the encoder on a big ResNet-161, train ONLY a linear classifier on ImageNet, no fine-tuning at all: 71.5% Top-1 / 90.1% Top-5, ahead of CMC (68.4/88.2), MoCo (68.6) and BigBiGAN (61.3/81.9) with 305M parameters. Data-efficient training (Table 2): swap in the cheap EfficientNet-style ResNet-33 and use 1-100% of labels with fine-tuning at a small learning rate plus early stopping. Transfer (Table 4): plug the frozen encoder into a Faster-RCNN detector on Pascal VOC with only 5011 images: 76.6 mAP beats 74.7 for fully supervised pre-training.",
    "three ways to spend the encoder: linear eval, data-efficient, transfer",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      /* encoder box */
      a.push(S("rect", { x: 60, y: 150, width: 220, height: 90, rx: 10, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 170, 186, "CPC encoder", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 170, 208, "patched ResNet-161", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 170, 226, "kept", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* discarded boxes */
      a.push(S("rect", { x: 90, y: 270, width: 160, height: 34, rx: 6, fill: "none", stroke: C.grey, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0 }, g));
      a.push(TX(g, 170, 292, "g_phi context net", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("line", { x1: 95, y1: 272, x2: 245, y2: 302, stroke: C.red, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(S("line", { x1: 245, y1: 272, x2: 95, y2: 302, stroke: C.red, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(S("rect", { x: 90, y: 316, width: 160, height: 34, rx: 6, fill: "none", stroke: C.grey, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0 }, g));
      a.push(TX(g, 170, 338, "predictors W_1..W_12", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("line", { x1: 95, y1: 318, x2: 245, y2: 348, stroke: C.red, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(S("line", { x1: 245, y1: 318, x2: 95, y2: 348, stroke: C.red, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 170, 378, "heads discarded", { "font-size": 12, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      /* three cards */
      var cx = [340, 550, 760];
      var titles = ["linear eval", "data-efficient", "transfer"];
      var tcol = [C.blue, C.orange, C.purple];
      var l1 = ["frozen encoder", "ResNet-33 backbone", "Faster-RCNN on VOC"];
      var l2 = ["ONLY linear head", "1-100% of labels", "5011 images only"];
      var l3 = ["71.5 Top-1", "78.3 Top-5 @ 1%", "76.6 mAP"];
      var l4 = ["90.1 Top-5", "small LR + early stop", "supervised: 74.7"];
      for (i = 0; i < 3; i++) {
        a.push(S("rect", { x: cx[i], y: 130, width: 180, height: 210, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: tcol[i], "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, cx[i] + 90, 160, titles[i], { "font-size": 14.5, "font-weight": 800, fill: tcol[i], "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, cx[i] + 16, 194, l1[i], { "font-size": 12, fill: C.sub, opacity: 0 }));
        a.push(TX(g, cx[i] + 16, 214, l2[i], { "font-size": 12, fill: C.sub, opacity: 0 }));
        a.push(TX(g, cx[i] + 90, 258, l3[i], { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, cx[i] + 90, 282, l4[i], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, cx[i] + 90, 316, ["Table 1", "Table 2", "Table 4"][i], { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("rect", { x: 340, y: 380, width: 600, height: 44, rx: 8, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 640, 407, "one pre-trained encoder, three very different budgets — all win", { "font-size": 13.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      return { update: makeFader(a) };
    });

  /* ============ scene 6 - headline results ============ */
  step("Step 6 - The headline numbers. Linear evaluation on ImageNet: 71.5% Top-1 — up from 48.7% for CPC v1, and above every contrastive baseline of the time (CMC 68.4, MoCo 68.6, AMDIM 68.1, BigBiGAN 61.3). Data efficiency: 78.3% Top-5 at just 1% of labels, versus 44.1% for the supervised pixel baseline. Detection transfer: 76.6 mAP on VOC from 5011 images beats 74.7 for fully supervised pre-training. The recipe that got there: v2 changes — bigger encoder (+5), LayerNorm (+2, batch statistics leak label information), 4-direction prediction (+2.5), 80x80 patches (+2), color-dropping (+3), augmentation (+4.5).",
    "71.5 linear Top-1 · 78.3 Top-5 @1% · 76.6 VOC mAP — self-supervised wins",
    function (g) {
      var a = [], arrow = arrowFn(a), i;
      var rows = [
        ["ImageNet linear eval (Top-1)", "48.7", "71.5", "Table 1"],
        ["Top-5 @ 1% of labels", "44.1", "78.3", "Table 2"],
        ["VOC detection (mAP)", "74.7", "76.6", "Table 4"]
      ];
      a.push(TX(g, 60, 130, "before / after — pixels or old CPC on the left, CPC v2 on the right", { "font-size": 13, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 3; i++) {
        var y = 160 + i * 52;
        a.push(S("rect", { x: 60, y: y, width: 520, height: 42, rx: 8, fill: "rgba(39,49,61,0.35)", stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
        a.push(TX(g, 76, y + 27, rows[i][0], { "font-size": 13.5, fill: C.ink, opacity: 0 }));
        a.push(TX(g, 340, y + 27, rows[i][1], { "font-size": 14.5, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 }));
        arrow(370, y + 21, 430, y + 21, C.sub, g);
        a.push(TX(g, 470, y + 27, rows[i][2], { "font-size": 15.5, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, 572, y + 27, rows[i][3], { "font-size": 10.5, fill: C.dim, opacity: 0 }));
      }
      /* v2 recipe list */
      a.push(S("rect", { x: 620, y: 130, width: 290, height: 200, rx: 10, fill: "rgba(192,132,252,0.04)", stroke: C.purple, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 640, 158, "what the v2 fixes added", { "font-size": 13.5, "font-weight": 800, fill: C.purple, opacity: 0 }));
      var fixes = [["bigger encoder (R161+R33)", "+5"], ["LayerNorm not BatchNorm", "+2"], ["4-direction prediction", "+2.5"], ["80x80 patches", "+2"], ["color-dropping aug", "+3"], ["stronger augmentation", "+4.5"]];
      for (i = 0; i < fixes.length; i++) {
        a.push(TX(g, 640, 186 + i * 24, fixes[i][0], { "font-size": 12, fill: C.sub, opacity: 0 }));
        a.push(TX(g, 890, 186 + i * 24, fixes[i][1], { "font-size": 12, "font-weight": 700, fill: C.purple, "text-anchor": "end", opacity: 0 }));
      }
      makeCounters(g, [
        { x: 200, c: C.teal, label: "linear Top-1 (ImageNet)" },
        { x: 480, c: C.blue, label: "Top-5 @ 1% labels" },
        { x: 760, c: C.purple, label: "mAP (VOC transfer)" }
      ]).set(["71.5", "78.3", "76.6"]);
      return { update: makeFader(a) };
    });

  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Data-Efficient Recognition with Contrastive Predictive Coding", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hénaff, Srinivas, De Fauw, Razavi, Doersch, Eslami, van den Oord · ICML 2020", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();