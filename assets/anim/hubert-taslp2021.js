/* assets/anim/hubert-taslp2021.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/hubert-taslp2021.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }/* ---------- local helpers ---------- */
function wave(g, x0, x1, y, amp, n, col) {
  var d = "M" + x0 + " " + y, i, x, yy;
  for (i = 0; i <= n; i++) {
    x = x0 + (x1 - x0) * i / n;
    yy = y + Math.sin(i * 1.9) * amp * (0.35 + 0.65 * Math.abs(Math.sin(i * 0.53)));
    d += " L" + x.toFixed(1) + " " + yy.toFixed(1);
  }
  S("path", { d: d, stroke: col, "stroke-width": 2, fill: "none" }, g);
}
function arrow(g, x1, y1, x2, y2, col, dash) {
  var a = Math.atan2(y2 - y1, x2 - x1);
  var attrs = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2, fill: "none" };
  if (dash) attrs["stroke-dasharray"] = dash;
  S("line", attrs, g);
  S("path", { d: "M" + x2 + " " + y2 + " L" + (x2 - 9 * Math.cos(a - 0.45)) + " " + (y2 - 9 * Math.sin(a - 0.45)) + " L" + (x2 - 9 * Math.cos(a + 0.45)) + " " + (y2 - 9 * Math.sin(a + 0.45)) + " Z", fill: col }, g);
}

/* ============ scene 1 — speech has no tokens ============ */
step("Step 1: the problem. BERT works because text has words — mask one, predict it. Speech is a continuous 16 kHz waveform: no word boundaries, no lexicon, nothing discrete to mask. HuBERT has to invent its own tokens.",
  "continuous audio · no tokens exist yet",
  function (g) {
    TX(g, 60, 124, "16 kHz waveform — continuous, no word boundaries", { "font-size": 14, fill: C.dim });
    S("rect", { x: 60, y: 136, width: 840, height: 80, rx: 8, fill: "#16202b", stroke: C.line }, g);
    wave(g, 76, 884, 176, 20, 64, C.teal);
    arrow(g, 257, 216, 257, 240, C.dim);
    arrow(g, 702, 216, 702, 240, C.dim);
    S("rect", { x: 60, y: 246, width: 395, height: 110, rx: 8, fill: "#1b2530", stroke: C.line }, g);
    TX(g, 80, 278, "text: BERT just works", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    TX(g, 80, 306, "the [MASK] sat  →  cat", { "font-size": 14, fill: C.sub, "font-family": "monospace" });
    TX(g, 80, 332, "words exist → tokens exist", { "font-size": 14, fill: C.dim });
    TX(g, 435, 280, "✓", { "font-size": 20, fill: C.teal, "text-anchor": "end" });
    S("rect", { x: 505, y: 246, width: 395, height: 110, rx: 8, fill: "#1b2530", stroke: C.line }, g);
    TX(g, 525, 278, "speech: BERT?", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    TX(g, 525, 306, "no words · no lexicon", { "font-size": 14, fill: C.sub });
    TX(g, 525, 332, "nothing discrete to mask", { "font-size": 14, fill: C.dim });
    TX(g, 880, 280, "✗", { "font-size": 20, fill: C.red, "text-anchor": "end" });
    TX(g, 60, 388, "HuBERT's fix: invent the tokens — cluster the network's own features", { "font-size": 15, fill: C.teal });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "kHz input" },
      { x: 480, c: C.blue, label: "CNN downsample" },
      { x: 780, c: C.orange, label: "ms per frame" }
    ]).set(["16", "320×", "20"]);
    return { update: function () {} };
  });

