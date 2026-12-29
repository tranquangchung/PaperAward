/* Tensor Fusion Network for Multimodal Sentiment Analysis (Zadeh et al., EMNLP 2017) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/tfn-emnlp2017.js"></script>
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
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    var w = Math.max(4, wMax * val / vmax);
    S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 10, y + 17, val % 1 ? val.toFixed(1) : String(val), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }

  /* ---------- Scene 1: why words alone fail ---------- */
  step("\"This movie is sick\" reads positive - until the frown shows the sarcasm.", "", function (g) {
    panel(g, 40, 110, 440, 300, "Language alone is ambiguous");
    S("rect", { x: 62, y: 158, width: 396, height: 44, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 80, 186, "\"This movie is sick ...\"", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 446, 186, "?", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "end" });
    TX(g, 62, 230, "\"sick\" alone: slang-positive or ill?", { "font-size": 14, fill: C.sub });
    bullets(g, 62, 268, [
      "sentiment is multimodal: words, face, voice.",
      "the same transcript spans positive,",
      "negative and neutral in CMU-MOSI",
      "(2199 opinionated video segments)."
    ], C.sub, 14, 24);

    panel(g, 500, 110, 420, 300, "Add the other channels", C.teal);
    S("rect", { x: 522, y: 158, width: 376, height: 44, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 538, 186, "\"...\" + smiling face", { "font-size": 15, "font-weight": 700, fill: C.teal });
    TX(g, 886, 186, "++", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
    S("rect", { x: 522, y: 214, width: 376, height: 44, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 538, 242, "\"...\" + frown + flat tone", { "font-size": 15, fill: C.ink });
    TX(g, 886, 242, "−−", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "end" });
    TX(g, 522, 300, "sarcasm hides in HOW it is said -", { "font-size": 13, fill: C.sub });
    TX(g, 522, 320, "text alone cannot see it.", { "font-size": 13, fill: C.sub });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "CMU-MOSI: 2199 segments, 93 speakers; sentiment labeled -3..+3 by five annotators.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 2: three modalities, three extractors ---------- */
  step("Each modality becomes one sequence: words, face dynamics, voice - at different rates.", "", function (g) {
    panel(g, 40, 110, 280, 280, "Language", C.blue);
    bullets(g, 60, 162, [
      "raw text transcript",
      "GloVe 300-d word vectors",
      "one vector per token,",
      "fed to a forget-gated LSTM",
      "(ht in R^128)",
      "then one fully connected",
      "layer -> zl in R^128"
    ], C.sub, 14, 24);

    panel(g, 340, 110, 280, 280, "Vision", C.orange);
    bullets(g, 360, 162, [
      "FACET: 7 basic + 2 advanced",
      "emotions, 20 action units",
      "OpenFace: head pose, 68",
      "face landmarks",
      "sampled at 30 Hz,",
      "mean-pooled over the",
      "segment -> visual features"
    ], C.sub, 14, 24);

    panel(g, 640, 110, 280, 280, "Acoustics", C.purple);
    bullets(g, 660, 162, [
      "COVAREP: 12 MFCCs,",
      "pitch, glottal features",
      "(GCI, IAIF), peak slope,",
      "MDQ, Liljencrants-Fant",
      "sampled at 100 Hz,",
      "mean-pooled over the",
      "segment -> acoustic features"
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.orange }, g);
    TX(g, 62, 459, "All three sequences describe the SAME 4.2-second opinion segment of the video.",
      { "font-size": 15, "font-weight": 700, fill: C.orange });
  });

  /* ---------- Scene 3: embedding subnetworks ---------- */
  step("Each stream is squeezed into one embedding by its own subnetwork Ul.", "", function (g) {
    panel(g, 40, 110, 880, 290, "Three subnetworks Ul, one per modality");
    var rows = [
      { y: 162, name: "Language", c: C.blue, chain: ["LSTM ht in R^128", "FC layer", "zl  in R^128"] },
      { y: 228, name: "Visual", c: C.orange, chain: ["3 hidden layers x32 ReLU", "on visual features", "zv  in R^32"] },
      { y: 294, name: "Acoustic", c: C.purple, chain: ["3 hidden layers x32 ReLU", "on acoustic features", "za  in R^32"] }
    ];
    for (var r = 0; r < rows.length; r++) {
      var row = rows[r];
      TX(g, 60, row.y + 26, row.name, { "font-size": 14, "font-weight": 700, fill: row.c });
      for (var i = 0; i < 3; i++) {
        var x = 180 + i * 250;
        S("rect", { x: x, y: row.y, width: 210, height: 40, rx: 8, fill: C.bg, stroke: i === 2 ? row.c : C.line }, g);
        TX(g, x + 105, row.y + 25, row.chain[i], { "font-size": 13, "font-weight": 700, fill: i === 2 ? row.c : C.ink, "text-anchor": "middle" });
        if (i < 2) arrow(g, x + 210, row.y + 20, x + 248, row.y + 20, C.dim);
      }
    }
    TX(g, 60, 378, "dropout p = 0.15 on every hidden layer of Uv, Ua and the shared decision layer Us.",
      { "font-size": 13, fill: C.sub });

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.blue }, g);
    TX(g, 62, 459, "Output: zl (128), zv (32), za (32) - three vectors ready to interact.",
      { "font-size": 15, "font-weight": 700, fill: C.blue });
  });

  /* ---------- Scene 4: the outer product ---------- */
  step("Append a constant 1, take the outer product: a 129 x 33 x 33 cube of all interactions.", "", function (g) {
    panel(g, 40, 110, 430, 300, "z^m = [zl;1] (x) [zv;1] (x) [za;1]");
    S("rect", { x: 62, y: 160, width: 170, height: 38, rx: 8, fill: C.bg, stroke: C.blue }, g);
    TX(g, 74, 184, "[zl;1]  129", { "font-size": 13, "font-weight": 700, fill: C.blue });
    S("rect", { x: 62, y: 210, width: 110, height: 38, rx: 8, fill: C.bg, stroke: C.orange }, g);
    TX(g, 74, 234, "[zv;1]  33", { "font-size": 13, "font-weight": 700, fill: C.orange });
    S("rect", { x: 62, y: 260, width: 110, height: 38, rx: 8, fill: C.bg, stroke: C.purple }, g);
    TX(g, 74, 284, "[za;1]  33", { "font-size": 13, "font-weight": 700, fill: C.purple });
    TX(g, 62, 344, "the trailing 1 keeps zl's mean:", { "font-size": 13, fill: C.sub });
    TX(g, 62, 364, "z^m[1, j, k] = zl[j] survives.", { "font-size": 13, fill: C.sub });

    panel(g, 500, 110, 420, 300, "7 subtensors, no parameters", C.teal);
    bullets(g, 522, 170, [
      "3 unimodal:  zl[j] x 1 x 1",
      "              zv[j] x 1 x 1",
      "              za[j] x 1 x 1",
      "3 bimodal:   zl[j] x zv[k] x 1",
      "              zl[j] x 1 x za[k]",
      "              1 x zv[j] x za[k]",
      "1 trimodal:  zl[j] x zv[k] x za[l]",
      "no interaction weights at all."
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Every unimodal, bimodal and trimodal product term is a subtensor of z^m.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 5: early fusion vs tensor fusion ---------- */
  step("Concatenation cannot multiply features; the cube's subtensors can.", "", function (g) {
    panel(g, 40, 110, 430, 300, "Early fusion (concat)", C.red);
    S("rect", { x: 62, y: 160, width: 386, height: 40, rx: 8, fill: C.bg, stroke: C.line }, g);
    TX(g, 76, 186, "[ zl (128) | zv (32) | za (32) ]", { "font-size": 14, "font-weight": 700, fill: C.ink });
    bullets(g, 62, 240, [
      "one flat 192-d vector;",
      "interactions only if the network",
      "happens to learn the products.",
      "no explicit cross-modal terms."
    ], C.sub, 14, 24);
    arrow(g, 255, 210, 255, 232, C.red);

    panel(g, 500, 110, 420, 300, "Tensor fusion (TFN)", C.teal);
    S("rect", { x: 522, y: 160, width: 376, height: 40, rx: 8, fill: C.bg, stroke: C.teal }, g);
    TX(g, 536, 186, "z^m  in  R^{129 x 33 x 33}", { "font-size": 14, "font-weight": 700, fill: C.teal });
    bullets(g, 522, 240, [
      "products are in the input itself:",
      "zl x zv x za terms arrive ready-made,",
      "Us then just reads them out.",
      "shared Us for all 3 tasks."
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.red }, g);
    TX(g, 62, 459, "Decision layer: sigmoid+BCE (binary), softmax+CE (5-class), sigmoid+MSE (regression).",
      { "font-size": 15, "font-weight": 700, fill: C.orange });
  });

  /* ---------- Scene 6: headline results ---------- */
  step("TFN beats every 2017 multimodal baseline on CMU-MOSI binary and five-class accuracy.", "", function (g) {
    panel(g, 40, 110, 560, 300, "Binary accuracy, CMU-MOSI (Table 1)");
    hbar(g, 250, 160, 260, 85.7, 100, C.dim, "Human");
    hbar(g, 250, 200, 260, 77.1, 100, C.teal, "TFN");
    hbar(g, 250, 240, 260, 73.1, 100, C.blue, "C-MKL");
    hbar(g, 250, 280, 260, 73.0, 100, C.blue, "SAL-CNN");
    hbar(g, 250, 320, 260, 71.6, 100, C.line, "SVM-MD");
    TX(g, 62, 372, "TFN: +4.0 over the best prior model;", { "font-size": 13, fill: C.sub });
    TX(g, 62, 392, "five-class 42.0 vs 35.3, both SOTA.", { "font-size": 13, fill: C.sub });

    panel(g, 620, 110, 300, 300, "Ablation (Table 2)", C.orange);
    bullets(g, 642, 170, [
      "language only:   74.8",
      "bimodal pairs:   ~75",
      "no trimodal:     75.3",
      "full TFN:        77.1",
      "",
      "the trimodal subtensors",
      "carry +1.8 binary accuracy."
    ], C.sub, 14, 24);

    S("rect", { x: 40, y: 430, width: 880, height: 46, rx: 12, fill: C.panel, stroke: C.teal }, g);
    TX(g, 62, 459, "Explicit multimodal interactions beat concatenation - even language alone leads 2017 baselines.",
      { "font-size": 15, "font-weight": 700, fill: C.teal });
  });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Words can lie", "Three channels", "One vector per stream", "The outer product", "Concat vs cube", "New state of the art"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Tensor Fusion Network for Multimodal Sentiment Analysis (Zadeh et al., EMNLP 2017)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();