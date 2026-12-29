/* srcnn-tpami2016.js — animation for "Image Super-Resolution Using Deep
   Convolutional Networks" — Dong, Loy, He, Tang — TPAMI 2016.
   6 scenes: ill-posed SR -> 3-layer CNN -> sparse-coding analogy ->
   training -> ablations -> headline results. */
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
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color || C.line, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function card(g, x, y, w, h, color) {
    S("rect", { x: x, y: y, width: w, height: h, fill: "#151c25", rx: 6, stroke: color || C.line }, g);
  }
  function hbar(g, x, y, wmax, frac, color, valTxt) {
    S("rect", { x: x, y: y, width: Math.round(wmax * frac), height: 16, fill: color, rx: 3 }, g);
    TX(g, x + Math.round(wmax * frac) + 8, y + 13, valTxt, { "font-size": 13, "font-weight": 700, fill: color });
  }

  /* ============ Scene 1: ill-posed SR and the classical answer ============ */
  step("Super-resolution is ill-posed: one low-res image, many high-res truths",
    "Figure 1 teaser — on one crop (values read from the figure; not stated in the text): bicubic 24.04 dB, sparse coding 25.58, SRCNN 27.95.", function (g) {
    card(g, 45, 126, 420, 300, C.line);
    TX(g, 60, 152, "THE TASK", { "font-size": 12, "font-weight": 700, fill: C.sub });
    /* LR tile */
    S("rect", { x: 70, y: 172, width: 84, height: 84, fill: "#233041", stroke: C.blue, "stroke-width": 1.5 }, g);
    TX(g, 112, 220, "LR", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    TX(g, 70, 278, "low-res input Y", { "font-size": 11.5, fill: C.sub });
    /* fan of possible HR */
    arrowHead(168, 214, "r", C.dim, g);
    S("line", { x1: 160, y1: 214, x2: 200, y2: 214, stroke: C.dim, "stroke-width": 1.5 }, g);
    var ys = [168, 196, 224, 252];
    for (var i = 0; i < 4; i++) {
      S("rect", { x: 204, y: ys[i], width: 56, height: 22, fill: "#1b2531", stroke: i === 1 ? C.teal : C.grey }, g);
    }
    TX(g, 204, 296, "infinitely many HR", { "font-size": 11.5, fill: C.sub });
    TX(g, 204, 312, "images explain Y", { "font-size": 11.5, fill: C.sub });
    /* external prior note */
    card(g, 70, 330, 370, 76, C.grey);
    TX(g, 84, 354, "Classical answer: an external prior", { "font-size": 12.5, "font-weight": 700, fill: C.ink });
    TX(g, 84, 374, "Sparse coding: match each patch to a", { "font-size": 11.5, fill: C.sub });
    TX(g, 84, 390, "dictionary, then average overlaps.", { "font-size": 11.5, fill: C.sub });
    /* right card: cost of the classical pipeline */
    card(g, 495, 126, 420, 300, C.line);
    TX(g, 510, 152, "WHAT IT COSTS", { "font-size": 12, "font-weight": 700, fill: C.sub });
    var rows = [
      ["Test time", "solves an optimization per patch"],
      ["Tuning", "dictionary, mapping, averaging: separate"],
      ["Scale", "bigger data or models strain the pipeline"],
      ["Stages", "3 hand-designed blocks, one loss nowhere"]
    ];
    for (var r = 0; r < 4; r++) {
      TX(g, 510, 186 + r * 52, rows[r][0], { "font-size": 12.5, "font-weight": 700, fill: C.red });
      TX(g, 510, 204 + r * 52, rows[r][1], { "font-size": 11.5, fill: C.sub });
    }
    strip(g, 462, "The paper: replace the whole pipeline with ONE learned network", C.teal);
  });

  /* ============ Scene 2: the three-layer CNN ============ */
  step("SRCNN = three convolutional layers, each one stage of the old pipeline",
    "Figure 2 — patch extraction (9x9, 64 filters), non-linear mapping (1x1, 32), reconstruction (5x5).", function (g) {
    card(g, 45, 126, 560, 300, C.line);
    var bx = [70, 250, 430], bw = 150, by = 200, bh = 90;
    var names = ["9x9 x 64", "1x1 x 32", "5x5 x 1"];
    var subs = ["+ ReLU", "+ ReLU", "no ReLU"];
    var cols = [C.blue, C.purple, C.teal];
    for (var i = 0; i < 3; i++) {
      card(g, bx[i], by, bw, bh, cols[i]);
      TX(g, bx[i] + bw / 2, by + 38, names[i], { "font-size": 15, "font-weight": 700, fill: cols[i], "text-anchor": "middle" });
      TX(g, bx[i] + bw / 2, by + 62, subs[i], { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      if (i < 2) arrowHead(bx[i] + bw + 14, by + bh / 2, "r", C.dim, g);
    }
    TX(g, 70, 176, "upscaled image Y", { "font-size": 11.5, fill: C.sub });
    TX(g, 505, 312, "HR output F(Y)", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 70, 330, "Receptive field: 9 + (1-1) + 5 = 13 pixels", { "font-size": 12.5, fill: C.ink });
    TX(g, 70, 356, "8,032 parameters total (9-1-5, 64/32)", { "font-size": 12.5, fill: C.ink });
    TX(g, 70, 382, "Dense convs at test time: no per-image solve", { "font-size": 12.5, fill: C.sub });
    /* right: role mapping */
    card(g, 635, 126, 280, 300, C.line);
    TX(g, 650, 152, "EACH LAYER REPLACES", { "font-size": 11.5, "font-weight": 700, fill: C.sub });
    var map = [
      ["LR dictionary", "projection"],
      ["non-linear", "mapping"],
      ["HR dictionary +", "averaging"]
    ];
    for (var m = 0; m < 3; m++) {
      TX(g, 650, 190 + m * 76, map[m][0], { "font-size": 12, "font-weight": 700, fill: cols[m] });
      TX(g, 650, 208 + m * 76, map[m][1], { "font-size": 12, "font-weight": 700, fill: cols[m] });
    }
    strip(g, 462, "Bicubic upscale first; the CNN only refines at full size", C.blue);
  });
  /* ============ Scene 3: sparse coding, redrawn ============ */
  step("Every stage of sparse coding is a filter plus a nonlinearity - so learn the filters",
    "Figure 3 — dictionary projection, mapping and averaging all become convolutions.", function (g) {
    var cx = [200, 480, 760], w = 250;
    var top = ["project patch onto", "LR dictionary", "sparse codes", "n1 coefficients", "HR dictionary", "+ overlap average"];
    var bot = ["conv 9x9, 64 filters", "conv 1x1, 32 filters", "conv 5x5, 1 filter"];
    for (var i = 0; i < 3; i++) {
      var x = cx[i] - w / 2;
      card(g, x, 150, w, 74, C.grey);
      TX(g, cx[i], 178, top[i * 2], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, cx[i], 196, top[i * 2 + 1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      if (i === 0) TX(g, cx[i], 212, "", { "font-size": 1 }, g);
      arrowHead(cx[i], 244, "d", C.teal, g);
      S("line", { x1: cx[i], y1: 228, x2: cx[i], y2: 236, stroke: C.teal, "stroke-width": 1.5 }, g);
      card(g, x, 262, w, 56, C.teal);
      TX(g, cx[i], 296, bot[i], { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    }
    TX(g, 480, 140, "SPARSE-CODING PIPELINE (top)  ->  SRCNN LAYERS (bottom)", { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
    card(g, 45, 344, 870, 82, C.line);
    TX(g, 60, 372, "The analogy also sets hyper-parameters: f3 < f1 trusts the patch centre;", { "font-size": 12, fill: C.ink });
    TX(g, 60, 392, "n2 < n1 because the mapped codes are sparser. ReLU keeps codes nonnegative.", { "font-size": 12, fill: C.ink });
    TX(g, 60, 412, "Difference: SRCNN optimizes dictionaries, mapping and averaging jointly.", { "font-size": 12, fill: C.teal });
    strip(g, 462, "One interpretation turns a hand-built pipeline into a trainable network", C.purple);
  });

  /* ============ Scene 4: training ============ */
  step("Training data is synthesized on the fly; one MSE loss trains everything",
    "Sec. 3-4 — 33x33 sub-images, Gaussian blur + subsample + bicubic; SGD with per-layer learning rates.", function (g) {
    card(g, 45, 126, 420, 300, C.line);
    TX(g, 60, 152, "SYNTHESIZING (Y, X) PAIRS", { "font-size": 11.5, "font-weight": 700, fill: C.sub });
    var chain = ["HR sub-image X, 33x33 crop", "blur with a Gaussian kernel", "subsample by the factor s", "bicubic x s  ->  low-res Y"];
    for (var i = 0; i < 4; i++) {
      var y = 170 + i * 48;
      card(g, 70, y, 370, 34, i === 3 ? C.blue : C.grey);
      TX(g, 84, y + 22, chain[i], { "font-size": 12, fill: i === 3 ? C.blue : C.ink });
      if (i < 3) arrowHead(255, y + 42, "d", C.dim, g);
    }
    TX(g, 60, 386, "91-image set, stride 14 -> 24,800 sub-images", { "font-size": 11.5, fill: C.sub });
    TX(g, 60, 404, "ImageNet sub-images (training set)", { "font-size": 11.5, fill: C.sub });
    /* right: optimization */
    card(g, 495, 126, 420, 300, C.line);
    TX(g, 510, 152, "OPTIMIZATION", { "font-size": 11.5, "font-weight": 700, fill: C.sub });
    var opt = [
      ["Loss", "MSE between F(Y;Theta) and X"],
      ["Solver", "SGD + backprop, all layers jointly"],
      ["Init", "Gaussian, std 0.001; biases zero"],
      ["Learning rate", "1e-4 layers 1-2; 1e-5 layer 3"],
      ["Budget", "8 x 10^8 backpropagations"],
      ["Size", "8,032 params - 91 images cannot overfit"]
    ];
    for (var r = 0; r < 6; r++) {
      TX(g, 510, 182 + r * 40, opt[r][0], { "font-size": 12, "font-weight": 700, fill: C.orange });
      TX(g, 640, 182 + r * 40, opt[r][1], { "font-size": 11.5, fill: C.ink });
    }
    strip(g, 462, "Small learning rate on the reconstruction layer is what makes it converge", C.orange);
  });
  /* ============ Scene 5: ablations ============ */
  step("Two dials the paper turns: width (speed-quality) and filter size (context)",
    "Tables 1 and Fig. 7 — Set5 at x3, trained on ImageNet, 8e8 backprops.", function (g) {
    card(g, 45, 126, 420, 300, C.line);
    TX(g, 60, 152, "WIDTH: PSNR dB / sec per image", { "font-size": 11.5, "font-weight": 700, fill: C.sub });
    var wid = [["128/64", 32.60, "32.60 / 0.60 s", C.red], ["64/32", 32.52, "32.52 / 0.18 s", C.orange], ["32/16", 32.26, "32.26 / 0.05 s", C.blue]];
    for (var i = 0; i < 3; i++) {
      var y = 186 + i * 56;
      TX(g, 60, y + 13, wid[i][0], { "font-size": 12, "font-weight": 700, fill: C.ink });
      hbar(g, 130, y, 170, (wid[i][1] - 32.0) / 0.8, wid[i][3], wid[i][2]);
    }
    TX(g, 60, 372, "3.3x slower for +0.08 dB (128/64 vs 64/32); even 32/16 beats SC", { "font-size": 11.5, fill: C.sub });
    TX(g, 60, 390, "(31.42 dB) - width is a clean speed-quality dial.", { "font-size": 11.5, fill: C.sub });
    card(g, 495, 126, 420, 300, C.line);
    TX(g, 510, 152, "FILTER SIZE: more context helps", { "font-size": 11.5, "font-weight": 700, fill: C.sub });
    var fs = [["9-1-5", 32.52, "32.52", C.grey], ["11-1-7", 32.57, "32.57", C.blue], ["9-3-5", 32.66, "32.66", C.purple], ["9-5-5", 32.75, "32.75", C.teal]];
    for (var j = 0; j < 4; j++) {
      var y2 = 182 + j * 48;
      TX(g, 510, y2 + 13, fs[j][0], { "font-size": 12, "font-weight": 700, fill: C.ink });
      hbar(g, 580, y2, 150, (fs[j][1] - 32.4) / 0.5, fs[j][3], fs[j][2] + " dB");
    }
    TX(g, 510, 386, "Params 8,032 / 24,416 / 57,184. Deeper 4-5", { "font-size": 11.5, fill: C.sub });
    TX(g, 510, 404, "layer nets converged slower, never better.", { "font-size": 11.5, fill: C.sub });
    strip(g, 462, "Bigger filters: yes. More layers: not in 2016.", C.blue);
  });

  /* ============ Scene 6: headline ============ */
  step("Headline: state-of-the-art quality at CPU-friendly speed",
    "Tables 2 and 5 — Set5 x3; color column is PSNR of the full RGB image.", function (g) {
    card(g, 45, 126, 470, 300, C.line);
    TX(g, 60, 152, "Set5 x3 PSNR (dB)", { "font-size": 11.5, "font-weight": 700, fill: C.sub });
    var m = [["Bicubic", 30.39, C.grey], ["SC", 31.42, C.blue], ["KK", 32.28, C.orange], ["A+", 32.59, C.purple], ["SRCNN", 32.75, C.teal]];
    for (var i = 0; i < 5; i++) {
      var y = 178 + i * 46;
      TX(g, 60, y + 13, m[i][0], { "font-size": 12, "font-weight": 700, fill: i === 4 ? C.teal : C.ink });
      hbar(g, 150, y, 200, (m[i][1] - 29.5) / 3.6, m[i][2], m[i][1].toFixed(2));
    }
    TX(g, 60, 408, "+1.33 dB over the sparse-coding baseline", { "font-size": 11.5, fill: C.teal });
    card(g, 545, 126, 370, 300, C.line);
    TX(g, 560, 152, "COLOR: RGB beats Y-only", { "font-size": 11.5, "font-weight": 700, fill: C.sub });
    var col = [["RGB joint", 36.44, C.teal], ["Y only", 36.37, C.blue], ["Bicubic", 34.57, C.grey], ["YCbCr", 33.47, C.red]];
    for (var j = 0; j < 4; j++) {
      var y2 = 186 + j * 52;
      TX(g, 560, y2 + 13, col[j][0], { "font-size": 11.5, "font-weight": 700, fill: C.ink });
      hbar(g, 645, y2, 160, (col[j][1] - 33.0) / 3.6, col[j][2], col[j][1].toFixed(2));
    }
    TX(g, 560, 402, "RGB channels are cross-correlated;", { "font-size": 11, fill: C.sub });
    TX(g, 560, 418, "one network exploits it (c = 3).", { "font-size": 11, fill: C.sub });
    strip(g, 462, "0.18 s per image on a 3.10 GHz CPU - faster than a number of example-based methods", C.teal);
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
    TX(svg, 40, 54, "SRCNN: Image Super-Resolution Using Deep Convolutional Networks", { "font-size": 22, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Dong, Loy, He, Tang — TPAMI 2016 — sparse coding redrawn as a 3-layer CNN", { "font-size": 17, fill: C.sub });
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