/* ============ scene 2 — iteration 1: MFCC bootstrap ============ */
step("Step 2: bootstrap the vocabulary. Iteration 1 cheats with MFCCs: run k-means (C = 100) over MFCC features of the audio — each cluster becomes a hidden unit. A crude vocabulary, but it starts the loop.",
  "C = 100 clusters = 100 hidden units (paper default)",
  function (g) {
    TX(g, 60, 128, "iteration 1: build labels from MFCCs", { "font-size": 15, fill: C.sub });
    TX(g, 70, 160, "MFCCs per 20 ms frame", { "font-size": 14, fill: C.dim });
    var c, r;
    for (r = 0; r < 5; r++) {
      for (c = 0; c < 12; c++) {
        S("rect", { x: 70 + c * 30, y: 170 + r * 18, width: 26, height: 14, rx: 2, fill: ((c * 7 + r * 5) % 11) < 3 ? "#2f4a55" : "#22303c" }, g);
      }
    }
    arrow(g, 442, 215, 500, 215, C.dim);
    TX(g, 471, 200, "k-means", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 471, 242, "C = 100", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    var ids = ["c07", "c07", "c31", "c95", "c95", "c12", "c31", "c95"];
    var cols = { c07: C.teal, c31: C.orange, c95: C.blue, c12: "#3d4956" };
    TX(g, 520, 184, "one hidden unit per frame (toy ids)", { "font-size": 14, fill: C.dim });
    ids.forEach(function (id, i) {
      S("rect", { x: 520 + i * 46, y: 196, width: 40, height: 28, rx: 4, fill: cols[id] }, g);
      TX(g, 540 + i * 46, 215, id, { "font-size": 14, fill: "#0e1217", "font-family": "monospace", "font-weight": 700, "text-anchor": "middle" });
    });
    TX(g, 520, 254, "100 units total — 4 shown", { "font-size": 14, fill: C.dim });
    TX(g, 60, 310, "the answer key exists before training — clustering made the labels", { "font-size": 15, fill: C.teal });
    TX(g, 60, 344, "iteration 1's vocabulary is crude — iteration 2 replaces it", { "font-size": 14, fill: C.dim });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "hidden units (k-means)" },
      { x: 480, c: C.blue, label: "ms per frame" },
      { x: 780, c: C.orange, label: "iteration" }
    ]).set(["100", "20", "1"]);
    return { update: function () {} };
  });

/* ============ scene 3 — predict masked spans ============ */
step("Step 3: the training task. Mask spans of l = 10 frames starting at 8% of frames; a softmax over cosine similarities to the unit embeddings (τ = 0.1) predicts the hidden unit at every masked frame. Loss on masked frames only.",
  "loss = cross-entropy on masked frames · τ = 0.1",
  function (g) {
    TX(g, 60, 128, "the task: mask spans, predict the hidden unit — masked frames only", { "font-size": 15, fill: C.sub });
    var masked = {};
    [[2, 7], [10, 15], [18, 23]].forEach(function (sp) { for (var i = sp[0]; i <= sp[1]; i++) masked[i] = 1; });
    var i;
    for (i = 0; i < 24; i++) {
      var x = 60 + i * 34;
      if (masked[i]) {
        S("rect", { x: x, y: 170, width: 24, height: 36, rx: 3, fill: C.orange }, g);
        TX(g, x + 12, 194, "?", { "font-size": 15, fill: "#0e1217", "font-weight": 800, "text-anchor": "middle" });
      } else {
        S("rect", { x: x, y: 170, width: 24, height: 36, rx: 3, fill: "#2a3644" }, g);
      }
    }
    var preds = [["→ c41", 225], ["→ c07", 497], ["→ c95", 769]];
    preds.forEach(function (p) {
      S("rect", { x: p[1] - 48, y: 228, width: 96, height: 28, rx: 4, fill: "#1b2530", stroke: C.orange }, g);
      TX(g, p[1], 247, p[0], { "font-size": 14, fill: C.sub, "font-family": "monospace", "text-anchor": "middle" });
    });
    TX(g, 225, 282, "span l = 10 frames · toy: 6 shown", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 60, y: 306, width: 840, height: 64, rx: 8, fill: "#16202b", stroke: C.line }, g);
    TX(g, 480, 332, "logits = h · Euᵀ / τ    —    τ = 0.1, softmax over cosine similarity", { "font-size": 15, fill: C.ink, "font-family": "monospace", "text-anchor": "middle" });
    TX(g, 480, 356, "cross-entropy on masked frames only — unmasked frames never contribute", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    TX(g, 60, 392, "holes force acoustic and language learning at once", { "font-size": 14, fill: C.teal });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "frames per span" },
      { x: 480, c: C.blue, label: "span start probability" },
      { x: 780, c: C.orange, label: "softmax temperature τ" }
    ]).set(["10", "8%", "0.1"]);
    return { update: function () {} };
  });

