/* DPT (ICCV 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/dpt-iccv2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, g);
    return ln;
  }
  function box(g, x, y, w, h, str, color, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
    return r;
  }

  /* fade-in helper: reveal children grouped by phase */
  function fade(items, t) {
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var e = ease((t - it.at) / 0.25);
      if (e < 0) e = 0;
      it.els.forEach(function (n) { n.setAttribute("opacity", e); });
      if (it.on) it.on(e);
    }
  }

  /* ---------- step 1: the CNN downsampling bottleneck ---------- */
  step("Why not just use a CNN backbone? Dense predictors like U-Nets and RefineNets stack conv stages that downsample - by Stage 4 a 384px image is a 6x6 grid of coarse cells, and fine structure (thin poles, small objects, sharp depth edges) is gone forever.",
    "Every stride-2 convolution trades spatial detail for receptive field.",
    function (g) {
      panel(g, 40, 100, 880, 380, "CNN backbone: context grows, detail dies");
      var cx = [130, 330, 530, 750], wh = [[110, 84], [86, 65], [62, 47], [40, 30]], labs = ["Stage 1 - HW", "Stage 2 - HW/4", "Stage 3 - HW/16", "Stage 4 - HW/64"];
      var rects = [], txts = [], items = [];
      for (var i = 0; i < 4; i++) {
        var w = wh[i][0], h = wh[i][1];
        var r = S("rect", { x: cx[i] - w / 2, y: 230 - h / 2, width: w, height: h, rx: 6, fill: "#16202b", stroke: i === 0 ? C.teal : C.blue, "stroke-width": 2 }, g);
        var tx = TX(g, cx[i], 230 + h / 2 + 28, labs[i], { "font-size": 13, "text-anchor": "middle" });
        rects.push(r); txts.push(tx);
        items.push({ at: i * 0.14, els: [r, tx] });
      }
      for (var j = 0; j < 3; j++) {
        var x1 = cx[j] + wh[j][0] / 2 + 8, x2 = cx[j + 1] - wh[j + 1][0] / 2 - 8;
        var a = arrow(g, x1, 230, x2, 230, C.dim);
        var lt = TX(g, (x1 + x2) / 2, 212, "conv + stride 2", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        items.push({ at: 0.14 + j * 0.14, els: [a, lt] });
      }
      var note = TX(g, 480, 380, "A 384x384 input becomes a 6x6 grid: 4096x fewer positions by Stage 4", { "font-size": 17, "text-anchor": "middle", fill: C.red });
      var note2 = TX(g, 480, 412, "Dense prediction needs fine detail back - so decoders spend years un-downsampling", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      items.push({ at: 0.6, els: [note] }, { at: 0.75, els: [note2] });
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 2: ViT keeps one resolution everywhere ---------- */
  step("The fix: a Vision Transformer. The image is cut into 16x16 patches - 576 tokens for a 384px input - and the token grid NEVER shrinks. Every layer attends to every other token, so a token at layer 12 still sees patch-level detail through global attention.",
    "Constant resolution + global receptive field, for free.",
    function (g) {
      panel(g, 40, 100, 430, 380, "384x384 input, patch 16x16");
      var cells = [], gx = 85, gy = 150;
      for (var r = 0; r < 6; r++) for (var c = 0; c < 6; c++) {
        cells.push(S("rect", { x: gx + c * 55, y: gy + r * 50, width: 47, height: 42, rx: 4, fill: "#1b2836", stroke: C.blue, "stroke-width": 1.2 }, g));
      }
      var gt = TX(g, 255, 470, "24 x 24 = 576 tokens - same grid in every layer", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var items = [{ at: 0, els: cells }, { at: 0.2, els: [gt] }];
      panel(g, 500, 100, 420, 380, "ViT encoder: resolution never changes");
      var lay = [], ly = 160;
      for (var l = 0; l < 4; l++) {
        lay.push(box(g, 540, ly + l * 62, 200, 44, "Transformer block " + (l === 3 ? "x12" : ""), C.blue, 14));
        if (l < 3) {
          var ln = S("line", { x1: 640, y1: ly + l * 62 + 44, x2: 640, y2: ly + (l + 1) * 62, stroke: C.dim, "stroke-width": 2 }, g);
          lay.push(ln);
        }
      }
      var att = [];
      var pts = [[560, 180], [720, 180], [560, 400], [720, 400]];
      for (var p1 = 0; p1 < 2; p1++) for (var p2 = p1 + 1; p2 < 4; p2++) {
        att.push(S("line", { x1: pts[p1][0], y1: pts[p1][1], x2: pts[p2][0], y2: pts[p2][1], stroke: C.orange, "stroke-width": 1.4, "stroke-dasharray": "4 4", opacity: 0 }, g));
      }
      var at = TX(g, 745, 300, "global self-attention:", { "font-size": 14, fill: C.orange });
      var at2 = TX(g, 745, 322, "any token sees any token", { "font-size": 14, fill: C.orange });
      items.push({ at: 0.3, els: lay }, { at: 0.5, els: [at, at2] }, { at: 0.65, els: att });
      return { update: function (t) { fade(items, t); } };
    });
  /* ---------- step 3: Reassemble = Read, Concatenate, Resample ---------- */
  step("Reassemble is the bridge from tokens back to images. READ: a 1x1 conv turns each tapped layer's tokens into a D-channel feature map. CONCATENATE: stack the maps from four tapped layers along channels. RESAMPLE: transpose and reshape into an image-like tensor - done at four scales (1/4, 1/8, 1/16, 1/32) so the decoder has a real feature pyramid.",
    "Read - Concatenate - Resample: three cheap ops, one image-like pyramid.",
    function (g) {
      panel(g, 40, 100, 880, 380, "Reassemble: tokens -> multi-scale feature maps");
      var taps = ["L3", "L6", "L9", "L12"], sq = [], items = [];
      for (var i = 0; i < 4; i++) {
        var s = S("rect", { x: 90, y: 140 + i * 68, width: 46, height: 46, rx: 5, fill: "#1b2836", stroke: C.teal, "stroke-width": 1.6 }, g);
        var st = TX(g, 113, 132 + i * 68, "tap " + taps[i], { "font-size": 12, "text-anchor": "middle", fill: C.dim });
        sq.push(s); items.push({ at: i * 0.08, els: [s, st] });
        var a = arrow(g, 142, 163 + i * 68, 235, 260, C.dim);
        items.push({ at: 0.1 + i * 0.08, els: [a] });
      }
      var rd = box(g, 235, 230, 150, 60, "READ 1x1 conv", C.blue, 15);
      var rd2 = TX(g, 310, 310, "tokens -> D channels", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      items.push({ at: 0.42, els: [rd, rd2] });
      var a2 = arrow(g, 385, 260, 450, 260, C.dim);
      var cn = box(g, 450, 230, 150, 60, "CONCATENATE", C.purple, 15);
      var cn2 = TX(g, 525, 310, "4 maps -> 4D channels", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      items.push({ at: 0.55, els: [a2, cn, cn2] });
      var sc = [[4, 74], [8, 56], [16, 38], [32, 24]], ys = [150, 235, 320, 405], outs = [];
      for (var k = 0; k < 4; k++) {
        var a3 = arrow(g, 600, 260, 660, ys[k] + 18, C.dim);
        var rs = box(g, 660, ys[k], 90, 36, "Resample 1/" + sc[k][0], C.teal, 13);
        var w = sc[k][1];
        var om = S("rect", { x: 800 - w / 2, y: ys[k] + 18 - w / 2, width: w, height: w, rx: 4, fill: "#123c31", stroke: C.teal, "stroke-width": 1.4 }, g);
        var ol = TX(g, 845, ys[k] + 24, "1/" + sc[k][0], { "font-size": 12, fill: C.dim });
        outs.push([a3, rs, om, ol]);
        items.push({ at: 0.68 + k * 0.07, els: outs[k] });
      }
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 4: RefineNet-style fusion at half resolution ---------- */
  step("The pyramid alone is not enough - each scale is still blind to the others. A RefineNet-style fusion stack fixes that: starting from the coarsest map, each cell adds the skip connection from its own scale, convolves, and upsamples by 2x. Four cells later, every pixel mixes information from every layer, at half resolution.",
    "Fuse coarse-to-fine, upsample x2 per cell, end at 1/2 resolution.",
    function (g) {
      panel(g, 40, 100, 880, 380, "Fusion: RefineNet cells rebuild context scale by scale");
      var xs = [110, 290, 470, 650, 830], labs = ["1/32", "1/16", "1/8", "1/4", "1/2 fused"], cells = [], items = [];
      for (var i = 0; i < 5; i++) {
        var b = box(g, xs[i] - 62, 180, 124, 54, labs[i], i === 4 ? C.teal : C.blue, 15);
        cells.push(b);
        items.push({ at: i * 0.1, els: [b] });
        if (i < 4) {
          var a = arrow(g, xs[i] + 62, 207, xs[i + 1] - 66, 207, C.dim);
          var lt = TX(g, (xs[i] + xs[i + 1]) / 2, 196, "conv + x2", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
          items.push({ at: i * 0.1 + 0.05, els: [a, lt] });
        }
        var sk = S("line", { x1: xs[i], y1: 320, x2: xs[i], y2: 240, stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "5 4" }, g);
        var sl = TX(g, xs[i], 345, "skip " + labs[i], { "font-size": 12, "text-anchor": "middle", fill: C.orange });
        items.push({ at: 0.45 + i * 0.07, els: [sk, sl] });
      }
      var op = arrow(g, 830, 234, 830, 300, C.teal);
      var ob = box(g, 690, 300, 280, 54, "3 convs -> full-resolution map", C.teal, 15);
      var nt = TX(g, 380, 420, "Each cell: upsample( previous ) + skip, then 3x3 convs - residual, RefineNet-style", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      items.push({ at: 0.8, els: [op, ob] }, { at: 0.88, els: [nt] });
      return { update: function (t) { fade(items, t); } };
    });
  /* ---------- step 5: task heads ---------- */
  step("One backbone, two very different heads. Depth: three conv layers regress a non-negative INVERSE depth map - no batch norm, so the sign is meaningful (large value = near). Segmentation: dropout then a conv produces per-pixel class logits, with a 0.2-weight auxiliary head during training. Nothing else about the network changes.",
    "Depth head: 3 convs -> inverse depth. Seg head: dropout + conv -> logits.",
    function (g) {
      panel(g, 40, 100, 430, 380, "Depth head (MiDaS-style)", C.teal);
      var d1 = box(g, 90, 150, 130, 46, "fused feats", C.blue, 14);
      var d2 = box(g, 250, 150, 160, 46, "3 conv layers", C.blue, 14);
      var da = arrow(g, 220, 173, 250, 173, C.dim);
      var d3 = box(g, 130, 235, 240, 46, "inverse depth, no BN", C.teal, 14);
      var da2 = arrow(g, 250, 196, 250, 235, C.dim);
      var ramp = [], ry = 310, cols = ["#08121f", "#123055", "#1d5d8c", "#2e93a8", "#63c2a8", "#b9e6b0", "#f4e9a0", "#ffffff"];
      for (var i = 0; i < 8; i++) {
        ramp.push(S("rect", { x: 130 + i * 30, y: ry, width: 30, height: 26, fill: cols[i], stroke: C.line }, g));
      }
      var rl = TX(g, 250, ry + 48, "near = bright   far = dark", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var nt = TX(g, 250, 420, "non-negative: big value = close object", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var it1 = [{ at: 0, els: [d1, d2, da] }, { at: 0.15, els: [d3, da2] }, { at: 0.35, els: ramp }, { at: 0.45, els: [rl, nt] }];
      panel(g, 500, 100, 420, 380, "Segmentation head", C.purple);
      var s1 = box(g, 550, 150, 130, 46, "fused feats", C.blue, 14);
      var s2 = box(g, 710, 150, 170, 46, "dropout 0.1 + conv", C.purple, 14);
      var sa = arrow(g, 680, 173, 710, 173, C.dim);
      var s3 = box(g, 590, 235, 240, 46, "per-pixel class logits", C.purple, 14);
      var sa2 = arrow(g, 710, 196, 710, 235, C.dim);
      var seg = [], scol = [C.red, C.blue, C.teal, C.orange];
      for (var j = 0; j < 4; j++) {
        seg.push(S("rect", { x: 590 + j * 60, y: 310, width: 60, height: 26, fill: scol[j], opacity: 0.85, stroke: C.line }, g));
      }
      var sl = TX(g, 710, 360, "class maps: road / sky / car / ...", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var aux = TX(g, 710, 420, "aux head (weight 0.2) only while training", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      var it2 = [{ at: 0.55, els: [s1, s2, sa] }, { at: 0.7, els: [s3, sa2] }, { at: 0.82, els: seg }, { at: 0.9, els: [sl, aux] }];
      var items = it1.concat(it2);
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 6: zero-shot depth transfer vs MiDaS ---------- */
  step("The headline result. DPT trains ONLY on mixed data (MIX 6, ~1.4M images) - never on the test dataset - then transfers zero-shot. On KITTI its delta>1.25 accuracy error drops 64.6% against MiDaS, on ETH3D AbsRel drops 31.2%, on DIW WHDR 13.2%. One ViT backbone, pre-trained once, beats a specialist ensemble everywhere at once.",
    "Table 1: error reduction of DPT-Large vs MiDaS, zero-shot transfer.",
    function (g) {
      panel(g, 40, 100, 880, 380, "Zero-shot depth: DPT-Large vs MiDaS (error reduction)");
      var rows = [["DIW WHDR", 13.2, C.blue], ["ETH3D AbsRel", 31.2, C.blue], ["KITTI delta>1.25", 64.6, C.teal], ["average over all 6 sets", 28, C.purple]];
      var items = [], bx = 340, scale = 7.4;
      for (var i = 0; i < 4; i++) {
        var y = 170 + i * 62;
        var lb = TX(g, 320, y + 22, rows[i][0], { "font-size": 15, "text-anchor": "end", fill: C.ink });
        var bg = S("rect", { x: bx, y: y, width: 500, height: 32, rx: 6, fill: "#10161d", stroke: C.line }, g);
        var w = rows[i][1] * scale;
        var bar = S("rect", { x: bx, y: y, width: 0, height: 32, rx: 6, fill: rows[i][2] }, g);
        var vt = TX(g, bx + w + 12, y + 22, "-" + rows[i][1] + "%", { "font-size": 15, "font-weight": 700, fill: rows[i][2] });
        (function (bar, w, at) {
          items.push({ at: at, els: [lb, bg], on: function () {} });
          items.push({ at: at + 0.06, els: [vt], on: function (e) { bar.setAttribute("width", w * e); } });
        })(bar, w, i * 0.16);
      }
      var note = TX(g, 480, 445, "trained on MIX 6 only - no ETH3D, KITTI, NYU or TUM training images", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      items.push({ at: 0.75, els: [note] });
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 7: resolution robustness vs CNNs ---------- */
  step("The last surprise: ViTs do not care what resolution you feed them. Push the input from 256px to 640px and ResNet-50 degrades 21.4% (its positional priors break); the ViT Hybrid backbone degrades only 7.5%. Dense prediction at high resolution - the regime depth and segmentation actually need - is where transformers win outright.",
    "Figure 4: relative error increase from 256px baseline as input grows.",
    function (g) {
      panel(g, 40, 100, 880, 380, "Push the resolution: ViT barely blinks");
      var X0 = 140, X1 = 700, Y0 = 420, Y1 = 170, mx = 25;
      function px(i) { return X0 + (X1 - X0) * i / 4; }
      function py(v) { return Y0 - (Y0 - Y1) * v / mx; }
      var ax = S("line", { x1: X0, y1: Y0, x2: X1 + 30, y2: Y0, stroke: C.dim, "stroke-width": 1.6 }, g);
      var ay = S("line", { x1: X0, y1: Y0, x2: X0, y2: Y1 - 10, stroke: C.dim, "stroke-width": 1.6 }, g);
      var xt = [], xlab = ["256", "320", "384", "512", "640"];
      for (var i = 0; i < 5; i++) {
        xt.push(TX(g, px(i), Y0 + 24, xlab[i], { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
      }
      var yl = TX(g, 60, 300, "error vs 256px (%)", { "font-size": 12, fill: C.dim, transform: "rotate(-90 60 300)" });
      var defs = S("defs", null, g);
      function series(vals, color, name, dy) {
        var pts = [], path = "M ";
        for (var i = 0; i < vals.length; i++) {
          pts.push(S("circle", { cx: px(i), cy: py(vals[i]), r: 4.5, fill: color }, g));
          path += (i ? "L " : "") + px(i) + " " + py(vals[i]) + (i < vals.length - 1 ? " " : "");
        }
        var clip = S("clipPath", { id: "clip7" + color.slice(1) }, defs);
        var cr = S("rect", { x: X0 - 8, y: Y1 - 20, width: 0, height: Y0 - Y1 + 40 }, clip);
        var pg = S("g", { "clip-path": "url(#clip7" + color.slice(1) + ")" }, g);
        S("path", { d: path, fill: "none", stroke: color, "stroke-width": 2.4 }, pg);
        var lg = TX(g, X1 - 210, 210 + dy, name, { "font-size": 14, "font-weight": 700, fill: color });
        return { pts: pts, cr: cr, lg: lg };
      }
      var s1 = series([0, 4, 9, 15, 21.4], C.red, "ResNet-50: +21.4%", 0);
      var s2 = series([0, 1.5, 3.2, 5.4, 7.5], C.teal, "ViT-Hybrid: +7.5%", 22);
      var items = [{ at: 0, els: [ax, ay, yl].concat(xt) }];
      [s1, s2].forEach(function (s, k) {
        items.push({ at: 0.15 + k * 0.25, els: s.pts, on: function () {} });
        items.push({ at: 0.2 + k * 0.25, els: [s.lg], on: function (e) { s.cr.setAttribute("width", (X1 - X0 + 40) * e); } });
      });
      var nt = TX(g, 420, 462, "high-res inference - the dense-prediction regime - is exactly where CNNs break", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      items.push({ at: 0.75, els: [nt] });
      return { update: function (t) { fade(items, t); } };
    });
  /* ---------- mount ---------- */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();

    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.padding = "14px 14px 10px";
    root.style.fontFamily = "'Inter','Segoe UI',system-ui,sans-serif";

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, null);
    root.appendChild(svg);

    TX(svg, 40, 54, "DPT: vision transformers for dense prediction", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ViT backbone + Reassemble pyramid + RefineNet fusion: one model for depth and segmentation, robust at any resolution", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var stage = S("g", {}, svg);
    var scenes = STEPS.map(function (s) {
      var g = S("g", { display: "none" }, stage);
      var api = s.build(g, svg) || { update: function () {} };
      return { g: g, api: api, caption: s.caption, footer: s.footer };
    });

    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    root.appendChild(bar);
    function btn(label, color) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "min-height:44px;padding:0 18px;border-radius:10px;border:1px solid " + color +
        ";background:transparent;color:" + color + ";font-size:15px;font-weight:600;cursor:pointer;";
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "#3b82f6");
    var bPlay = btn("Pause", "#2dd4bf");
    var bNext = btn("Next ▶", "#3b82f6");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;font-size:14px;color:" + C.sub + ";line-height:1.45;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:13px;color:" + C.dim + ";white-space:nowrap;";
    bar.appendChild(indTx);

    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(location.search).get("step");
    if (q) { idx = clamp(parseInt(q, 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      capTx.textContent = scenes[idx].caption;
      footerTx.textContent = scenes[idx].footer;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = 0; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = 0; render(); };
    bPlay.onclick = function () { playing = !playing; last = 0; render(); };

    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.removeChild(root); el._pwaDestroy = null; };
    el.appendChild(root);
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();