/* Stochastic Depth (ECCV 2016) - 6-scene explainer animation. */
(function () {
  'use strict';
  var STEPS = [];
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#8b98a5"};

  function S(tag, attrs, parent) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    var el = S('text', a, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { t = clamp(t, 0, 1); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function A(el, a, b) { el._fa = a; el._fb = b; return el; }
  function fadeAll(list, t) {
    for (var i = 0; i < list.length; i++) {
      var o = ease(seg(t, list[i]._fa, list[i]._fb));
      list[i].setAttribute('opacity', o);
    }
  }
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function chrome(g, title, subtitle) {
    TX(g, 40, 54, title, { fill: C.ink, 'font-size': 28, 'font-weight': 800 });
    TX(g, 40, 84, subtitle, { fill: C.sub, 'font-size': 17 });
    S('line', { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, 'stroke-width': 1 }, g);
  }
  function box(g, x, y, w, h, fill, stroke) {
    return S('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: fill || '#1b2530', stroke: stroke || C.line }, g);
  }
  function arrow(g, x1, y1, x2, y2, color) {
    return S('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.gray, 'stroke-width': 2, 'marker-end': 'url(#pwaArrow)' }, g);
  }
  function defs(g) {
    var mk = S('marker', { id: 'pwaArrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' }, g);
    S('path', { d: 'M 0 0 L 10 5 L 0 10 z', fill: C.gray }, mk);
  }

  /* ---------- Scene 1: the problem ---------- */
  step(
    "Stacking residual blocks past a few hundred layers hits two walls: gradients shrink on the way back, and training costs weeks. The 1202-layer ResNet overfit to 7.93% on CIFAR-10 - worse than 110 layers. And Dropout, with Batch Normalization, stops helping.",
    "Two walls: vanishing gradients + training cost. Dropout does not fix either on deep ResNets.",
    function (g) {
      defs(g);
      chrome(g, "When Depth Stops Paying Off", "A 1202-layer ResNet overfits; a 152-layer ResNet takes weeks to train");
      var fades = [];
      var bx = 70, by = 120, bw = 150, bh = 26, gap = 4;
      var stack = [];
      for (var i = 0; i < 11; i++) {
        var b = box(g, bx, by + i * (bh + gap), bw, bh, '#1b2530', i === 10 ? C.red : C.line);
        var t = TX(g, bx + bw / 2, by + i * (bh + gap) + 18, "block " + (11 - i), { 'text-anchor': 'middle', fill: i === 10 ? C.red : C.sub, 'font-size': 13 });
        stack.push(b, t);
      }
      var lbl = TX(g, bx + bw / 2, 486, "110 -> 1202 layers?", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 13 });
      stack.push(lbl);
      var n1 = box(g, 280, 120, 300, 92, '#131a22', C.red);
      var n1a = TX(g, 430, 148, "Vanishing gradients", { 'text-anchor': 'middle', fill: C.red, 'font-size': 15, 'font-weight': 700 });
      var n1b = TX(g, 430, 172, "1202-layer net overfits to 7.93%", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var n1c = TX(g, 430, 192, "(He et al.) - worse than 110 layers", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var n2 = box(g, 280, 232, 300, 92, '#131a22', C.orange);
      var n2a = TX(g, 430, 260, "Training cost", { 'text-anchor': 'middle', fill: C.orange, 'font-size': 15, 'font-weight': 700 });
      var n2b = TX(g, 430, 284, "forward + backward passes scale", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var n2c = TX(g, 430, 304, "linearly with depth: weeks", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var n3 = box(g, 280, 344, 300, 92, '#131a22', C.gray);
      var n3a = TX(g, 430, 372, "Dropout does not save it", { 'text-anchor': 'middle', fill: C.gray, 'font-size': 15, 'font-weight': 700 });
      var n3b = TX(g, 430, 396, "with Batch Normalization, Dropout on the", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var n3c = TX(g, 430, 416, "110-layer ResNet: no real improvement", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      fades.push(n1, n1a, n1b, n1c, n2, n2a, n2b, n2c, n3, n3a, n3b, n3c);
      var want = box(g, 630, 200, 290, 130, '#131a22', C.teal);
      var wa = TX(g, 775, 232, "What we actually want", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 15, 'font-weight': 700 });
      var wb = TX(g, 775, 260, "train an effectively SHALLOWER", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14 });
      var wc = TX(g, 775, 280, "network (short gradients, less", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14 });
      var wd = TX(g, 775, 300, "overfitting, less compute), but keep", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14 });
      var we = TX(g, 775, 320, "the FULL depth at test time", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 14, 'font-weight': 700 });
      fades.push(want, wa, wb, wc, wd, we);
      return { update: function (t) {
        for (var i = 0; i < stack.length; i++) {
          var o = ease(seg(t, 0.02 + i * 0.012, 0.08 + i * 0.012));
          stack[i].setAttribute('opacity', o);
        }
        fadeAll(fades, t);
      } };
    });

  /* ---------- Scene 2: anatomy of one block ---------- */
  step(
    "One change to each ResBlock: multiply its branch output by a Bernoulli b_l. When b_l = 0 the branch contributes nothing, and since hidden states are non-negative, ReLU(0 + H) = H - the block becomes the identity, for free.",
    "Eq. (2): H_l = ReLU(b_l * f_l(H_{l-1}) + id(H_{l-1})) - a dropped block is exactly the identity.",
    function (g) {
      defs(g);
      chrome(g, "Drop a Whole Block, Not a Unit", "Stochastic depth thins the network along depth: each block runs with its own probability");
      var fades = [];
      var hin = TX(g, 100, 268, "H(l-1)", { fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      var jb = S('circle', { cx: 175, cy: 262, r: 5, fill: C.gray }, g);
      var up = box(g, 230, 160, 300, 66, '#1b2530', C.blue);
      var ua = TX(g, 380, 188, "f(l): Conv-BN-ReLU", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      var ub = TX(g, 380, 210, "Conv-BN  (two convs)", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var gate = box(g, 560, 168, 70, 50, '#131a22', C.orange);
      var ga = TX(g, 595, 199, "b(l)", { 'text-anchor': 'middle', fill: C.orange, 'font-size': 16, 'font-weight': 700 });
      var lo = box(g, 230, 300, 300, 54, '#131a22', C.line);
      var la = TX(g, 380, 333, "id(H(l-1)): identity skip", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
      var a1 = arrow(g, 175, 262, 230, 193, C.gray);
      var a2 = arrow(g, 175, 262, 230, 327, C.gray);
      var a3 = arrow(g, 530, 193, 560, 193, C.gray);
      var jb2 = S('circle', { cx: 690, cy: 262, r: 14, fill: 'none', stroke: C.gray, 'stroke-width': 2 }, g);
      var jb2t = TX(g, 690, 268, "+", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 18, 'font-weight': 700 });
      var a4 = arrow(g, 630, 193, 678, 250, C.gray);
      var a5 = arrow(g, 530, 327, 676, 270, C.gray);
      var rl = box(g, 730, 232, 90, 60, '#1b2530', C.teal);
      var rlt = TX(g, 775, 268, "ReLU", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      var a6 = arrow(g, 704, 262, 730, 262, C.gray);
      var hout = TX(g, 848, 268, "H(l)", { fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      var a7 = arrow(g, 820, 262, 838, 262, C.gray);
      fades.push(hin, jb, up, ua, ub, gate, ga, lo, la, a1, a2, a3, jb2, jb2t, a4, a5, rl, rlt, a6, hout, a7);
      var eq = box(g, 120, 396, 720, 46, '#131a22', C.line);
      var eqt = TX(g, 480, 426, "H(l) = ReLU( b(l) * f(l)(H(l-1)) + id(H(l-1)) )        b(l) ~ Bernoulli(p(l))", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      fades.push(eq, eqt);
      var note = TX(g, 480, 474, "b(l) = 0  ->  block is bypassed: ReLU(0 + H) = H. No forward pass, no backward pass.", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 14, 'font-weight': 700 });
      A(note, 0.55, 0.7); fades.push(note);
      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 3: linear decay of survival probabilities ---------- */
  step(
    "Survival probabilities are the only new hyper-parameters. Linear decay: p(0) = 1 at the input, p_L = 0.5 at the end, straight line between. Early layers compute low-level features every later layer consumes - drop those less.",
    "p(l) = 1 - (l/L)(1 - p_L) with p_L = 0.5: survival probability falls linearly with depth.",
    function (g) {
      defs(g);
      chrome(g, "Keep Early Layers Longer", "The linear decay rule for survival probabilities");
      var fades = [];
      var L = 6, x0 = 80, w = 64, gap = 26, base = 400, hmax = 200;
      var ps = [1.0, 0.92, 0.83, 0.75, 0.67, 0.58, 0.5];
      for (var i = 0; i <= L; i++) {
        var x = x0 + i * (w + gap);
        var p = ps[i];
        var h = hmax * p;
        var bar = box(g, x, base - h, w, h, i === 0 ? C.teal : '#25424f', i === 0 ? C.teal : C.line);
        var pt = TX(g, x + w / 2, base - h - 10, p.toFixed(2), { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14, 'font-weight': 700 });
        var lb = TX(g, x + w / 2, base + 22, i === 0 ? "H0 (always)" : "block " + i, { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
        A(bar, 0.05 + i * 0.06, 0.14 + i * 0.06); A(pt, 0.09 + i * 0.06, 0.18 + i * 0.06); A(lb, 0.09 + i * 0.06, 0.18 + i * 0.06);
        fades.push(bar, pt, lb);
      }
      var ax = S('line', { x1: 50, y1: base, x2: 710, y2: base, stroke: C.line, 'stroke-width': 2 }, g);
      A(ax, 0.03, 0.1); fades.push(ax);
      var slope = arrow(g, 112, base - hmax - 14, 652, base - hmax * 0.5 - 14, C.orange);
      A(slope, 0.45, 0.6); fades.push(slope);
      var sl = TX(g, 380, 158, "linear decay", { 'text-anchor': 'middle', fill: C.orange, 'font-size': 15, 'font-weight': 700 });
      A(sl, 0.47, 0.62); fades.push(sl);
      var eq = TX(g, 480, 456, "p(l) = 1 - (l/L) * (1 - p_L),    p(0) = 1,  p_L = 0.5", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 16, 'font-weight': 700 });
      A(eq, 0.6, 0.72); fades.push(eq);
      var why = TX(g, 480, 478, "early features are shared by everything downstream -> keep them more reliably", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 13 });
      A(why, 0.66, 0.78); fades.push(why);
      var side = box(g, 790, 130, 130, 250, '#131a22', C.line);
      var s1 = TX(g, 855, 160, "Only rule", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13, 'font-weight': 700 });
      var s2 = TX(g, 855, 186, "ablated:", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var s3 = TX(g, 855, 216, "linear > uniform,", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 13 });
      var s4 = TX(g, 855, 236, "everywhere.", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 13 });
      var s5 = TX(g, 855, 268, "Robust for", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      var s6 = TX(g, 855, 288, "p_L in 0.4-0.8.", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      fades.push(side, s1, s2, s3, s4, s5, s6);
      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 4: every mini-batch trains a shorter net ---------- */
  step(
    "Each mini-batch draws fresh Bernoulli bits: this one runs a ~40-block net out of 54, the next a different one. On average 3/4 of the blocks survive, so training is ~25% cheaper: CIFAR-10 went from 20h42m to 15h7m.",
    "Expected depth at p_L = 0.5 is about 3L/4 - e.g. a 110-layer net behaves like ~40 blocks on average.",
    function (g) {
      defs(g);
      chrome(g, "A Different Short Net Every Mini-Batch", "1202-layer record: 4.91% test error - 27% relative better than the same-depth constant net");
      var fades = [];
      var drop = [0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0]; /* 4 of 12 dropped */
      var bx = 70, bw = 110, bh = 52, gap = 18;
      for (var i = 0; i < 12; i++) {
        var col = i % 6, row = Math.floor(i / 6);
        var x = bx + col * (bw + gap), y = 130 + row * (bh + 46);
        var alive = !drop[i];
        var b = box(g, x, y, bw, bh, alive ? '#1f3a33' : '#141a20', alive ? C.teal : '#2a333d');
        var t1 = TX(g, x + bw / 2, y + 24, "block " + (i + 1), { 'text-anchor': 'middle', fill: alive ? C.ink : C.dim, 'font-size': 14, 'font-weight': 700 });
        var t2 = TX(g, x + bw / 2, y + 43, alive ? "kept" : "b = 0: skipped", { 'text-anchor': 'middle', fill: alive ? C.teal : C.dim, 'font-size': 12 });
        if (!alive) {
          var x1 = S('line', { x1: x + 8, y1: y + 6, x2: x + bw - 8, y2: y + bh - 6, stroke: C.dim, 'stroke-width': 1 }, g);
          var x2 = S('line', { x1: x + bw - 8, y1: y + 6, x2: x + 8, y2: y + bh - 6, stroke: C.dim, 'stroke-width': 1 }, g);
          fades.push(x1, x2);
        }
        A(b, 0.03 + i * 0.02, 0.09 + i * 0.02); A(t1, 0.05 + i * 0.02, 0.11 + i * 0.02); A(t2, 0.05 + i * 0.02, 0.11 + i * 0.02);
        fades.push(b, t1, t2);
      }
      var cnt = TX(g, 480, 288, "8 of 12 blocks active in this mini-batch   (draw again next batch: a new sub-network)", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      A(cnt, 0.4, 0.52); fades.push(cnt);
      var p1 = box(g, 70, 320, 400, 110, '#131a22', C.line);
      var p1a = TX(g, 270, 350, "E(active blocks) = sum of p(l)", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      var p1b = TX(g, 270, 378, "= (3L - 1) / 4   at p_L = 0.5  ~= 3L/4", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 15 });
      var p1c = TX(g, 270, 406, "110-layer net -> ~40 blocks on average", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
      fades.push(p1, p1a, p1b, p1c);
      var p2 = box(g, 490, 320, 400, 110, '#131a22', C.line);
      var p2a = TX(g, 690, 350, "CIFAR-10 training time (Table 2)", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      var p2b = TX(g, 690, 378, "20h42m  ->  15h7m   (-25%)", { 'text-anchor': 'middle', fill: C.orange, 'font-size': 17, 'font-weight': 700 });
      var p2c = TX(g, 690, 406, "SVHN 33h43m -> 25h33m, same story", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
      fades.push(p2, p2a, p2b, p2c);
      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 5: ensemble at train time, full depth at test ---------- */
  step(
    "Why does it work? Training samples many sub-networks of different depths sharing weights - an ensemble effect - and the first layers keep larger gradients, which fights vanishing gradients. At test time every block is kept: full capacity, no sampling cost.",
    "Train: ensemble over ~2^L paths. Test: b = 1 everywhere. Survival rates p(l) calibrate the ensemble.",
    function (g) {
      defs(g);
      chrome(g, "Ensemble While Training, Full Net While Testing", "Two views from the paper: ensemble of shrunken nets + better gradient flow");
      var fades = [];
      var tl = box(g, 60, 120, 380, 200, '#131a22', C.blue);
      var ta = TX(g, 250, 152, "TRAINING (per mini-batch)", { 'text-anchor': 'middle', fill: C.blue, 'font-size': 15, 'font-weight': 700 });
      var tb = TX(g, 250, 184, "sample b(l) ~ Bern(p(l))", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15 });
      var tc = TX(g, 250, 210, "-> a random shallow sub-net", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15 });
      var td = TX(g, 250, 244, "over steps: an implicit ensemble", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
      var te = TX(g, 250, 266, "of nets with different depths", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
      var tf = TX(g, 250, 296, "weights shared by all paths", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 13 });
      fades.push(tl, ta, tb, tc, td, te, tf);
      var ts = box(g, 520, 120, 380, 200, '#131a22', C.teal);
      var sa = TX(g, 710, 152, "TESTING", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 15, 'font-weight': 700 });
      var sb = TX(g, 710, 184, "keep every block: b(l) = 1", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15 });
      var sc = TX(g, 710, 210, "-> the full 1202-layer net", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15 });
      var sd = TX(g, 710, 244, "no extra forward passes,", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
      var se = TX(g, 710, 266, "no sampling at test time", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
      var sf = TX(g, 710, 296, "depth L kept, cost of a short net", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 13 });
      fades.push(ts, sa, sb, sc, sd, se, sf);
      var ar = arrow(g, 440, 220, 520, 220, C.gray);
      var art = TX(g, 480, 208, "switch", { 'text-anchor': 'middle', fill: C.dim, 'font-size': 12 });
      fades.push(ar, art);
      var n1 = box(g, 160, 350, 640, 56, '#131a22', C.line);
      var n1a = TX(g, 480, 378, "Gradient view: layers near the input keep larger gradients -", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      var n1b = TX(g, 480, 400, "especially after each learning-rate drop (Fig. 7) - fighting vanishing gradients", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
      fades.push(n1, n1a, n1b);
      var n2 = TX(g, 480, 444, "p_L = 0.2 reaches the same accuracy as constant depth while cutting training time by 40%", { 'text-anchor': 'middle', fill: C.orange, 'font-size': 14, 'font-weight': 700 });
      A(n2, 0.6, 0.74); fades.push(n2);
      return { update: function (t) { fadeAll(fades, t); } };
    });

  /* ---------- Scene 6: headline results ---------- */
  step(
    "The headline: stochastic depth wins on every benchmark. CIFAR-10 5.25% is the lowest known test error with moderate augmentation, and the 1202-layer net at 4.91% is the first 1000+ layer network to beat its shallower version.",
    "CIFAR-10 5.25% | CIFAR-100 24.98% | 1202 layers: 4.91% vs 6.67% | training ~25% faster",
    function (g) {
      defs(g);
      chrome(g, "Stochastic Depth: The Numbers", "110-layer ResNet + SD vs constant depth, same recipe (Tables 1 and 2)");
      var fades = [];
      var tiles = [
        { x: 60,  v: "5.25%",   lab: "CIFAR-10 test error", sub: "was 6.41% constant depth", col: C.teal },
        { x: 290, v: "24.98%",  lab: "CIFAR-100 test error", sub: "was 27.76% constant depth", col: C.teal },
        { x: 520, v: "4.91%",   lab: "1202-layer CIFAR-10", sub: "vs 6.67% constant: -27% relative", col: C.orange },
        { x: 750, v: "-25%",    lab: "training time", sub: "20h42m -> 15h7m (CIFAR-10)", col: C.blue }
      ];
      for (var i = 0; i < tiles.length; i++) {
        var T = tiles[i], x = T.x, w = 200;
        var b = box(g, x, 130, w, 150, '#131a22', C.line);
        var v = TX(g, x + w / 2, 190, T.v, { 'text-anchor': 'middle', fill: T.col, 'font-size': 34, 'font-weight': 800 });
        var l1 = TX(g, x + w / 2, 222, T.lab, { 'text-anchor': 'middle', fill: C.ink, 'font-size': 14, 'font-weight': 700 });
        var l2 = TX(g, x + w / 2, 246, T.sub, { 'text-anchor': 'middle', fill: C.sub, 'font-size': 12 });
        A(b, 0.05 + i * 0.08, 0.13 + i * 0.08); A(v, 0.08 + i * 0.08, 0.16 + i * 0.08); A(l1, 0.1 + i * 0.08, 0.18 + i * 0.08); A(l2, 0.12 + i * 0.08, 0.2 + i * 0.08);
        fades.push(b, v, l1, l2);
      }
      var e1 = box(g, 60, 310, 870, 54, '#131a22', C.teal);
      var e1a = TX(g, 495, 336, "ImageNet-1k: 21.98% top-1 with a 152-layer ResNet (120 epochs)", { 'text-anchor': 'middle', fill: C.ink, 'font-size': 15, 'font-weight': 700 });
      var e1b = TX(g, 495, 356, "same architecture, same recipe, better than the 21.78% baseline only with 20 more epochs", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 13 });
      A(e1, 0.42, 0.54); A(e1a, 0.45, 0.57); A(e1b, 0.47, 0.59);
      fades.push(e1, e1a, e1b);
      var ban = box(g, 60, 386, 870, 62, '#182a24', C.teal);
      var ba = TX(g, 495, 412, "Train an ensemble of short nets, test one deep net.", { 'text-anchor': 'middle', fill: C.teal, 'font-size': 17, 'font-weight': 800 });
      var bb = TX(g, 495, 436, "Dropout, re-aimed at depth: cheap regularizer, faster training, and it lets 1000+ layer nets finally train.", { 'text-anchor': 'middle', fill: C.sub, 'font-size': 14 });
      A(ban, 0.6, 0.72); A(ba, 0.63, 0.75); A(bb, 0.66, 0.78);
      fades.push(ban, ba, bb);
      return { update: function (t) { fadeAll(fades, t); } };
    });

  function mount(el) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 960 540");
    svg.setAttribute("width", "100%");
    svg.style.background = C.bg;
    svg.style.display = "block";
    var cap = document.createElement("div");
    cap.style.cssText = "font-size:16px;color:" + C.ink + ";margin-top:10px;min-height:44px;";
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:10px;margin-top:10px;";
    var btnCss = "min-width:44px;min-height:44px;border:none;border-radius:8px;font-size:15px;font-weight:700;cursor:pointer;";
    var prev = document.createElement("button");
    prev.textContent = "Prev";
    prev.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    var play = document.createElement("button");
    play.textContent = "Play";
    play.style.cssText = btnCss + "background:#2dd4bf;color:#04231c;";
    var next = document.createElement("button");
    next.textContent = "Next";
    next.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    ctl.appendChild(prev); ctl.appendChild(play); ctl.appendChild(next);
    el.appendChild(svg); el.appendChild(cap); el.appendChild(ctl);

    var DUR = 2600, HOLD = 500;
    var idx = 0, t = 0, playing = false, raf = 0, last = 0, holdUntil = 0;
    var params = new URLSearchParams(window.location.search);
    var sp = parseInt(params.get("step"), 10);
    if (!isNaN(sp) && sp >= 0 && sp < STEPS.length) { idx = sp; t = 1; }
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) t = 1;

    var cur = null;
    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      cur = STEPS[idx].build(svg);
      var ft = S('text', { x: 40, y: 522, fill: C.dim, 'font-size': 16 }, svg);
      ft.textContent = STEPS[idx].footer;
      cap.textContent = STEPS[idx].caption;
      if (cur && cur.update) cur.update(t);
      play.textContent = playing ? "Pause" : "Play";
    }
    function tick(now) {
      if (!last) last = now;
      var dt = now - last; last = now;
      if (playing) {
        if (holdUntil) {
          if (now >= holdUntil) {
            holdUntil = 0;
            if (idx < STEPS.length - 1) { idx++; t = 0; playing = true; draw(); }
            else { playing = false; draw(); }
          }
        } else {
          t += dt / DUR;
          if (t >= 1) { t = 1; holdUntil = now + HOLD; }
          if (cur && cur.update) cur.update(t);
          if (t >= 1 && !holdUntil) play.textContent = "Play";
        }
      }
      raf = requestAnimationFrame(tick);
    }
    function go(i) {
      idx = (i + STEPS.length) % STEPS.length;
      t = reduced ? 1 : 0;
      holdUntil = 0;
      draw();
    }
    function onPrev() { go(idx - 1); }
    function onNext() { go(idx + 1); }
    function onPlay() {
      if (playing) { playing = false; holdUntil = 0; play.textContent = "Play"; return; }
      if (t >= 1) t = 0;
      playing = true; last = 0;
      play.textContent = "Pause";
    }
    prev.addEventListener("click", onPrev);
    next.addEventListener("click", onNext);
    play.addEventListener("click", onPlay);
    draw();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      prev.removeEventListener("click", onPrev);
      next.removeEventListener("click", onNext);
      play.removeEventListener("click", onPlay);
    };
  }
  window.PaperAnim = { mount: mount };
})();