/* ============ scene 4 — iteration 2: re-cluster own features ============ */
step("Step 4: iterate. Iteration 2 runs k-means on HuBERT's own iteration-1 features — better features discover better units. Unit quality (PNMI) jumps from 0.255 for MFCC units to ≈0.70.",
  "labels come from the previous iteration — quality climbs each round",
  function (g) {
    TX(g, 60, 124, "iteration 2: re-cluster your own features", { "font-size": 15, fill: C.sub });
    var boxes = [["iter-1 features", 60], ["k-means  C=100", 290], ["unit labels", 520], ["retrain HuBERT", 730]];
    boxes.forEach(function (b) {
      S("rect", { x: b[1], y: 148, width: 170, height: 56, rx: 8, fill: "#1b2530", stroke: C.line }, g);
      TX(g, b[1] + 85, 182, b[0], { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
    });
    arrow(g, 234, 176, 284, 176, C.dim);
    arrow(g, 464, 176, 514, 176, C.dim);
    arrow(g, 694, 176, 724, 176, C.dim);
    S("path", { d: "M815 208 L815 244 L145 244 L145 216", stroke: C.teal, "stroke-width": 2, fill: "none", "stroke-dasharray": "5 5" }, g);
    S("path", { d: "M145 210 L140 220 L150 220 Z", fill: C.teal }, g);
    TX(g, 480, 266, "better features → better units", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
    TX(g, 60, 302, "unit quality — PNMI (higher = more linguistic information)", { "font-size": 14, fill: C.dim });
    var rows = [
      { nm: "MFCC units (iter-1)", v: 0.255, col: "#3d4956", vt: "0.255" },
      { nm: "iter-2 HuBERT units", v: 0.70, col: C.teal, vt: "≈0.70" }
    ];
    rows.forEach(function (r, i) {
      var y = 312 + i * 46;
      TX(g, 270, y + 14, r.nm, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
      r.bar = S("rect", { x: 290, y: y, width: 0, height: 18, rx: 4, fill: r.col }, g);
      r.vt2 = TX(g, 300, y + 14, "", { "font-size": 14, fill: i === 1 ? C.teal : C.ink, "font-family": "monospace", "font-weight": 700 });
    });
    TX(g, 60, 394, "PNMI values from the paper's unit-quality analysis", { "font-size": 14, fill: C.dim });
    makeCounters(g, [
      { x: 180, c: C.orange, label: "MFCC-unit PNMI" },
      { x: 480, c: C.teal, label: "iter-2 unit PNMI" },
      { x: 780, c: C.blue, label: "iterations" }
    ]).set(["0.255", "0.70", "2"]);
    return { update: function (t) {
      rows.forEach(function (r, i) {
        var e = ease(clamp((t - 0.3 - 0.15 * i) / 0.35));
        var w = r.v * 560 * e;
        r.bar.setAttribute("width", w);
        r.vt2.textContent = r.vt;
        r.vt2.setAttribute("x", 300 + w);
      });
    } };
  });

/* ============ scene 5 — fine-tune for ASR ============ */
step("Step 5: adapt to ASR. Attach a CTC head and fine-tune on as little as 10 minutes of labeled speech; at decode time, fuse a Transformer language model with the acoustic scores.",
  "CTC head + fused Transformer LM at decode",
  function (g) {
    var chain = [["HuBERT X-Large", "pretrained, 2 iterations", C.blue], ["+ CTC head", "frame → character", C.blue], ["10 min labeled audio", "fine-tuning data (real)", C.teal]];
    chain.forEach(function (b, i) {
      var x = 60 + i * 290;
      S("rect", { x: x, y: 164, width: 230, height: 88, rx: 8, fill: i === 2 ? "#173a30" : "#1b2530", stroke: b[2] }, g);
      TX(g, x + 115, 200, b[0], { "font-size": 15, fill: b[2], "font-weight": 700, "text-anchor": "middle" });
      TX(g, x + 115, 226, b[1], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      if (i < 2) arrow(g, x + 236, 208, x + 282, 208, C.dim);
    });
    S("rect", { x: 60, y: 296, width: 840, height: 64, rx: 8, fill: "#16202b", stroke: C.line }, g);
    TX(g, 480, 322, "decode: CTC acoustic scores  ⊕  fused Transformer LM", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
    TX(g, 480, 346, "the LM rescoring cuts WER further on top of the acoustic model", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "minutes of labels" },
      { x: 480, c: C.blue, label: "pretraining iterations" },
      { x: 780, c: C.orange, label: "decode with fused LM" }
    ]).set(["10", "2", "✓"]);
    return { update: function () {} };
  });

/* ============ scene 6 — headline results ============ */
step("Step 6: the headline (Table II). With only 10 minutes of labels, HuBERT beats wav2vec 2.0 at every scale — Base 15.3 vs 15.6, Large 7.6 vs 8.2 — and X-Large reaches 6.8 WER on LibriSpeech test-other.",
  "Table II — LibriSpeech test-other WER, 10-minute fine-tuning",
  function (g) {
    TX(g, 60, 124, "LibriSpeech test-other WER — 10 minutes of labels (Table II)", { "font-size": 15, fill: C.sub });
    var rows = [
      { nm: "wav2vec 2.0 Base", v: 15.6, col: "#3d4956" },
      { nm: "HuBERT Base", v: 15.3, col: C.blue },
      { nm: "wav2vec 2.0 Large", v: 8.2, col: "#3d4956" },
      { nm: "HuBERT Large", v: 7.6, col: C.blue },
      { nm: "HuBERT X-Large", v: 6.8, col: C.teal, best: true }
    ];
    rows.forEach(function (r, i) {
      var y = 148 + i * 46;
      TX(g, 270, y + 13, r.nm, { "font-size": 14, fill: r.best ? C.teal : C.sub, "text-anchor": "end", "font-weight": r.best ? 700 : 400 });
      r.bar = S("rect", { x: 290, y: y, width: 0, height: 16, rx: 4, fill: r.col }, g);
      r.vt = TX(g, 300, y + 13, "", { "font-size": 14, fill: r.best ? C.teal : C.ink, "font-family": "monospace", "font-weight": 700 });
    });
    TX(g, 60, 384, "HuBERT wins each test-other pairing at 10 min — two rounds do it", { "font-size": 15, fill: C.teal });
    makeCounters(g, [
      { x: 180, c: C.teal, label: "test-other WER, X-Large" },
      { x: 480, c: C.blue, label: "minutes of labels" },
      { x: 780, c: C.orange, label: "bootstrapping iterations" }
    ]).set(["6.8", "10", "2"]);
    return { update: function (t) {
      rows.forEach(function (r, i) {
        var e = ease(clamp((t - 0.08 * i) / 0.35));
        var w = r.v * 30 * e;
        r.bar.setAttribute("width", w);
        r.vt.textContent = (r.v * e).toFixed(1);
        r.vt.setAttribute("x", 300 + w);
      });
    } };
  });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "HuBERT: Manufacturing Its Own Tokens", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Own features → k-means units → predict masked spans → iterate · beats wav2vec 2.0", { "font-size": 17, fill: C.sub });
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