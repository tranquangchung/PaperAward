/* Parallel WaveGAN — teacher-free parallel waveform generation (ICASSP 2020).
 * Animated explainer for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/parallelwavegan-icassp2020.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* speech-like waveform: deterministic sum of sines + envelope */
  function waveY(x) {
    var u = x / 880;
    var env = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(Math.PI * u)), 0.7);
    var v = Math.sin(u * 47) * 0.55 + Math.sin(u * 111 + 1.3) * 0.3 +
            Math.sin(u * 233 + 4.1) * 0.25 + Math.sin(u * 29 + 0.7) * 0.35;
    return v * env;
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

  /* ============ scene 1 — the two old routes, both slow ============ */
  step("WaveNet is autoregressive (0.0032x real-time); ClariNet needs a teacher WaveNet first.",
    "WaveNet: one sample at a time · ClariNet: train teacher, then distill a student — two stages, 12.7 days total",
    function (g) {
      S("line", { x1: 480, y1: 110, x2: 480, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 250, 130, "Route 1: WaveNet (autoregressive)", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var dots = [], arrows = [], i;
      for (i = 0; i < 5; i++) {
        dots.push(S("circle", { cx: 100 + i * 70, cy: 210, r: 16, fill: "#141b23", stroke: C.red, "stroke-width": 2, opacity: 0 }, g));
        if (i > 0) arrows.push(S("path", {
          d: "M" + (100 + i * 70 - 24) + " 210 L" + (100 + i * 70 - 52) + " 210", stroke: C.red, "stroke-width": 2,
          "marker-end": "", opacity: 0
        }, g));
        TX(g, 100 + i * 70, 216, i === 0 ? "y1" : "y" + (i + 1), {
          "font-size": 14, "text-anchor": "middle", fill: C.sub,
          "font-family": "monospace", opacity: 0
        });
      }
      TX(g, 250, 280, "each new sample waits for the last — sequential", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      TX(g, 250, 320, "0.0032x real-time: ~300x slower than playback", { "font-size": 17, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(g, 710, 130, "Route 2: ClariNet (two-stage distillation)", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var b1 = S("rect", { x: 540, y: 160, width: 340, height: 56, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
      TX(g, 710, 184, "Stage 1: train teacher WaveNet", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 710, 206, "7.4 days on two V100s", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("path", { d: "M710 216 L710 240 M704 234 L710 242 L716 234", stroke: C.sub, fill: "none", "stroke-width": 1.5, opacity: 0 }, g);
      var b2 = S("rect", { x: 540, y: 246, width: 340, height: 56, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g);
      TX(g, 710, 270, "Stage 2: distill parallel student", { "font-size": 15, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 710, 292, "12.7 days total (teacher included)", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 710, 340, "fast student, but the pipeline stays two-stage", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      var els = [], node;
      for (i = 0; i < g.childNodes.length; i++) { node = g.childNodes[i]; if (node.setAttribute && node.tagName !== "line") els.push(node); }
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "WaveNet speed (x real-time)" },
        { x: 480, c: C.orange, label: "teacher training (days)" },
        { x: 780, c: C.blue, label: "ClariNet total (days)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) {
            var o = clamp(e * 2.2 - k * 0.06, 0, 1);
            els[k].setAttribute("opacity", o);
          }
          ctr.set(["0.0032x", "7.4", "12.7"]);
        }
      };
    });

  /* ============ scene 2 — one parallel pass instead ============ */
  step("Parallel WaveGAN: noise + mel go in, the whole 24 kHz waveform comes out in ONE pass.",
    "Non-autoregressive generator · no teacher, no distillation · 28.68x real-time on a single V100",
    function (g) {
      var zb = S("rect", { x: 70, y: 140, width: 210, height: 64, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 175, 166, "z : white Gaussian noise", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 175, 190, "sampled per time step", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var mb = S("rect", { x: 70, y: 250, width: 210, height: 64, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 175, 276, "80-band mel spectrogram", { "font-size": 15, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 175, 300, "upsampled to sample rate", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("path", { d: "M280 172 C330 172 330 230 370 230", stroke: C.sub, fill: "none", "stroke-width": 1.5, opacity: 0 }, g);
      S("path", { d: "M280 282 C330 282 330 250 370 250", stroke: C.sub, fill: "none", "stroke-width": 1.5, opacity: 0 }, g);
      var gb = S("rect", { x: 370, y: 160, width: 240, height: 160, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      TX(g, 490, 200, "Generator", { "font-size": 19, "font-weight": 800, "text-anchor": "middle", fill: C.teal, opacity: 0 });
      TX(g, 490, 230, "30 non-causal dilated", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 490, 252, "residual conv layers", { "font-size": 14, "text-anchor": "middle", fill: C.sub, opacity: 0 });
      TX(g, 490, 274, "64 channels · filter 3", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("path", { d: "M610 240 L660 240 M654 234 L662 240 L654 246", stroke: C.teal, fill: "none", "stroke-width": 2, opacity: 0 }, g);
      var d = "", x;
      for (x = 0; x <= 240; x += 2) d += (x === 0 ? "M" : "L") + (670 + x) + " " + (240 - waveY(x * 3.6) * 42).toFixed(1);
      var wpath = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-linejoin": "round", opacity: 0 }, g);
      var wlen = wpath.getTotalLength();
      wpath.setAttribute("stroke-dasharray", wlen);
      TX(g, 910, 352, "1 second of 24 kHz audio — all samples at once", { "font-size": 15, fill: C.dim, "text-anchor": "end", opacity: 0 });
      TX(g, 480, 386, "Non-autoregressive: training and inference are both a single parallel pass.", { "font-size": 17, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var els = [], node;
      for (var i = 0; i < g.childNodes.length; i++) { node = g.childNodes[i]; if (node !== wpath && node.setAttribute && node.tagName !== "line") els.push(node); }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "generator layers" },
        { x: 480, c: C.blue, label: "model parameters" },
        { x: 780, c: C.orange, label: "speed (x real-time, V100)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.4 - k * 0.07, 0, 1));
          var wv = clamp(e * 1.8 - 0.5, 0, 1);
          wpath.setAttribute("opacity", wv > 0 ? 1 : 0);
          wpath.setAttribute("stroke-dashoffset", wlen * (1 - wv));
          ctr.set(["30", "1.44 M", "28.68x"]);
        }
      };
    });

  /* ============ scene 3 — the loss: GAN + multi-resolution STFT ============ */
  step("The generator minimizes L_G = L_aux + 4.0 L_adv: a least-squares GAN plus three STFT losses.",
    "Multi-resolution STFT = spectral convergence + log-magnitude, averaged over FFT 512 / 1024 / 2048 (Table 1)",
    function (g) {
      TX(g, 480, 132, "L_G  =  L_aux  +  4.0 · L_adv", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      var ab = S("rect", { x: 80, y: 170, width: 330, height: 76, rx: 8, fill: "#141b23", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 245, 198, "L_adv — least-squares GAN", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 245, 224, "D: 10-layer 1-D conv, sees raw audio only", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var bb = S("rect", { x: 550, y: 170, width: 330, height: 76, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      TX(g, 715, 198, "L_aux — multi-resolution STFT", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink, opacity: 0 });
      TX(g, 715, 224, "spectral convergence + log-magnitude error", { "font-size": 13, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      S("path", { d: "M245 170 L245 150 L400 150", stroke: C.red, fill: "none", "stroke-width": 1.5, opacity: 0 }, g);
      S("path", { d: "M715 170 L715 150 L560 150", stroke: C.teal, fill: "none", "stroke-width": 1.5, opacity: 0 }, g);
      var chips = [
        { x: 550, n: "FFT 512", s: "shift 2 ms", h: 14 },
        { x: 668, n: "FFT 1024", s: "shift 5 ms", h: 22 },
        { x: 786, n: "FFT 2048", s: "shift 10 ms", h: 30 }
      ], cEls = [], i;
      for (i = 0; i < chips.length; i++) {
        var c = chips[i];
        cEls.push(S("rect", { x: c.x, y: 330, width: 108, height: 62, rx: 6, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        cEls.push(TX(g, c.x + 54, 352, c.n, { "font-size": 14, "text-anchor": "middle", fill: C.ink, opacity: 0 }));
        cEls.push(TX(g, c.x + 54, 372, c.s, { "font-size": 12, "text-anchor": "middle", fill: C.dim, opacity: 0 }));
        var bd = "", xx;
        for (xx = 0; xx <= 80; xx += 5) bd += (xx === 0 ? "M" : "L") + (c.x + 14 + xx) + " " + (384 - Math.abs(Math.sin(xx * 0.4 + c.h)) * c.h * 0.3).toFixed(1);
        cEls.push(S("path", { d: bd, fill: "none", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      }
      S("path", { d: "M715 246 L715 330", stroke: C.teal, fill: "none", "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g);
      TX(g, 245, 330, "Discriminator frozen for the first 100K steps —", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      TX(g, 245, 352, "generator first learns a sane spectrum.", { "font-size": 14, "text-anchor": "middle", fill: C.dim, opacity: 0 });
      var els = [], node;
      for (i = 0; i < g.childNodes.length; i++) { node = g.childNodes[i]; if (node.setAttribute && node.tagName !== "line") els.push(node); }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "training steps (RAdam)" },
        { x: 480, c: C.orange, label: "adversarial weight λ_adv" },
        { x: 780, c: C.blue, label: "total training (days, 2x V100)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k;
          for (k = 0; k < els.length; k++) els[k].setAttribute("opacity", clamp(e * 2.2 - k * 0.035, 0, 1));
          ctr.set(["400K", "4.0", "2.8"]);
        }
      };
    });

  /* ============ scene 4 — ablation: multi-res STFT saves the GAN ============ */
  step("Without the multi-resolution loss the GAN collapses: MOS 1.36 vs 4.06 with it.",
    "Table 2 ablation (recorded mel as input): single-res STFT 1.36 · multi-res 4.06 · real recording 4.46",
    function (g) {
      var base = 330, maxH = 170, bw = 130;
      var rows = [
        { v: 1.36, c: C.red, x: 185, name: "PWG, single-res STFT", sub: "System 5" },
        { v: 4.06, c: C.teal, x: 415, name: "PWG, multi-res STFT", sub: "System 6 (ours)" },
        { v: 4.46, c: C.dim, x: 645, name: "Real recording", sub: "target" }
      ];
      S("line", { x1: 120, y1: base, x2: 840, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        bars.push(S("rect", { x: rows[i].x, y: base, width: bw, height: 0, rx: 6, fill: rows[i].c }, g));
        vals.push(TX(g, rows[i].x + bw / 2, base - 12, "", { "font-size": 30, "font-weight": 800, fill: rows[i].c, "text-anchor": "middle" }));
        TX(g, rows[i].x + bw / 2, base + 30, rows[i].name, { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
        TX(g, rows[i].x + bw / 2, base + 54, rows[i].sub, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "MOS without multi-res loss" },
        { x: 480, c: C.teal, label: "MOS with multi-res loss" },
        { x: 780, c: C.orange, label: "recording MOS" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < rows.length; i++) {
            var h = maxH * rows[i].v / 4.46 * clamp(e * 1.6 - i * 0.12, 0, 1);
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vals[i].setAttribute("y", base - h - 12);
            vals[i].textContent = rows[i].v.toFixed(2);
          }
          ctr.set(["1.36", "4.06", "4.46"]);
        }
      };
    });

  /* ============ scene 5 — end-to-end TTS: best MOS of all vocoders ============ */
  step("With a Transformer TTS front-end, PWG reaches MOS 4.16 — the best vocoder in the study.",
    "Table 4: phonemes → Transformer → mel → vocoder → speech; 18 native Japanese listeners, 20 utterances",
    function (g) {
      var base = 344, maxH = 160, bw = 96;
      var rows = [
        { v: 3.33, c: C.red, cx: 160, name: "Transf. +", sub: "WaveNet" },
        { v: 4.00, c: C.blue, cx: 320, name: "Transf. +", sub: "ClariNet" },
        { v: 4.14, c: C.blue, cx: 480, name: "Transf. +", sub: "ClariNet-GAN" },
        { v: 4.16, c: C.teal, cx: 640, name: "Transf. +", sub: "Parallel WaveGAN" },
        { v: 4.46, c: C.dim, cx: 800, name: "", sub: "Real recording" }
      ];
      S("line", { x1: 90, y1: base, x2: 870, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        bars.push(S("rect", { x: rows[i].cx - bw / 2, y: base, width: bw, height: 0, rx: 6, fill: rows[i].c }, g));
        vals.push(TX(g, rows[i].cx, base - 12, "", { "font-size": 26, "font-weight": 800, fill: rows[i].c, "text-anchor": "middle" }));
        if (rows[i].name) TX(g, rows[i].cx, base + 30, rows[i].name, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(g, rows[i].cx, base + 52, rows[i].sub, { "font-size": 14, "font-weight": i === 3 ? 800 : 400, fill: i === 3 ? C.teal : C.ink, "text-anchor": "middle" });
      }
      TX(g, 480, 120, "End-to-end MOS (mel comes from a Transformer TTS, not a recording)", { "font-size": 17, "text-anchor": "middle", fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "PWG end-to-end MOS" },
        { x: 480, c: C.red, label: "WaveNet end-to-end MOS" },
        { x: 780, c: C.orange, label: "recording MOS" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < rows.length; i++) {
            var h = maxH * rows[i].v / 4.46 * clamp(e * 1.6 - i * 0.1, 0, 1);
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vals[i].setAttribute("y", base - h - 10);
            vals[i].textContent = rows[i].v.toFixed(2);
          }
          ctr.set(["4.16", "3.33", "4.46"]);
        }
      };
    });

  /* ============ scene 6 — headline: teacher-free, 2.8 days ============ */
  step("Headline: no teacher at all — 2.8 training days, 28.68x real-time, end-to-end MOS 4.16.",
    "Table 3: 2.8 days — 2.6x faster than WaveNet (7.4), 4.8x faster than ClariNet-GAN (13.5).",
    function (g) {
      var base = 352, maxH = 170, bw = 130;
      var rows = [
        { v: 7.4, c: C.red, x: 125, name: "WaveNet", sub: "autoregressive" },
        { v: 12.7, c: C.blue, x: 315, name: "ClariNet", sub: "2-stage distillation" },
        { v: 13.5, c: C.blue, x: 505, name: "ClariNet-GAN", sub: "2-stage + GAN" },
        { v: 2.8, c: C.teal, x: 695, name: "Parallel WaveGAN", sub: "teacher-free (ours)" }
      ];
      S("line", { x1: 90, y1: base, x2: 870, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [], vals = [], i;
      for (i = 0; i < rows.length; i++) {
        bars.push(S("rect", { x: rows[i].x, y: base, width: bw, height: 0, rx: 6, fill: rows[i].c }, g));
        vals.push(TX(g, rows[i].x + bw / 2, base - 12, "", { "font-size": 30, "font-weight": 800, fill: rows[i].c, "text-anchor": "middle" }));
        TX(g, rows[i].x + bw / 2, base + 30, rows[i].name, { "font-size": 16, "font-weight": i === 3 ? 800 : 400, fill: i === 3 ? C.teal : C.ink, "text-anchor": "middle" });
        TX(g, rows[i].x + bw / 2, base + 54, rows[i].sub, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 480, 112, "Training time on two V100 GPUs (days — lower is better)", { "font-size": 17, "text-anchor": "middle", fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "training days (ours)" },
        { x: 480, c: C.orange, label: "faster inference vs ClariNet" },
        { x: 780, c: C.blue, label: "parameters" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < rows.length; i++) {
            var h = maxH * rows[i].v / 13.5 * clamp(e * 1.6 - i * 0.1, 0, 1);
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", base - h);
            vals[i].setAttribute("y", base - h - 12);
            vals[i].textContent = rows[i].v.toFixed(1);
          }
          ctr.set(["2.8", "1.96x", "1.44 M"]);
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
    TX(svg, 40, 54, "Parallel WaveGAN: one pass, no teacher", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "GAN + multi-resolution STFT loss: mel and noise in, 24 kHz waveform out — one parallel pass.",
      { "font-size": 17, fill: C.sub });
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