/* PaperAward animation: channel-pruning-iccv2017 — Channel Pruning for Accelerating Very Deep Neural Networks */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = {bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"};
  var DUR = 2600, HOLD = 500;
  var TITLE = "Channel Pruning (ICCV 2017)";
  var SUBTITLE = "drop whole conv channels via per-layer LASSO reconstruction — VGG-16 2.50x faster on GPU at +1.0% top-5 error";

  function S(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, o) {
    o = o || {};
    var el = S("text", {x: x, y: y, "font-size": o.fs || 16, "font-weight": o.w || 400, "text-anchor": o.anchor || "start", fill: o.fill || C.ink, "font-family": "ui-sans-serif, system-ui, sans-serif"}, parent);
    el.textContent = str;
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function fade(el, t, a, b) { el.setAttribute("opacity", ease(seg(t, a, b))); }

  function chip(parent, x, y, w, h, str, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: h / 2, fill: "#1a2330", stroke: col || C.line, "stroke-width": 1}, gg);
    TX(gg, x + w / 2, y + h / 2 + 4, str, {fs: 12, anchor: "middle", fill: col || C.sub});
    return gg;
  }
  function hbar(parent, x, y, w, h, col) {
    S("rect", {x: x, y: y, width: w, height: h, rx: 4, fill: "#1a2330"}, parent);
    var f = S("rect", {x: x, y: y, width: 0, height: h, rx: 4, fill: col || C.teal}, parent);
    f._w = w;
    return f;
  }
  function arrow(parent, x1, y1, x2, y2, col) {
    return S("line", {x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2, "marker-end": "url(#pwaArr)"}, parent);
  }
  function heading(parent, str) {
    TX(parent, 480, 118, str, {fs: 20, w: 700, fill: C.sub, anchor: "middle"});
  }
  function panel(parent, x, y, w, h, title, col) {
    var gg = S("g", {}, parent);
    S("rect", {x: x, y: y, width: w, height: h, rx: 12, fill: "#131a22", stroke: C.line, "stroke-width": 1}, gg);
    if (title) TX(gg, x + 14, y + 24, title, {fs: 15, w: 700, fill: col || C.teal});
    return gg;
  }
  function step(caption, footer, build) { STEPS.push({caption: caption, footer: footer, build: build}); }

  /* step 1 — taxonomy: only whole-channel removal actually speeds nets up */
  function buildTaxonomy(parent) {
    heading(parent, "Why channels? sparse & factorized compress on paper but stay slow");
    var p = panel(parent, 60, 148, 430, 320, "three ways to simplify a conv net");
    function net(px, py, mode) {
      var gg = S("g", {}, p);
      var cells = [], i, j;
      for (i = 0; i < 4; i++) {
        for (j = 0; j < 4; j++) {
          var dead = (mode === "sparse" && (i + j) % 3 === 0);
          var gone = (mode === "chan" && j === 1);
          var c = S("rect", {x: px + i * 26, y: py + j * 26, width: 22, height: 22, rx: 3, fill: dead ? "#0e1217" : (gone ? "#0e1217" : C.blue), stroke: dead || gone ? C.line : "none", "stroke-dasharray": dead || gone ? "3 3" : "0"}, gg);
          cells.push([c, dead, gone]);
        }
      }
      return gg;
    }
    var gSparse = net(96, 200, "sparse");
    var gFact = net(96, 330, "fact");
    var gChan = net(330, 265, "chan");
    TX(p, 200, 224, "(b) sparse", {fs: 13, w: 700, fill: C.sub});
    TX(p, 200, 242, "irregular — GPU still slow", {fs: 12, fill: C.dim});
    TX(p, 200, 354, "(c) factorized", {fs: 13, w: 700, fill: C.sub});
    TX(p, 200, 372, "+1.01x only (Table 3)", {fs: 12, fill: C.dim});
    TX(p, 382, 386, "(d) channels", {fs: 13, w: 700, fill: C.teal, anchor: "middle"});
    TX(p, 382, 404, "rectangular — 2.50x", {fs: 12, fill: C.teal, anchor: "middle"});
    var note = chip(p, 96, 430, 366, 26, "delete a column: layer stays a plain conv, libraries stay fast", C.teal);
    return { update: function (t) {
      fade(gSparse, t, 0, 0.2);
      fade(gFact, t, 0.25, 0.45);
      fade(gChan, t, 0.5, 0.7);
      fade(note, t, 0.8, 1);
    } };
  }

  /* step 2 — layer as a sum over channels; LASSO zeroes redundant gates */
  function buildLasso(parent) {
    heading(parent, "Eqns 1-3: output = sum of channel contributions; LASSO picks the keepers");
    var p = panel(parent, 60, 148, 560, 320, "Y = sum_i beta_i * X_i W_i^T");
    TX(p, 84, 186, "min (1/2N) || Y - sum beta_i X_i W_i^T ||_F^2  +  lambda ||beta||_1", {fs: 14, fill: C.sub});
    TX(p, 84, 206, "s.t. ||beta||_0 <= c'  and  ||W_i||_F = 1  (blocks the all-zero trivial solution)", {fs: 13, fill: C.dim});
    var names = ["c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8"];
    var vals = [1.0, 0.92, 0.55, 0.1, 0.88, 0.06, 0.5, 0.84]; // correlated pairs: (1,2)(3,4)(5,6)(7,8)
    var bars = [], labs = [];
    names.forEach(function (nm, i) {
      var x = 96 + i * 64;
      TX(p, x + 19, 448, nm, {fs: 12, anchor: "middle", fill: C.dim});
      var b = S("rect", {x: x, y: 240, width: 38, height: 200, rx: 4, fill: vals[i] < 0.2 ? C.red : C.teal}, p);
      b._full = vals[i] * 190;
      b._dead = vals[i] < 0.2;
      bars.push(b);
      var v = TX(p, x + 19, 232, "", {fs: 12, anchor: "middle", fill: C.red, w: 700});
      labs.push(v);
    });
    var lamTx = TX(p, 596, 236, "", {fs: 15, w: 700, fill: C.orange, anchor: "end"});
    var q = panel(parent, 646, 148, 254, 320, "channel selection (Eqn 3)");
    TX(q, 664, 196, "Z_i = X_i W_i^T precomputed", {fs: 13, fill: C.sub});
    TX(q, 664, 216, "on 5000 calib images x10", {fs: 12, fill: C.dim});
    TX(q, 664, 236, "minutes on a CPU", {fs: 12, fill: C.dim});
    var cntTx = TX(q, 664, 280, "", {fs: 16, w: 700, fill: C.ink});
    var ruleTx = TX(q, 664, 310, "raise lambda until", {fs: 13, fill: C.sub});
    var rule2 = TX(q, 664, 330, "||beta||_0 <= c' (=4 here)", {fs: 13, w: 700, fill: C.teal});
    var note = chip(q, 664, 360, 218, 46, "keep one twin, zero its duplicate", C.blue);
    return { update: function (t) {
      var m = ease(seg(t, 0.15, 0.75));
      bars.forEach(function (b, i) {
        var target = b._dead ? 0 : b._full;
        var h = lerp(b._full, target, b._dead ? m : Math.min(1, m * 1.15));
        b.setAttribute("height", String(Math.max(0, h)));
        b.setAttribute("y", String(440 - Math.max(0, h)));
        if (b._dead) labs[i].textContent = m > 0.6 ? "0" : "";
      });
      lamTx.textContent = "lambda: " + (0.001 * Math.pow(1000, m)).toFixed(m < 0.5 ? 3 : 1);
      var kept = Math.round(lerp(8, 4, ease(seg(t, 0.3, 0.8))));
      cntTx.textContent = "kept channels: " + kept + " / 8";
      fade(ruleTx, t, 0.1, 0.3); fade(rule2, t, 0.2, 0.4); fade(note, t, 0.7, 0.9);
    } };
  }

  /* step 3 — least-squares re-fit absorbs the removed signal, then drop the twins */
  function buildRefit(parent) {
    heading(parent, "Eqn 4: re-fit kept filters (least squares), rescale, then delete channels");
    var p = panel(parent, 60, 148, 430, 320, "one layer (Fig. 2)");
    function grid(gx, gy, cols, rows, dead) {
      var gg = S("g", {}, p), cells = [];
      for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) {
        var isDead = dead && dead.indexOf(i) >= 0;
        var r = S("rect", {x: gx + i * 30, y: gy + j * 30, width: 26, height: 26, rx: 3, fill: isDead ? "#0e1217" : C.blue, stroke: isDead ? C.red : "none", "stroke-dasharray": isDead ? "4 3" : "0", "stroke-width": 2}, gg);
        cells.push(r);
      }
      return gg;
    }
    var gPrev = grid(96, 220, 8, 8, null);
    var gNow = grid(256, 220, 8, 8, null);
    TX(p, 136, 208, "prev layer", {fs: 13, anchor: "middle", fill: C.sub});
    TX(p, 296, 208, "this layer", {fs: 13, anchor: "middle", fill: C.sub});
    var szTx = TX(p, 136, 466, "8 -> 8 ch", {fs: 12, anchor: "middle", fill: C.dim});
    var a1 = arrow(p, 214, 340, 250, 340, C.dim);
    var dropPrev = [], dropNow = [];
    var deadCols = [1, 3, 5, 6], d, j;
    for (d = 0; d < deadCols.length; d++) {
      for (j = 0; j < 8; j++) {
        dropPrev.push(gPrev.children[deadCols[d] * 8 + j]);
        dropNow.push(gNow.children[deadCols[d] * 8 + j]);
      }
    }
    var q = panel(parent, 520, 148, 380, 320, "re-fit + rescale (Eqn 4)");
    TX(q, 540, 196, "min ||Y' - X' W'||_F^2,  X' = [b1 X1 ... bc Xc]", {fs: 13, fill: C.sub});
    TX(q, 540, 218, "closed form:  W' = (X'X)^-1 X'Y'  -- the kept filters", {fs: 12, fill: C.dim});
    TX(q, 540, 238, "learn to reproduce Y without the dead channels", {fs: 12, fill: C.dim});
    var r1 = TX(q, 540, 278, "rescale:  b_i <- b_i * ||W_i||_F", {fs: 14, w: 700, fill: C.teal});
    var r2 = TX(q, 540, 300, "W_i  <-  W_i / ||W_i||_F", {fs: 14, w: 700, fill: C.teal});
    var why = TX(q, 540, 330, "(keeps the layer's true input scaling)", {fs: 12, fill: C.dim});
    var kill = TX(q, 540, 372, "then: delete channel i here AND the", {fs: 14, w: 700, fill: C.red});
    var kill2 = TX(q, 540, 392, "matching input filters in the PREVIOUS layer", {fs: 14, w: 700, fill: C.red});
    var note = chip(q, 540, 412, 340, 40, "both removals are exact: real FLOPs, not sparsity", C.blue);
    return { update: function (t) {
      fade(q.children[2], t, 0, 0.15); fade(q.children[3], t, 0.05, 0.2); fade(q.children[4], t, 0.1, 0.25);
      fade(r1, t, 0.2, 0.4); fade(r2, t, 0.25, 0.45); fade(why, t, 0.3, 0.5);
      var m = ease(seg(t, 0.5, 0.85));
      dropPrev.forEach(function (c) { c.setAttribute("opacity", String(1 - m)); });
      dropNow.forEach(function (c) { c.setAttribute("opacity", String(1 - m)); });
      szTx.textContent = m > 0.9 ? "4 -> 4 ch" : "8 -> 8 ch";
      szTx.setAttribute("fill", m > 0.9 ? C.teal : C.dim);
      fade(a1, t, 0, 0.2); fade(kill, t, 0.55, 0.7); fade(kill2, t, 0.6, 0.75); fade(note, t, 0.8, 1);
    } };
  }

  /* step 4 — residual blocks need the Sec 3.3 enhancements */
  function buildResidual(parent) {
    heading(parent, "Sec 3.3: residual blocks get a channel sampler and re-targeting");
    var p = panel(parent, 60, 148, 560, 320, "multi-branch block");
    TX(p, 84, 186, "Y = Y1 + Y2   (branch 1 = conv stack, branch 2 = identity)", {fs: 13, fill: C.sub});
    var inB = S("rect", {x: 96, y: 290, width: 34, height: 34, rx: 6, fill: "#1a2330", stroke: C.line}, p);
    TX(p, 113, 344, "x", {fs: 13, anchor: "middle", fill: C.dim});
    var samp = S("g", {}, p);
    S("rect", {x: 170, y: 238, width: 150, height: 44, rx: 8, fill: "#1a2330", stroke: C.orange, "stroke-width": 1.5}, samp);
    TX(samp, 245, 256, "1st conv: channel sampler", {fs: 12, anchor: "middle", fill: C.orange, w: 700});
    TX(samp, 245, 272, "pick c0' inputs for Y1", {fs: 11, anchor: "middle", fill: C.dim});
    var b1 = S("rect", {x: 170, y: 300, width: 150, height: 44, rx: 8, fill: "#1a2330", stroke: C.teal, "stroke-width": 1.5}, p);
    TX(b1, 245, 318, "branch 1 (pruned)", {fs: 12, anchor: "middle", fill: C.teal, w: 700});
    TX(b1, 245, 334, "Y1' after pruning", {fs: 11, anchor: "middle", fill: C.dim});
    var b2 = S("rect", {x: 170, y: 360, width: 150, height: 44, rx: 8, fill: "#1a2330", stroke: C.blue, "stroke-width": 1.5}, p);
    TX(b2, 245, 378, "branch 2 (identity)", {fs: 12, anchor: "middle", fill: C.blue, w: 700});
    TX(b2, 245, 394, "Y2 untouched", {fs: 11, anchor: "middle", fill: C.dim});
    var sum = S("circle", {cx: 380, cy: 330, r: 16, fill: "#1a2330", stroke: C.line, "stroke-width": 1.5}, p);
    TX(sum, 380, 336, "+", {fs: 18, anchor: "middle", fill: C.ink});
    arrow(p, 130, 300, 165, 268, C.dim); arrow(p, 130, 312, 165, 318, C.dim); arrow(p, 130, 322, 165, 380, C.dim);
    arrow(p, 320, 260, 368, 318, C.dim); arrow(p, 320, 322, 362, 326, C.dim); arrow(p, 320, 382, 368, 344, C.dim);
    var retx = TX(p, 84, 440, "last conv target: Y' = Y1 - Y1' + Y2 (aim at the ORIGINAL sum)", {fs: 13, w: 700, fill: C.teal});
    var q = panel(parent, 646, 148, 254, 320, "ResNet-50, 2x speedup");
    function rowBar(ry, lbl, val, col) {
      TX(q, 664, ry, lbl, {fs: 12, fill: C.sub});
      var b = hbar(q, 664, ry + 6, 200, 12, col);
      TX(q, 872, ry + 16, String(val), {fs: 12, anchor: "end", fill: col});
      return b;
    }
    var bA = rowBar(200, "prune only", 8.0, C.red);
    var bB = rowBar(252, "+ Sec 3.3 fixes", 4.0, C.orange);
    var bC = rowBar(304, "+ fine-tune", 1.4, C.teal);
    TX(q, 664, 356, "top-5 error increase", {fs: 12, fill: C.dim});
    var note = chip(q, 664, 384, 218, 46, "unfixed pruning collapses — Table 6", C.blue);
    return { update: function (t) {
      fade(samp, t, 0.1, 0.3); fade(b1, t, 0.2, 0.4); fade(b2, t, 0.25, 0.45); fade(retx, t, 0.4, 0.6);
      var m1 = ease(seg(t, 0.35, 0.6)), m2 = ease(seg(t, 0.55, 0.8)), m3 = ease(seg(t, 0.7, 0.95));
      bA.setAttribute("width", String(lerp(0, 200 * 8.0 / 8.0, m1)));
      bB.setAttribute("width", String(lerp(0, 200 * 4.0 / 8.0, m2)));
      bC.setAttribute("width", String(lerp(0, 200 * 1.4 / 8.0, m3)));
      fade(note, t, 0.85, 1);
    } };
  }

  /* step 5 — measured results */
  function buildResults(parent) {
    heading(parent, "What it buys: tiny accuracy loss with fine-tuning, real wall-clock wins");
    var p = panel(parent, 60, 148, 580, 320, "VGG-16 top-5 error increase (Table 1)");
    var base = 440, scale = 240 / 22.0;
    var groups = [
      {x: 150, lab: "2x", a: 2.7, b: 0},
      {x: 340, lab: "4x", a: 7.9, b: 1.0},
      {x: 530, lab: "5x", a: 22.0, b: 1.7}
    ];
    var barsA = [], barsB = [], vals = [];
    groups.forEach(function (gr) {
      TX(p, gr.x, 462, gr.lab + " FLOPs", {fs: 13, anchor: "middle", fill: C.sub});
      var ha = S("rect", {x: gr.x - 42, y: base, width: 36, height: 0.001, rx: 4, fill: C.red}, p);
      var hb = S("rect", {x: gr.x + 6, y: base, width: 36, height: 0.001, rx: 4, fill: C.teal}, p);
      barsA.push(ha); barsB.push(hb);
      var va = TX(p, gr.x - 24, base - 6, "", {fs: 12, anchor: "middle", fill: C.red});
      var vb = TX(p, gr.x + 24, base - 6, "", {fs: 12, anchor: "middle", fill: C.teal, w: 700});
      vals.push([va, vb, ha, hb, gr.a, gr.b]);
    });
    var lgA = chip(p, 96, 186, 118, 24, "no fine-tune", C.red);
    var lgB = chip(p, 224, 186, 150, 24, "ours + fine-tune", C.teal);
    var q = panel(parent, 660, 148, 240, 320, "measured speed");
    TX(q, 678, 196, "VGG-16 forward pass:", {fs: 13, fill: C.sub});
    var g1 = hbar(q, 678, 206, 200, 12, C.dim);
    TX(q, 678, 236, "8.144 ms", {fs: 12, fill: C.dim});
    var g2 = hbar(q, 678, 250, 200, 12, C.teal);
    TX(q, 678, 280, "3.264 ms", {fs: 12, fill: C.teal});
    var sp = TX(q, 678, 312, "= 2.50x faster", {fs: 16, w: 700, fill: C.teal});
    TX(q, 678, 348, "Faster R-CNN:", {fs: 13, fill: C.sub});
    var r1 = TX(q, 678, 368, "220 ms / 68.7 mAP", {fs: 12, fill: C.dim});
    var r2 = TX(q, 678, 386, "94 ms / 66.9 mAP", {fs: 12, fill: C.teal});
    var note = chip(q, 678, 404, 204, 46, "FLOP savings become real speed", C.blue);
    return { update: function (t) {
      vals.forEach(function (v, i) {
        var m = ease(seg(t, 0.1 + i * 0.15, 0.45 + i * 0.15));
        var hA = Math.max(0.001, v[4] * scale * m);
        v[2].setAttribute("height", String(hA));
        v[2].setAttribute("y", String(base - hA));
        v[0].textContent = m > 0.95 ? String(v[4]) : "";
        v[0].setAttribute("y", String(base - hA - 6));
        var hB = Math.max(0.001, v[5] * scale * m);
        v[3].setAttribute("height", String(hB));
        v[3].setAttribute("y", String(base - hB));
        v[1].textContent = m > 0.95 ? String(v[5]) : "";
        v[1].setAttribute("y", String(base - hB - 6));
      });
      fade(lgA, t, 0, 0.1); fade(lgB, t, 0.05, 0.15);
      g1.setAttribute("width", String(200 * ease(seg(t, 0.2, 0.5))));
      g2.setAttribute("width", String(200 * 3.264 / 8.144 * ease(seg(t, 0.4, 0.7))));
      fade(sp, t, 0.6, 0.75); fade(r1, t, 0.7, 0.8); fade(r2, t, 0.75, 0.85); fade(note, t, 0.85, 1);
    } };
  }

  var STEPS = [];
  var svg, style, g, footerTx, indTx, capTx, playBtn, playing = false, raf = 0, t0 = 0, stepIx = 0;
  var current = null;

  step("Sparse connections and factorized convs compress on paper but leave the runtime almost untouched - only removing whole channels shrinks a layer without making it irregular.", "Fig 1 (taxonomy); Table 3 (measured speedups)", buildTaxonomy);
  step("Every layer solves for channel gates beta_i. With an L1 penalty and lambda raised until only c-prime channels survive, redundant - often correlated - channels go to exactly zero.", "Eqns 1-3, Sec 3.1-3.2; calibration = 5000 images x 10 samples, minutes on CPU", buildLasso);
  step("Zeroed gates leave the output unexplained, so kept filters are re-fit by least squares and rescaled - only then are the dead channels and the previous layer's matching filters deleted.", "Eqn 4; Fig 2 (geometry of the two removals)", buildRefit);
  step("Residual branches break plain layerwise pruning: the first conv gets a channel sampler, and the last conv targets Y1 - Y1-prime + Y2 so the pruned branch still feeds the original sum.", "Sec 3.3; Table 6: ResNet-50 error increase 8.0 -> 4.0 -> 1.4", buildResidual);
  step("After a short fine-tune: VGG-16 loses 0 / 1.0 / 1.7 top-5 points at 2x/4x/5x FLOPs, while GPU forward time drops 8.144 ms -> 3.264 ms.", "Tables 1, 3, 5; Xception-style nets need BN handling (Table 7)", buildResults);

  function show(ix) {
    stepIx = clamp(ix, 0, STEPS.length - 1);
    while (g.firstChild) g.removeChild(g.firstChild);
    S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, g);
    S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, g);
    TX(g, 40, 54, TITLE, {fs: 27, w: 800});
    TX(g, 40, 84, SUBTITLE, {fs: 15, fill: C.sub});
    current = STEPS[stepIx].build(g);
    footerTx = TX(g, 40, 522, STEPS[stepIx].footer, {fs: 14, fill: C.dim});
    indTx.textContent = (stepIx + 1) + " / " + STEPS.length;
    capTx.textContent = STEPS[stepIx].caption;
    t0 = 0;
    if (!playing) current.update(1);
  }

  function frame(now) {
    var t = clamp((now - t0) / DUR, 0, 1);
    current.update(playing ? t : 1);
    if (playing && t >= 1 && now - t0 > DUR + HOLD) {
      if (stepIx < STEPS.length - 1) { show(stepIx + 1); return; }
      playing = false; playBtn.textContent = "Play";
    }
    raf = requestAnimationFrame(frame);
  }

  var CSS = ".pwa-wrap{background:#0e1217;border-radius:12px;overflow:hidden}" +
    ".pwa-cap{padding:8px 40px;font-size:14px;color:#9aa8b6;min-height:20px}" +
    ".pwa-ctl{display:flex;gap:8px;padding:4px 40px 16px;align-items:center}" +
    ".pwa-ctl button{background:#1a2330;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:4px 14px;font-size:13px;cursor:pointer}" +
    ".pwa-ind{font-size:12px;color:#66737f;margin-left:auto}";

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    var wrap = document.createElement("div");
    wrap.className = "pwa-wrap";
    el.appendChild(wrap);
    svg = S("svg", {viewBox: "0 0 960 540", width: "100%"}, wrap);
    var defs = S("defs", {}, svg);
    var mk = S("marker", {id: "pwaArr", viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse"}, defs);
    S("path", {d: "M 0 0 L 10 5 L 0 10 z", fill: C.dim}, mk);
    g = S("g", {}, svg);
    var cap = document.createElement("div");
    cap.className = "pwa-cap";
    wrap.appendChild(cap);
    capTx = cap;
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    wrap.appendChild(ctl);
    var prevBtn = document.createElement("button"); prevBtn.textContent = "Prev";
    playBtn = document.createElement("button"); playBtn.textContent = "Play";
    var nextBtn = document.createElement("button"); nextBtn.textContent = "Next";
    var ind = document.createElement("span"); ind.className = "pwa-ind";
    ctl.appendChild(prevBtn); ctl.appendChild(playBtn); ctl.appendChild(nextBtn); ctl.appendChild(ind);
    indTx = ind;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var q = new URLSearchParams(location.search).get("step");
    playing = !reduced && !q;
    show(q ? parseInt(q, 10) - 1 : 0);
    prevBtn.onclick = function () { show(stepIx - 1); };
    nextBtn.onclick = function () { show(stepIx + 1); };
    playBtn.onclick = function () {
      playing = !playing;
      playBtn.textContent = playing ? "Pause" : "Play";
      if (playing) t0 = 0;
    };
    raf = requestAnimationFrame(frame);
    function destroy() {
      cancelAnimationFrame(raf);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      if (style.parentNode) style.parentNode.removeChild(style);
      el._pwaDestroy = null;
    }
    el._pwaDestroy = destroy;
    return {destroy: destroy};
  }

  window.PaperAnim = {mount: mount};
})();