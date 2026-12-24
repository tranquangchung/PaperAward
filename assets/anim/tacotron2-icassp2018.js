/* tacotron2-icassp2018 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/tacotron2-icassp2018.js.js"></script>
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

  /* ============ scene 1 — the two-network pipeline ============ */
  step("Step 1 — two networks split TTS at the spectrogram: characters → attention decoder → 80-ch mel → WaveNet → 24 kHz waveform.",
    "the spectrogram is computable from any waveform, so both stages train from data alone — no linguistic features",
    function (g) {
      var i, r, a = [], chars = "hithere", mel = [], wv = [], dots = mulberry32(3);
      for (i = 0; i < 7; i++) {
        a.push(S("rect", { x: 60 + i * 36, y: 118, width: 30, height: 44, rx: 5, fill: "rgba(90,167,240,0.12)", stroke: C.blue, "stroke-width": 1.1, opacity: 0 }, g));
        a.push(TX(g, 75 + i * 36, 146, chars[i], { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(S("path", { d: "M 312 134 L 330 134 L 330 126 L 340 140 L 330 154 L 330 146 L 312 146 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 348, y: 112, width: 150, height: 56, rx: 10, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 423, 136, "encoder", { "font-size": 15, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 423, 158, "3 conv + BiLSTM 512", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 502 134 L 520 134 L 520 126 L 530 140 L 520 154 L 520 146 L 502 146 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 538, y: 112, width: 150, height: 56, rx: 10, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 613, 136, "attn decoder", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 613, 158, "1 mel frame / step", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 692 134 L 710 134 L 710 126 L 720 140 L 710 154 L 710 146 L 692 146 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 728, y: 118, width: 180, height: 44, rx: 8, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 818, 146, "stop token > 0.5", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 585 176 L 585 206 L 118 206 L 118 236 L 110 236 L 118 248 L 126 236 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 60, 244, "predicted mel (toy columns)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (r = 0; r < 6; r++) {
        for (i = 0; i < 20; i++) {
          mel.push(S("rect", { x: 60 + i * 15, y: 256 + r * 15, width: 13, height: 13, rx: 2, fill: C.teal, "fill-opacity": 0.2 + dots() * 0.65, opacity: 0 }, g));
        }
      }
      a.push(S("path", { d: "M 366 292 L 384 292 L 384 284 L 394 298 L 384 312 L 384 304 L 366 304 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 402, y: 276, width: 170, height: 44, rx: 8, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 487, 304, "postnet + 5 conv", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 576 292 L 594 292 L 594 284 L 604 298 L 594 312 L 594 304 L 576 304 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 612, y: 276, width: 160, height: 44, rx: 8, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 692, 304, "WaveNet vocoder", { "font-size": 14, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      for (i = 0; i < 14; i++) wv.push(S("rect", { x: 800 + i * 8, y: 286 - (6 + dots() * 22), width: 5, height: 12 + dots() * 44, rx: 2, fill: C.orange, "fill-opacity": 0.7, opacity: 0 }, g));
      a.push(TX(g, 800, 356, "24 kHz", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "encoder conv layers" },
        { x: 480, c: C.teal, label: "mel channels" },
        { x: 760, c: C.orange, label: "stop threshold" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.018) / 0.1, 0, 1));
          for (i = 0; i < 120; i++) mel[i].setAttribute("opacity", clamp((t - 0.25 - (i % 20) * 0.012) / 0.06, 0, 1));
          for (i = 0; i < 14; i++) wv[i].setAttribute("opacity", clamp((t - 0.5 - i * 0.015) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["3", "80", "0.5"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — attention walks forward ============ */
  step("Step 2 — location-sensitive attention: cumulative weights plus a 31-tap conv push the alignment through the characters, never backwards.",
    "without the cumulative push the decoder repeats or skips input subsequences — alignment would drift",
    function (g) {
      var i, a = [], chars = "hithere", cw = [], cum = [], mel = [], dots = mulberry32(9);
      a.push(TX(g, 60, 120, "characters (toy 'hi there')", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 7; i++) {
        cw.push(S("rect", { x: 60 + i * 70, y: 136, width: 60, height: 44, rx: 6, fill: "rgba(90,167,240,0.12)", stroke: C.blue, "stroke-width": 1.1, opacity: 0 }, g));
        a.push(TX(g, 90 + i * 70, 164, chars[i], { "font-size": 16, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      }
      var cur = S("rect", { x: 60, y: 132, width: 66, height: 52, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2.2, opacity: 0 }, g);
      a.push(TX(g, 60, 220, "cumulative location weights — the walk only moves forward", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 14; i++) cum.push(S("rect", { x: 60 + i * 32, y: 234, width: 28, height: 22, rx: 3, fill: C.teal, "fill-opacity": 0.6, opacity: 0 }, g));
      for (i = 0; i < 12; i++) mel.push(S("rect", { x: 60 + i * 38, y: 292, width: 34, height: 40, rx: 4, fill: C.teal, "fill-opacity": 0.2 + dots() * 0.6, stroke: "rgba(45,212,167,0.5)", "stroke-width": 1, opacity: 0 }, g));
      a.push(TX(g, 60, 364, "each step adds the previous attention weights (31-tap convs) — the alignment is monotone", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "attention walk" },
        { x: 480, c: C.blue, label: "encoder" },
        { x: 760, c: C.orange, label: "mel hop" }
      ]);
      return {
        update: function (t) {
          var p = ease(clamp((t - 0.25) / 0.6, 0, 1));
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 7; i++) cw[i].setAttribute("opacity", clamp((t - 0.12 - i * 0.02) / 0.06, 0, 1));
          cur.setAttribute("opacity", clamp((t - 0.2) / 0.08, 0, 1));
          cur.setAttribute("x", 57 + p * 483);
          for (i = 0; i < 14; i++) cum[i].setAttribute("opacity", clamp((t - 0.3 - i * 0.045) / 0.06, 0, 1));
          for (i = 0; i < 12; i++) mel[i].setAttribute("opacity", clamp((t - 0.35 - i * 0.045) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["1×", "BiLSTM", "12.5 ms"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — the model predicts its own length ============ */
  step("Step 3 — the decoder predicts its own length: a stop sigmoid over the state halts generation once p exceeds 0.5 (toy probabilities).",
    "no duration model and no external alignment anywhere — generation is self-terminating",
    function (g) {
      var i, a = [], fills = [], stops = [];
      var cards = [["step 1", "attends 'hi'", 0.12, "p = 0.12 → continue", C.orange], ["step 2", "attends 'there'", 0.35, "p < 0.5 → continue", C.orange], ["step 3", "final frame", 0.71, "p = 0.71 > 0.5 → STOP", C.red]];
      for (i = 0; i < 3; i++) {
        var x = 60 + i * 296;
        a.push(S("rect", { x: x, y: 128, width: 268, height: 190, rx: 10, fill: "rgba(238,243,248,0.03)", stroke: i === 2 ? C.red : C.grey, "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, x + 20, 160, cards[i][0], { "font-size": 15, fill: i === 2 ? C.red : C.sub, "font-weight": 700, opacity: 0 }));
        a.push(TX(g, x + 20, 184, cards[i][1], { "font-size": 14, fill: C.dim, opacity: 0 }));
        a.push(S("rect", { x: x + 20, y: 202, width: 228, height: 16, rx: 4, fill: "rgba(61,73,86,0.6)", opacity: 0 }, g));
        fills.push(S("rect", { x: x + 20, y: 202, width: 0, height: 16, rx: 4, fill: i === 2 ? C.red : C.orange, opacity: 0 }, g));
        a.push(S("path", { d: "M " + (x + 20 + 114) + " 196 L " + (x + 20 + 114) + " 224", stroke: C.ink, "stroke-width": 1.5, "stroke-dasharray": "3 3", opacity: 0 }, g));
        a.push(TX(g, x + 20, 244, cards[i][3], { "font-size": 14, fill: cards[i][4], "font-weight": i === 2 ? 700 : 400, opacity: 0 }));
        stops.push(TX(g, x + 20 + 114, 190, "0.5", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 60, 356, "one sigmoid on the decoder LSTM state, checked every frame — the model chooses when the utterance ends", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "stop threshold" },
        { x: 480, c: C.red, label: "final p (toy)" },
        { x: 760, c: C.teal, label: "frames, toy clip" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.018) / 0.1, 0, 1));
          for (i = 0; i < 3; i++) {
            var p = ease(clamp((t - 0.25 - i * 0.14) / 0.25, 0, 1));
            fills[i].setAttribute("width", 228 * cards[i][2] * p);
            fills[i].setAttribute("opacity", clamp((t - 0.22 - i * 0.14) / 0.08, 0, 1));
          }
          cnt.set(t > 0.9 ? ["0.5", "0.71", "3"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — the vocoder plates each frame ============ */
  step("Step 4 — the vocoder: 30 dilated conv layers conditioned on each mel frame emit a 10-component logistics mixture — 300 samples per frame.",
    "neural vocoding replaces Griffin-Lim: clean 24 kHz audio straight from the spectrogram",
    function (g) {
      var i, r, a = [], frame = [], wv = [], dots = mulberry32(13);
      a.push(TX(g, 60, 124, "1 mel frame (80 ch)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (r = 0; r < 6; r++) {
        for (i = 0; i < 8; i++) frame.push(S("rect", { x: 60 + i * 15, y: 140 + r * 15, width: 13, height: 13, rx: 2, fill: C.teal, "fill-opacity": 0.2 + dots() * 0.65, opacity: 0 }, g));
      }
      a.push(S("path", { d: "M 196 182 L 220 182 L 220 174 L 232 188 L 220 202 L 220 194 L 196 194 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 240, y: 166, width: 118, height: 44, rx: 8, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 299, 194, "upsample ×2", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 362 182 L 386 182 L 386 174 L 398 188 L 386 202 L 386 194 L 362 194 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 420, 124, "WaveNet — 30 dilated layers", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 10; i++) {
        a.push(S("rect", { x: 420, y: 138 + i * 15, width: 60 + (i % 10) * 14, height: 11, rx: 3, fill: C.purple, "fill-opacity": 0.35 + (i % 10) * 0.06, opacity: 0 }, g));
      }
      a.push(TX(g, 420, 306, "dilation 2^(k mod 10), conditioned on the frame", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M 600 188 L 640 188 L 640 180 L 652 194 L 640 208 L 640 200 L 600 200 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 672, 124, "300 samples / frame — toy 'hi there'", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 26; i++) wv.push(S("rect", { x: 672 + i * 9, y: 160 - (6 + dots() * 34), width: 5, height: 12 + dots() * 68, rx: 2, fill: C.orange, "fill-opacity": 0.7, opacity: 0 }, g));
      a.push(TX(g, 672, 268, "2 frames → 600 samples of toy 'hi there'", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 672, 292, "10-component logistics mixture / sample", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 356, "real 'hi there' is ~0.7 s ≈ 56 frames; the toy grid only shows the mechanics", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "mel channels" },
        { x: 480, c: C.purple, label: "dilated layers" },
        { x: 760, c: C.orange, label: "samples / frame" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 48; i++) frame[i].setAttribute("opacity", clamp((t - 0.15 - Math.floor(i / 8) * 0.03) / 0.06, 0, 1));
          for (i = 0; i < 26; i++) wv[i].setAttribute("opacity", clamp((t - 0.45 - i * 0.012) / 0.05, 0, 1));
          cnt.set(t > 0.9 ? ["80", "30", "300"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — train the vocoder on predictions ============ */
  step("Step 5 — stage 2 trains on stage-1 PREDICTIONS, not ground-truth mel: predicted mel is oversmoothed, the vocoder must expect it.",
    "train and test features stay identical — the classic mismatch between spectrogram prediction and vocoding disappears",
    function (g) {
      var i, a = [], pm = [], pw = [], tw = [], dots = mulberry32(19);
      a.push(TX(g, 60, 124, "stage 1", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 140, width: 160, height: 56, rx: 10, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 140, 164, "attn decoder", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 140, 186, "predicted mel", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 224 168 L 244 168 L 244 160 L 256 174 L 244 188 L 244 180 L 224 180 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 280, 124, "oversmoothed mel", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 48; i++) pm.push(S("rect", { x: 280 + (i % 12) * 15, y: 140 + Math.floor(i / 12) * 15, width: 13, height: 13, rx: 2, fill: C.teal, "fill-opacity": 0.12 + dots() * 0.25, opacity: 0 }, g));
      a.push(S("path", { d: "M 472 168 L 492 168 L 492 160 L 504 174 L 492 188 L 492 180 L 472 180 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 512, y: 140, width: 150, height: 56, rx: 10, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 587, 164, "WaveNet vocoder", { "font-size": 14, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 587, 186, "stage 2", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 666 168 L 686 168 L 686 160 L 698 174 L 686 188 L 686 180 L 666 180 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 720, 124, "output", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 18; i++) pw.push(S("rect", { x: 720 + i * 10, y: 152 - (4 + dots() * 18), width: 5, height: 8 + dots() * 36, rx: 2, fill: C.purple, "fill-opacity": 0.7, opacity: 0 }, g));
      a.push(TX(g, 720, 226, "vs target audio", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 18; i++) tw.push(S("rect", { x: 720 + i * 10, y: 250 - (4 + dots() * 22), width: 5, height: 8 + dots() * 44, rx: 2, fill: C.orange, "fill-opacity": 0.7, opacity: 0 }, g));
      a.push(S("rect", { x: 60, y: 296, width: 590, height: 40, rx: 8, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 76, 321, "stage 2 trains on the PREDICTIONS — exactly aligned with the target audio", { "font-size": 14, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 60, 372, "Adam lr 1e-4 · batch 128 · 32 GPUs · EMA 0.9999 — NLL against wave × 127.5", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "stage-2 mel source" },
        { x: 480, c: C.orange, label: "audio alignment" },
        { x: 760, c: C.purple, label: "GPUs" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 48; i++) pm[i].setAttribute("opacity", clamp((t - 0.15 - Math.floor(i / 12) * 0.03) / 0.06, 0, 1));
          for (i = 0; i < 18; i++) pw[i].setAttribute("opacity", clamp((t - 0.35 - i * 0.015) / 0.05, 0, 1));
          for (i = 0; i < 18; i++) tw[i].setAttribute("opacity", clamp((t - 0.5 - i * 0.015) / 0.05, 0, 1));
          cnt.set(t > 0.9 ? ["pred", "exact", "32"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — MOS: nearly human ============ */
  step("Step 6 — MOS on 100 held-out utterances: Tacotron 2 scores 4.526, only 0.056 below recorded human speech (4.582).",
    "no linguistic features anywhere — attention, a stop token and a vocoder close the gap to humans",
    function (g) {
      var i, a = [], bars = [];
      var rows = [
        ["Ground truth (human)", 4.582, C.grey, false],
        ["Tacotron 2", 4.526, C.teal, true],
        ["WaveNet + linguistics", 4.341, C.grey, false],
        ["Concatenative", 4.166, C.grey, false],
        ["Tacotron (Griffin-Lim)", 4.001, C.grey, false],
        ["Parametric", 3.492, C.grey, false]
      ];
      var X = 330, SC = 105;
      a.push(TX(g, 60, 124, "Mean Opinion Score (Table 1) — higher is better", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 6; i++) {
        var y = 148 + i * 36;
        a.push(TX(g, 60, y + 16, rows[i][0], { "font-size": 14, fill: rows[i][3] ? C.teal : C.dim, "font-weight": rows[i][3] ? 700 : 400, opacity: 0 }));
        bars.push(S("rect", { x: X, y: y, width: 0, height: 22, rx: 3, fill: rows[i][2], "fill-opacity": rows[i][3] ? 1 : 0.75, opacity: 0 }, g));
        a.push(TX(g, X + rows[i][1] * SC + 10, y + 16, rows[i][1].toFixed(3), { "font-size": 14, fill: rows[i][3] ? C.teal : C.sub, "font-weight": rows[i][3] ? 700 : 400, opacity: 0 }));
      }
      a.push(TX(g, 60, 372, "the gap to a real recording is 0.056 MOS — inside a rounding error of human speech", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "Tacotron 2" },
        { x: 480, c: C.sub, label: "human" },
        { x: 760, c: C.orange, label: "gap" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.018) / 0.1, 0, 1));
          for (i = 0; i < 6; i++) {
            var p = ease(clamp((t - 0.12 - i * 0.06) / 0.3, 0, 1));
            bars[i].setAttribute("width", rows[i][1] * SC * p);
            bars[i].setAttribute("opacity", clamp((t - 0.08 - i * 0.06) / 0.08, 0, 1));
          }
          cnt.set(t > 0.9 ? ["4.526", "4.582", "0.056"] : ["", "", ""]);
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
    TX(svg, 40, 54, "Tacotron 2: chars → mel → waveform", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Attention seq2seq writes mel frames; a WaveNet plates them — MOS 4.526 vs human 4.582", { "font-size": 17, fill: C.sub });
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