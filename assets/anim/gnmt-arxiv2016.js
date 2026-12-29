/* gnmt-arxiv2016 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/matchnet-neurips2016.js.
 * Usage: <script src="assets/anim/gnmt-arxiv2016.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  /* fade in every descendant of g that starts at opacity 0 */
  function fadeAll(g) {
    var list = [];
    (function walk(n) {
      if (n.getAttribute && n.getAttribute("opacity") === "0") list.push(n);
      var cs = n.childNodes || [];
      for (var i = 0; i < cs.length; i++) walk(cs[i]);
    })(g);
    return makeFader(list);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - the problem ============ */
  step("Google Translate ran on phrase-based systems: fragments glued together. Three problems blocked the neural alternative — deep stacks that break, rare words that die, and serving speed at planetary scale.",
        "The problem · why phrase-based MT hit a wall", function (g) {
      var a = [], arrow = arrowFn(a);
      var cards = [
        ["DEEP STACKS BREAK", C.red, ["Plain stacked LSTMs work well", "up to 4 layers, barely with 6,", "and very poorly beyond 8 —", "gradients explode or vanish."]],
        ["RARE WORDS DIE", C.red, ["Word-level vocabularies turn rare", "names and numbers into <UNK>", "tokens — with no way to", "spell them back out."]],
        ["SCALE DEMANDS SPEED", C.red, ["Google Translate serves the world:", "a deep model must decode fast", "and cheaply, or it can never", "ship to production."]]
      ];
      for (var i = 0; i < 3; i++) {
        var x = 40 + i * 310;
        S("rect", { x: x, y: 126, width: 260, height: 176, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, x + 16, 156, cards[i][0], { "font-size": 13, "font-weight": 800, fill: cards[i][1], opacity: 0 });
        for (var j = 0; j < 4; j++) {
          TX(g, x + 16, 188 + j * 24, cards[i][2][j], { "font-size": 12.5, fill: C.sub, opacity: 0 });
        }
        arrow(x + 130, 302, x + 130, 348, C.dim, g);
      }
      S("rect", { x: 40, y: 356, width: 880, height: 66, rx: 10, fill: C.teal, "fill-opacity": 0.14, stroke: C.teal, "stroke-opacity": 0.5, opacity: 0 }, g);
      TX(g, 480, 384, "GNMT answers all three:", { "font-size": 14.5, "font-weight": 700, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 408, "residual LSTM stacks · shared wordpiece vocabulary · 8-bit quantized TPU inference", { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 480, 458, "One deep sequence-to-sequence network replaces the whole phrase-table pipeline.", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 2 - architecture ============ */
  step("The architecture: 8 encoder and 8 decoder LSTM layers of 1024 nodes. The bottom encoder layer is bi-directional, residual '+' shortcuts start from the third layer, and attention connects the stacks.",
        "Architecture · encoder — attention — decoder (Figure 1)", function (g) {
      var a = [], arrow = arrowFn(a);
      TX(g, 140, 128, "ENCODER ×8", { "font-size": 12, "font-weight": 800, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 780, 128, "DECODER ×8", { "font-size": 12, "font-weight": 800, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      for (var i = 0; i < 8; i++) {
        var y = 424 - i * 36;
        var bidir = i === 0;
        S("rect", { x: 90, y: y, width: 100, height: 26, rx: 8, fill: bidir ? C.teal : "#1d2833", "fill-opacity": bidir ? 0.35 : 1, stroke: bidir ? C.teal : C.line, opacity: 0 }, g);
        TX(g, 140, y + 18, bidir ? "bi-di ↔" : "LSTM", { "font-size": 11, "text-anchor": "middle", fill: bidir ? C.teal : C.sub, opacity: 0 });
        if (i < 7) {
          S("line", { x1: 140, y1: y, x2: 140, y2: y - 10, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g);
          if (i >= 1) TX(g, 158, y - 2, "+", { "font-size": 13, "font-weight": 800, fill: C.blue, opacity: 0 });
        }
        var y2 = 424 - i * 36;
        S("rect", { x: 730, y: y2, width: 100, height: 26, rx: 8, fill: "#1d2833", stroke: C.line, opacity: 0 }, g);
        TX(g, 780, y2 + 18, "LSTM", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
        if (i < 7) {
          S("line", { x1: 780, y1: y2, x2: 780, y2: y2 - 10, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g);
          if (i >= 1) TX(g, 798, y2 - 2, "+", { "font-size": 13, "font-weight": 800, fill: C.blue, opacity: 0 });
        }
      }
      S("rect", { x: 90, y: 456, width: 100, height: 22, rx: 6, fill: "none", stroke: C.dim, "stroke-dasharray": "3 3", opacity: 0 }, g);
      TX(g, 140, 471, "wordpieces x", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 385, y: 210, width: 150, height: 52, rx: 10, fill: C.blue, "fill-opacity": 0.18, stroke: C.blue, opacity: 0 }, g);
      TX(g, 460, 232, "ATTENTION", { "font-size": 12, "font-weight": 800, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 460, 250, "FFN · 1024 hidden", { "font-size": 10.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      arrow(190, 168, 385, 228, C.dim, g);
      arrow(535, 228, 730, 168, C.dim, g);
      S("rect", { x: 730, y: 452, width: 100, height: 26, rx: 8, fill: "#1d2833", stroke: C.line, opacity: 0 }, g);
      TX(g, 780, 470, "&lt;/s&gt; y₁", { "font-size": 11, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      arrow(460, 210, 460, 158, C.dim, g);
      S("rect", { x: 385, y: 128, width: 150, height: 30, rx: 8, fill: C.purple, "fill-opacity": 0.16, stroke: C.purple, opacity: 0 }, g);
      TX(g, 460, 148, "softmax → yᵢ", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: C.purple, opacity: 0 });
      TX(g, 480, 402, "residuals from 3rd layer up", { "font-size": 11.5, "text-anchor": "middle", fill: C.blue, opacity: 0 });
      TX(g, 480, 430, "one replica partitioned 8 ways", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 480, 452, "across 8 GPUs of one host", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 3 - wordpieces ============ */
  step("The paper's own example: rare words split into wordpieces from one shared source–target vocabulary, so even unseen names can be spelled out or copied into the translation.",
        "Wordpieces · shared 8K–32K vocabulary", function (g) {
      var a = [], arrow = arrowFn(a);
      TX(g, 480, 132, "“Jet makers feud over seat width with big orders at stake.”", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      arrow(480, 146, 480, 172, C.dim, g);
      var pieces = [["_J", 1], ["et", 1], ["_makers", 0], ["_fe", 1], ["ud", 1], ["_over", 0], ["_seat", 0], ["_width", 0], ["_with", 0], ["_big", 0], ["_orders", 0], ["_at", 0], ["_stake", 0]];
      var widths = [], total = 0;
      for (var i = 0; i < pieces.length; i++) { widths.push(14 + pieces[i][0].length * 8.5); total += widths[i] + 6; }
      var x = 480 - (total - 6) / 2;
      for (var i = 0; i < pieces.length; i++) {
        var split = pieces[i][1] === 1;
        S("rect", { x: x, y: 182, width: widths[i], height: 28, rx: 7, fill: split ? C.orange : C.teal, "fill-opacity": split ? 0.2 : 0.14, stroke: split ? C.orange : C.teal, "stroke-opacity": 0.65, opacity: 0 }, g);
        TX(g, x + widths[i] / 2, 201, pieces[i][0], { "font-size": 11.5, "text-anchor": "middle", fill: split ? C.orange : C.teal, opacity: 0 });
        x += widths[i] + 6;
      }
      TX(g, 480, 236, "orange = rare words decomposed into frequent pieces · teal = common words kept whole", { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 180, y: 268, width: 600, height: 74, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 200, 294, "OOV fallback — mixed word/character model:", { "font-size": 12, "font-weight": 700, fill: C.sub, opacity: 0 });
      TX(g, 200, 322, "“Miki” →", { "font-size": 13.5, fill: C.ink, opacity: 0 });
      var cs = ["<B>M", "<M>i", "<M>k", "<E>i"];
      var cx = 280;
      for (var j = 0; j < 4; j++) {
        S("rect", { x: cx, y: 304, width: 46, height: 26, rx: 7, fill: C.purple, "fill-opacity": 0.18, stroke: C.purple, "stroke-opacity": 0.6, opacity: 0 }, g);
        TX(g, cx + 23, 322, cs[j], { "font-size": 11.5, "text-anchor": "middle", fill: C.purple, opacity: 0 });
        cx += 54;
      }
      S("rect", { x: 40, y: 372, width: 880, height: 60, rx: 10, fill: C.teal, "fill-opacity": 0.12, stroke: C.teal, "stroke-opacity": 0.45, opacity: 0 }, g);
      TX(g, 480, 397, "Source and target share ONE vocabulary — a rare name in the input can be copied", { "font-size": 13.5, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 480, 419, "piece by piece into the output. Vocabularies tried: 8K, 16K, 32K pieces.", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });  /* ============ scene 4 - training: Adam then SGD ============ */
  step("Training a basic En→Fr model took about 6 days on 96 K80 GPUs: Adam first for 60k steps, then plain SGD — faster early, best final perplexity. RL then refines the model on GLEU.",
        "Training · Adam-then-SGD (Figure 5)", function (g) {
      var x0 = 110, x1 = 640, y0 = 130, y1 = 400;
      function px(s) { return x0 + s / 1.6 * (x1 - x0); }
      function py(v) { return y1 - v / 5.0 * (y1 - y0); }
      S("line", { x1: x0, y1: y1, x2: x1, y2: y1, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var ticks = [0, 0.4, 0.8, 1.2, 1.6];
      for (var ti = 0; ti < ticks.length; ti++) {
        var t = ticks[ti];
        TX(g, px(t), y1 + 20, t === 0 ? "0" : (t === 1.6 ? "1.6M" : t + "M"), { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      }
      for (var v = 1; v <= 5; v++) {
        TX(g, x0 - 10, py(v) + 4, String(v), { "font-size": 11, "text-anchor": "end", fill: C.dim, opacity: 0 });
      }
      TX(g, 480, 96, "log perplexity vs. training steps (WMT En→Fr, ML stage)", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, x0 - 60, 265, "log perplexity", { "font-size": 11, fill: C.dim, transform: "rotate(-90 " + (x0 - 60) + " 265)", opacity: 0 });
      var sgd = [[0,5],[0.05,3.9],[0.1,3.1],[0.2,2.3],[0.4,1.8],[0.6,1.6],[0.8,1.45],[1.0,1.35],[1.3,1.24],[1.55,1.16]];
      var adam = [[0,5],[0.02,2.7],[0.05,1.9],[0.1,1.6],[0.2,1.45],[0.4,1.33],[0.6,1.26],[0.8,1.21],[1.0,1.18],[1.3,1.15],[1.55,1.14]];
      var both = [[0,5],[0.02,2.6],[0.05,1.85],[0.06,1.72],[0.07,1.82],[0.1,1.55],[0.2,1.42],[0.4,1.3],[0.6,1.21],[0.8,1.15],[1.0,1.12],[1.3,1.10]];
      function curve(pts, col) {
        var s = "";
        for (var i = 0; i < pts.length; i++) s += px(pts[i][0]) + "," + py(pts[i][1]) + " ";
        S("polyline", { points: s, fill: "none", stroke: col, "stroke-width": 2.5, opacity: 0 }, g);
      }
      curve(sgd, C.blue); curve(adam, C.teal); curve(both, C.red);
      S("line", { x1: px(0.06), y1: y0, x2: px(0.06), y2: y1, stroke: C.orange, "stroke-width": 1, "stroke-dasharray": "4 4", opacity: 0 }, g);
      TX(g, px(0.06) + 8, 152, "switch Adam→SGD (~60k steps)", { "font-size": 11.5, fill: C.orange, opacity: 0 });
      var leg = [["SGD only", C.blue], ["Adam only", C.teal], ["Adam then SGD", C.red]];
      for (var i = 0; i < 3; i++) {
        S("line", { x1: 690, y1: 150 + i * 26, x2: 716, y2: 150 + i * 26, stroke: leg[i][1], "stroke-width": 3, opacity: 0 }, g);
        TX(g, 724, 154 + i * 26, leg[i][0], { "font-size": 12, fill: C.sub, opacity: 0 });
      }
      S("rect", { x: 680, y: 250, width: 240, height: 160, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 696, 276, "ML stage", { "font-size": 12, "font-weight": 800, fill: C.sub, opacity: 0 });
      TX(g, 696, 300, "Adam lr 0.0002 → SGD lr 0.5", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 696, 322, "mini-batch 128 · dropout 0.2", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 696, 344, "~6 days on 96 K80 GPUs", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      TX(g, 696, 374, "RL stage", { "font-size": 12, "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 696, 396, "GLEU reward · α = 0.017", { "font-size": 11.5, fill: C.sub, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 5 - quantized inference ============ */
  step("The same model served three ways: 8-bit weights with 16-bit accumulators made TPU inference 7.9× faster than GPU — 384 s vs 3028 s — at identical BLEU.",
        "Quantized inference · Table 1 (6003-sentence dev set)", function (g) {
      var rows = [["GPU", 3028, "31.20", "1.4553", C.red], ["CPU", 1322, "31.20", "1.4553", C.orange], ["TPU (8-bit)", 384, "31.21", "1.4626", C.teal]];
      var scale = 480 / 3028;
      for (var i = 0; i < 3; i++) {
        var y = 150 + i * 78;
        TX(g, 60, y + 24, rows[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 });
        S("rect", { x: 170, y: y, width: rows[i][1] * scale, height: 38, rx: 8, fill: rows[i][4], "fill-opacity": 0.55, opacity: 0 }, g);
        TX(g, 170 + rows[i][1] * scale + 14, y + 25, rows[i][1] + " s", { "font-size": 14, "font-weight": 800, fill: rows[i][4], opacity: 0 });
        TX(g, 170, y + 58, "BLEU " + rows[i][2] + "  ·  log-perplexity " + rows[i][3], { "font-size": 11.5, fill: C.dim, opacity: 0 });
      }
      S("rect", { x: 40, y: 396, width: 880, height: 74, rx: 10, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
      TX(g, 60, 422, "Recipe: weights rounded to 8-bit ints (row-scaled), 16-bit accumulators clipped to ±δ with δ = 1.0,", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 60, 444, "logits clipped to ±25; softmax and attention stay unquantized. Quantization cost: +0.0072 logP, no BLEU loss.", { "font-size": 12.5, fill: C.sub, opacity: 0 });
      TX(g, 60, 462, "CPU even beats the GPU here (2.3×) — TPU is 3.4× faster than CPU.", { "font-size": 12, fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });
  /* ============ scene 6 - headline results ============ */
  step("Headline: ensembled wordpiece GNMT hit 41.16 BLEU on WMT'14 En→Fr, but the real win was production — over 60% fewer translation errors than the phrase-based system across six language directions.",
        "Results · WMT'14 ensembles + Google Translate production", function (g) {
      var bars = [["PBMT", 37.0, C.grey], ["WPM-32K ×8", 40.35, C.blue], ["+RL ×8", 41.16, C.teal]];
      function by(v) { return 430 - (v - 30) * 22; }
      S("line", { x1: 60, y1: 430, x2: 440, y2: 430, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 250, 116, "En→Fr newstest2014 · BLEU", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      for (var i = 0; i < 3; i++) {
        var x = 90 + i * 115, h = 430 - by(bars[i][1]);
        S("rect", { x: x, y: by(bars[i][1]), width: 72, height: h, rx: 6, fill: bars[i][2], "fill-opacity": 0.75, opacity: 0 }, g);
        TX(g, x + 36, by(bars[i][1]) - 10, bars[i][1].toFixed(2), { "font-size": 14, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
        TX(g, x + 36, 452, bars[i][0], { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      }
      TX(g, 250, 478, "RL: BLEU 40.35 → 41.16, but human SxS 4.46 → 4.44 — raters barely notice", { "font-size": 11, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("line", { x1: 470, y1: 110, x2: 470, y2: 470, stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
      TX(g, 700, 116, "Google Translate production · vs PBMT", { "font-size": 13, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      var prod = [["En→Es", "87%"], ["En→Fr", "64%"], ["En→Zh", "58%"], ["Es→En", "63%"], ["Fr→En", "83%"], ["Zh→En", "60%"]];
      for (var i = 0; i < 6; i++) {
        var cx = 500 + (i % 2) * 210, cy = 136 + Math.floor(i / 2) * 52;
        S("rect", { x: cx, y: cy, width: 196, height: 42, rx: 8, fill: "#151c24", stroke: C.line, opacity: 0 }, g);
        TX(g, cx + 14, cy + 27, prod[i][0], { "font-size": 13, fill: C.ink, opacity: 0 });
        TX(g, cx + 182, cy + 27, prod[i][1], { "font-size": 15, "font-weight": 800, "text-anchor": "end", fill: C.teal, opacity: 0 });
      }
      TX(g, 700, 320, "share of the PBMT→human gap closed", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("rect", { x: 500, y: 344, width: 406, height: 66, rx: 10, fill: C.teal, "fill-opacity": 0.16, stroke: C.teal, "stroke-opacity": 0.55, opacity: 0 }, g);
      TX(g, 703, 372, ">60% fewer translation errors", { "font-size": 17, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 703, 396, "single model · no ensemble · no RL · no dropout", { "font-size": 11.5, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 700, 442, "Human references score 4.035–5.504 on the 0–6 side-by-side scale;", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 700, 462, "GNMT reaches 4.263–5.428 across the six directions.", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      return { update: fadeAll(g) };
    });  /* ============ machine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el && el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    if (el) el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 40, 54, "Google's Neural Machine Translation System (GNMT)", { "font-size": 18, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Yonghui Wu, Mike Schuster, Zhifeng Chen, et al. · Google · arXiv 2016", { "font-size": 17, fill: C.sub });

    var scenes = STEPS.map(function (s) {
      var g = S("g", {}, svg);
      var built = s.build(g);
      g.setAttribute("opacity", 0);
      return { g: g, s: s, built: built };
    });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, STEPS[0].footer, { "font-size": 16, fill: C.dim });

    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.setAttribute("style", "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0a0e12;border-top:1px solid " + C.line + ";font:14px system-ui,sans-serif;color:" + C.sub);
    function btn(txt, fn) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:" + C.grey + ";color:" + C.ink + ";border:0;border-radius:8px;padding:6px 14px;font:600 13px system-ui,sans-serif;cursor:pointer");
      b.onclick = fn;
      return b;
    }
    var bPlay = btn("Play", function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; });
    var bPrev = btn("Prev", function () { go(idx - 1); });
    var bNext = btn("Next", function () { go(idx + 1); });
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;min-width:0;font-size:12.5px;line-height:1.35;max-height:3.9em;overflow:auto");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "font-variant-numeric:tabular-nums;white-space:nowrap");
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext); bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = false, last = null, raf = null;
    function go(i) {
      idx = clamp(i, 0, scenes.length - 1);
      t = 0;
      render(1);
    }
    function render(p) {
      for (var i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var on = i === idx;
        sc.g.setAttribute("opacity", on ? 1 : 0);
        if (on) {
          if (sc.built && sc.built.update) sc.built.update(p);
          capTx.textContent = sc.s.caption;
          footerTx.textContent = sc.s.footer;
          indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
        }
      }
    }
    function tick(ts) {
      raf = null;
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt;
        if (t >= DUR + HOLD) {
          if (idx < scenes.length - 1) { idx++; t = 0; }
          else { t = DUR; playing = false; bPlay.textContent = "Play"; }
        }
      }
      render(clamp(t / DUR, 0, 1));
      if (playing) raf = requestAnimationFrame(tick);
    }
    function play() {
      if (raf == null) { last = null; raf = requestAnimationFrame(tick); }
    }
    bPlay.onclick = function () {
      playing = !playing;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) play();
    };

    var m = location.search.match(/[?&]step=(\d+)/);
    if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 0; }
    render(1);

    el._pwaDestroy = function () {
      if (raf != null) cancelAnimationFrame(raf);
      raf = null;
      if (el.firstChild) el.removeChild(el.firstChild);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();