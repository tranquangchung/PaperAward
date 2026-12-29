/* APC (Interspeech 2019) — animated explainer.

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
  /* ---------- scene 1: what surface features hide ---------- */
  step("Labels train one skill and throw the rest of the signal away",
    "Multitask supervised learning keeps only what the chosen tasks need", function (g) {
    S("rect", { x: 70, y: 120, width: 220, height: 96, rx: 4, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    var i;
    for (i = 0; i < 16; i++) {
      S("rect", { x: 78 + i * 13, y: 128, width: 9, height: 80, fill: i % 3 === 0 ? C.teal : (i % 3 === 1 ? C.blue : C.dim), opacity: 0.25 + (i % 4) * 0.12 }, g);
    }
    TX(g, 180, 240, "80-dim log-Mel frames", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var qs = ["phone?", "speaker?", "noise?"];
    for (i = 0; i < 3; i++) {
      S("rect", { x: 340, y: 116 + i * 40, width: 110, height: 30, rx: 6, fill: "#141b23", stroke: C.dim, "stroke-width": 1 }, g);
      TX(g, 395, 136 + i * 40, qs[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 296, y1: 168, x2: 334, y2: 131 + i * 40, stroke: C.dim, "stroke-width": 1 }, g);
    }
    S("rect", { x: 560, y: 110, width: 330, height: 66, rx: 8, fill: "#141b23", stroke: C.red, "stroke-width": 1.5 }, g);
    TX(g, 725, 136, "supervised multi-task", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
    TX(g, 725, 158, "keeps task info, discards the rest", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 560, y: 196, width: 330, height: 66, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 725, 222, "APC: predict the future frame", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 725, 244, "keeps everything the signal carries", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var cards = [
      ["0 labels", "no phonetic or speaker tags"],
      ["2 probes", "phones on WSJ, speakers on TIMIT"],
      ["360 h", "clean LibriSpeech to train on"]
    ];
    for (i = 0; i < 3; i++) {
      var x = 90 + i * 270;
      S("rect", { x: x, y: 290, width: 240, height: 64, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, x + 120, 316, cards[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, x + 120, 338, cards[i][1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    var cnt = makeCounters(g, [
      { x: 240, c: C.dim, label: "hours of audio" },
      { x: 480, c: C.teal, label: "labels used" },
      { x: 720, c: C.blue, label: "probe tasks" }
    ]);
    cnt.set(["360", "0", "2"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 2: language model, spectrum edition ---------- */
  step("A language model for spectrum frames: same factorisation, new heads",
    "Tokens become frames; the softmax head becomes a linear regressor", function (g) {
    TX(g, 120, 122, "text LM", { "font-size": 13, "font-weight": 700, fill: C.dim });
    var toks = ["t1", "t2", "t3"];
    var i;
    for (i = 0; i < 3; i++) {
      S("rect", { x: 80 + i * 90, y: 132, width: 70, height: 34, rx: 6, fill: "#141b23", stroke: C.dim, "stroke-width": 1 }, g);
      TX(g, 115 + i * 90, 154, toks[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    S("rect", { x: 360, y: 132, width: 130, height: 34, rx: 6, fill: "#141b23", stroke: C.dim, "stroke-width": 1 }, g);
    TX(g, 425, 154, "RNN", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 540, y: 132, width: 130, height: 34, rx: 6, fill: "#141b23", stroke: C.dim, "stroke-width": 1 }, g);
    TX(g, 605, 154, "softmax", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 720, y: 132, width: 160, height: 34, rx: 6, fill: "#141b23", stroke: C.dim, "stroke-width": 1 }, g);
    TX(g, 800, 154, "next token", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 334, y1: 149, x2: 356, y2: 149, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("line", { x1: 496, y1: 149, x2: 534, y2: 149, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("line", { x1: 676, y1: 149, x2: 714, y2: 149, stroke: C.dim, "stroke-width": 1.5 }, g);
    TX(g, 120, 222, "APC", { "font-size": 13, "font-weight": 700, fill: C.teal });
    var fr = ["x1", "x2", "x3"];
    for (i = 0; i < 3; i++) {
      S("rect", { x: 80 + i * 90, y: 232, width: 70, height: 34, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1 }, g);
      TX(g, 115 + i * 90, 254, fr[i], { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
    }
    S("rect", { x: 360, y: 232, width: 130, height: 34, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 425, 254, "LSTM", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
    S("rect", { x: 540, y: 232, width: 130, height: 34, rx: 6, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, g);
    TX(g, 605, 254, "regressor", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
    S("rect", { x: 720, y: 232, width: 160, height: 34, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1 }, g);
    TX(g, 800, 254, "frame x(i+n)", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
    S("line", { x1: 334, y1: 249, x2: 356, y2: 249, stroke: C.teal, "stroke-width": 1.5 }, g);
    S("line", { x1: 496, y1: 249, x2: 534, y2: 249, stroke: C.teal, "stroke-width": 1.5 }, g);
    S("line", { x1: 676, y1: 249, x2: 714, y2: 249, stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 480, 320, "no finite vocabulary in speech, so softmax becomes a linear fit", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.dim, label: "text LM tokens" },
      { x: 480, c: C.teal, label: "APC tokens" },
      { x: 720, c: C.orange, label: "output head" }
    ]);
    cnt.set(["vocabulary", "frames", "linear"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 3: the time shift ---------- */
  step("Predict 3 frames ahead: local smoothness can't cheat",
    "The horizon n is a prior: it decides which information must survive", function (g) {
    var i;
    for (i = 0; i < 8; i++) {
      S("rect", { x: 70 + i * 105, y: 150, width: 84, height: 40, rx: 6, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 112 + i * 105, 175, "x" + (i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      if (i < 6) {
        S("circle", { cx: 112 + i * 105, cy: 220, r: 9, fill: C.blue, opacity: 0.85 }, g);
      }
    }
    TX(g, 480, 258, "hidden states h_i (blue)", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
    S("path", { d: "M 217 212 C 260 120 480 110 528 146", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    S("path", { d: "M 522 140 L 532 149 L 519 152 Z", fill: C.teal }, g);
    TX(g, 380, 118, "state at i predicts frame i+3", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    S("path", { d: "M 112 230 C 112 268 200 268 205 236", fill: "none", stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
    TX(g, 160, 288, "n=1: too easy", { "font-size": 12, fill: C.red, "text-anchor": "middle" });
    S("rect", { x: 560, y: 280, width: 330, height: 56, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, g);
    TX(g, 725, 304, "loss: sum of |x(i+n) - y(i)|", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 725, 324, "L1 over i = 1 .. T-n", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.teal, label: "prediction horizon n" },
      { x: 480, c: C.orange, label: "loss metric" },
      { x: 720, c: C.sub, label: "summed over i" }
    ]);
    cnt.set(["3", "L1", "T-n"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 4: residual LSTM stack ---------- */
  step("Deep residual LSTM: 512 units per layer, skips between layers",
    "Unidirectional LSTM with residual connections, trained 100 epochs on 360 h", function (g) {
    var i;
    S("rect", { x: 90, y: 160, width: 130, height: 80, rx: 6, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 155, 194, "80-dim", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 155, 212, "log-Mel", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 330, y: 120, width: 330, height: 44, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 495, 147, "LSTM layer 3 · 512", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
    S("rect", { x: 330, y: 182, width: 330, height: 44, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 495, 209, "LSTM layer 2 · 512", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
    S("rect", { x: 330, y: 244, width: 330, height: 44, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 495, 271, "LSTM layer 1 · 512", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
    S("line", { x1: 224, y1: 200, x2: 324, y2: 266, stroke: C.sub, "stroke-width": 1.5 }, g);
    S("line", { x1: 495, y1: 240, x2: 495, y2: 228, stroke: C.teal, "stroke-width": 1.5 }, g);
    S("line", { x1: 495, y1: 178, x2: 495, y2: 166, stroke: C.teal, "stroke-width": 1.5 }, g);
    S("path", { d: "M 668 266 C 700 266 700 204 670 204", fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
    S("path", { d: "M 668 204 C 700 204 700 142 670 142", fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
    TX(g, 760, 208, "residual", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
    TX(g, 760, 224, "skips", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
    S("line", { x1: 664, y1: 142, x2: 780, y2: 142, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("path", { d: "M 780 137 L 790 142 L 780 147 Z", fill: C.dim }, g);
    S("rect", { x: 790, y: 110, width: 140, height: 66, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g);
    TX(g, 860, 136, "hidden", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
    TX(g, 860, 154, "states", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
    TX(g, 860, 168, "= features", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 330, "each layer reads the state below and adds to it", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.teal, label: "units per layer" },
      { x: 480, c: C.sub, label: "direction" },
      { x: 720, c: C.orange, label: "train epochs" }
    ]);
    cnt.set(["512", "left to right", "100"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 5: phone error rates ---------- */
  step("Phone error rate: APC beats CPC and MLP-transformed spectrograms",
    "Table 2: PER on WSJ dev93 with a linear head; lower is better", function (g) {
    var rows = [
      ["Mel + MLP-3", 41.3, C.dim],
      ["cpc best", 42.1, C.dim],
      ["apc 1-layer", 35.4, C.sub],
      ["apc 3-layer", 33.5, C.teal]
    ];
    var i;
    for (i = 0; i < 4; i++) {
      var y = 130 + i * 56;
      TX(g, 300, y + 16, rows[i][0], { "font-size": 13, fill: C.ink, "text-anchor": "end" });
      var w = (rows[i][1] - 30) * 16;
      S("rect", { x: 316, y: y, width: w, height: 26, rx: 4, fill: rows[i][2], opacity: 0.9 }, g);
      TX(g, 326 + w, y + 17, String(rows[i][1]), { "font-size": 13, "font-weight": 700, fill: C.ink });
    }
    S("rect", { x: 90, y: 346, width: 780, height: 52, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 480, 368, "trained on 360 h LibriSpeech, tested on WSJ dev93 phones", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 480, 386, "step 3 column · a plain linear classifier reads each feature set", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.teal, label: "best APC PER" },
      { x: 480, c: C.dim, label: "best CPC PER" },
      { x: 720, c: C.sub, label: "APC 1-layer PER" }
    ]);
    cnt.set(["33.5", "42.1", "35.4"]);
    return { update: function (t) { return {}; } };
  });

  /* ---------- scene 6: one model, two probes ---------- */
  step("Speaker info lives low, phone content high — one model, two probes",
    "Tables 2-3: trained on LibriSpeech, probed on WSJ and TIMIT", function (g) {
    var i;
    for (i = 0; i < 3; i++) {
      S("rect", { x: 110, y: 250 - i * 52, width: 200, height: 40, rx: 6, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 210, 275 - i * 52, "layer " + (i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    }
    S("line", { x1: 314, y1: 270, x2: 420, y2: 300, stroke: C.orange, "stroke-width": 1.5 }, g);
    S("rect", { x: 430, y: 282, width: 250, height: 56, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, g);
    TX(g, 555, 304, "speaker probe (TIMIT)", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
    TX(g, 555, 324, "EER 3.43, layer 1", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    S("line", { x1: 314, y1: 170, x2: 420, y2: 140, stroke: C.blue, "stroke-width": 1.5 }, g);
    S("rect", { x: 430, y: 118, width: 250, height: 56, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g);
    TX(g, 555, 140, "phone probe (WSJ)", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
    TX(g, 555, 160, "PER 33.5, layer 3", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 800, 200, "layer 3", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
    TX(g, 800, 220, "what is said", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    TX(g, 800, 260, "layer 1", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
    TX(g, 800, 280, "who is talking", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.teal, label: "best PER" },
      { x: 480, c: C.orange, label: "best EER" },
      { x: 720, c: C.blue, label: "labels used" }
    ]);
    cnt.set(["33.5", "3.43", "0"]);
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
    TX(svg, 40, 54, "APC: Predict the Future Spectrum", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chung, Hsu, Tang & Glass · Interspeech 2019 · an unsupervised LSTM that keeps every detail",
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