/* FCN — Fully Convolutional Networks for Semantic Segmentation (CVPR 2015, arXiv 1411.4038).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/fcn-cvpr2015.js"></script>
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
  function seg(t, a, b) { return ease((t - a) / (b - a)); }

  /* ---------- palette (dark card, same family as wav2vec2 / DenseNet) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", gold: "#facc15", slate: "#94a3b8"
  };

  function box(parent, x, y, w, h, fill, stroke, rx) {
    return S("rect", {
      x: x, y: y, width: w, height: h, rx: rx == null ? 6 : rx,
      fill: fill, stroke: stroke, "stroke-width": 1.5
    }, parent);
  }
  function arrowLine(parent, x1, y1, x2, y2, color, wdt) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": wdt || 2 }, parent);
    ln.__len = Math.hypot(x2 - x1, y2 - y1);
    return ln;
  }
  function reveal(ln, e) {
    var len = ln.__len || (ln.__len = ln.getTotalLength());
    ln.setAttribute("stroke-dasharray", len);
    ln.setAttribute("stroke-dashoffset", len * (1 - clamp(e, 0, 1)));
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 34, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }
  /* a coarse feature grid: n×n cells */
  function grid(parent, x, y, size, n, cell, fill, stroke) {
    var g = S("g", null, parent), i, j;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      S("rect", {
        x: x + j * cell, y: y + i * cell, width: cell - 1, height: cell - 1,
        fill: fill, stroke: stroke, "stroke-width": 0.5
      }, g);
    }
    return g;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the dense-prediction problem ============ */
  step("Classification nets stamp one label on a whole image; segmentation needs a label at every pixel. " +
       "The fully connected head throws away spatial coordinates, so 2014-era segmenters glued small convnets " +
       "onto patchwise training, superpixels, proposals and random fields.",
    "One label vs one label per pixel · FC head: fixed dims, no where",
    function (g) {
      var i;
      TX(g, 60, 128, "Classification (solved)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      box(g, 60, 146, 120, 88, "#1a2430", C.slate);
      TX(g, 120, 186, "image", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 120, 206, "any 227×227", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var a1 = arrowLine(g, 184, 190, 244, 190, C.teal);
      box(g, 248, 156, 170, 68, "#1a2430", C.blue);
      TX(g, 333, 184, "conv layers", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(g, 333, 204, "feature hierarchy", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var a2 = arrowLine(g, 422, 190, 482, 190, C.orange);
      box(g, 486, 160, 110, 60, "#2a1c22", C.red);
      TX(g, 541, 184, "fc6 / fc7", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(g, 541, 202, "fixed dims", { "font-size": 11, fill: C.red, "text-anchor": "middle" });
      var a3 = arrowLine(g, 600, 190, 660, 190, C.slate);
      box(g, 664, 166, 150, 48, "#1a2430", C.teal);
      TX(g, 739, 190, "\"dog: 0.92\"", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 739, 208, "one label, no location", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var n1 = TX(g, 60, 262, "the fc head discards where things are — a classifier cannot point at pixels", { "font-size": 14, fill: C.red });

      TX(g, 60, 306, "Segmentation in 2014: machinery on top of small convnets", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var chips = ["patchwise training", "superpixels", "region proposals", "random fields", "multi-scale pyramids", "ensembles"];
      var cx = 60, cw;
      for (i = 0; i < chips.length; i++) {
        cw = 16 + chips[i].length * 8.2;
        box(g, cx, 322, cw, 40, "#1a2430", C.slate);
        TX(g, cx + cw / 2, 347, chips[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        cx += cw + 14;
      }
      var ban = box(g, 60, 396, 840, 62, "#14231d", C.teal);
      var b1 = TX(g, 480, 422, "FCN: one end-to-end convnet, whole images in, pixel labels out", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var b2 = TX(g, 480, 444, "no patches, no superpixels, no proposals, no post-processing", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          reveal(a1, seg(t, 0.05, 0.2)); reveal(a2, seg(t, 0.15, 0.3)); reveal(a3, seg(t, 0.25, 0.4));
          n1.setAttribute("opacity", seg(t, 0.42, 0.55));
          var e = seg(t, 0.65, 0.85);
          ban.setAttribute("opacity", e); b1.setAttribute("opacity", e); b2.setAttribute("opacity", e);
        }
      };
    });

  /* ============ scene 2 — convolutionalize the classifier ============ */
  step("The fix is a re-reading, not a new net: fully connected layers are convolutions whose kernel covers the " +
       "whole input. Convolutionalized, the net runs on any-size image and emits a class-score heatmap — and " +
       "overlapping patches are computed once: a 10×10 grid on 500×500 in 22 ms vs ~120 ms naïve (100 × 1.2 ms; paper: >5× faster).",
    "fc → conv with full-input kernels · dense forward 22 ms · dense backward 37 ms",
    function (g) {
      var i;
      box(g, 50, 150, 130, 96, "#1a2430", C.slate);
      TX(g, 115, 190, "image", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 115, 210, "any size", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var a1 = arrowLine(g, 184, 198, 234, 198, C.teal);
      box(g, 238, 156, 180, 84, "#1a2430", C.blue);
      TX(g, 328, 188, "conv1 … conv5", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(g, 328, 208, "(unchanged stem)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var a2 = arrowLine(g, 422, 198, 472, 198, C.orange);
      box(g, 476, 146, 200, 104, "#221f14", C.gold);
      TX(g, 576, 174, "fc6, fc7 → conv", { "font-size": 15, "font-weight": 700, fill: C.gold, "text-anchor": "middle" });
      TX(g, 576, 196, "kernel = whole input region", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 576, 216, "same math, spatial output", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var a3 = arrowLine(g, 680, 198, 730, 198, C.teal);
      grid(g, 734, 152, 0, 6, 16, "#123528", C.teal);
      TX(g, 782, 268, "score map", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var n1 = TX(g, 50, 300, "loss is per-pixel:  ℓ(x;θ) = Σᵢⱼ ℓ′(xᵢⱼ;θ)   → one backward pass trains every pixel at once", { "font-size": 14, fill: C.sub });
      var n2 = TX(g, 50, 324, "whole-image SGD = patchwise SGD with all overlapping receptive fields as the minibatch", { "font-size": 14, fill: C.sub });

      var panL = box(g, 50, 348, 420, 108, "#121a22", C.line);
      var panR = box(g, 494, 348, 416, 108, "#121a22", C.line);
      TX(g, 66, 374, "Amortized timing (AlexNet, Tesla K40c)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 66, 398, "classify 227×227:", { "font-size": 13, fill: C.sub });
      TX(g, 240, 398, "1.2 ms", { "font-size": 13, fill: C.ink });
      TX(g, 66, 418, "10×10 grid on 500×500:", { "font-size": 13, fill: C.sub });
      TX(g, 240, 418, "22 ms  (naïve: 135 ms → >5×)", { "font-size": 13, fill: C.teal });
      TX(g, 66, 438, "backward, same grid:", { "font-size": 13, fill: C.sub });
      TX(g, 240, 438, "37 ms  (single image: 2.4 ms)", { "font-size": 13, fill: C.ink });
      TX(g, 510, 374, "Shift-and-stitch? Rejected.", { "font-size": 14, "font-weight": 700, fill: C.ink });
      TX(g, 510, 398, "f² shifted inputs + interlace = filter rarefaction:", { "font-size": 13, fill: C.sub });
      TX(g, 510, 418, "zero-stuff taps  f′ᵢⱼ = f(i/s, j/s),  else 0", { "font-size": 13, fill: C.orange });
      TX(g, 510, 438, "denser map, but filters stay blind to fine detail", { "font-size": 13, fill: C.red });
      return {
        update: function (t) {
          reveal(a1, seg(t, 0.05, 0.18)); reveal(a2, seg(t, 0.15, 0.3)); reveal(a3, seg(t, 0.28, 0.42));
          n1.setAttribute("opacity", seg(t, 0.42, 0.55));
          n2.setAttribute("opacity", seg(t, 0.48, 0.6));
          var e = seg(t, 0.62, 0.8);
          panL.setAttribute("opacity", e); panR.setAttribute("opacity", e);
        }
      };
    });

  /* ============ scene 3 — deconvolution upsampling ============ */
  step("The coarse map is stride-32 — one cell per 32×32 pixel block. Upsampling by f is convolution with " +
       "fractional input stride 1/f: run a strided convolution backwards. The last layer is fixed bilinear; " +
       "middle layers start bilinear and are learned, so upsampling itself is trained end-to-end.",
    "deconvolution = backwards strided convolution · learnable nonlinear upsampling",
    function (g) {
      var i;
      box(g, 50, 160, 150, 80, "#1a2430", C.blue);
      TX(g, 125, 192, "conv7 map", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(g, 125, 212, "stride 32", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var a1 = arrowLine(g, 204, 200, 268, 200, C.orange);
      box(g, 272, 150, 200, 100, "#221f14", C.gold);
      TX(g, 372, 180, "deconv layer", { "font-size": 15, "font-weight": 700, fill: C.gold, "text-anchor": "middle" });
      TX(g, 372, 202, "output stride f = ×f upsample", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 372, 222, "reverses conv fwd/bwd passes", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var a2 = arrowLine(g, 476, 200, 540, 200, C.teal);
      grid(g, 546, 150, 0, 5, 20, "#123528", C.teal);
      TX(g, 596, 268, "pixel-dense", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 596, 286, "scores", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });

      var notes = [
        ["final deconv: fixed bilinear interpolation — clean coarse→pixel step", C.sub],
        ["intermediate deconvs: init bilinear, then LEARNED → nonlinear upsampling", C.teal],
        ["trained by backprop from the pixelwise loss — no interpolation post-hoc", C.sub],
        ["bilinear interpolation itself: each output from nearest 4 inputs, linear map", C.dim]
      ];
      for (i = 0; i < notes.length; i++) TX(g, 60, 330 + i * 26, "•  " + notes[i][0], { "font-size": 14, fill: notes[i][1] });
      var ban = box(g, 60, 424, 840, 52, "#121a22", C.line);
      var b1 = TX(g, 480, 456, "stride-32 coarse → learnable deconvolution → dense map, all in-network", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          reveal(a1, seg(t, 0.08, 0.25)); reveal(a2, seg(t, 0.3, 0.48));
          var e = seg(t, 0.6, 0.8);
          ban.setAttribute("opacity", e); b1.setAttribute("opacity", e);
        }
      };
    });

  /* ============ scene 4 — skip architecture: what + where ============ */
  step("Deep, coarse layers know WHAT; shallow, fine layers know WHERE. The skip net turns the line topology " +
       "into a DAG: 1×1 convs on pool4 and pool3 add stride-16 and stride-8 predictions, each fused by 2× " +
       "upsampling and summing. New params are zero-initialized, lr drops 100× — mean IU 59.4 → 62.4 → 62.7.",
    "FCN-32s → FCN-16s → FCN-8s · zero-init skips · diminishing returns after stride 8",
    function (g) {
      var i;
      /* three source layers as grids of decreasing coarseness */
      var srcs = [
        { x: 60,  y: 140, n: 3, cell: 26, lab: "conv7 · stride 32 — coarse, semantic", col: C.gold },
        { x: 60,  y: 240, n: 5, cell: 16, lab: "pool4 · stride 16 — finer appearance", col: C.orange },
        { x: 60,  y: 330, n: 8, cell: 10, lab: "pool3 · stride 8 — finest detail",     col: C.teal }
      ];
      for (i = 0; i < srcs.length; i++) {
        var s = srcs[i];
        TX(g, s.x, s.y - 8, s.lab, { "font-size": 13, "font-weight": 700, fill: s.col });
        grid(g, s.x, s.y, 0, s.n, s.cell, "#1a2430", s.col);
      }
      /* 1x1 conv + fusion column */
      var f1 = box(g, 330, 150, 150, 44, "#1a2430", C.gold);
      TX(g, 405, 177, "1×1 conv → 21 cls", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      var f2 = box(g, 330, 250, 150, 44, "#1a2430", C.orange);
      TX(g, 405, 270, "1×1 conv", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, 405, 286, "+ 2×↑(conv7 pred), sum", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var f3 = box(g, 330, 340, 150, 44, "#1a2430", C.teal);
      TX(g, 405, 360, "1×1 conv", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      TX(g, 405, 376, "+ 2×↑(pool4 fusion), sum", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      var arrows = [], cols = [C.gold, C.orange, C.teal];
      for (i = 0; i < 3; i++) arrows.push(arrowLine(g, 148, srcs[i].y + srcs[i].n * srcs[i].cell / 2, 326, [172, 272, 362][i], cols[i]));
      /* fuse to output */
      var a4 = arrowLine(g, 484, 272, 560, 230, C.orange);
      var a5 = arrowLine(g, 484, 362, 560, 240, C.teal);
      var a6 = arrowLine(g, 484, 172, 560, 220, C.gold);
      box(g, 564, 190, 170, 70, "#123528", C.teal);
      TX(g, 649, 218, "FCN-8s output", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 649, 240, "stride 8 → deconv → pixels", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      /* result boxes */
      var res = [
        { x: 770, y: 150, lab: "FCN-32s", v: "59.4", c: C.gold },
        { x: 770, y: 240, lab: "FCN-16s", v: "62.4", c: C.orange },
        { x: 770, y: 330, lab: "FCN-8s",  v: "62.7", c: C.teal }
      ];
      var resBoxes = [];
      for (i = 0; i < res.length; i++) {
        var r = res[i];
        resBoxes.push(box(g, r.x, r.y, 140, 64, "#121a22", r.c));
        TX(g, r.x + 70, r.y + 24, r.lab + " mean IU", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
        TX(g, r.x + 70, r.y + 52, r.v, { "font-size": 24, "font-weight": 800, fill: r.c, "text-anchor": "middle" });
      }
      var n1 = TX(g, 60, 452, "zero-init skip params + lr÷100 ⇒ training starts from the coarse net's predictions · pool4-only or lr-only fails", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          for (i = 0; i < 3; i++) reveal(arrows[i], seg(t, 0.08 + i * 0.1, 0.2 + i * 0.1));
          reveal(a6, seg(t, 0.38, 0.5)); reveal(a4, seg(t, 0.44, 0.56)); reveal(a5, seg(t, 0.5, 0.62));
          for (i = 0; i < 3; i++) resBoxes[i].setAttribute("opacity", seg(t, 0.6 + i * 0.07, 0.72 + i * 0.07));
          n1.setAttribute("opacity", seg(t, 0.8, 0.92));
        }
      };
    });

  /* ============ scene 5 — the fine-tuning recipe ============ */
  step("The recipe: decapitate a classification net, convolutionalize, append a 1×1 conv with 21 channels plus " +
       "a deconvolution, then fine-tune from ImageNet weights on whole VOC images — per-pixel logistic loss, " +
       "SGD momentum 0.9, batch 20, three days on one Tesla K40c. No scratch training, no class balancing, no augmentation.",
    "fine-tune everything · 3 days K40c · worst adapted net ≈ 75% of SOTA",
    function (g) {
      var i;
      var nets = [
        { lab: "AlexNet", iu: "39.8", lr: "10⁻³", t: "50 ms", p: "57M" },
        { lab: "VGG16",   iu: "56.0", lr: "10⁻⁴", t: "210 ms", p: "134M" },
        { lab: "GoogLeNet", iu: "42.5", lr: "5⁻⁵", t: "59 ms", p: "6M" }
      ];
      TX(g, 60, 132, "Three pretrained classifiers, adapted (Table 1, VOC 2011 val)", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var heads = ["mean IU", "learning rate", "forward", "params"];
      for (i = 0; i < heads.length; i++) TX(g, 330 + i * 150, 158, heads[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var rows = [];
      for (i = 0; i < 3; i++) {
        var y = 170 + i * 46;
        rows.push(box(g, 60, y, 840, 40, i === 1 ? "#16231d" : "#121a22", i === 1 ? C.teal : C.line));
        TX(g, 76, y + 26, nets[i].lab, { "font-size": 15, "font-weight": 700, fill: C.ink });
        TX(g, 330, y + 26, nets[i].iu, { "font-size": 15, fill: i === 1 ? C.teal : C.sub, "text-anchor": "middle" });
        TX(g, 480, y + 26, nets[i].lr, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        TX(g, 630, y + 26, nets[i].t, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        TX(g, 780, y + 26, nets[i].p, { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }
      var steps = [
        "decapitate: drop the final classifier layer",
        "convolutionalize: fc6/fc7 → whole-input convolutions",
        "append 1×1 conv (21 cls + bg) + deconv layers",
        "fine-tune ALL layers, per-pixel logistic loss",
        "SGD mom 0.9 · batch 20 · ≥175 epochs · wd 5×10⁻⁴ or 2×10⁻⁴",
        "3 days one K40c for 32s · ~1 day each for 16s/8s"
      ];
      for (i = 0; i < steps.length; i++) {
        TX(g, 76, 340 + i * 24, (i + 1) + ".  " + steps[i], { "font-size": 14, fill: i === 5 ? C.gold : C.sub });
      }
      var ban = box(g, 600, 330, 300, 130, "#121a22", C.line);
      var b1 = TX(g, 616, 356, "Why it transfers", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var b2 = TX(g, 616, 380, "even worst net (AlexNet) ≈ 75% of SOTA", { "font-size": 13, fill: C.teal });
      var b3 = TX(g, 616, 402, "last-layer-only fine-tune: 70% of full", { "font-size": 13, fill: C.sub });
      var b4 = TX(g, 616, 424, "class balancing unnecessary (~3/4 bg)", { "font-size": 13, fill: C.sub });
      var b5 = TX(g, 616, 446, "mirroring + ±32px jitter: no gain", { "font-size": 13, fill: C.sub });
      return {
        update: function (t) {
          for (i = 0; i < 3; i++) rows[i].setAttribute("opacity", seg(t, 0.05 + i * 0.08, 0.17 + i * 0.08));
          var e = seg(t, 0.55, 0.75);
          ban.setAttribute("opacity", e); b1.setAttribute("opacity", e);
          b2.setAttribute("opacity", seg(t, 0.6, 0.72)); b3.setAttribute("opacity", seg(t, 0.66, 0.78));
          b4.setAttribute("opacity", seg(t, 0.72, 0.84)); b5.setAttribute("opacity", seg(t, 0.78, 0.9));
        }
      };
    });

  /* ============ scene 6 — headline numbers ============ */
  step("Headline: FCN-8s takes PASCAL VOC 2012 test mean IU from 51.6 (SDS) to 62.2 — a 20% relative jump — " +
       "at ~175 ms per image, 286× faster overall. Same net tops NYUDv2 and SIFT Flow, and seeds a decade " +
       "of pixel-level decoders.",
    "VOC 2012 test · FCN-8s vs SDS · one forward pass, no machinery",
    function (g) {
      var i;
      /* before/after bars for VOC 2012 test mean IU */
      TX(g, 80, 140, "PASCAL VOC 2012 test — mean IU", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var bars = [
        { lab: "R-CNN (2011 test)", v: 47.9, y: 164, c: C.slate, w: 0 },
        { lab: "SDS (prev. SOTA)", v: 51.6, y: 208, c: C.slate, w: 1 },
        { lab: "FCN-8s (this paper)", v: 62.2, y: 252, c: C.gold, w: 2 }
      ];
      var rects = [], scale = 9.2, x0 = 300;
      for (i = 0; i < bars.length; i++) {
        TX(g, 80, bars[i].y + 24, bars[i].lab, { "font-size": 14, fill: C.sub });
        var rc = S("rect", { x: x0, y: bars[i].y, width: 0, height: 30, rx: 4, fill: bars[i].c, opacity: 0.85 }, g);
        rects.push(rc);
        TX(g, x0 + bars[i].v * scale + 12, bars[i].y + 22, bars[i].v.toFixed(1), { "font-size": 16, "font-weight": 700, fill: bars[i].c });
      }
      var n20 = TX(g, 80, 320, "+20% relative mean IU over the state of the art — and ~175 ms vs ~50 s (286× overall)", { "font-size": 15, fill: C.teal });
      var nA = TX(g, 80, 348, "Appendix A: stride-32 simulation caps mean IU at 86.1 — the metric flatters coarse maps; detail lives in Figure 4.", { "font-size": 13, fill: C.dim });
      var counters = makeCounters(g, [
        { x: 130, c: C.gold,   label: "VOC2012 test mean IU" },
        { x: 330, c: C.teal,   label: "relative IU gain" },
        { x: 530, c: C.blue,   label: "faster (overall)" },
        { x: 730, c: C.purple, label: "Semantic Scholar citations" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < bars.length; i++) {
            var e = seg(t, 0.05 + i * 0.12, 0.2 + i * 0.12);
            rects[i].setAttribute("width", bars[i].v * scale * e);
          }
          n20.setAttribute("opacity", seg(t, 0.45, 0.6));
          nA.setAttribute("opacity", seg(t, 0.55, 0.7));
          counters.hide(seg(t, 0.62, 0.72));
          var e2 = seg(t, 0.65, 0.95);
          counters.set([
            (62.2 * e2).toFixed(1),
            "+" + Math.round(20 * e2) + "%",
            Math.round(286 * e2) + "×",
            Math.round(44373 * e2).toLocaleString("en-US")
          ]);
        }
      };
    });

  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "FCN: classification nets become pixel-level segmenters", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Conv head + deconv upsampling + skip fusion + whole-image fine-tuning.",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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