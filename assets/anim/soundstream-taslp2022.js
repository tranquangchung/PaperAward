/* assets/anim/soundstream-taslp2022.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/soundstream-taslp2022.js"></script>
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* ---------- local helpers ---------- */
  function wave(g, x, y, w, h, col, jit) {
    var d = "", n = 26, i;
    for (i = 0; i <= n; i++) {
      var pxx = x + w * i / n;
      var pyy = y + h / 2 + Math.sin(i * 2.7) * h * 0.35 * (0.35 + ((i * 37) % 13) / 13 * (jit || 1));
      d += (i ? " L" : "M") + pxx.toFixed(1) + " " + pyy.toFixed(1);
    }
    return S("path", { d: d, stroke: col, "stroke-width": 1.5, fill: "none" }, g);
  }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }

  /* ============ scene 1 — the whole codec ============ */
  step("Step 1: the whole codec is a neural autoencoder. One second of raw audio (24,000 samples) goes through a causal CNN encoder, a residual vector quantizer, and a CNN decoder — every block is learned.",
    "no hand-designed DSP anywhere — the bitstream is just codebook indices",
    function (g) {
      S("rect", { x: 60, y: 140, width: 170, height: 80, rx: 8, fill: "#1b2530", stroke: C.line }, g);
      wave(g, 70, 158, 150, 42, C.blue);
      TX(g, 145, 244, "1 s · 24,000 samples", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 236, 180, 262, 180, C.ink);
      S("rect", { x: 266, y: 150, width: 120, height: 60, rx: 8, fill: "#1b2530", stroke: C.blue }, g);
      TX(g, 326, 174, "causal CNN", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 326, 194, "encoder", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 392, 180, 418, 180, C.ink);
      S("rect", { x: 422, y: 138, width: 200, height: 100, rx: 8, fill: "#173a30", stroke: C.teal, "stroke-width": 2 }, g);
      for (var i = 0; i < 8; i++) {
        var cx = 440 + (i % 4) * 46, cy = 152 + Math.floor(i / 4) * 30;
        S("rect", { x: cx, y: cy, width: 38, height: 24, rx: 4, fill: "#0e1217", stroke: C.teal }, g);
        TX(g, cx + 19, cy + 17, "c" + (i + 1), { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      }
      TX(g, 522, 226, "residual VQ · 8 × 1024", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      arrow(g, 628, 180, 654, 180, C.ink);
      S("rect", { x: 658, y: 150, width: 120, height: 60, rx: 8, fill: "#1b2530", stroke: C.blue }, g);
      TX(g, 718, 174, "causal CNN", { "font-size": 15, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 718, 194, "decoder", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 784, 180, 810, 180, C.ink);
      S("rect", { x: 814, y: 140, width: 86, height: 80, rx: 8, fill: "#1b2530", stroke: C.line }, g);
      wave(g, 822, 158, 70, 42, C.teal);
      TX(g, 857, 244, "reconstructed", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 60, 310, "bitstream: 8 quantizers × 10 bits × 75 frames/s = 600 indices per second = 6 kbps", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "raw samples per second" },
        { x: 480, c: C.teal, label: "embeddings per second" },
        { x: 780, c: C.orange, label: "codebook indices per second" }
      ]);
      return {
        update: function (t) {
          ctr.set([t > 0.2 ? "24,000" : "—", t > 0.45 ? "75" : "—", t > 0.7 ? "600" : "—"]);
        }
      };
    });

  /* ============ scene 2 — causal encoder: strides 2·4·5·8 ============ */
  step("Step 2: strided causal convolutions compress time by 2 · 4 · 5 · 8 — a total of ÷320 — from 24,000 samples/s down to 75 frames/s. Every filter looks only at the past, so the codec streams.",
    "latency is exactly one frame: 13.3 ms in the default configuration",
    function (g) {
      var rows = [[700, "24,000 samples/s", C.blue], [350, "12,000", C.blue], [175, "3,000", C.blue], [90, "600", C.blue], [45, "75 frames/s", C.teal]];
      for (var i = 0; i < rows.length; i++) {
        var y = 124 + i * 54;
        wave(g, 60, y, rows[i][0], 26, rows[i][2], i === 4 ? 1 : 0.7);
        S("rect", { x: 790, y: y - 1, width: 130, height: 28, rx: 6, fill: i === 4 ? "#173a30" : "#1b2530", stroke: i === 4 ? C.teal : C.line }, g);
        TX(g, 855, y + 18, rows[i][1], { "font-size": 14, fill: i === 4 ? C.teal : C.sub, "text-anchor": "middle", "font-weight": i === 4 ? 700 : 400 });
        if (i < 4) {
          arrow(g, 410, y + 32, 410, y + 46, C.dim);
          TX(g, 424, y + 44, "÷" + [2, 4, 5, 8][i], { "font-size": 14, fill: C.dim });
        }
      }
      TX(g, 60, 396, "each conv reads only past samples → no look-ahead, no buffering: the stream flows with 1-frame latency", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "total time stride 2·4·5·8" },
        { x: 480, c: C.teal, label: "frames per second" },
        { x: 780, c: C.orange, label: "latency per frame (ms)" }
      ]);
      return {
        update: function (t) {
          ctr.set([t > 0.5 ? "320" : "—", t > 0.7 ? "75" : "—", t > 0.85 ? "13.3" : "—"]);
        }
      };
    });

  /* ============ scene 3 — residual VQ cascade ============ */
  step("Step 3: the bottleneck is a residual cascade. Quantizer 1 grabs the nearest of 1024 codebook vectors; quantizer 2 quantizes what is left; each stage refines the sum. Eight stages × 10 bits = 80 bits per frame.",
    "one codebook of 2⁸⁰ entries is impossible — eight of 1024 is trivial and quality refines additively",
    function (g) {
      S("rect", { x: 60, y: 124, width: 320, height: 252, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 80, 152, "one embedding, refined (toy)", { "font-size": 14, fill: C.dim });
      var dots = [[120, 200], [160, 330], [210, 260], [250, 300], [330, 330], [140, 280], [310, 250], [200, 350], [280, 340], [350, 290]];
      for (var i = 0; i < dots.length; i++) S("circle", { cx: dots[i][0], cy: dots[i][1], r: 5, fill: "#3d4956" }, g);
      var pts = [[250, 230], [290, 195], [298, 183]];
      var gPath = S("g", { opacity: 0 }, g);
      arrow(gPath, pts[0][0], pts[0][1], pts[1][0], pts[1][1], C.teal);
      arrow(gPath, pts[1][0], pts[1][1], pts[2][0], pts[2][1], C.teal);
      TX(gPath, pts[0][0] - 14, pts[0][1] + 4, "c1", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
      TX(gPath, pts[1][0] - 10, pts[1][1] + 4, "c1+c2", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
      TX(gPath, pts[2][0] + 10, pts[2][1] + 32, "+c3", { "font-size": 14, fill: C.teal });
      S("circle", { cx: 300, cy: 180, r: 9, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      TX(g, 316, 185, "target y", { "font-size": 14, fill: C.orange });
      S("rect", { x: 420, y: 124, width: 480, height: 252, rx: 10, fill: "#16202b", stroke: C.line }, g);
      var rr = [["toy 2-D embedding — numbers fake, shape real:", C.dim],
        ["y  = (3.2, 1.1)", C.ink],
        ["q1 → (3.0, 0.8)    residual (0.2, 0.3)", C.sub],
        ["q2 → (0.2, 0.3)    residual (0.0, 0.0)", C.sub]];
      for (i = 0; i < rr.length; i++) TX(g, 444, 164 + i * 30, rr[i][0], { "font-size": 15, fill: rr[i][1], "font-family": "monospace" });
      S("line", { x1: 444, y1: 286, x2: 876, y2: 286, stroke: C.line }, g);
      var gB = S("g", { opacity: 0 }, g);
      TX(gB, 444, 318, "one codebook of 2⁸⁰ entries?", { "font-size": 15, fill: C.red, "font-family": "monospace" });
      TX(gB, 800, 318, "impossible", { "font-size": 15, fill: C.red, "font-weight": 700, "text-anchor": "end" });
      TX(gB, 444, 350, "eight of 1024, in fixed order?", { "font-size": 15, fill: C.teal, "font-family": "monospace" });
      TX(gB, 800, 350, "trivial", { "font-size": 15, fill: C.teal, "font-weight": 700, "text-anchor": "end" });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "residual quantizers" },
        { x: 480, c: C.orange, label: "entries per codebook" },
        { x: 780, c: C.ink, label: "bits per frame at 6 kbps" }
      ]);
      return {
        update: function (t) {
          gPath.setAttribute("opacity", clamp((t - 0.25) / 0.25, 0, 1));
          gB.setAttribute("opacity", clamp((t - 0.6) / 0.2, 0, 1));
          ctr.set([t > 0.4 ? "8" : "—", t > 0.55 ? "1024" : "—", t > 0.85 ? "80" : "—"]);
        }
      };
    });

  /* ============ scene 4 — one model, every bitrate ============ */
  step("Step 4: quantizer dropout. Every training step uses a random prefix n_q ~ Uniform{1..8} of the quantizers, so one model learns all rates. At inference the bitrate is a dial: send only the first n_q indices.",
    "bitrate becomes an inference-time choice, not a retraining event — and the dropout regularizes the model",
    function (g) {
      var idx = ["517", "23", "904", "12", "33", "891", "7", "402"];
      var chips = [];
      for (var i = 0; i < 8; i++) {
        var x = 60 + i * 108;
        var ch = S("g", { opacity: 0.35 }, g);
        S("rect", { x: x, y: 140, width: 92, height: 64, rx: 8, fill: "#1b2530", stroke: C.line }, ch);
        TX(ch, x + 46, 164, "q" + (i + 1), { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(ch, x + 46, 188, "10 bits", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        chips.push(ch);
      }
      var gTr = S("g", { opacity: 0 }, g);
      TX(gTr, 60, 128, "training: each step lights a random prefix", { "font-size": 14, fill: C.dim });
      var gDial = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 232, width: 620, height: 46, rx: 8, fill: "#16202b", stroke: C.line }, gDial);
      TX(gDial, 76, 262, "bitstream per frame:", { "font-size": 14, fill: C.dim });
      for (i = 0; i < 8; i++) {
        var on = i < 4;
        TX(gDial, 236 + i * 54, 262, idx[i], { "font-size": 15, fill: on ? C.teal : "#3d4956", "font-family": "monospace", "font-weight": on ? 700 : 400 });
      }
      var gRate = S("g", { opacity: 0 }, gDial);
      TX(gRate, 730, 250, "n_q = 4  →  3 kbps", { "font-size": 17, fill: C.teal, "font-weight": 700, "font-family": "monospace" });
      TX(gRate, 730, 274, "n_q = 8  →  6 kbps", { "font-size": 17, fill: C.sub, "font-family": "monospace" });
      TX(g, 60, 330, "same weights for every rate — the decoder just sums however many codes arrive", { "font-size": 15, fill: C.sub });
      TX(g, 60, 372, "wider configs scale the same trick to 12-18 kbps", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "bits per quantizer" },
        { x: 480, c: C.teal, label: "quantizers sent at 3 kbps" },
        { x: 780, c: C.orange, label: "models to cover all rates" }
      ]);
      var seq = [6, 2, 7, 3, 1, 8, 4];
      return {
        update: function (t) {
          gTr.setAttribute("opacity", clamp((t - 0.1) / 0.15, 0, 1));
          for (var i = 0; i < 8; i++) {
            var n = t < 0.55 ? seq[Math.min(Math.floor(t / 0.08), seq.length - 1)] : 4;
            chips[i].setAttribute("opacity", i < n ? 1 : 0.35);
          }
          gDial.setAttribute("opacity", clamp((t - 0.6) / 0.15, 0, 1));
          gRate.setAttribute("opacity", clamp((t - 0.75) / 0.15, 0, 1));
          ctr.set([t > 0.3 ? "10" : "—", t > 0.65 ? "4" : "—", t > 0.8 ? "1" : "—"]);
        }
      };
    });

  /* ============ scene 5 — GAN training restores crispness ============ */
  step("Step 5: reconstruction losses alone average away the details — the waveform comes back smooth and muffled. A multi-resolution waveform discriminator and an STFT discriminator push the output toward real audio.",
    "loss = hinge adversarial + feature matching + multi-scale spectral — listeners judge the crispness, so train for it",
    function (g) {
      S("rect", { x: 60, y: 130, width: 380, height: 150, rx: 10, fill: "#16202b", stroke: C.line }, g);
      TX(g, 80, 158, "recon losses only", { "font-size": 15, fill: C.dim, "font-weight": 700 });
      var d = "", i2;
      for (i2 = 0; i2 <= 60; i2++) d += (i2 ? " L" : "M") + (80 + i2 * 5.6).toFixed(1) + " " + (225 + Math.sin(i2 * 0.35) * 22).toFixed(1);
      S("path", { d: d, stroke: "#66737f", "stroke-width": 2, fill: "none" }, g);
      TX(g, 250, 268, "smooth, muffled average", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 520, y: 130, width: 380, height: 150, rx: 10, fill: "#16202b", stroke: C.teal }, g);
      TX(g, 540, 158, "+ discriminators", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      d = "";
      for (i2 = 0; i2 <= 60; i2++) d += (i2 ? " L" : "M") + (540 + i2 * 5.6).toFixed(1) + " " + (225 + Math.sin(i2 * 1.9) * 16 + Math.sin(i2 * 0.7) * 12 + ((i2 * 13) % 7 - 3) * 2.2).toFixed(1);
      S("path", { d: d, stroke: C.teal, "stroke-width": 1.6, fill: "none" }, g);
      TX(g, 710, 268, "crisp, natural detail", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      arrow(g, 448, 205, 512, 205, C.red);
      var gD = S("g", { opacity: 0 }, g);
      TX(gD, 480, 186, "D", { "font-size": 16, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      var gCh = S("g", { opacity: 0 }, g);
      var chs = [["multi-resolution waveform D", 60], ["STFT discriminator D", 360], ["spectral + feature losses", 660]];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: chs[i][1], y: 310, width: 240, height: 42, rx: 8, fill: "#1b2530", stroke: i === 2 ? C.teal : C.red }, gCh);
        TX(gCh, chs[i][1] + 120, 336, chs[i][0], { "font-size": 14, fill: i === 2 ? C.teal : C.ink, "text-anchor": "middle" });
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "discriminators" },
        { x: 480, c: C.teal, label: "loss families" },
        { x: 780, c: C.orange, label: "hand-designed blocks" }
      ]);
      return {
        update: function (t) {
          gD.setAttribute("opacity", clamp((t - 0.35) / 0.15, 0, 1));
          gCh.setAttribute("opacity", clamp((t - 0.55) / 0.2, 0, 1));
          ctr.set([t > 0.4 ? "2" : "—", t > 0.6 ? "3" : "—", "0"]);
        }
      };
    });

  /* ============ scene 6 — results: fewer bits, same quality ============ */
  step("Step 6: listening tests (MUSHRA-inspired, 24 kHz). At equal quality, Opus and EVS need 3.2-4× the bits for SoundStream at 3 kbps, 2.2-2.6× at 6 kbps and 1.3-1.6× at 12 kbps — in real time on a phone.",
    "Table: bits Opus and EVS need to match SoundStream quality at each rate",
    function (g) {
      var K = 38, X0 = 330;
      var rows6 = [["SoundStream · 3 kbps", 3, C.teal, "3 kbps"], ["Opus · same quality", 12, "#3d4956", "12 kbps"], ["EVS · same quality", 9.6, C.blue, "9.6 kbps"]];
      var bars = [];
      for (var i = 0; i < rows6.length; i++) {
        var y = 138 + i * 44;
        TX(g, 310, y + 18, rows6[i][0], { "font-size": 15, fill: i === 0 ? C.teal : C.sub, "text-anchor": "end", "font-weight": i === 0 ? 700 : 400 });
        var b = S("rect", { x: X0, y: y, width: 0, height: 24, rx: 4, fill: rows6[i][2] }, g);
        var l = TX(g, X0 + rows6[i][1] * K + 10, y + 18, rows6[i][3], { "font-size": 14, fill: C.ink, opacity: 0, "font-weight": 700 });
        bars.push({ b: b, l: l, w: rows6[i][1] * K, a: 0.1 + i * 0.12 });
      }
      S("line", { x1: 60, y1: 272, x2: 900, y2: 272, stroke: C.line }, g);
      var gl = S("g", { opacity: 0 }, g);
      TX(gl, 310, 303, "6 kbps", { "font-size": 15, fill: C.sub, "text-anchor": "end", "font-weight": 700 });
      S("rect", { x: X0, y: 290, width: 56, height: 16, rx: 4, fill: C.teal }, gl);
      S("rect", { x: X0, y: 312, width: 134, height: 16, rx: 4, fill: "#3d4956" }, gl);
      TX(gl, X0 + 144, 325, "2.2–2.6× more bits", { "font-size": 14, fill: C.sub });
      TX(gl, 310, 359, "12 kbps", { "font-size": 15, fill: C.sub, "text-anchor": "end", "font-weight": 700 });
      S("rect", { x: X0, y: 346, width: 56, height: 16, rx: 4, fill: C.teal }, gl);
      S("rect", { x: X0, y: 368, width: 81, height: 16, rx: 4, fill: "#3d4956" }, gl);
      TX(gl, X0 + 91, 381, "1.3–1.6× more bits", { "font-size": 14, fill: C.sub });
      TX(gl, 660, 303, "Opus & EVS to match", { "font-size": 14, fill: C.dim });
      TX(gl, 660, 359, "Opus & EVS to match", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "SoundStream at 3 kbps" },
        { x: 480, c: C.dim, label: "Opus needs to match quality" },
        { x: 780, c: C.red, label: "fewer bits (×)" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var e = ease(clamp((t - bars[i].a) / 0.14, 0, 1));
            bars[i].b.setAttribute("width", bars[i].w * e);
            bars[i].l.setAttribute("opacity", clamp((t - bars[i].a - 0.1) / 0.08, 0, 1));
          }
          gl.setAttribute("opacity", clamp((t - 0.6) / 0.15, 0, 1));
          ctr.set([t > 0.3 ? "3" : "—", t > 0.5 ? "12" : "—", t > 0.8 ? "4×" : "—"]);
        }
      };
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
    TX(svg, 40, 54, "SoundStream: A Codec Made of 8 Codebooks", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "causal CNNs + residual VQ + GAN training — beats Opus & EVS with 3-4× fewer bits", { "font-size": 17, fill: C.sub });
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