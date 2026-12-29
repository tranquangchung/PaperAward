/* ViViT (ICCV 2021) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/vivit-iccv2021.js"></script>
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

  /* ---------- step 1: the token explosion problem ---------- */
  step("The problem: video multiplies tokens. One image at ViT patch size is 196 tokens; a 32-frame clip is 6,272 of them - and self-attention is quadratic in tokens. Naive ViT simply does not fit.",
    "Tokens grow linearly with frames; attention cost grows with their square.",
    function (g) {
      panel(g, 40, 110, 420, 360, "One video, many tokens", C.orange);
      /* film strip of frames */
      var strip = [];
      for (var i = 0; i < 8; i++) {
        var fx = 70 + i * 46;
        strip.push(S("rect", { x: fx, y: 170, width: 40, height: 30, rx: 4, fill: i % 2 ? "#1d2936" : "#22303f", stroke: C.line }, g));
        strip.push(TX(g, fx + 20, 190, "f" + (i * 4 + 1), { "font-size": 11, "text-anchor": "middle", fill: C.dim }));
      }
      TX(g, 250, 228, "... 32 frames total", { "font-size": 13, fill: C.dim });
      /* patch grid of one frame */
      var grid = [];
      for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) {
        grid.push(S("rect", { x: 90 + c * 22, y: 250 + r * 22, width: 19, height: 19, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1 }, g));
      }
      TX(g, 230, 290, "each frame = 196 patches", { "font-size": 14 });
      TX(g, 230, 312, "32 frames x 196 = 6,272 tokens", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var warn = TX(g, 70, 430, "attention cost ~ 6272^2 pairs", { "font-size": 15, fill: C.red, "font-weight": 700 });

      panel(g, 500, 110, 420, 360, "Attention cost vs frames", C.red);
      var bars = [], vals = [1, 4, 16, 64];
      for (var b = 0; b < 4; b++) {
        var bx = 540 + b * 90, bh = 30 * vals[b];
        bars.push(S("rect", { x: bx, y: 400, width: 54, height: 0, rx: 4, fill: b === 3 ? C.red : C.blue }, g));
        TX(g, bx + 27, 425, (b === 3 ? "32" : String([1, 4, 16][b] * 4)) + " fr", { "font-size": 13, "text-anchor": "middle" });
        TX(g, bx + 27, 395 - bh, b === 3 ? "x1024" : "x" + vals[b], { "font-size": 13, "text-anchor": "middle", fill: b === 3 ? C.red : C.sub });
      }
      TX(g, 540, 455, "quadratic in token count: doubling frames", { "font-size": 13, fill: C.dim });
      TX(g, 540, 472, "quadruples attention work", { "font-size": 13, fill: C.dim });

      var items = [];
      strip.forEach(function (n, i) { items.push({ at: 0.05 + i * 0.02, els: [n] }); });
      grid.forEach(function (n, i) { items.push({ at: 0.2 + i * 0.008, els: [n] }); });
      items.push({ at: 0.45, els: [warn] });
      items.push({ at: 0.5, els: bars, on: function (e) {
        for (var i = 0; i < bars.length; i++) {
          var full = 30 * vals[i] * e;
          bars[i].setAttribute("height", full);
          bars[i].setAttribute("y", 400 - full);
        }
      } });
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 2: two ways to tokenise ---------- */
  step("Two tokenisations. Uniform frame sampling: embed each frame with the 2D ViT patcher and concatenate - time is fused only by the transformer. Tubelet embedding: a 3D filter eats 2 frames at once, halving the temporal axis.",
    "Tubelets fuse space and time from layer one; smaller tubelets mean more tokens, more compute.",
    function (g) {
      panel(g, 40, 110, 420, 360, "Uniform frame sampling", C.blue);
      var frames = [], toks = [];
      for (var i = 0; i < 3; i++) {
        frames.push(box(g, 80 + i * 120, 160, 90, 62, "frame " + (i + 1), C.blue, 14));
        arrow(g, 125 + i * 120, 228, 125 + i * 120, 262, C.dim);
        toks.push(box(g, 80 + i * 120, 266, 90, 40, "196 tokens", C.teal, 13));
      }
      TX(g, 70, 340, "2D ViT patcher per frame;", { "font-size": 14 });
      TX(g, 70, 360, "temporal info fused only", { "font-size": 14 });
      TX(g, 70, 380, "later, by attention", { "font-size": 14 });
      TX(g, 70, 420, "8 frames sampled from 32", { "font-size": 13, fill: C.dim });

      panel(g, 500, 110, 420, 360, "Tubelet embedding (16x16x2)", C.purple);
      var tubes = [];
      for (var j = 0; j < 4; j++) {
        /* fake 3D tube: two offset rects */
        tubes.push(S("rect", { x: 560 + j * 80, y: 175, width: 46, height: 34, rx: 3, fill: "none", stroke: C.dim }, g));
        tubes.push(S("rect", { x: 566 + j * 80, y: 165, width: 46, height: 34, rx: 3, fill: "none", stroke: C.purple, "stroke-width": 2 }, g));
        arrow(g, 589 + j * 80, 225, 589 + j * 80, 262, C.dim);
        tubes.push(box(g, 549 + j * 80, 266, 80, 40, "1 token", C.orange, 13));
      }
      TX(g, 530, 340, "3D conv over 2 frames x 16 x 16 px;", { "font-size": 14 });
      TX(g, 530, 360, "space and time fused at", { "font-size": 14 });
      TX(g, 530, 380, "the very first layer", { "font-size": 14 });
      TX(g, 530, 420, "32 frames -> 16 temporal steps", { "font-size": 13, fill: C.dim });

      var items = [{ at: 0.1, els: frames }, { at: 0.2, els: [toks[0]] }, { at: 0.3, els: toks.slice(1) },
                   { at: 0.5, els: tubes }];
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 3: four architectures ---------- */
  step("Four ways to run the encoder. Model 1 attends over all tokens jointly (best accuracy, heaviest). Models 2-4 factorise space and time: separate encoders, per-layer reshapes, or split attention heads.",
    "Same backbone, same tokens - only the attention arrangement changes.",
    function (g) {
      var cols = [
        { x: 40, name: "Model 1", sub: "Spatio-temporal", col: C.red, cost: "455 GFLOPs",
          note: "all 3136 tokens", note2: "attend to each other" },
        { x: 270, name: "Model 2", sub: "Factorised encoder", col: C.teal, cost: "284 GFLOPs",
          note: "spatial enc. per frame,", note2: "then temporal enc." },
        { x: 500, name: "Model 3", sub: "Factorised self-attn", col: C.blue, cost: "372 GFLOPs",
          note: "per layer: spatial MSA", note2: "then temporal MSA" },
        { x: 730, name: "Model 4", sub: "Factorised heads", col: C.purple, cost: "277 GFLOPs",
          note: "half heads spatial,", note2: "half temporal" }
      ];
      var items = [];
      cols.forEach(function (c, i) {
        var els = [];
        els.push(S("rect", { x: c.x, y: 110, width: 200, height: 370, rx: 12, fill: C.panel, stroke: C.line }, g));
        els.push(TX(g, c.x + 100, 145, c.name, { "font-size": 19, "font-weight": 700, fill: c.col, "text-anchor": "middle" }));
        els.push(TX(g, c.x + 100, 168, c.sub, { "font-size": 13, "text-anchor": "middle", fill: C.dim }));
        if (i === 0) {
          /* one big block */
          els.push(box(g, c.x + 30, 195, 140, 90, "joint ST attention", c.col, 13));
        } else if (i === 1) {
          els.push(box(g, c.x + 30, 195, 140, 55, "spatial enc x16", c.col, 13));
          els.push(box(g, c.x + 30, 280, 140, 45, "temporal enc", c.col, 13));
          els.push(arrow(g, c.x + 100, 250, c.x + 100, 276, C.dim));
        } else if (i === 2) {
          els.push(box(g, c.x + 30, 195, 140, 45, "spatial MSA", c.col, 13));
          els.push(box(g, c.x + 30, 255, 140, 45, "temporal MSA", c.col, 13));
          els.push(arrow(g, c.x + 100, 240, c.x + 100, 251, C.dim));
          els.push(TX(g, c.x + 100, 320, "x L layers", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
        } else {
          els.push(box(g, c.x + 30, 195, 66, 55, "spatial", c.col, 12));
          els.push(box(g, c.x + 104, 195, 66, 55, "temporal", c.col, 12));
          els.push(TX(g, c.x + 100, 275, "concat + project", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
        }
        els.push(TX(g, c.x + 100, 370, c.note, { "font-size": 13, "text-anchor": "middle" }));
        els.push(TX(g, c.x + 100, 390, c.note2, { "font-size": 13, "text-anchor": "middle" }));
        els.push(TX(g, c.x + 100, 430, c.cost, { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: c.col }));
        els.push(TX(g, c.x + 100, 455, i === 0 ? "K400: 80.0 (best)" : i === 1 ? "EK: 43.7 (best)" : "", { "font-size": 12, "text-anchor": "middle", fill: C.dim }));
        items.push({ at: 0.1 + i * 0.2, els: els });
      });
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 4: factorised attention reshape ---------- */
  step("Inside Model 3, one layer reshapes the token grid twice. Spatial pass: n_t frames processed in parallel, patches attend within a frame. Temporal pass: n_h*n_w positions in parallel, frames attend at a fixed pixel.",
    "Cost drops from O(N^2) to O((nh*nw)^2 + nt^2) - the temporal MSA starts at zero, i.e. identity.",
    function (g) {
      panel(g, 40, 110, 420, 360, "Spatial pass (reshape to n_t rows)", C.blue);
      /* grid 4x4, rows highlighted one by one */
      var cells = [];
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
        cells.push({ r: r, n: S("rect", { x: 150 + c * 40, y: 170 + r * 40, width: 36, height: 36, rx: 5, fill: "none", stroke: C.line }, g) });
      }
      var rowHi = S("rect", { x: 146, y: 166, width: 168, height: 44, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      TX(g, 70, 370, "each row = one frame's 196 patches;", { "font-size": 14 });
      TX(g, 70, 390, "4 parallel sequences of tokens", { "font-size": 14 });
      TX(g, 70, 410, "attending within the frame", { "font-size": 14 });

      panel(g, 500, 110, 420, 360, "Temporal pass (reshape to columns)", C.purple);
      var cells2 = [];
      for (var r2 = 0; r2 < 4; r2++) for (var c2 = 0; c2 < 4; c2++) {
        cells2.push(S("rect", { x: 610 + c2 * 40, y: 170 + r2 * 40, width: 36, height: 36, rx: 5, fill: "none", stroke: C.line }, g));
      }
      var colHi = S("rect", { x: 606, y: 166, width: 44, height: 168, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2.5 }, g);
      TX(g, 530, 370, "each column = one pixel position", { "font-size": 14 });
      TX(g, 530, 390, "over time; 16 parallel sequences", { "font-size": 14 });
      TX(g, 530, 410, "tracking that position's motion", { "font-size": 14 });
      var z0 = TX(g, 500, 460, "temporal MSA zero-init: starts as identity residual", { "font-size": 13, fill: C.orange });

      var items = [{ at: 0.15, els: [rowHi], on: function (e) {
        rowHi.setAttribute("y", 166 + 40 * Math.min(3, Math.floor(e * 4.99)));
        rowHi.setAttribute("opacity", 1);
      } },
      { at: 0.45, els: [colHi], on: function (e) {
        colHi.setAttribute("x", 606 + 40 * Math.min(3, Math.floor((e - 0.45) / 0.55 * 4.99)));
        colHi.setAttribute("opacity", 1);
      } },
      { at: 0.7, els: [z0] }];
      var flat = [];
      cells.forEach(function (o) { flat.push(o.n); });
      items.unshift({ at: 0.05, els: flat.concat(cells2) });
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 5: central-frame initialisation ---------- */
  step("Lifting an image ViT to 3D needs new weights. The winner: put the pretrained 2D filter at the tubelet's temporal centre and zeros elsewhere (central-frame init) - the model starts exactly as uniform frame sampling.",
    "Central frame 79.2 vs filter inflation 77.6 vs random init 73.2 (Kinetics-400, ViViT-B).",
    function (g) {
      panel(g, 40, 110, 420, 360, "Filter inflation (classic)", C.dim);
      var infl = [];
      for (var i = 0; i < 2; i++) {
        infl.push(box(g, 90, 170 + i * 60, 130, 48, "E_image / 2", C.dim, 14));
      }
      TX(g, 250, 200, "replicate the", { "font-size": 14 });
      TX(g, 250, 220, "2D filter over", { "font-size": 14 });
      TX(g, 250, 240, "both frames", { "font-size": 14 });
      var bInfl = S("rect", { x: 70, y: 330, width: 0, height: 34, rx: 5, fill: C.dim }, g);
      TX(g, 70, 390, "77.6%", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, 250, 390, "<- inflation", { "font-size": 14, fill: C.dim });

      panel(g, 500, 110, 420, 360, "Central frame (ViViT)", C.teal);
      var cf = [];
      cf.push(box(g, 550, 170, 130, 48, "0", C.dim, 14));
      cf.push(box(g, 550, 230, 130, 48, "E_image", C.teal, 14));
      TX(g, 710, 200, "frame 1: nothing", { "font-size": 13 });
      TX(g, 710, 260, "centre: the", { "font-size": 13 });
      TX(g, 710, 280, "pretrained filter", { "font-size": 13 });
      var bCf = S("rect", { x: 530, y: 330, width: 0, height: 34, rx: 5, fill: C.teal }, g);
      TX(g, 530, 390, "79.2%", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, 710, 390, "<- central frame", { "font-size": 14, fill: C.teal });
      var note = TX(g, 530, 430, "starts as uniform frame sampling,", { "font-size": 13, fill: C.dim });
      TX(g, 530, 448, "learns temporal aggregation in training", { "font-size": 13, fill: C.dim });

      var items = [{ at: 0.1, els: infl }, { at: 0.35, els: cf }, { at: 0.55, els: [note] },
                   { at: 0.6, els: [bInfl], on: function (e) { bInfl.setAttribute("width", 300 * e); } },
                   { at: 0.6, els: [bCf], on: function (e) { bCf.setAttribute("width", 332 * e); } }];
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 6: the regularization ladder ---------- */
  step("Transformers overfit small video sets. On Epic Kitchens each regularizer stacks: Kinetics init, stochastic depth, RandAugment, label smoothing, Mixup - 5.3 points from 38.4 to 43.7. Kinetics is big enough to skip them.",
    "Same model, same data - only the training recipe changes.",
    function (g) {
      panel(g, 40, 110, 880, 360, "Epic Kitchens top-1 action accuracy, cumulative", C.orange);
      var names = ["crop/flip/jitter", "+ Kinetics init", "+ stochastic depth", "+ RandAugment", "+ label smoothing", "+ Mixup"];
      var vals = [38.4, 39.6, 40.2, 41.1, 43.1, 43.7];
      var bars = [], labels = [], deltas = [];
      var x0 = 130, bw = 100, gap = 32, base = 420, scale = 26;
      for (var i = 0; i < 6; i++) {
        var bh = (vals[i] - 30) * scale;
        bars.push(S("rect", { x: x0 + i * (bw + gap), y: base, width: bw, height: 0, rx: 5, fill: i === 5 ? C.teal : C.blue }, g));
        labels.push(TX(g, x0 + i * (bw + gap) + bw / 2, base + 24, names[i], { "font-size": 13, "text-anchor": "middle" }));
        labels.push(TX(g, x0 + i * (bw + gap) + bw / 2, base - bh - 10, vals[i].toFixed(1), { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 }));
        if (i > 0) deltas.push(TX(g, x0 + i * (bw + gap) - gap / 2, base - bh - 30, "+" + (vals[i] - vals[i - 1]).toFixed(1), { "font-size": 13, "text-anchor": "middle", fill: C.orange }));
      }
      var items = bars.map(function (b, i) {
        return { at: 0.1 + i * 0.13, els: [b, labels[i * 2], labels[i * 2 + 1]].concat(deltas[i] ? [deltas[i]] : []),
                 on: function (e) {
                   var full = (vals[i] - 30) * scale * e;
                   b.setAttribute("height", full);
                   b.setAttribute("y", base - full);
                 } };
      });
      return { update: function (t) { fade(items, t); } };
    });

  /* ---------- step 7: state of the art + more frames, fewer views ---------- */
  step("Payoff: ViViT-H/14x2 with JFT pretraining tops Kinetics-400 at 84.9 and Kinetics-600 at 85.8. And because Model 2's cost is linear in frames, a 128-frame model needs just ONE view to see a whole 250-frame video - same total compute as 4 short views, higher accuracy.",
    "Kinetics-400 top-1: X3D-XXL 80.4 | TimeSformer-L 80.7 | ViViT-L FE 81.7 | ViViT-H (JFT) 84.9.",
    function (g) {
      panel(g, 40, 110, 440, 360, "Kinetics-400 top-1 (%)", C.teal);
      var rows = [
        { n: "X3D-XXL", v: 80.4, c: C.dim },
        { n: "TimeSformer-L", v: 80.7, c: C.dim },
        { n: "ViViT-L/16x2 FE", v: 81.7, c: C.blue },
        { n: "ViViT-L FE (JFT)", v: 83.5, c: C.blue },
        { n: "ViViT-H/14x2 (JFT)", v: 84.9, c: C.teal }
      ];
      var bars = [], txts = [];
      rows.forEach(function (r, i) {
        var y = 160 + i * 52, w = (r.v - 78) * 100;
        txts.push(TX(g, 60, y + 16, r.n, { "font-size": 14 }));
        bars.push({ r: S("rect", { x: 60, y: y + 24, width: 0, height: 16, rx: 4, fill: r.c }, g), w: w });
        txts.push(TX(g, 66 + w, y + 37, r.v.toFixed(1), { "font-size": 14, fill: C.ink, "font-weight": 700 }));
      });

      panel(g, 520, 110, 400, 360, "One long view beats four short ones", C.purple);
      var m32 = box(g, 550, 170, 150, 44, "32 frames x 4 views", C.blue, 13);
      var m128 = box(g, 550, 240, 150, 44, "128 frames x 1 view", C.purple, 13);
      var t1 = TX(g, 715, 190, "995 GFLOPs/view", { "font-size": 13 });
      var t2 = TX(g, 715, 260, "3,980 GFLOPs", { "font-size": 13 });
      var t3 = TX(g, 715, 280, "total, same budget", { "font-size": 12, fill: C.dim });
      var t4 = TX(g, 550, 330, "250-frame video: 32-fr model", { "font-size": 14 });
      var t5 = TX(g, 550, 350, "needs 4 views to see it all;", { "font-size": 14 });
      var t6 = TX(g, 550, 370, "128-fr model sees it in one.", { "font-size": 14 });
      var star = TX(g, 550, 420, "higher single-view accuracy too", { "font-size": 14, fill: C.teal, "font-weight": 700 });

      var items = [{ at: 0.1, els: txts, on: null }];
      bars.forEach(function (b, i) {
        items.push({ at: 0.15 + i * 0.12, els: [b.r], on: function (e) { b.r.setAttribute("width", b.w * e); } });
      });
      items.push({ at: 0.7, els: [m32, t1] });
      items.push({ at: 0.78, els: [m128, t2, t3] });
      items.push({ at: 0.85, els: [t4, t5, t6] });
      items.push({ at: 0.92, els: [star] });
      return { update: function (t) { fade(items, t); } };
    });  /* ---------- mount ---------- */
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

    TX(svg, 40, 54, "ViViT: transformers eat video - factorise space and time", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Tubelet tokens + factorised attention + image-model init + regularization: state of the art on five video benchmarks", { "font-size": 17, fill: C.sub });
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