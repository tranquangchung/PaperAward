/* fastspeech2-iclr2021 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/fastspeech2-iclr2021.js.js"></script>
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

  /* ============ scene 1 — extract the three variation signals ============ */
  step("Step 1 — from each recording extract the three variation signals: phoneme durations (MFA), pitch F0 and energy.",
    "these are the factors that make one text map to many utterances; extracting them collapses the ambiguity",
    function (g) {
      var i, a = [];
      var pts = "";
      for (var x = 60; x <= 400; x += 5) {
        var y = 152 + 26 * Math.sin((x - 60) / 13) * (0.4 + 0.6 * Math.abs(Math.sin((x - 60) / 55)));
        pts += (x === 60 ? "M" : "L") + x + " " + y.toFixed(1) + " ";
      }
      a.push(TX(g, 60, 122, "recording (toy waveform)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: pts, fill: "none", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 60, 300, "quantize pitch & energy to 256 levels, then embed", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 60, 326, "at training time the ground-truth values are injected into the net", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 470, 128, "durations (MFA, toy)", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 470, y: 142, width: 92, height: 34, rx: 7, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 516, 164, "ah = 7", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 576, y: 142, width: 64, height: 34, rx: 7, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 608, 164, "t = 5", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 470, 216, "pitch F0", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var pp = "";
      for (var x2 = 470; x2 <= 760; x2 += 8) {
        var y2 = 268 - (x2 - 470) * 0.13 + 6 * Math.sin((x2 - 470) / 20);
        pp += (x2 === 470 ? "M" : "L") + x2 + " " + y2.toFixed(1) + " ";
      }
      a.push(S("path", { d: pp, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, 780, 232, "256 levels", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 780, 252, "(quantized)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 470, 300, "energy", { "font-size": 15, fill: C.sub, opacity: 0 }));
      var eh = [12, 20, 30, 38, 32, 24, 30, 40, 26, 16, 22, 14];
      for (i = 0; i < 12; i++) {
        a.push(S("rect", { x: 470 + i * 24, y: 372 - eh[i], width: 16, height: eh[i], rx: 2, fill: "rgba(90,167,240,0.5)", opacity: 0 }, g));
      }
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "variation signals" },
        { x: 480, c: C.teal, label: "quantization levels" },
        { x: 760, c: C.blue, label: "durations from" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["3", "256", "MFA"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — encode, then expand by duration ============ */
  step("Step 2 — the FFT encoder embeds each phoneme; the length regulator replicates its state by the duration: 7 + 5 = 12 frames (toy).",
    "output length is decided explicitly here, not by an attention loop — that is what enables full parallelism",
    function (g) {
      var i, a = [];
      a.push(TX(g, 60, 124, "phonemes (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 136, width: 92, height: 34, rx: 7, fill: "rgba(238,243,248,0.05)", stroke: C.sub, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 106, 158, "ah", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 168, y: 136, width: 64, height: 34, rx: 7, fill: "rgba(238,243,248,0.05)", stroke: C.sub, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 200, 158, "t", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 260, 158, "-> FFT encoder, 4 blocks", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 196, width: 92, height: 30, rx: 6, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 106, 216, "h(ah)", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 168, y: 196, width: 64, height: 30, rx: 6, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 200, 216, "h(t)", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 140 236 L 140 258 L 132 258 L 148 272 L 164 258 L 156 258 L 156 236 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 200, 262, "length regulator: replicate by duration", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 12; i++) {
        a.push(S("rect", {
          x: 60 + i * 36, y: 288, width: 28, height: 28, rx: 4,
          fill: i < 7 ? "rgba(245,166,35,0.35)" : "rgba(45,212,167,0.35)",
          stroke: i < 7 ? C.orange : C.teal, "stroke-width": 1.2, opacity: 0
        }, g));
      }
      a.push(TX(g, 180, 342, "7 x h(ah)", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 408, 342, "5 x h(t)", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 560, 140, "then add embeddings:", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 560, 172, "H = states + pitch_embed + energy_embed", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(S("rect", { x: 560, y: 196, width: 150, height: 30, rx: 6, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 635, 216, "+ pitch (256)", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 726, y: 196, width: 150, height: 30, rx: 6, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 801, 216, "+ energy (256)", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 560, 262, "inference uses PREDICTED durations —", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 560, 284, "toy: 8 + 4 = 12 frames too", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 560, 342, "all frames written at once — no attention loop", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.sub, label: "input phonemes" },
        { x: 480, c: C.orange, label: "output frames (toy)" },
        { x: 760, c: C.blue, label: "encoder blocks" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["2", "12", "4"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — predictors replace extraction ============ */
  step("Step 3 — at inference no recording exists: three conv predictors (duration, pitch, energy) stand in, trained with MSE jointly.",
    "pitch is regressed as a CWT spectrogram and inverted by iCWT — direct contour fitting flattens prosody",
    function (g) {
      var i, a = [];
      a.push(S("rect", { x: 50, y: 112, width: 380, height: 130, rx: 10, fill: "rgba(238,243,248,0.03)", stroke: C.grey, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 70, 142, "TRAINING: extract from recording", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(S("rect", { x: 70, y: 166, width: 100, height: 32, rx: 6, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 120, 187, "d (MFA)", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 186, y: 166, width: 100, height: 32, rx: 6, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 236, 187, "f0 (CWT)", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 302, y: 166, width: 100, height: 32, rx: 6, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 352, 187, "energy", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 70, 226, "ground truth injected into the net", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 500, y: 112, width: 410, height: 130, rx: 10, fill: "rgba(238,243,248,0.03)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 520, 142, "INFERENCE: predict", { "font-size": 15, fill: C.teal, opacity: 0 }));
      a.push(S("rect", { x: 520, y: 166, width: 112, height: 32, rx: 6, fill: "rgba(245,166,35,0.10)", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 576, 187, "d-predictor", { "font-size": 14, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 648, y: 166, width: 124, height: 32, rx: 6, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 710, 187, "pitch (CWT)", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 788, y: 166, width: 100, height: 32, rx: 6, fill: "rgba(90,167,240,0.10)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 838, 187, "e-predictor", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 520, 226, "nothing external needed at serve time", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M 438 170 L 470 170 L 470 160 L 490 178 L 470 196 L 470 186 L 438 186 Z", fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 60, 288, "pitch target = CWT(f0) spectrogram; the predictor output is inverted by iCWT:", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cp = "";
      for (var x = 60; x <= 240; x += 8) cp += (x === 60 ? "M" : "L") + x + " " + (340 - (x - 60) * 0.18 + 5 * Math.sin((x - 60) / 18)).toFixed(1) + " ";
      a.push(S("path", { d: cp, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, 60, 370, "F0 contour", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M 258 336 L 292 336 L 292 328 L 310 342 L 292 356 L 292 348 L 258 348 Z", fill: C.grey, opacity: 0 }, g));
      var dots = mulberry32(5);
      for (var r = 0; r < 4; r++) {
        for (var c = 0; c < 7; c++) {
          a.push(S("rect", { x: 326 + c * 17, y: 318 + r * 13, width: 14, height: 10, rx: 1, fill: C.teal, "fill-opacity": 0.15 + dots() * 0.8, opacity: 0 }, g));
        }
      }
      a.push(TX(g, 385, 378, "CWT spectrogram", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 456 336 L 490 336 L 490 328 L 508 342 L 490 356 L 490 348 L 456 348 Z", fill: C.grey, opacity: 0 }, g));
      var cp2 = "";
      for (var x2 = 524; x2 <= 704; x2 += 8) cp2 += (x2 === 524 ? "M" : "L") + x2 + " " + (340 - (x2 - 524) * 0.18 + 5 * Math.sin((x2 - 524) / 18)).toFixed(1) + " ";
      a.push(S("path", { d: cp2, fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(TX(g, 614, 378, "iCWT -> rising F0", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "predictors trained" },
        { x: 480, c: C.teal, label: "loss on targets" },
        { x: 760, c: C.blue, label: "pitch representation" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.016) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["3", "MSE", "CWT"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 4 — one-pass mel decoding ============ */
  step("Step 4 — the FFT decoder maps the expanded states to an 80-dim mel spectrogram in ONE forward pass, trained with MAE.",
    "no teacher, no distillation — ground-truth mel raises the quality ceiling and cut training 3.12x",
    function (g) {
      var i, r, a = [], mel = [], dots = mulberry32(9);
      a.push(TX(g, 60, 124, "12 frame-level states (toy)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 12; i++) {
        a.push(S("rect", { x: 60 + (i % 6) * 34, y: 140 + Math.floor(i / 6) * 40, width: 28, height: 32, rx: 4, fill: "rgba(90,167,240,0.12)", stroke: C.blue, "stroke-width": 1.1, opacity: 0 }, g));
      }
      a.push(S("path", { d: "M 282 175 L 330 175 L 330 165 L 352 182 L 330 199 L 330 189 L 282 189 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 366, y: 140, width: 170, height: 86, rx: 10, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 451, 176, "FFT decoder,", { "font-size": 15, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 451, 198, "4 blocks — one pass", { "font-size": 15, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 550 175 L 596 175 L 596 165 L 618 182 L 596 199 L 596 189 L 550 189 Z", fill: C.grey, opacity: 0 }, g));
      a.push(TX(g, 640, 124, "80-dim mel spectrogram (one pass)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (r = 0; r < 10; r++) {
        for (i = 0; i < 12; i++) {
          var v = dots();
          mel.push(S("rect", { x: 640 + i * 20, y: 140 + r * 17, width: 17, height: 14, rx: 1, fill: C.teal, "fill-opacity": 0.12 + v * 0.85, opacity: 0 }, g));
        }
      }
      a.push(TX(g, 60, 268, "trained with MAE against the ground-truth mel —", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 294, "FastSpeech 1 distilled from a teacher + GAN; FastSpeech 2 needs neither", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 60, y: 320, width: 330, height: 40, rx: 8, fill: "rgba(244,88,122,0.08)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 80, 345, "teacher + distillation: REMOVED", { "font-size": 14, fill: C.red, opacity: 0 }));
      a.push(S("rect", { x: 420, y: 320, width: 330, height: 40, rx: 8, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 440, 345, "ground-truth mel + MFA: training 3.12x faster", { "font-size": 14, fill: C.teal, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "mel dimensions" },
        { x: 480, c: C.purple, label: "forward passes per utterance" },
        { x: 760, c: C.orange, label: "faster to train" }
      ]);
      return {
        update: function (t) {
          var c;
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.012) / 0.1, 0, 1));
          for (i = 0; i < 120; i++) {
            c = i % 12;
            mel[i].setAttribute("opacity", clamp((t - 0.3 - c * 0.03) / 0.08, 0, 1));
          }
          cnt.set(t > 0.9 ? ["80", "1", "3.12x"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — optional: straight to waveform ============ */
  step("Step 5 (optional) — FastSpeech 2s skips the vocoder: a WaveNet-style decoder goes straight from features to waveform.",
    "transposed conv + 30 dilated blocks; multi-res STFT loss and an LSGAN discriminator recover the phase",
    function (g) {
      var i, a = [], mel = [], sqs = [], dots = mulberry32(3);
      for (var r = 0; r < 8; r++) {
        for (i = 0; i < 7; i++) {
          mel.push(S("rect", { x: 60 + i * 18, y: 140 + r * 16, width: 15, height: 13, rx: 1, fill: C.teal, "fill-opacity": 0.12 + dots() * 0.8, opacity: 0 }, g));
        }
      }
      a.push(TX(g, 123, 296, "mel features", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 200 200 L 240 200 L 240 190 L 262 207 L 240 224 L 240 214 L 200 214 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 276, y: 176, width: 150, height: 62, rx: 10, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(TX(g, 351, 202, "transposed", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 351, 222, "conv (upsample)", { "font-size": 14, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      a.push(S("path", { d: "M 440 200 L 480 200 L 480 190 L 502 207 L 480 224 L 480 214 L 440 214 Z", fill: C.grey, opacity: 0 }, g));
      a.push(S("rect", { x: 516, y: 152, width: 190, height: 110, rx: 10, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 611, 182, "30 dilated", { "font-size": 15, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 611, 204, "residual blocks", { "font-size": 15, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      for (i = 0; i < 8; i++) {
        sqs.push(S("rect", { x: 540 + i * 20, y: 224, width: 10 + i, height: 10, rx: 2, fill: "rgba(192,132,252,0.35)", opacity: 0 }, g));
      }
      a.push(S("path", { d: "M 720 200 L 756 200 L 756 190 L 778 207 L 756 224 L 756 214 L 720 214 Z", fill: C.grey, opacity: 0 }, g));
      var wp = "";
      for (var x = 792; x <= 910; x += 4) {
        var y = 207 + 30 * Math.sin((x - 792) / 9) * (0.4 + 0.6 * Math.abs(Math.sin((x - 792) / 40)));
        wp += (x === 792 ? "M" : "L") + x + " " + y.toFixed(1) + " ";
      }
      a.push(S("path", { d: wp, fill: "none", stroke: C.orange, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 851, 262, "waveform samples", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 276, y: 316, width: 210, height: 38, rx: 8, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 381, 340, "multi-resolution STFT loss", { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 516, y: 316, width: 210, height: 38, rx: 8, fill: "rgba(244,88,122,0.08)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 621, 340, "LSGAN discriminator", { "font-size": 14, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      a.push(S("line", { x1: 381, y1: 316, x2: 351, y2: 242, stroke: C.grey, "stroke-width": 1.1, "stroke-dasharray": "4 4", opacity: 0 }, g));
      a.push(S("line", { x1: 621, y1: 316, x2: 611, y2: 266, stroke: C.grey, "stroke-width": 1.1, "stroke-dasharray": "4 4", opacity: 0 }, g));
      a.push(TX(g, 60, 384, "the adversarial term recovers phase info a regressor cannot — the vocoder cascade disappears", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.purple, label: "dilated residual blocks" },
        { x: 480, c: C.teal, label: "training losses" },
        { x: 760, c: C.orange, label: "vocoder modules" }
      ]);
      return {
        update: function (t) {
          var c, k;
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.015) / 0.1, 0, 1));
          for (k = 0; k < 56; k++) {
            c = Math.floor(k / 8);
            mel[k].setAttribute("opacity", clamp((t - 0.15 - c * 0.03) / 0.08, 0, 1));
          }
          for (k = 0; k < 8; k++) sqs[k].setAttribute("opacity", clamp((t - 0.6 - k * 0.04) / 0.06, 0, 1));
          cnt.set(t > 0.9 ? ["30", "2", "0"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline MOS results ============ */
  step("Step 6 — MOS on LJSpeech: FastSpeech 2 scores 3.83, beating autoregressive Transformer TTS and Tacotron 2 — 48x faster.",
    "non-autoregressive parallel synthesis finally beats autoregressive quality",
    function (g) {
      var i, a = [], bars = [], vals = [];
      var rows = [
        ["Ground truth", 4.30, "4.30 ± 0.07", C.purple],
        ["FastSpeech 2", 3.83, "3.83 ± 0.08", C.teal],
        ["Transformer TTS", 3.72, "3.72 ± 0.07", C.grey],
        ["FastSpeech 2s", 3.71, "3.71 ± 0.09", C.grey],
        ["Tacotron 2", 3.70, "3.70 ± 0.08", C.grey],
        ["FastSpeech 1", 3.68, "3.68 ± 0.09", C.grey]
      ];
      var X = 280, SC = 400;
      a.push(TX(g, 60, 124, "MOS, LJSpeech test (±95% CI, 20 listeners; Parallel WaveGAN vocoder)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 6; i++) {
        var y = 142 + i * 38;
        a.push(TX(g, 60, y + 15, rows[i][0], { "font-size": 14, fill: i === 1 ? C.teal : C.dim, "font-weight": i === 1 ? 700 : 400, opacity: 0 }));
        bars.push(S("rect", { x: X, y: y, width: 0, height: 20, rx: 3, fill: rows[i][3], opacity: 0 }, g));
        vals.push(TX(g, X + (rows[i][1] - 3.0) * SC + 8, y + 15, rows[i][2], { "font-size": 14, fill: i === 1 ? C.teal : C.dim, "font-weight": i === 1 ? 700 : 400, opacity: 0 }));
      }
      a.push(TX(g, 60, 384, "MOS axis starts at 3.0 — bars are short by design; the ordering is the result", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "FastSpeech 2 MOS" },
        { x: 480, c: C.orange, label: "speedup vs autoregressive" },
        { x: 760, c: C.blue, label: "native listeners" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.1, 0, 1));
          for (i = 0; i < 6; i++) {
            var p = ease(clamp((t - 0.12 - i * 0.06) / 0.3, 0, 1));
            bars[i].setAttribute("width", (rows[i][1] - 3.0) * SC * p);
            bars[i].setAttribute("opacity", clamp((t - 0.08 - i * 0.06) / 0.08, 0, 1));
            vals[i].setAttribute("opacity", clamp((p - 0.9) / 0.1, 0, 1));
          }
          cnt.set(t > 0.9 ? ["3.83", "48x", "20"] : ["", "", ""]);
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
    TX(svg, 40, 54, "FastSpeech 2: TTS in one pass", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Duration, pitch and energy as explicit inputs; parallel synthesis beats AR quality at 48x", { "font-size": 17, fill: C.sub });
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