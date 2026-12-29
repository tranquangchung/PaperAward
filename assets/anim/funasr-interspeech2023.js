/* FunASR (Interspeech 2023) — animated explainer.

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
  /* ---------- scene 1: model vs product ---------- */
  step("From model to product: zoo, pipelines, runtime",
    "FunASR wraps Paraformer with VAD, timestamps, hotwords, punctuation and runtimes", function (g) {
    S("rect", { x: 70, y: 116, width: 250, height: 96, rx: 6, fill: "#141b23", stroke: C.blue, "stroke-width": 1 }, g);
    TX(g, 195, 140, "ModelScope zoo", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 195, 164, "Paraformer-large", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 195, 182, "FSMN-VAD  ·  CT-Transformer", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 320, y1: 164, x2: 360, y2: 164, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("rect", { x: 360, y: 116, width: 250, height: 96, rx: 6, fill: "#141b23", stroke: C.orange, "stroke-width": 1 }, g);
    TX(g, 485, 140, "Pipelines", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 485, 164, "run.sh  (train from scratch)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 485, 182, "infer.sh  ·  finetune.sh", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 610, y1: 164, x2: 650, y2: 164, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("rect", { x: 650, y: 116, width: 240, height: 96, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1 }, g);
    TX(g, 770, 140, "Runtime", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 770, 164, "libtorch  ·  ONNX  ·  TensorRT", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 770, 182, "CPU · GPU · Android · iOS", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var chips = ["no timestamps", "silence not cut", "no punctuation", "AR loop is slow"];
    for (var i = 0; i < 4; i++) {
      S("rect", { x: 70 + i * 215, y: 240, width: 205, height: 40, rx: 6, fill: "#141b23", stroke: C.dim, "stroke-width": 1 }, g);
      TX(g, 172 + i * 215, 265, chips[i], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    }
    S("rect", { x: 70, y: 300, width: 820, height: 56, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 480, 322, "FunASR ships the whole service around the same weights", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 480, 344, "60,000 h industrial Mandarin · VAD · timestamps · hotwords · punctuation", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.blue, label: "hours of training speech" },
      { x: 480, c: C.orange, label: "open industrial models" },
      { x: 720, c: C.teal, label: "runtime backends" }
    ]);
    cnt.set(["60000", "3", "3"]);
    return { update: function (t) { cnt.set(["60000", "3", "3"]); } };
  });

  /* ---------- scene 2: CIF one-pass decoding ---------- */
  step("CIF fires a token when frame weights sum to one",
    "One parallel pass replaces the autoregressive loop: RTF 0.0168 vs 0.2100", function (g) {
    TX(g, 190, 108, "encoder frames", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var alpha = [0.3, 0.35, 0.35, 0.4, 0.3, 0.35, 0.3, 0.45, 0.3, 0.35, 0.35, 0.3];
    var fires = [2, 5, 7, 9];
    for (var i = 0; i < 12; i++) {
      S("rect", { x: 80 + i * 20, y: 120, width: 16, height: 44, rx: 2, fill: "#1a232c", stroke: C.line, "stroke-width": 1 }, g);
      var h = alpha[i] * 70;
      S("rect", { x: 82 + i * 20, y: 250 - h, width: 12, height: h, fill: C.blue, opacity: 0.8 }, g);
    }
    for (i = 0; i < fires.length; i++) {
      var fh = alpha[fires[i]] * 70;
      S("circle", { cx: 88 + fires[i] * 20, cy: 250 - fh - 10, r: 4, fill: C.teal }, g);
    }
    TX(g, 320, 210, "alpha (CIF weights)", { "font-size": 11, fill: C.dim });
    for (i = 0; i < 4; i++) {
      S("rect", { x: 80 + i * 95, y: 280, width: 80, height: 34, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1 }, g);
      TX(g, 120 + i * 95, 302, "token " + (i + 1), { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
    }
    TX(g, 80, 340, "running sum of alpha crosses 1 -> one character is emitted", { "font-size": 12, fill: C.sub });
    S("rect", { x: 560, y: 120, width: 330, height: 52, rx: 6, fill: "#141b23", stroke: C.red, "stroke-width": 1 }, g);
    TX(g, 725, 142, "autoregressive: T decoder steps", { "font-size": 13, fill: C.red, "text-anchor": "middle" });
    TX(g, 725, 162, "one token per forward pass", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 560, y: 186, width: 330, height: 52, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1 }, g);
    TX(g, 725, 208, "Paraformer: 1 parallel pass", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 725, 228, "token count known before decoding", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 560, 290, "K2 Conformer w/o LM", { "font-size": 11, fill: C.sub });
    S("rect", { x: 560, y: 296, width: 300, height: 16, fill: C.red, opacity: 0.85 }, g);
    TX(g, 868, 308, "0.2100", { "font-size": 12, fill: C.sub });
    TX(g, 560, 330, "Paraformer 46.3M", { "font-size": 11, fill: C.sub });
    S("rect", { x: 560, y: 336, width: 24, height: 16, fill: C.teal }, g);
    TX(g, 592, 348, "0.0168", { "font-size": 12, fill: C.teal });
    var cnt = makeCounters(g, [
      { x: 240, c: C.blue, label: "encoder frames shown" },
      { x: 480, c: C.teal, label: "tokens fired" },
      { x: 720, c: C.dim, label: "decoder passes" }
    ]);
    cnt.set(["12", "4", "1"]);
    return { update: function (t) { cnt.set(["12", "4", "1"]); } };
  });

  /* ---------- scene 3: timestamps from CIF ---------- */
  step("A second CIF weight set turns gaps into timestamps",
    "Table 1: one-pass AAS 71.0 ms on AISHELL beats 80.1 ms force alignment", function (g) {
    TX(g, 200, 108, "encoder output upsampled (transposed conv + LSTM)", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    var a2 = [0.2, 0.3, 0.25, 0.4, 0.5, 0.2, 0.3, 0.2, 0.35, 0.25, 0.45, 0.2, 0.3, 0.25, 0.2, 0.4, 0.5, 0.2, 0.55, 0.2, 0.3, 0.25, 0.35, 0.2];
    var tfires = [4, 11, 18];
    for (var i = 0; i < 24; i++) {
      S("rect", { x: 80 + i * 9, y: 120, width: 6, height: 40, rx: 1, fill: "#1a232c", stroke: C.line, "stroke-width": 1 }, g);
      var h = a2[i] * 50;
      S("rect", { x: 81 + i * 9, y: 230 - h, width: 4, height: h, fill: C.orange, opacity: 0.85 }, g);
    }
    for (i = 0; i < tfires.length; i++) {
      var fh = a2[tfires[i]] * 50;
      S("circle", { cx: 83 + tfires[i] * 9, cy: 230 - fh - 9, r: 4, fill: C.teal }, g);
    }
    S("line", { x1: 119, y1: 250, x2: 182, y2: 250, stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 150, 266, "token 1", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
    S("line", { x1: 182, y1: 250, x2: 245, y2: 250, stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 214, 266, "token 2", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
    S("line", { x1: 245, y1: 250, x2: 308, y2: 250, stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 277, 266, "token 3", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
    TX(g, 80, 292, "frames between two fires = duration of the former token", { "font-size": 12, fill: C.sub });
    S("rect", { x: 80, y: 306, width: 420, height: 50, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 290, 326, "TP-Aligner: smaller encoder, same timestamp head", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 290, 344, "replaces a separate hybrid force-alignment model", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 560, 124, "AISHELL", { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g, 560, 140, "FA", { "font-size": 11, fill: C.sub });
    S("rect", { x: 640, y: 130, width: 160, height: 14, fill: C.red, opacity: 0.85 }, g);
    TX(g, 806, 141, "80.1", { "font-size": 11, fill: C.sub });
    TX(g, 560, 162, "TP", { "font-size": 11, fill: C.sub });
    S("rect", { x: 640, y: 152, width: 142, height: 14, fill: C.teal }, g);
    TX(g, 788, 163, "71.0", { "font-size": 11, fill: C.teal });
    TX(g, 560, 190, "Industrial data", { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g, 560, 206, "FA", { "font-size": 11, fill: C.sub });
    S("rect", { x: 640, y: 196, width: 121, height: 14, fill: C.red, opacity: 0.85 }, g);
    TX(g, 767, 207, "60.3", { "font-size": 11, fill: C.sub });
    TX(g, 560, 228, "TP", { "font-size": 11, fill: C.sub });
    S("rect", { x: 640, y: 218, width: 131, height: 14, fill: C.orange, opacity: 0.9 }, g);
    TX(g, 777, 229, "65.3", { "font-size": 11, fill: C.sub });
    TX(g, 560, 250, "Aligner", { "font-size": 11, fill: C.sub });
    S("rect", { x: 640, y: 240, width: 139, height: 14, fill: C.blue, opacity: 0.9 }, g);
    TX(g, 785, 251, "69.3", { "font-size": 11, fill: C.sub });
    TX(g, 560, 282, "AAS in ms, lower is better (Table 1)", { "font-size": 11, fill: C.dim });
    var cnt = makeCounters(g, [
      { x: 240, c: C.dim, label: "hand-marked test utts" },
      { x: 480, c: C.teal, label: "AAS AISHELL (ms)" },
      { x: 720, c: C.orange, label: "AAS industrial (ms)" }
    ]);
    cnt.set(["5549", "71.0", "65.3"]);
    return { update: function (t) { cnt.set(["5549", "71.0", "65.3"]); } };
  });

  /* ---------- scene 4: hotword attention ---------- */
  step("Two attentions let named entities steer the last layer",
    "Table 3: entity CER 10.01 to 4.55, F1 27 to 85 on AISHELL hotword test", function (g) {
    S("rect", { x: 300, y: 120, width: 200, height: 36, rx: 6, fill: "#141b23", stroke: C.blue, "stroke-width": 1 }, g);
    TX(g, 400, 143, "Es' (decoder hidden state)", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
    S("line", { x1: 360, y1: 156, x2: 250, y2: 200, stroke: C.teal, "stroke-width": 1.5 }, g);
    S("line", { x1: 440, y1: 156, x2: 560, y2: 200, stroke: C.orange, "stroke-width": 1.5 }, g);
    S("rect", { x: 110, y: 200, width: 250, height: 36, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1 }, g);
    TX(g, 235, 223, "Eh = hotword LSTM last state", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
    S("rect", { x: 440, y: 200, width: 250, height: 36, rx: 6, fill: "#141b23", stroke: C.orange, "stroke-width": 1 }, g);
    TX(g, 565, 223, "H = matrix of hotword states", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
    S("line", { x1: 235, y1: 236, x2: 235, y2: 268, stroke: C.teal, "stroke-width": 1.5 }, g);
    S("line", { x1: 565, y1: 236, x2: 565, y2: 268, stroke: C.orange, "stroke-width": 1.5 }, g);
    S("rect", { x: 110, y: 268, width: 250, height: 32, rx: 6, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 235, 289, "Ec = entity attention read", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("rect", { x: 440, y: 268, width: 250, height: 32, rx: 6, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 565, 289, "Es'' = self attention read", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    S("line", { x1: 235, y1: 300, x2: 330, y2: 330, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("line", { x1: 565, y1: 300, x2: 470, y2: 330, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("rect", { x: 300, y: 330, width: 200, height: 36, rx: 6, fill: "#141b23", stroke: C.ink, "stroke-width": 1 }, g);
    TX(g, 400, 353, "Conv1d([Es''; Ec])", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    TX(g, 730, 140, "AISHELL subtest:", { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g, 730, 162, "CER 10.01 -> 4.55", { "font-size": 12, fill: C.teal });
    TX(g, 730, 184, "F1   27 -> 85", { "font-size": 12, fill: C.teal });
    TX(g, 730, 212, "Industrial AI:", { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g, 730, 234, "recall 70 -> 89", { "font-size": 12, fill: C.sub });
    TX(g, 730, 256, "CER 7.96 -> 6.31", { "font-size": 12, fill: C.sub });
    var cnt = makeCounters(g, [
      { x: 240, c: C.blue, label: "extra decoder layer" },
      { x: 480, c: C.teal, label: "entity F1 with hotwords" },
      { x: 720, c: C.orange, label: "entity recall with" }
    ]);
    cnt.set(["1", "85", "89"]);
    return { update: function (t) { cnt.set(["1", "85", "89"]); } };
  });

  /* ---------- scene 5: VAD and punctuation ---------- */
  step("VAD cuts silence; CT-Transformer punctuates in real time",
    "Tables 4 and 6: speech-only audio cuts CER; punctuation F1 ties best at 1.9x", function (g) {
    TX(g, 310, 108, "60 s recording: only speech regions reach the recognizer", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var speech = {};
    for (var i = 8; i <= 17; i++) speech[i] = 1;
    for (i = 24; i <= 33; i++) speech[i] = 1;
    for (i = 0; i < 40; i++) {
      S("rect", { x: 80 + i * 12, y: 120, width: 10, height: 40, rx: 1, fill: speech[i] ? C.teal : "#1a232c", stroke: C.line, "stroke-width": 1, opacity: speech[i] ? 0.9 : 1 }, g);
    }
    TX(g, 80, 182, "FSMN-VAD: monophone scoring + threshold + sliding window", { "font-size": 11, fill: C.dim });
    TX(g, 80, 214, "I want to flight to Boston um to Denver", { "font-size": 14, fill: C.ink });
    TX(g, 80, 254, "I want to flight to Boston to Denver.", { "font-size": 14, "font-weight": 700, fill: C.teal });
    TX(g, 80, 278, "disfluency tag B-RM I-RM B-IM under 'um'; '.' from the punctuation layer", { "font-size": 11, fill: C.dim });
    S("rect", { x: 80, y: 296, width: 470, height: 50, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 315, 316, "controllable time delay freezes partial outputs;", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 315, 334, "history already covered by punctuation is dropped", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 600, 124, "post-process time, 24K utts:", { "font-size": 12, "font-weight": 700, fill: C.ink });
    TX(g, 600, 146, "BLSTM x1.0", { "font-size": 11, fill: C.sub });
    S("rect", { x: 600, y: 152, width: 260, height: 14, fill: C.red, opacity: 0.85 }, g);
    TX(g, 866, 163, "1112.9 s", { "font-size": 11, fill: C.sub });
    TX(g, 600, 178, "Full-Trans x1.6", { "font-size": 11, fill: C.sub });
    S("rect", { x: 600, y: 184, width: 158, height: 14, fill: C.orange, opacity: 0.9 }, g);
    TX(g, 764, 195, "676.7 s", { "font-size": 11, fill: C.sub });
    TX(g, 600, 210, "CT-Trans x1.9, F1 58.8", { "font-size": 11, fill: C.teal });
    S("rect", { x: 600, y: 216, width: 137, height: 14, fill: C.teal }, g);
    TX(g, 743, 227, "585.8 s", { "font-size": 11, fill: C.teal });
    TX(g, 600, 252, "VAD on video audio: 27.87 -> 25.34 CER", { "font-size": 12, fill: C.sub });
    TX(g, 600, 274, "at 78% of the frames (Table 4)", { "font-size": 12, fill: C.dim });
    var cnt = makeCounters(g, [
      { x: 240, c: C.teal, label: "speech share (video)" },
      { x: 480, c: C.orange, label: "CER with VAD" },
      { x: 720, c: C.dim, label: "post-process speedup" }
    ]);
    cnt.set(["0.78", "25.34", "1.9"]);
    return { update: function (t) { cnt.set(["0.78", "25.34", "1.9"]); } };
  });

  /* ---------- scene 6: headline result ---------- */
  step("Table 5: best accuracy and best speed at once",
    "Paraformer-large: 1.95% AISHELL CER at RTF 0.0251, ~12x faster than AR", function (g) {
    TX(g, 260, 112, "CER on AISHELL test (Table 5)", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var vals = [4.60, 5.21, 1.95];
    var cols = [C.blue, C.red, C.teal];
    var names = ["ESPNET w/", "K2 w/o", "Para-large"];
    for (var i = 0; i < 3; i++) {
      var h = vals[i] * 40;
      S("rect", { x: 120 + i * 90, y: 360 - h, width: 54, height: h, fill: cols[i], opacity: i === 2 ? 1 : 0.85 }, g);
      TX(g, 147 + i * 90, 360 - h - 8, vals[i].toFixed(2), { "font-size": 13, "font-weight": 700, fill: i === 2 ? C.teal : C.sub, "text-anchor": "middle" });
      TX(g, 147 + i * 90, 380, names[i], { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    }
    S("line", { x1: 100, y1: 360, x2: 420, y2: 360, stroke: C.line, "stroke-width": 1 }, g);
    TX(g, 600, 112, "RTF on V100 (lower better)", { "font-size": 13, "font-weight": 700, fill: C.ink });
    TX(g, 600, 146, "K2 Conformer w/", { "font-size": 11, fill: C.sub });
    S("rect", { x: 600, y: 152, width: 240, height: 16, fill: C.blue, opacity: 0.85 }, g);
    TX(g, 846, 164, "1.4300", { "font-size": 12, fill: C.sub });
    TX(g, 600, 186, "K2 Conformer w/o", { "font-size": 11, fill: C.sub });
    S("rect", { x: 600, y: 192, width: 35, height: 16, fill: C.red, opacity: 0.85 }, g);
    TX(g, 641, 204, "0.2100", { "font-size": 12, fill: C.sub });
    TX(g, 600, 226, "Paraformer-large", { "font-size": 11, fill: C.teal });
    S("rect", { x: 600, y: 232, width: 5, height: 16, fill: C.teal }, g);
    TX(g, 611, 244, "0.0251", { "font-size": 12, "font-weight": 700, fill: C.teal });
    S("rect", { x: 600, y: 268, width: 300, height: 52, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 750, 290, "1.95% CER at RTF 0.0251", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, 750, 310, "220M params, 60k h industrial data", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { x: 240, c: C.teal, label: "CER AISHELL test" },
      { x: 480, c: C.blue, label: "RTF on V100" },
      { x: 720, c: C.orange, label: "CER WenetSpeech meeting" }
    ]);
    cnt.set(["1.95", "0.0251", "6.97"]);
    return { update: function (t) { cnt.set(["1.95", "0.0251", "6.97"]); } };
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
    TX(svg, 40, 54, "FunASR: One Toolkit, Whole Pipeline", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhifu Gao et al. · Interspeech 2023 · Paraformer, FSMN-VAD and CT-Transformer, open-sourced",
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