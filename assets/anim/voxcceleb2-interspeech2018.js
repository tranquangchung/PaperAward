/* VoxCeleb2 (Interspeech 2018) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: the data drought ---------- */
  step("Speaker data was tiny: 153k utterances vs millions of face images",
    "Before 2018, speaker recognition had no in-the-wild corpus at face-dataset scale", function (g) {
    S("rect", { x: 70, y: 112, width: 380, height: 140, rx: 10, fill: "#141b23", stroke: C.dim, "stroke-width": 1.5 }, g);
    TX(g, 260, 140, "VoxCeleb1 (2017)", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(g, 260, 170, "1,251 speakers · 22,496 videos", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 260, 194, "153,516 utterances · 352 hours", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 260, 222, "test list: only 40 speakers", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 510, y: 112, width: 380, height: 140, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 700, 140, "Face datasets", { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 700, 170, "millions of images", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 700, 194, "VGGFace2 · MS-Celeb-1M · MegaFace", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, 700, 222, "deep face nets thrived on them", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    S("line", { x1: 458, y1: 182, x2: 502, y2: 182, stroke: C.red, "stroke-width": 2 }, g);
    TX(g, 480, 168, "10×", { "font-size": 14, "font-weight": 800, fill: C.red, "text-anchor": "middle" });
    var cards = [
      ["8.8% EER", "i-vectors + PLDA, the standard"],
      ["7.8% EER", "VGG-M contrastive, same data"],
      ["hand-curated", "the only way to grow speech data"]
    ];
    for (var i = 0; i < 3; i++) {
      var x = 90 + i * 270;
      S("rect", { x: x, y: 280, width: 240, height: 64, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, x + 120, 306, cards[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, x + 120, 328, cards[i][1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    var cnt = makeCounters(g, [
      { x: 240, c: C.dim, label: "speakers in 2017" },
      { x: 480, c: C.sub, label: "utterances available" },
      { x: 720, c: C.red, label: "best EER then" }
    ]);
    cnt.set(["1,251", "153k", "8.8%"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 2: the curation pipeline ---------- */
  step("Seven automatic stages turn YouTube clips into labelled speech",
    "Every gate uses a conservative threshold, so label errors stay rare without manual review", function (g) {
    var stages = [
      "top 100 videos per POI",
      "SSD face detect + track",
      "ResNet-50 face verify",
      "SyncNet: face is talking",
      "dedup: distance < 0.1",
      "nationality labels: 145"
    ];
    var i, x, y;
    for (i = 0; i < 6; i++) {
      x = 60 + (i % 3) * 300;
      y = 120 + Math.floor(i / 3) * 110;
      S("rect", { x: x, y: y, width: 260, height: 64, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, x + 130, y + 26, "stage " + (i + 1), { "font-size": 11, fill: C.blue, "text-anchor": "middle" });
      TX(g, x + 130, y + 46, stages[i], { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
      if (i % 3 < 2) {
        S("line", { x1: x + 262, y1: y + 32, x2: x + 296, y2: y + 32, stroke: C.teal, "stroke-width": 1.5 }, g);
      }
    }
    S("path", { d: "M 790 184 L 790 206 L 190 206 L 190 224", fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
    S("path", { d: "M 185 220 L 190 230 L 195 220 Z", fill: C.teal }, g);
    TX(g, 480, 350, "output: 6,112 speakers · 150,480 videos · 2,442 h · 1,128,246 utterances", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.blue, label: "speakers" },
      { x: 480, c: C.orange, label: "hours of speech" },
      { x: 720, c: C.teal, label: "utterances" }
    ]);
    cnt.set(["6,112", "2,442", "1.13M"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 3: spectrogram to embedding ---------- */
  step("Spectrogram in, one 512-D voice signature out",
    "VGG-M or ResNet trunk reads raw-audio spectra; time pooling collapses frames to one vector", function (g) {
    S("rect", { x: 70, y: 130, width: 200, height: 140, rx: 4, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    var i;
    for (i = 0; i < 16; i++) {
      S("rect", { x: 78 + i * 12, y: 138, width: 8, height: 124, fill: i % 3 === 0 ? C.teal : (i % 3 === 1 ? C.blue : C.dim), opacity: 0.25 + (i % 4) * 0.12 }, g);
    }
    TX(g, 170, 292, "512 × 300 magnitude spectrogram", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 278, y1: 200, x2: 330, y2: 200, stroke: C.sub, "stroke-width": 1.5 }, g);
    S("rect", { x: 332, y: 150, width: 180, height: 100, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 422, 190, "ResNet trunk", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 422, 212, "batchnorm + ReLU", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 422, 232, "9×1 conv, then 1×N avg pool", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 520, y1: 200, x2: 572, y2: 200, stroke: C.sub, "stroke-width": 1.5 }, g);
    var ex = 574;
    for (i = 0; i < 12; i++) {
      S("rect", { x: ex + (i % 6) * 26, y: 176 + Math.floor(i / 6) * 26, width: 20, height: 20, rx: 3, fill: i === 0 ? C.orange : C.blue, opacity: i === 0 ? 1 : 0.55 }, g);
    }
    TX(g, 650, 250, "512-D embedding", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 330, "25 ms hamming window · 10 ms step · mean-variance norm per frequency bin", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    TX(g, 480, 356, "fc2 stays 5994-way for pre-training, then becomes the 512-D layer", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.teal, label: "spectrogram bins × frames" },
      { x: 480, c: C.blue, label: "embedding dims" },
      { x: 720, c: C.orange, label: "pre-training classes" }
    ]);
    cnt.set(["512×300", "512", "5994"]);
    return { update: function (t) { return {}; } };
  });
  /* ---------- scene 4: two-stage training ---------- */
  step("Softmax first, then contrastive loss on the hardest 1% of pairs",
    "Softmax gives each speaker a class; contrastive fine-tuning separates hard pairs", function (g) {
    var i, j, r = mulberry32(7);
    S("circle", { cx: 220, cy: 210, r: 95, fill: "none", stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
    TX(g, 220, 340, "after softmax pre-training", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    for (i = 0; i < 40; i++) {
      var a = r() * 6.28, d = r() * 80;
      S("circle", { cx: 220 + d * Math.cos(a), cy: 210 + d * Math.sin(a), r: 3, fill: [C.blue, C.orange, C.teal, C.red][i % 4], opacity: 0.7 }, g);
    }
    TX(g, 220, 100, "5994 classes, all mixed", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    S("circle", { cx: 660, cy: 210, r: 95, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 660, 340, "after contrastive fine-tune", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
    var cs = [[630, 180], [695, 200], [655, 245]];
    var cols = [C.teal, C.orange, C.blue];
    for (i = 0; i < 3; i++) {
      for (j = 0; j < 8; j++) {
        var a2 = r() * 6.28, d2 = r() * 26;
        S("circle", { cx: cs[i][0] + d2 * Math.cos(a2), cy: cs[i][1] + d2 * Math.sin(a2), r: 3, fill: cols[i] }, g);
      }
    }
    S("line", { x1: cs[0][0] - 8, y1: cs[0][1] + 8, x2: cs[0][0] + 10, y2: cs[0][1] - 6, stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 600, 128, "positive pair: pull", { "font-size": 12, fill: C.teal, "text-anchor": "end" }, g);
    S("line", { x1: cs[0][0] + 16, y1: cs[0][1] + 10, x2: cs[1][0] - 18, y2: cs[1][1] - 8, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
    TX(g, 760, 128, "hard negative:", { "font-size": 12, fill: C.red }, g);
    TX(g, 760, 146, "push past margin", { "font-size": 12, fill: C.red }, g);
    var cnt = makeCounters(g, [
      { x: 240, c: C.blue, label: "pre-train classes" },
      { x: 480, c: C.red, label: "hardest negatives kept" },
      { x: 720, c: C.teal, label: "embedding dims" }
    ]);
    cnt.set(["5994", "1%", "512"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 5: test-time augmentation scoring ---------- */
  step("Score a pair as the mean of 100 crop-to-crop distances",
    "Each utterance is cut into 10 views; every view-pair distance is averaged into one score", function (g) {
    var i, j;
    TX(g, 240, 116, "utterance A", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 80, y: 126, width: 320, height: 36, rx: 4, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 240, 186, "utterance B", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 80, y: 196, width: 320, height: 36, rx: 4, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    for (i = 0; i < 10; i++) {
      S("line", { x1: 80 + (i + 1) * 32, y1: 126, x2: 80 + (i + 1) * 32, y2: 162, stroke: C.dim, "stroke-width": 1 }, g);
      S("line", { x1: 80 + (i + 1) * 32, y1: 196, x2: 80 + (i + 1) * 32, y2: 232, stroke: C.dim, "stroke-width": 1 }, g);
    }
    TX(g, 240, 260, "10 crops each (channel, speed, reverb, pitch shifts)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var gx = 480, gy = 110;
    for (i = 0; i < 10; i++) {
      for (j = 0; j < 10; j++) {
        var d = Math.abs(i - j) < 4 ? 0.75 : 0.4;
        S("rect", { x: gx + j * 14, y: gy + i * 14, width: 11, height: 11, fill: C.teal, opacity: d }, g);
      }
    }
    TX(g, 550, 268, "100 distances", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 640, y1: 180, x2: 690, y2: 180, stroke: C.sub, "stroke-width": 1.5 }, g);
    S("rect", { x: 692, y: 150, width: 180, height: 60, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 782, 176, "mean distance", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 782, 198, "score for the pair", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.sub, label: "crops per utterance" },
      { x: 480, c: C.teal, label: "distances averaged" },
      { x: 720, c: C.orange, label: "score per pair" }
    ]);
    cnt.set(["10", "100", "1"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 6: headline result ---------- */
  step("3.95% EER on VoxCeleb1 — and harder protocols still to come",
    "Deeper trunks and the million-utterance corpus cut the error rate in half over i-vector baselines", function (g) {
    var rows = [
      ["i-vector + PLDA (VC1)", 8.8, C.dim],
      ["VGG-M (1) (VC1)", 7.8, C.dim],
      ["VGG-M (1) on VC2", 5.94, C.sub],
      ["ResNet-34 (3) on VC2", 4.83, C.blue],
      ["ResNet-50 (3) on VC2", 3.95, C.teal]
    ];
    var i;
    for (i = 0; i < rows.length; i++) {
      var y = 116 + i * 38;
      TX(g, 268, y + 16, rows[i][0], { "font-size": 12, fill: C.sub, "text-anchor": "end" });
      S("rect", { x: 280, y: y, width: (rows[i][1] - 3) * 38, height: 22, rx: 4, fill: rows[i][2] }, g);
      TX(g, 288 + (rows[i][1] - 3) * 38, y + 16, rows[i][1] + "%", { "font-size": 12, "font-weight": 700, fill: C.ink }, g);
    }
    TX(g, 300, 320, "VoxCeleb1-E (full test list)", { "font-size": 12, fill: C.sub, "text-anchor": "end" });
    S("rect", { x: 310, y: 304, width: (4.42 - 3) * 38, height: 20, rx: 4, fill: C.orange }, g);
    TX(g, 318 + (4.42 - 3) * 38, 319, "4.42%", { "font-size": 12, "font-weight": 700, fill: C.ink }, g);
    TX(g, 300, 356, "VoxCeleb1-H (hard trials)", { "font-size": 12, fill: C.sub, "text-anchor": "end" });
    S("rect", { x: 310, y: 340, width: (7.33 - 3) * 38, height: 20, rx: 4, fill: C.red }, g);
    TX(g, 318 + (7.33 - 3) * 38, 355, "7.33%", { "font-size": 12, "font-weight": 700, fill: C.ink }, g);
    TX(g, 700, 140, "VC2 train → VC1 test", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 700, 168, "unseen data, no finetune", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 700, 210, "2,442 h of training data", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 700, 236, "vs 352 h for i-vector era", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.teal, label: "EER ResNet-50 on VC2" },
      { x: 480, c: C.orange, label: "EER VoxCeleb1-E" },
      { x: 720, c: C.red, label: "EER VoxCeleb1-H" }
    ]);
    cnt.set(["3.95%", "4.42%", "7.33%"]);
    return { update: function (t) { return {}; } };
  });

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "VoxCeleb2: A Million Wild Voices", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chung, Nagrani & Zisserman · Interspeech 2018 · automated curation and a 512-D voice signature",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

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