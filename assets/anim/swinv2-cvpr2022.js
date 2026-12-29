/* Swin Transformer V2 (CVPR 2022) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/swinv2-cvpr2022.js"></script>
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

  /* ---------- step 1: the signal-propagation explosion ---------- */
  step("Why V1 could not scale: with pre-norm, activation variance grows block after block - at Huge size the deepest layers carry up to 10^4 times the variance of the shallowest, and SwinV1-H diverges mid-training (dashed red). Moving LayerNorm onto the residual branch (res-post-norm, orange) keeps the curves flat - the precondition for training 3B parameters.",
    "Fig 2-3: pre-norm explodes with depth; post-norm stays flat, so SwinV2-H/G train stably",
    function (g) {
      panel(g, 60, 104, 840, 376, "Average feature variance across depth (log scale)");
      var gl = [], lab = ["1E+08", "1E+06", "1E+04", "1E+02", "1E+00", "1E-02"];
      for (var i = 0; i < 6; i++) {
        var y = 168 + i * 50;
        S("line", { x1: 150, y1: y, x2: 880, y2: y, stroke: C.line, "stroke-width": 1 }, g);
        gl.push(TX(g, 96, y + 5, lab[i], { "font-size": 13, fill: C.dim }));
      }
      TX(g, 515, 470, "Block ID", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var vt = TX(g, 78, 320, "Feature variance", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      vt.setAttribute("transform", "rotate(-90 78 320)");

      function xf(b) { return 150 + (b - 2) * (730 / 22); }
      function yf(v) { return 430 - (Math.log(v) / Math.LN10 + 2) / 10 * 262; }
      var pre = [], post = [], b;
      var pv = [0.08, 0.2, 0.6, 1.5, 4, 10, 30, 80, 250, 700, 2e3, 6e3, 1.8e4, 5e4, 1.5e5, 4e5, 1.2e6, 3e6];
      for (b = 0; b < pv.length; b++) pre.push(xf(2 + b) + "," + yf(pv[b]));
      var ov = [0.5, 0.45, 0.55, 0.5, 0.6, 0.52, 0.55, 0.5, 0.58, 0.53, 0.5, 0.57, 0.52, 0.5, 0.55, 0.6, 0.5, 0.55, 0.58, 0.52, 0.55, 0.5];
      for (b = 0; b < ov.length; b++) post.push(xf(2 + b) + "," + yf(ov[b]));
      var pPre = S("polyline", { points: "", fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
      var pPost = S("polyline", { points: "", fill: "none", stroke: C.orange, "stroke-width": 3 }, g);
      var crash = S("g", {}, g);
      TX(crash, xf(20) + 6, yf(3e6) - 12, "* crashed @ 40 epochs", { "font-size": 14, fill: C.red, "font-weight": 700 });
      S("line", { x1: xf(19.4), y1: yf(1.2e6), x2: xf(20.4), y2: yf(9e6), stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, crash);
      var lg = S("g", {}, g);
      S("line", { x1: 620, y1: 150, x2: 656, y2: 150, stroke: C.blue, "stroke-width": 3 }, lg);
      TX(lg, 664, 155, "H-Pre (SSL, V1)", { "font-size": 14, fill: C.sub });
      S("line", { x1: 620, y1: 176, x2: 656, y2: 176, stroke: C.orange, "stroke-width": 3 }, lg);
      TX(lg, 664, 181, "H-Post (V2)", { "font-size": 14, fill: C.sub });
      var items = [
        { at: 0.05, els: [pPost], on: function (e) { pPost.setAttribute("points", post.slice(0, Math.max(2, Math.ceil(e * post.length))).join(" ")); } },
        { at: 0.3, els: [pPre], on: function (e) { pPre.setAttribute("points", pre.slice(0, Math.max(2, Math.ceil(e * pre.length))).join(" ")); } },
        { at: 0.75, els: [crash] },
        { at: 0.5, els: [lg] }
      ];
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 2: V1 block vs V2 block ---------- */
  step("The three surgical changes, side by side. V1 (left) normalizes before every sub-layer and uses dot-product attention with a learned bias table. V2 (right) normalizes the residual branch output instead (res-post-norm), scores attention with a temperature-scaled cosine, and generates the position bias from a meta-network on log-compressed coordinates. An extra main-branch norm every 6 blocks stabilizes H/G.",
    "Fig 1: same hierarchical skeleton - three adaptations unlock capacity and resolution",
    function (g) {
      panel(g, 60, 104, 400, 336, "Swin V1 block (pre-norm)");
      panel(g, 500, 104, 400, 336, "Swin V2 block (res-post-norm)");
      var lboxes = ["x  (input)", "LayerNorm", "Window-MSA: dot product + table bias", "add  (+)", "LayerNorm", "MLP", "add  (+)", "x'  (output)"];
      var lcols = [C.dim, C.blue, C.blue, C.teal, C.blue, C.blue, C.teal, C.dim];
      var left = [];
      for (var i = 0; i < lboxes.length; i++) {
        var y = 148 + i * 36;
        left.push(box(g, 130, y, 260, 28, lboxes[i], lcols[i], 13));
        if (i > 0) arrow(g, 260, y - 8, 260, y, C.dim);
      }
      var rboxes = [
        { y: 150, h: 28, s: "x  (input)", c: C.dim },
        { y: 190, h: 62, s: "f(x): scaled-cosine attention + MLP (internal norms)", c: C.blue },
        { y: 264, h: 28, s: "LayerNorm on the branch output", c: C.orange },
        { y: 304, h: 28, s: "add  (+)   [extra LN every 6 blocks: H/G]", c: C.teal },
        { y: 344, h: 28, s: "x'  (output)", c: C.dim }
      ];
      var right = [];
      for (var j = 0; j < rboxes.length; j++) {
        right.push(box(g, 560, rboxes[j].y, 280, rboxes[j].h, rboxes[j].s, rboxes[j].c, j === 1 ? 12 : 13));
        if (j > 0 && j < 4) arrow(g, 700, rboxes[j].y - 12, 700, rboxes[j].y, C.dim);
      }
      arrow(g, 560, 164, 540, 164, C.dim);
      arrow(g, 540, 164, 540, 318, C.dim);
      arrow(g, 540, 318, 558, 318, C.dim);
      TX(g, 534, 250, "skip", { "font-size": 12, fill: C.dim, "text-anchor": "middle", transform: "rotate(-90 534 250)" });
      var chips = ["1  pre-norm  ->  res-post-norm", "2  dot product  ->  scaled cosine", "3  table bias  ->  log-CPB"];
      var chipEls = [];
      for (var k = 0; k < 3; k++) {
        var cg = S("g", {}, g);
        box(cg, 80 + k * 280, 452, 260, 30, chips[k], C.purple, 13);
        chipEls.push(cg);
      }
      var items = [];
      for (var m = 0; m < left.length; m++) items.push({ at: 0.04 + m * 0.045, els: [left[m]] });
      for (var n = 0; n < right.length; n++) items.push({ at: 0.4 + n * 0.06, els: [right[n]] });
      items.push({ at: 0.72, els: chipEls });
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 3: scaled cosine attention ---------- */
  step("The second fix bounds the attention logits. Raw dot products can grow without limit in a deep network, so a few token pairs hijack the softmax and attention maps degenerate (left). Cosine similarity is trapped in [-1, 1]; a learnable temperature tau (kept above 0.01, private per head and layer) rescales it into a usable range, keeping maps diffuse and training stable (right).",
    "Sim(q,k) = cos(q,k)/tau + B  -  ablation: +0.1 to +0.3 top-1 at every model size",
    function (g) {
      panel(g, 60, 104, 400, 340, "V1: dot-product logits (unbounded)");
      panel(g, 500, 104, 400, 340, "V2: cosine / tau + bias (bounded)");
      var cell = 42, lx = 120, ly = 176, rx = 560, ry = 176;
      var leftCells = [], rightCells = [];
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
        var hot = (r === 1 && c === 2);
        leftCells.push(S("rect", { x: lx + c * cell, y: ly + r * cell, width: cell - 3, height: cell - 3, rx: 4, fill: hot ? C.red : "#1b2530", stroke: C.line, opacity: hot ? 1 : 0.9 }, g));
        var v = 0.22 + 0.1 * ((r * 4 + c) % 4);
        rightCells.push(S("rect", { x: rx + c * cell, y: ry + r * cell, width: cell - 3, height: cell - 3, rx: 4, fill: C.teal, opacity: v }, g));
      }
      TX(g, 260, 380, "One pair dominates the softmax", { "font-size": 15, fill: C.red, "text-anchor": "middle" });
      TX(g, 700, 380, "Diffuse, bounded maps", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(g, 260, 412, "Sim = q·k / sqrt(d) + B", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 700, 412, "Sim = cos(q,k) / tau + B", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var note = S("g", {}, g);
      TX(note, 480, 470, "tau: learnable, > 0.01, not shared across heads or layers", { "font-size": 15, fill: C.purple, "text-anchor": "middle" });
      var items = [
        { at: 0.05, els: leftCells },
        { at: 0.3, els: [leftCells[6]] },
        { at: 0.5, els: rightCells },
        { at: 0.75, els: [note] }
      ];
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 4: bias table vs log-CPB transfer ---------- */
  step("The third fix makes one pre-trained model serve any window size. A parameterized bias is a lookup table covering only the offsets seen in training (+/-7 for an 8x8 window); at 24x24 half of the table is untrained and bicubic interpolation invents values - accuracy collapses from 81.7 to 68.7 (left). Log-CPB queries a 2-layer MLP at log-compressed coordinates, so the needed range barely stretches: extrapolation drops from 1.14x to 0.33x and zero-shot W24 accuracy is 79.1 (right).",
    "Fig 4 + Table 1: smooth meta-network bias survives 8x8 -> 24x24; tables do not",
    function (g) {
      panel(g, 60, 104, 400, 340, "Parameterized table (V1)");
      panel(g, 500, 104, 400, 340, "Log-CPB meta-network (V2)");
      var big = S("rect", { x: 130, y: 168, width: 200, height: 200, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "7 5" }, g);
      var small = S("rect", { x: 185, y: 223, width: 90, height: 90, fill: "#12352c", stroke: C.teal, "stroke-width": 2 }, g);
      var ltx1 = TX(g, 230, 400, "trained: 8x8 window (offsets +/-7)", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var ltx2 = TX(g, 230, 424, "needed at W24: +/-23 -> untrained area", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
      var lnum = TX(g, 230, 470, "zero-shot W24@768:  68.7   (-13.0)", { "font-size": 16, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      var pts = [];
      for (var c = -40; c <= 40; c++) {
        var cc = c / 10;
        pts.push((710 + cc * 40) + "," + (268 - 46 * Math.sin(cc * 1.15) * Math.exp(-Math.abs(cc) * 0.08)));
      }
      var curve = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      var brT = S("g", {}, g);
      S("line", { x1: 710 - 2.08 * 40, y1: 330, x2: 710 + 2.08 * 40, y2: 330, stroke: C.blue, "stroke-width": 3 }, brT);
      TX(brT, 710, 352, "trained range: +/- ln(1+7) ~ +/-2.08", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
      var brR = S("g", {}, g);
      S("line", { x1: 710 - 3.18 * 40, y1: 190, x2: 710 - 2.08 * 40, y2: 190, stroke: C.orange, "stroke-width": 3 }, brR);
      S("line", { x1: 710 + 2.08 * 40, y1: 190, x2: 710 + 3.18 * 40, y2: 190, stroke: C.orange, "stroke-width": 3 }, brR);
      TX(brR, 710, 176, "W24 needs +/- ln(1+23) ~ +/-3.18: smooth", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
      var rnum = TX(g, 700, 470, "zero-shot W24@768:  79.1   (-2.6)", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var items = [
        { at: 0.05, els: [big, small, ltx1] },
        { at: 0.3, els: [ltx2] },
        { at: 0.45, els: [lnum] },
        { at: 0.55, els: [curve], on: function (e) { curve.setAttribute("points", pts.slice(0, Math.max(2, Math.ceil(e * pts.length))).join(" ")); } },
        { at: 0.75, els: [brT] },
        { at: 0.85, els: [brR, rnum] }
      ];
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 5: engineering the 3B Giant ---------- */
  step("Capacity growth is exponential - from Tiny's 28M to Giant's 3.0B parameters - and no single GPU holds the optimizer states. Three pieces of engineering make it fit: ZeRO-1 shards optimizer state across GPUs, activation checkpointing recomputes instead of storing intermediates (about 30% slower), and attention stages run sequentially to cut peak memory. Training ran for under 500 TPUv3-core-day-equivalents of effort on the Giant.",
    "T 28M / S 50M / B 88M / L 197M / H 658M / G 3.0B - ZeRO + checkpointing + sequential attention",
    function (g) {
      panel(g, 60, 104, 840, 376, "Model sizes and the memory engineering behind 3.0B");
      var names = ["T", "S", "B", "L", "H", "G"];
      var vals = [28e6, 50e6, 88e6, 197e6, 658e6, 3.0e9];
      var labs = ["28M", "50M", "88M", "197M", "658M", "3.0B"];
      var bars = [];
      for (var i = 0; i < 6; i++) {
        var y = 152 + i * 40;
        TX(g, 110, y + 18, names[i], { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
        S("rect", { x: 130, y: y, width: 480, height: 24, rx: 5, fill: "#10161d", stroke: C.line }, g);
        var len = 480 * Math.sqrt(vals[i] / 3.0e9);
        var col = i === 5 ? C.teal : (i === 4 ? C.purple : C.blue);
        bars.push({ el: S("rect", { x: 130, y: y, width: 0, height: 24, rx: 5, fill: col }, g), len: len, lab: labs[i], ly: y });
      }
      var chips = ["ZeRO-1: optimizer states sharded across GPUs", "Activation checkpointing: ~30% slower, big memory win", "Sequential attention stages: lower peak memory"];
      var chipEls = [];
      for (var k = 0; k < 3; k++) {
        var cg = S("g", {}, g);
        box(cg, 80 + k * 280, 418, 260, 40, chips[k], C.orange, 12);
        chipEls.push(cg);
      }
      var items = [];
      for (var m = 0; m < bars.length; m++) {
        (function (bb, at) {
          items.push({ at: at, els: [bb.el], on: function (e) { bb.el.setAttribute("width", e * bb.len); } });
        })(bars[m], 0.05 + m * 0.07);
      }
      var labels = [];
      for (var n = 0; n < bars.length; n++) {
        labels.push(TX(g, 622, bars[n].ly + 18, bars[n].lab, { "font-size": 14, fill: C.ink }));
      }
      items.push({ at: 0.55, els: labels });
      items.push({ at: 0.75, els: chipEls });
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 6: the pre-training recipe ---------- */
  step("The Giant needs no Google-scale corpus. Pre-training runs two short phases on an extended ImageNet-22k of 70M images: 20 epochs of SimMIM self-supervised masked-image modeling at 192px, then 30 epochs of supervised classification - under 500 TPUv3-core-days for the 3.0B model. Rivals like ViT-G leaned on JFT-3B's ~164 billion images; SwinV2-G matches them with roughly 2,300x less data.",
    "SimMIM 20 ep -> supervised 30 ep @ 192px on 70M images; B/L start from IN-22K-14M",
    function (g) {
      panel(g, 60, 104, 840, 376, "Pre-training: 70M images vs JFT-3B's 164B");
      var stages = ["ImageNet-22K-ext\n70M images", "SimMIM SSL\n20 epochs @ 192px", "Supervised\n30 epochs @ 192px", "SwinV2-G\n3.0B params"];
      var stEls = [];
      for (var i = 0; i < 4; i++) {
        var x = 80 + i * 208;
        var bg = S("g", {}, g);
        box(bg, x, 148, 180, 58, "", i === 3 ? C.teal : C.blue, 13);
        var parts = stages[i].split("\n");
        TX(bg, x + 90, 172, parts[0], { "font-size": 14, fill: i === 3 ? C.teal : C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(bg, x + 90, 194, parts[1], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        stEls.push(bg);
        if (i < 3) arrow(g, x + 182, 177, x + 206, 177, C.dim);
      }
      var rows = [
        { s: "ViT-G (JFT-3B)", v: "~164B images", w: 620, c: C.orange },
        { s: "SwinV2-G", v: "70M images", w: 3, c: C.teal }
      ];
      var barEls = [];
      for (var r = 0; r < rows.length; r++) {
        var y = 280 + r * 60;
        TX(g, 90, y + 18, rows[r].s, { "font-size": 14, fill: C.sub });
        S("rect", { x: 260, y: y, width: 620, height: 24, rx: 5, fill: "#10161d", stroke: C.line }, g);
        barEls.push({ el: S("rect", { x: 260, y: y, width: 0, height: 24, rx: 5, fill: rows[r].c }, g), w: rows[r].w });
        TX(g, 260 + rows[r].w + 10, y + 18, rows[r].v, { "font-size": 13, fill: C.ink });
      }
      var chip = S("g", {}, g);
      TX(chip, 480, 452, "SwinV2-G: ~2,300x less pre-training data than ViT-G, same league on ImageNet-V2 (84.0)", { "font-size": 15, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
      var items = [];
      for (var m = 0; m < stEls.length; m++) items.push({ at: 0.05 + m * 0.1, els: [stEls[m]] });
      for (var n = 0; n < barEls.length; n++) {
        (function (bb, at) {
          items.push({ at: at, els: [bb.el], on: function (e) { bb.el.setAttribute("width", Math.max(2, e * bb.w)); } });
        })(barEls[n], 0.45 + n * 0.1);
      }
      items.push({ at: 0.8, els: [chip] });
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 7: benchmark bars ---------- */
  step("Where the scale buys: SwinV2-G sets then-state-of-the-art results everywhere it is tried - 84.0 top-1 on ImageNet-V2 (vs ViT-G's 83.3, trained on 164B JFT images), 63.1 box / 54.4 mask AP on COCO, 59.9 mIoU on ADE20K (vs BEiT's 58.4), and 86.8 top-1 on Kinetics-400 - all from a 3.0B hierarchical transformer with one pre-training recipe.",
    "Tables 2-5: +0.7 ImageNet-V2, +1.8 COCO box AP, +1.5 ADE20K mIoU, +1.4 K400 over previous bests",
    function (g) {
      panel(g, 60, 104, 840, 376, "SwinV2-G vs the previous best on four benchmarks");
      var base = 430, hmax = 250;
      for (var q = 1; q <= 4; q++) {
        var yy = base - q * hmax / 4;
        S("line", { x1: 100, y1: yy, x2: 880, y2: yy, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 88, yy + 4, String(q * 25), { "font-size": 11, fill: C.dim, "text-anchor": "end" });
      }
      S("line", { x1: 100, y1: base, x2: 880, y2: base, stroke: C.sub, "stroke-width": 1.5 }, g);
      var groups = [
        { t: "ImageNet-V2", a: ["ViT-G", 83.3], b: ["SwinV2-G", 84.0], d: "+0.7" },
        { t: "COCO box AP", a: ["SoftTeacher", 61.3], b: ["SwinV2-G", 63.1], d: "+1.8" },
        { t: "ADE20K mIoU", a: ["BEiT", 58.4], b: ["SwinV2-G", 59.9], d: "+1.5" },
        { t: "K400 top-1", a: ["TokenLearner", 85.4], b: ["SwinV2-G", 86.8], d: "+1.4" }
      ];
      var grow = [];
      for (var i = 0; i < groups.length; i++) {
        var cx = 190 + i * 200, gr = groups[i];
        TX(g, cx, 150, gr.t, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        var specs = [
          { x: cx - 50, v: gr.a[1], c: C.dim, n: gr.a[0] },
          { x: cx + 4, v: gr.b[1], c: C.teal, n: gr.b[0] }
        ];
        for (var s = 0; s < 2; s++) {
          var sp = specs[s];
          var h = sp.v / 100 * hmax;
          var el = S("rect", { x: sp.x, y: base, width: 44, height: 0, rx: 4, fill: sp.c }, g);
          var vt = TX(g, sp.x + 22, base - h - 8, String(sp.v), { "font-size": 13, fill: sp.c === C.dim ? C.sub : C.teal, "text-anchor": "middle" });
          TX(g, sp.x + 22, base + 20, sp.n, { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
          grow.push({ el: el, vt: vt, h: h, at: 0.08 + i * 0.14 + s * 0.05 });
        }
        var dt = TX(g, cx, 176, gr.d, { "font-size": 15, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
        grow.push({ el: dt, vt: null, h: 0, at: 0.2 + i * 0.14, fadeOnly: true });
      }
      var items = grow.map(function (b) {
        if (b.fadeOnly) return { at: b.at, els: [b.el] };
        return {
          at: b.at, els: [b.el, b.vt],
          on: function (e) {
            b.el.setAttribute("height", e * b.h);
            b.el.setAttribute("y", base - e * b.h);
            b.vt.setAttribute("y", base - e * b.h - 8);
          }
        };
      });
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

    TX(svg, 40, 54, "Swin Transformer V2: scaling up capacity and resolution", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "res-post-norm + scaled cosine attention + log-spaced CPB: three fixes that take Swin from 88M to 3B parameters", { "font-size": 17, fill: C.sub });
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