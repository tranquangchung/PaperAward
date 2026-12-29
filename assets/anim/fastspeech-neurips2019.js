/* fastspeech-neurips2019 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/fastspeech2-iclr2021.js.
 * Usage: <script src="assets/anim/fastspeech-neurips2019.js"></script>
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
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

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

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — the autoregressive problem ============ */
  step("Step 1 — autoregressive TTS decodes one mel frame at a time: slow, and on hard sentences it repeats or skips words.",
    "Table 3 (50 hard sentences): 34% of Transformer TTS outputs error, 24% for Tacotron 2, 0% for FastSpeech.",
    function (g) {
      var i, a = [];
      /* left card: AR loop */
      a.push(S("rect", { x: 60, y: 116, width: 420, height: 190, rx: 10, fill: "rgba(238,243,248,0.03)", stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 80, 144, "AUTOREGRESSIVE: ONE PASS PER FRAME", { "font-size": 14, fill: C.sub, opacity: 0 }));
      for (i = 0; i < 5; i++) {
        a.push(S("rect", { x: 80 + i * 72, y: 168, width: 56, height: 30, rx: 6, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 108 + i * 72, 188, "f" + (i + 1), { "font-size": 13, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
        if (i < 4) a.push(S("path", { d: "M " + (138 + i * 72) + " 183 L " + (148 + i * 72) + " 183 L " + (148 + i * 72) + " 178 L " + (156 + i * 72) + " 183 L " + (148 + i * 72) + " 188 L " + (148 + i * 72) + " 183 Z", fill: C.grey, opacity: 0 }, g));
      }
      a.push(S("path", { d: "M 420 202 L 420 218 L 108 218 L 108 202", fill: "none", stroke: C.red, "stroke-width": 1.3, "stroke-dasharray": "5 4", opacity: 0 }, g));
      a.push(TX(g, 80, 244, "560 frames = 560 sequential passes", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 80, 270, "mel: 6.735 s  |  mel + WaveGlow: 6.895 s", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 80, 292, "(Transformer TTS, batch 1, V100)", { "font-size": 13, fill: C.dim, opacity: 0 }));
      /* right card: hard-sentence failures */
      a.push(S("rect", { x: 510, y: 116, width: 390, height: 190, rx: 10, fill: "rgba(244,88,122,0.05)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 530, 144, "ON HARD SENTENCES (TABLE 3)", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var words = ["The", "number", "was", "12", "34", "56"], wx = 530;
      for (i = 0; i < words.length; i++) {
        var ww = words[i].length * 8 + 22;
        var bad = i >= 4;
        a.push(S("rect", { x: wx, y: 164, width: ww, height: 30, rx: 6, fill: bad ? "rgba(244,88,122,0.12)" : "rgba(238,243,248,0.05)", stroke: bad ? C.red : C.sub, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, wx + ww / 2, 184, words[i], { "font-size": 14, fill: bad ? C.red : C.ink, "text-anchor": "middle", opacity: 0 }));
        wx += ww + 10;
      }
      a.push(TX(g, 530, 228, "decoder repeats \"34\", skips \"56\"", { "font-size": 14, fill: C.red, opacity: 0 }));
      a.push(TX(g, 530, 256, "repeats / skips: Transformer TTS  7 / 15", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 530, 278, "Tacotron 2  4 / 11   |   FastSpeech  0 / 0", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "Transformer TTS error rate" },
        { x: 480, c: C.orange, label: "Tacotron 2 error rate" },
        { x: 760, c: C.teal, label: "FastSpeech error rate" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["34%", "24%", "0%"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — the one-pass architecture ============ */
  step("Step 2 — one forward pass: 6 FFT blocks encode phonemes, the length regulator repeats each state by its duration, 6 FFT blocks render the mel.",
    "Output length is fixed by durations D, not by decoding — the source of full parallelism.",
    function (g) {
      var i, r, c, a = [], dots = mulberry32(11);
      a.push(TX(g, 60, 124, "phonemes (51-vocab)", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var phs = ["S", "AA", "L", "T"];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 60 + i * 70, y: 140, width: 58, height: 36, rx: 7, fill: "rgba(238,243,248,0.05)", stroke: C.sub, "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, 89 + i * 70, 163, phs[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("path", { d: "M 344 158 L 360 158 L 360 152 L 372 160 L 360 168 L 360 162 L 344 162 Z", fill: C.grey, opacity: 0 }, g));
      /* FFT encoder */
      a.push(S("rect", { x: 378, y: 132, width: 128, height: 56, rx: 8, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 442, 155, "FFT encoder", { "font-size": 14, fill: C.blue, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 442, 176, "6 blocks, dim 384", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 512 158 L 528 158 L 528 152 L 540 160 L 528 168 L 528 162 L 512 162 Z", fill: C.grey, opacity: 0 }, g));
      /* length regulator */
      a.push(S("rect", { x: 546, y: 132, width: 140, height: 56, rx: 8, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 616, 155, "length regulator", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 616, 176, "repeat h_i x d_i", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 692 158 L 708 158 L 708 152 L 720 160 L 708 168 L 708 162 L 692 162 Z", fill: C.grey, opacity: 0 }, g));
      /* FFT decoder */
      a.push(S("rect", { x: 726, y: 132, width: 116, height: 56, rx: 8, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 784, 155, "FFT decoder", { "font-size": 14, fill: C.purple, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 784, 176, "6 blocks, dim 384", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 848 158 L 860 158 L 860 152 L 872 160 L 860 168 L 860 162 L 848 162 Z", fill: C.grey, opacity: 0 }, g));
      /* mel grid */
      for (r = 0; r < 9; r++) {
        for (c = 0; c < 8; c++) {
          a.push(S("rect", { x: 878 + c * 7.5, y: 128 + r * 7.5, width: 6, height: 6, rx: 1, fill: C.teal, "fill-opacity": 0.15 + dots() * 0.8, opacity: 0 }, g));
        }
      }
      a.push(TX(g, 60, 210, "D = [2, 2, 3, 1]  ->  2+2+3+1 = 8 frames, all written at once:", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cols = [C.orange, C.orange, C.teal, C.teal, C.blue, C.blue, C.blue, C.purple];
      for (i = 0; i < 8; i++) {
        a.push(S("rect", { x: 378 + i * 30, y: 226, width: 24, height: 26, rx: 4, fill: cols[i], "fill-opacity": 0.30, stroke: cols[i], "stroke-width": 1.2, opacity: 0 }, g));
      }
      a.push(TX(g, 480, 274, "expanded hidden states (toy sentence)", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* duration predictor */
      a.push(S("rect", { x: 490, y: 316, width: 250, height: 48, rx: 8, fill: "rgba(238,243,248,0.03)", stroke: C.sub, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 615, 336, "duration predictor", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 }));
      a.push(TX(g, 615, 355, "2-layer conv + LN, log-domain MSE", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 615 316 L 615 194", fill: "none", stroke: C.orange, "stroke-width": 1.2, "stroke-dasharray": "5 4", opacity: 0 }, g));
      a.push(TX(g, 60, 336, "training only — at inference", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 356, "durations are predicted, no", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 376, "teacher or GT needed", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "FFT blocks (6 + 6)" },
        { x: 480, c: C.teal, label: "hidden dim" },
        { x: 760, c: C.purple, label: "mel dims" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["12", "384", "80"] : ["", "", ""]);
        }
      };
    });
  /* ============ scene 3 — teacher alignment -> hard durations ============ */
  step("Step 3 — training labels come from the teacher: the most diagonal attention head votes one phoneme per frame; hard counts give durations d.",
    "Predictor trained with log-domain MSE; distilling from teacher mel adds 0.325 CMOS (Table 4).",
    function (g) {
      var i, r, c, a = [], dotsA = mulberry32(21), dotsB = mulberry32(22);
      /* head A: blurry */
      a.push(TX(g, 60, 132, "head A: blurry", { "font-size": 14, fill: C.red, opacity: 0 }));
      for (r = 0; r < 4; r++) for (c = 0; c < 10; c++) {
        a.push(S("rect", { x: 60 + c * 22, y: 144 + r * 18, width: 20, height: 16, rx: 2, fill: C.teal, "fill-opacity": 0.06 + dotsA() * 0.3, opacity: 0 }, g));
      }
      /* head B: diagonal */
      a.push(TX(g, 310, 132, "head B: most diagonal", { "font-size": 14, fill: C.teal, opacity: 0 }));
      for (r = 0; r < 4; r++) for (c = 0; c < 10; c++) {
        a.push(S("rect", { x: 310 + c * 22, y: 144 + r * 18, width: 20, height: 16, rx: 2, fill: C.teal, "fill-opacity": r === c ? 0.95 : 0.05 + dotsB() * 0.12, opacity: 0 }, g));
      }
      a.push(TX(g, 60, 246, "focus rate F = mean over frames of max attention —", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 266, "pick the head that stares straight at the diagonal", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M 540 172 L 556 172 L 556 166 L 568 174 L 556 182 L 556 176 L 540 176 Z", fill: C.grey, opacity: 0 }, g));
      /* hard duration chips */
      var ds = [2, 2, 3, 1];
      a.push(TX(g, 580, 132, "hard counts per phoneme", { "font-size": 14, fill: C.orange, opacity: 0 }));
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 580, y: 144 + i * 30, width: 120, height: 26, rx: 6, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, 640, 162 + i * 30, "d" + (i + 1) + " = " + ds[i], { "font-size": 13.5, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 580, 292, "each frame votes for ONE phoneme", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 580, 312, "(argmax) — no fuzzy weighting", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      /* bottom cards */
      a.push(S("rect", { x: 60, y: 336, width: 400, height: 46, rx: 8, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 80, 364, "sequence-level KD: train on teacher mel", { "font-size": 14, fill: C.blue, opacity: 0 }));
      a.push(S("rect", { x: 490, y: 336, width: 410, height: 46, rx: 8, fill: "rgba(244,88,122,0.08)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 510, 364, "without KD: CMOS -0.325 (Table 4)", { "font-size": 14, fill: C.red, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "focus-rate winner" },
        { x: 480, c: C.orange, label: "duration labels" },
        { x: 760, c: C.purple, label: "CMOS cost without KD" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["B", "hard", "-0.325"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — speed control for free ============ */
  step("Step 4 — speed control for free: multiply every duration by alpha in [0.5, 1.5]; pitch and voice stay identical.",
    "Only the duration vector changes; the same mechanism later powers length control in FastSpeech 2.",
    function (g) {
      var i, k, a = [], dots = mulberry32(33);
      a.push(TX(g, 60, 130, "D' = round(alpha * d)  with  alpha in [0.5, 1.5]", { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 }));
      var rows = [["0.5x", 0.5, C.blue], ["1.0x", 1.0, C.teal], ["1.5x", 1.5, C.orange]];
      for (i = 0; i < 3; i++) {
        var y = 156 + i * 78, w = rows[i][1] * 260;
        a.push(TX(g, 60, y + 24, rows[i][0], { "font-size": 16, fill: rows[i][2], "font-weight": 700, opacity: 0 }));
        a.push(S("rect", { x: 140, y: y, width: w, height: 38, rx: 6, fill: "rgba(238,243,248,0.03)", stroke: rows[i][2], "stroke-width": 1.3, opacity: 0 }, g));
        var nc = Math.round(rows[i][1] * 12);
        for (k = 0; k < nc; k++) {
          a.push(S("rect", { x: 144 + k * (w - 8) / nc, y: y + 5, width: (w - 8) / nc - 2, height: 28, rx: 1, fill: rows[i][2], "fill-opacity": 0.12 + dots() * 0.55, opacity: 0 }, g));
        }
        a.push(TX(g, 140 + w + 16, y + 24, "same voice, rescaled time", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      }
      a.push(TX(g, 60, 396, "space characters in the text insert pauses; nothing else about the model changes", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "slowest" },
        { x: 480, c: C.teal, label: "default" },
        { x: 760, c: C.orange, label: "fastest" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["0.5x", "1.0x", "1.5x"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("Step 5 — headline: FastSpeech ties autoregressive MOS within noise while being 269x faster with zero hard-case errors.",
    "Tables 1-3: MOS tie, 269x faster mel, 0% errors; ablations: +0.113 CMOS (conv), +0.325 (KD).",
    function (g) {
      var i, a = [], bars = [], vals = [];
      var rows = [
        ["Ground truth", 4.41, "4.41 ± 0.08", C.purple],
        ["Transformer TTS", 3.88, "3.88 ± 0.09", C.grey],
        ["Tacotron 2", 3.86, "3.86 ± 0.09", C.grey],
        ["FastSpeech", 3.84, "3.84 ± 0.08", C.teal],
        ["Merlin (WORLD)", 2.40, "2.40 ± 0.13", C.grey]
      ];
      var X = 300, SC = 168; /* MOS axis starts at 2.0 */
      a.push(TX(g, 60, 126, "MOS on LJSpeech test, 95% CI, Mel + WaveGlow vocoders (Table 1)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 5; i++) {
        var y = 146 + i * 40;
        a.push(TX(g, 60, y + 16, rows[i][0], { "font-size": 14, fill: i === 3 ? C.teal : C.dim, "font-weight": i === 3 ? 700 : 400, opacity: 0 }));
        bars.push(S("rect", { x: X, y: y, width: 0, height: 22, rx: 3, fill: rows[i][3], opacity: 0 }, g));
        vals.push(TX(g, X + (rows[i][1] - 2.0) * SC + 10, y + 16, rows[i][2], { "font-size": 13.5, fill: i === 3 ? C.teal : C.dim, "font-weight": i === 3 ? 700 : 400, opacity: 0 }));
      }
      a.push(TX(g, 60, 356, "MOS axis starts at 2.0 — bars are short by design; the ordering is the result", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      /* chips */
      a.push(S("rect", { x: 60, y: 374, width: 400, height: 30, rx: 8, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 80, 394, "mel latency 6.735 s -> 0.025 s (269.40x)", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 490, y: 374, width: 410, height: 30, rx: 8, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 510, 394, "hard-case errors: 34% -> 0% (Table 3)", { "font-size": 14, fill: C.blue, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "FastSpeech MOS" },
        { x: 480, c: C.orange, label: "mel speedup" },
        { x: 760, c: C.blue, label: "hard-case errors" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          for (i = 0; i < 5; i++) {
            var p = ease(clamp((t - 0.12 - i * 0.06) / 0.3, 0, 1));
            bars[i].setAttribute("width", (rows[i][1] - 2.0) * SC * p);
            bars[i].setAttribute("opacity", clamp((t - 0.08 - i * 0.06) / 0.08, 0, 1));
            vals[i].setAttribute("opacity", clamp((p - 0.9) / 0.1, 0, 1));
          }
          cnt.set(t > 0.9 ? ["3.84", "269.40x", "0%"] : ["", "", ""]);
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
    TX(svg, 40, 54, "FastSpeech: text to speech in one pass", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ren et al. (Microsoft Research Asia) · NeurIPS 2019 | durations replace the autoregressive loop", { "font-size": 17, fill: C.sub });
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