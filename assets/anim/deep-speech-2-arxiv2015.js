/* deep-speech-2-arxiv2015 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/deep-speech-2-arxiv2015.js.js"></script>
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

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — audio becomes frames ============ */
  step("Step 1 — cut the waveform into 25 ms windows every 10 ms: ~100 spectrogram frames per second of sound.",
    "raw waveforms are too fine-grained; the spectrogram compresses 16,000 samples/s into a time-frequency picture",
    function (g) {
      var i, r, c, a = [], dots = mulberry32(11);
      var pts = "";
      for (var x = 60; x <= 440; x += 6) {
        var y = 180 + 34 * Math.sin((x - 60) / 16) * (0.35 + 0.65 * Math.abs(Math.sin((x - 60) / 70)));
        pts += (x === 60 ? "M" : "L") + x + " " + y.toFixed(1) + " ";
      }
      a.push(TX(g, 60, 128, "raw audio: 16,000 samples per second", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(S("path", { d: pts, fill: "none", stroke: C.blue, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(S("line", { x1: 60, y1: 240, x2: 440, y2: 240, stroke: C.grey, "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 60, 300, "window 25 ms, hop 10 ms -> ~100 frames per second", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 360, "each frame covers a short slice of sound; frames tile time at 10 ms", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var win = S("rect", { x: 60, y: 140, width: 56, height: 84, rx: 4, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g);
      var ghost = S("rect", { x: 82, y: 140, width: 56, height: 84, rx: 4, fill: "none", stroke: C.grey, "stroke-width": 1.2, "stroke-dasharray": "4 4", opacity: 0 }, g);
      a.push(win); a.push(ghost);
      a.push(TX(g, 560, 128, "spectrogram out: ~100 frames/s", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var cols = [];
      for (c = 0; c < 10; c++) {
        cols.push([]);
        for (r = 0; r < 9; r++) {
          var v = dots();
          var cell = S("rect", {
            x: 560 + c * 34, y: 140 + r * 22, width: 30, height: 18, rx: 2,
            fill: v > 0.55 ? C.teal : C.grey, "fill-opacity": 0.15 + v * 0.75, opacity: 0
          }, g);
          cols[c].push(cell);
        }
      }
      a.push(TX(g, 560, 352, "time runs left to right; brightness = energy in that band", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "samples per second" },
        { x: 480, c: C.teal, label: "frames per second" },
        { x: 760, c: C.orange, label: "window (ms)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          var e = ease(clamp(t / 0.7, 0, 1));
          var wx = lerp(60, 384, e);
          win.setAttribute("x", wx); win.setAttribute("opacity", clamp((t - 0.1) / 0.1, 0, 1));
          ghost.setAttribute("x", wx + 22); ghost.setAttribute("opacity", clamp((t - 0.1) / 0.1, 0, 1) * 0.8);
          for (c = 0; c < 10; c++) {
            var op = clamp((t - 0.35 - c * 0.035) / 0.08, 0, 1);
            for (r = 0; r < 9; r++) cols[c][r].setAttribute("opacity", op);
          }
          cnt.set(t > 0.9 ? ["16,000", "100", "25"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — strided convs + bigram outputs ============ */
  step("Step 2 — three 2D conv layers stride time by 3x, and each remaining time-step emits two characters.",
    "CTC wants one time-step per token but English speaks ~14.1 chars/s; bigrams halve the rate",
    function (g) {
      var i, a = [];
      a.push(TX(g, 60, 128, "input frames (after conv front-end)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 12; i++) {
        a.push(S("rect", { x: 60 + i * 38, y: 142, width: 34, height: 26, rx: 4, fill: "rgba(90,167,240,0.12)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      }
      a.push(S("path", { d: "M 530 155 L 585 155 L 585 147 L 605 160 L 585 173 L 585 165 L 530 165 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 620, 152, "3x 2D convs,", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 620, 172, "stride 3 in time", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var pairs = ["t|h", "e|r", "e|a", "r|e"];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 640 + i * 68, y: 220, width: 56, height: 36, rx: 6, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
        var half = pairs[i].split("|");
        for (var j = 0; j < 2; j++) {
          a.push(S("rect", { x: 640 + i * 68 + 6 + j * 24, y: 276, width: 20, height: 26, rx: 4, fill: "rgba(238,243,248,0.05)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
          a.push(TX(g, 640 + i * 68 + 16 + j * 24, 294, half[j], { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
        }
      }
      a.push(TX(g, 60, 240, "RNN time steps", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 268, "(3x fewer than", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 288, "input frames)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("line", { x1: 640, y1: 262, x2: 640 + 3 * 68 + 56, y2: 262, stroke: C.grey, "stroke-width": 1, "stroke-dasharray": "3 4", opacity: 0 }, g));
      a.push(TX(g, 60, 348, "toy word: “there are...” emitted as pairs (t,h) (e,r) (e,a) (r,e) — two chars per step", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 374, "striding 3x also means the RNN runs on a third of the frames: 10k+ hours stay affordable", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "time stride (convs)" },
        { x: 480, c: C.teal, label: "chars per step" },
        { x: 760, c: C.orange, label: "English chars/s" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.018) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["3x", "2", "14.1"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — BN + SortaGrad make 11 layers trainable ============ */
  step("Step 3 — 7 bidirectional plain-RNN layers, each preceded by batch normalization across time; epoch 1 sorts short utterances first.",
    "sequence-wise BN stabilizes activations; SortaGrad front-loads gradient signal — 11 layers become trainable",
    function (g) {
      var i, a = [];
      a.push(TX(g, 60, 124, "BN across time, then RNN", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 7; i++) {
        a.push(S("rect", { x: 56, y: 142 + i * 34, width: 52, height: 24, rx: 5, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 82, 159 + i * 34, "BN", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        a.push(S("rect", { x: 124, y: 142 + i * 34, width: 190, height: 24, rx: 5, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 219, 159 + i * 34, "RNN, forward + backward", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 60, 400 - 12, "", { opacity: 0 }));
      a.push(TX(g, 480, 124, "SortaGrad: first epoch, short -> long", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var sortedH = [36, 64, 92, 120, 150, 180];
      var shufH = [120, 36, 180, 92, 64, 150];
      var bars = [];
      for (i = 0; i < 6; i++) {
        bars.push(S("rect", { x: 500 + i * 52, y: 340 - sortedH[i], width: 36, height: sortedH[i], rx: 4, fill: "rgba(90,167,240,0.14)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      }
      a.push(S("line", { x1: 490, y1: 340, x2: 830, y2: 340, stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 490, 366, "bar height = utterance length (frames)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 490, 388, "", { opacity: 0 }));
      var note = TX(g, 490, 388, "then shuffled normally from epoch 2 on", { "font-size": 14, fill: C.dim, opacity: 0 });
      a.push(note);
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "RNN layers (each BN'd)" },
        { x: 480, c: C.blue, label: "layers in the full net" },
        { x: 760, c: C.orange, label: "BN axis" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.015) / 0.1, 0, 1));
          var sw = t > 0.7;
          var H = sw ? shufH : sortedH;
          for (i = 0; i < 6; i++) {
            bars[i].setAttribute("y", 340 - H[i]);
            bars[i].setAttribute("height", H[i]);
            bars[i].setAttribute("opacity", clamp((t - 0.15 - i * 0.05) / 0.1, 0, 1));
          }
          note.setAttribute("opacity", clamp((t - 0.72) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["7", "11", "time"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — CTC: sum every alignment (toy) ============ */
  step("Step 4 — toy: transcript “HI” over 6 frames. CTC adds the probability of every path that collapses to HI, then takes -log.",
    "transcripts alone are the whole signal — no frame labels, and gradients flow through every alignment",
    function (g) {
      var i, a = [];
      var cx = [125, 230, 335, 440, 545, 650];
      a.push(TX(g, 60, 128, "the only label: the transcript “HI”  (toy)", { "font-size": 16, "font-weight": 700, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 60, 156, "vocab { H, I, – (blank) }; no frame-level labels anywhere", { "font-size": 14, fill: C.dim, opacity: 0 }));
      function row(ys, chars, col, tag) {
        a.push(TX(g, 68, ys + 26, tag, { "font-size": 15, fill: col, opacity: 0 }));
        for (var j = 0; j < 6; j++) {
          a.push(S("rect", { x: cx[j] - 38, y: ys, width: 76, height: 40, rx: 7, fill: "rgba(238,243,248,0.04)", stroke: col, "stroke-width": 1.5, opacity: 0 }, g));
          a.push(TX(g, cx[j], ys + 27, chars[j], { "font-size": 17, fill: chars[j] === "–" ? C.dim : col, "text-anchor": "middle", opacity: 0 }));
        }
      }
      for (i = 0; i < 6; i++) a.push(TX(g, cx[i], 200, "t" + (i + 1), { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      row(212, ["H", "H", "–", "I", "–", "–"], C.teal, "A");
      a.push(S("rect", { x: 720, y: 180, width: 185, height: 160, rx: 8, fill: "rgba(238,243,248,0.03)", stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 734, 206, "CTC collapse (path A)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 734, 234, "H H – I – –", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 852, 234, "merge", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("line", { x1: 748, y1: 242, x2: 748, y2: 256, stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 734, 274, "H – I –", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 852, 274, "drop –", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("line", { x1: 748, y1: 282, x2: 748, y2: 296, stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(S("rect", { x: 734, y: 300, width: 64, height: 28, rx: 6, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 766, 320, "HI", { "font-size": 15, fill: C.teal, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      row(272, ["H", "–", "–", "–", "I", "–"], C.orange, "B");
      a.push(TX(g, 60, 344, "path B collapses to “HI” the same way; CTC sums EVERY path that yields the transcript", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 374, "loss = -log SUM p[paths] over valid alignments — gradients nudge them all up", { "font-size": 15, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "frames (toy)" },
        { x: 480, c: C.teal, label: "transcript (toy)" },
        { x: 760, c: C.orange, label: "probabilities" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.016) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["6", "HI", "sum"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — beam search + LM rescoring + serving ============ */
  step("Step 5 — decode: beam search (500 EN / 200 ZH) re-scored by a 5-gram LM; serve by pruning beams and batching streams on one GPU.",
    "raw acoustic scores misread rare words; the LM fixes them and Batch Dispatch keeps median latency at 44 ms",
    function (g) {
      var i, a = [];
      var hyps = [
        ["she opened the door…", "0.31", false],
        ["she closed the door…", "0.28", true],
        ["she loaded the door…", "0.27", false],
        ["she iced the door…", "0.24", false]
      ];
      a.push(TX(g, 60, 124, "Q(y) = log p_ctc + a*log p_lm + b*word_count", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 60, 150, "toy beam: four partial transcripts, CTC order", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 4; i++) {
        var y = 176 + i * 44;
        if (hyps[i][2]) a.push(S("rect", { x: 50, y: y - 14, width: 452, height: 34, rx: 7, fill: "rgba(45,212,167,0.07)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, 62, y + 8, hyps[i][0], { "font-size": 15, fill: hyps[i][2] ? C.teal : C.sub, opacity: 0 }));
        a.push(TX(g, 400, y + 8, hyps[i][1], { "font-size": 14, fill: C.dim, "text-anchor": "end", opacity: 0 }));
        if (hyps[i][2]) {
          a.push(S("rect", { x: 414, y: y - 8, width: 84, height: 24, rx: 5, fill: "none", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
          a.push(TX(g, 456, y + 8, "LM boost", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
        }
      }
      a.push(TX(g, 60, 366, "the LM lifts the right words to the top — decode picks the best Q(y)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 580, 124, "Batch Dispatch: many streams, one GPU", { "font-size": 15, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 5; i++) {
        a.push(S("rect", { x: 580, y: 150 + i * 40, width: 120, height: 28, rx: 6, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 640, 169 + i * 40, "stream " + (i + 1), { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        a.push(S("line", { x1: 702, y1: 164 + i * 40, x2: 776, y2: 212 + i * 7, stroke: C.grey, "stroke-width": 1.1, opacity: 0 }, g));
      }
      a.push(S("rect", { x: 780, y: 175, width: 120, height: 100, rx: 8, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 840, 222, "1 small", { "font-size": 14, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 840, 242, "GPU", { "font-size": 14, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 580, 366, "pruned beams + batched streams -> 44 ms median", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "beam width, English" },
        { x: 480, c: C.blue, label: "beam width, Mandarin" },
        { x: 760, c: C.purple, label: "median latency (ms)" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["500", "200", "44"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Step 6 — read-speech error rates: DS2 cuts WER everywhere and beats Mechanical Turk transcribers on 3 of 4 read-speech sets.",
    "one end-to-end net on 10,000+ hours replaces the whole hand-built pipeline, in production, in two languages",
    function (g) {
      var i, j, a = [], bars = [], vals = [];
      var rows = [
        ["WSJ eval92", 4.94, 3.60, 5.03],
        ["LibriSpeech test-clean", 7.89, 5.33, 5.83],
        ["LibriSpeech test-other", 21.74, 13.25, 12.69],
        ["CHiME-3 real noise", 67.94, 21.79, 11.84],
        ["VoxForge Indian accent", 45.35, 22.44, 22.15],
        ["Baidu internal", 24.01, 13.59, null]
      ];
      var X = 250, SC = 6.4, hv = [];
      a.push(TX(g, 60, 124, "WER % on read speech (lower is better, Tables 12-15)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 640, y: 114, width: 14, height: 10, fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 660, 124, "DS1", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 710, y: 114, width: 14, height: 10, fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 730, 124, "DS2", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 900, 124, "human (MTurk)", { "font-size": 14, fill: C.purple, "text-anchor": "end", opacity: 0 }));
      for (i = 0; i < 6; i++) {
        var y = 142 + i * 38;
        a.push(TX(g, 60, y + 12, rows[i][0], { "font-size": 14, fill: C.dim, opacity: 0 }));
        bars.push(S("rect", { x: X, y: y, width: 0, height: 11, rx: 2, fill: C.grey, opacity: 0 }, g));
        bars.push(S("rect", { x: X, y: y + 13, width: 0, height: 11, rx: 2, fill: C.teal, opacity: 0 }, g));
        vals.push(TX(g, X + rows[i][1] * SC + 6, y + 10, rows[i][1].toFixed(2), { "font-size": 14, fill: C.dim, opacity: 0 }));
        vals.push(TX(g, X + rows[i][2] * SC + 6, y + 23, rows[i][2].toFixed(2), { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 }));
        hv.push(TX(g, 900, y + 16, rows[i][3] === null ? "–" : rows[i][3].toFixed(2), { "font-size": 14, fill: rows[i][3] === null ? C.dim : C.purple, "text-anchor": "end", opacity: 0 }));
      }
      a.push(TX(g, 60, 380, "DS2 also slashes noisy-channel error (CHiME-3: 67.94 -> 21.79) and answers in ~70 ms in production", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "WSJ eval92 WER" },
        { x: 480, c: C.teal, label: "CHiME-3 WER" },
        { x: 760, c: C.orange, label: "training hours" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.015) / 0.1, 0, 1));
          for (i = 0; i < 6; i++) {
            var p = ease(clamp((t - 0.15 - i * 0.06) / 0.3, 0, 1));
            bars[i * 2].setAttribute("width", rows[i][1] * SC * p);
            bars[i * 2 + 1].setAttribute("width", rows[i][2] * SC * p);
            bars[i * 2].setAttribute("opacity", clamp((t - 0.1 - i * 0.06) / 0.08, 0, 1));
            bars[i * 2 + 1].setAttribute("opacity", clamp((t - 0.1 - i * 0.06) / 0.08, 0, 1));
            vals[i * 2].setAttribute("opacity", clamp((p - 0.9) / 0.1, 0, 1));
            vals[i * 2 + 1].setAttribute("opacity", clamp((p - 0.9) / 0.1, 0, 1));
            hv[i].setAttribute("opacity", clamp((p - 0.9) / 0.1, 0, 1));
          }
          cnt.set(t > 0.9 ? ["3.60", "21.79", "10k+"] : ["", "", ""]);
        }
      };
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
    TX(svg, 40, 54, "Deep Speech 2: one net, raw audio", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "CTC trains from transcripts alone; BN + SortaGrad + bigrams make deep RNNs trainable and fast", { "font-size": 17, fill: C.sub });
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