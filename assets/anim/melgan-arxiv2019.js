/* melgan-arxiv2019 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/hifigan-neurips2020.js.
 * Usage: <script src="assets/anim/melgan-arxiv2019.js"></script>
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

  /* ============ scene 1 — one-shot mel-to-waveform ============ */
  step("MelGAN is a vocoder GAN: one mel-spectrogram in, one full waveform out — a single forward pass.",
    "no autoregression, no noise vector · 63 mel frames × 256 = 16,128 samples ≈ 1 s at 16 kHz",
    function (g) {
      var rnd = mulberry32(7), j;
      TX(g, 60, 130, "mel-spectrogram", { "font-size": 15, fill: C.sub });
      var melG = S("g", {}, g);
      for (j = 0; j < 10; j++) for (var q = 0; q < 8; q++) {
        var v = rnd();
        S("rect", { x: 60 + j * 14, y: 145 + q * 16, width: 11, height: 13,
          fill: C.blue, opacity: 0.15 + 0.75 * v, rx: 2 }, melG);
      }
      TX(g, 60, 292, "63 frames · 80 bands", { "font-size": 13, fill: C.dim });
      var arrow = S("path", { d: "M 215 205 H 292", stroke: C.teal, "stroke-width": 3, fill: "none" }, g);
      S("path", { d: "M 292 199 L 304 205 L 292 211 Z", fill: C.teal }, g);
      TX(g, 258, 190, "G(s)", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 258, 232, "×256 len", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 330, 130, "raw waveform @ 16 kHz", { "font-size": 15, fill: C.sub });
      var wavG = S("g", {}, g);
      var pts = "";
      for (j = 0; j <= 460; j++) {
        var env = Math.sin(j / 23) * Math.exp(-Math.pow((j - 230) / 260, 2)) * 0.6 + 0.75;
        var y = 205 + Math.sin(j / 3.1) * 42 * env + (rnd() - 0.5) * 14 * env;
        pts += (j === 0 ? "" : " L ") + (330 + j) + " " + y.toFixed(1);
      }
      var wave = S("path", { d: "M " + pts, stroke: C.teal, "stroke-width": 1.6, fill: "none", opacity: 0 }, wavG);
      TX(g, 330, 292, "16,128 samples — generated in parallel", { "font-size": 13, fill: C.dim });
      var notes = [
        "Input: mel-spectrogram from a TTS acoustic model",
        "Output: whole utterance at once — fully convolutional",
        "No recurrence: sample t does not wait for t−1",
        "No global noise vector: the mel fixes envelope + harmonics"
      ];
      var noteTx = notes.map(function (s2, i) {
        return TX(g, 60, 335 + i * 24, "· " + s2, { "font-size": 15, fill: C.sub, opacity: 0 });
      });
      function update(t) {
        var e = ease(t);
        wave.setAttribute("opacity", clamp(e * 1.6 - 0.3, 0, 1));
        wave.setAttribute("transform", "translate(330,0) scale(" + (0.25 + 0.75 * e).toFixed(3) + ",1) translate(-330,0)");
        noteTx.forEach(function (n, i) {
          n.setAttribute("opacity", clamp(e * 5 - i * 1.1, 0, 1));
        });
      }
      return { update: update };
    });

  /* ============ scene 2 — upsampling stages ============ */
  step("Four transposed-conv stages stretch the mel by 8×, 8×, 2×, 2× — 256× total.",
    "kernel = 2× stride everywhere (16/16/4/4) · even kernels remove checkerboard artifacts",
    function (g) {
      var stages = [
        { s: "×8", k: "k=16", ch: "256 ch", w: 60 },
        { s: "×8", k: "k=16", ch: "128 ch", w: 150 },
        { s: "×2", k: "k=4", ch: "64 ch", w: 330 },
        { s: "×2", k: "k=4", ch: "32 ch", w: 560 }
      ];
      var y0 = 150, x0 = 60, boxH = 34;
      TX(g, 60, 122, "transposed convolution + residual dilated stack (d=1,3,9, RF 27)",
        { "font-size": 15, fill: C.sub });
      var rows = stages.map(function (st, i) {
        var y = y0 + i * 66;
        TX(g, x0, y + 22, st.s, { "font-size": 17, fill: C.teal, "font-weight": 700 });
        TX(g, x0 + 44, y + 22, st.k, { "font-size": 13, fill: C.dim });
        var track = S("rect", { x: 152, y: y, width: 678, height: boxH, rx: 6,
          fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
        var bar = S("rect", { x: 152, y: y, width: st.w, height: boxH, rx: 6, fill: C.blue, opacity: 0 }, g);
        var ch = TX(g, 845, y + 22, st.ch, { "font-size": 14, fill: C.sub, "text-anchor": "end", opacity: 0 });
        return { bar: bar, ch: ch, w: st.w, track: track };
      });
      var mult = TX(g, 60, 432, "", { "font-size": 16, fill: C.ink, "font-weight": 700, opacity: 0 });
      mult.textContent = "total: 8 × 8 × 2 × 2 = 256×   →   one mel frame becomes 256 samples";
      var why = TX(g, 60, 462, "why even kernels? stride-2/k-4 tiling overlaps unevenly → periodic loudness grid (checkerboards)",
        { "font-size": 14, fill: C.dim, opacity: 0 });
      function update(t) {
        var e = ease(t);
        rows.forEach(function (r, i) {
          var local = clamp(e * 4 - i * 0.9, 0, 1);
          r.bar.setAttribute("opacity", local > 0 ? 0.85 : 0);
          r.bar.setAttribute("width", (r.w * local).toFixed(1));
          r.ch.setAttribute("opacity", local > 0.6 ? 1 : 0);
        });
        mult.setAttribute("opacity", clamp(e * 5 - 3.4, 0, 1));
        why.setAttribute("opacity", clamp(e * 5 - 4.2, 0, 1));
      }
      return { update: update };
    });

  /* ============ scene 3 — dilated residual stack ============ */
  step("Residual dilated convolutions with dilation 1, 3, 9 cover 27 samples — long context, few parameters.",
    "kernel size 3 · stacking dilations 1→3→9 triples the reach without adding layers",
    function (g) {
      var x0 = 70, pitch = 26, y0 = 140;
      TX(g, 70, 118, "one layer of the stack — 4 blocks, receptive field 27 samples",
        { "font-size": 15, fill: C.sub });
      var rows = [
        { d: 1, y: y0, col: C.teal },
        { d: 3, y: y0 + 92, col: C.blue },
        { d: 9, y: y0 + 184, col: C.purple }
      ];
      rows.forEach(function (r, ri) {
        TX(g, x0, r.y + 20, "dilation " + r.d, { "font-size": 15, fill: r.col, "font-weight": 700 });
        for (var j = 0; j < 27; j++) {
          S("rect", { x: x0 + 100 + j * pitch, y: r.y, width: pitch - 4, height: 30, rx: 4,
            fill: C.grey, opacity: 0.5 }, g);
        }
        var taps = [0, r.d, 2 * r.d];
        taps.forEach(function (t) {
          var cxx = x0 + 100 + t * pitch + (pitch - 4) / 2;
          S("line", { x1: cxx, y1: r.y + 30, x2: cxx, y2: r.y + 46, stroke: r.col, "stroke-width": 2 }, g);
          S("circle", { cx: cxx, cy: r.y + 50, r: 5, fill: r.col, opacity: 0.9 }, g);
        });
        var cover = S("rect", { x: x0 + 100, y: r.y + 40, width: 2 * r.d * pitch + (pitch - 4), height: 6,
          rx: 3, fill: r.col, opacity: 0 }, g);
        r.cover = cover; r.w = 2 * r.d * pitch + (pitch - 4);
        TX(g, 830, r.y + 50, "reach " + (2 * r.d + 1), { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      });
      var rf = TX(g, x0, 452, "", { "font-size": 17, fill: C.ink, "font-weight": 800, opacity: 0 });
      rf.textContent = "combined receptive field = 2×9 + 1 = 19 per stack layer · 4 stacked → RF 27 samples";
      function update(t) {
        var e = ease(t);
        rows.forEach(function (r, i) {
          var local = clamp(e * 3.4 - i * 0.9, 0, 1);
          r.cover.setAttribute("opacity", local > 0.4 ? 0.85 : 0);
          r.cover.setAttribute("width", (r.w * clamp(local * 2, 0, 1)).toFixed(1));
        });
        rf.setAttribute("opacity", clamp(e * 4 - 2.6, 0, 1));
      }
      return { update: update };
    });

  /* ============ scene 4 — multi-scale discriminators ============ */
  step("Three window discriminators judge the audio at scales 1×, 2×, 4× — each with its own receptive field.",
    "hinge loss: real windows pushed ≥ 1, fake pushed ≤ −1 · scales catch different artifact types",
    function (g) {
      var x0 = 60, wLine = 560, y0 = 135;
      TX(g, 60, 112, "audio window (fake, 1024 samples @ 16 kHz shown compressed)",
        { "font-size": 15, fill: C.sub });
      var pts = "";
      var rnd = mulberry32(11);
      for (var j = 0; j <= 200; j++) {
        var y = y0 + 40 + Math.sin(j / 5.7) * 30 * (0.5 + 0.5 * Math.sin(j / 41)) + (rnd() - 0.5) * 16;
        pts += (j === 0 ? "" : " L ") + (x0 + j * (wLine / 200)) + " " + y.toFixed(1);
      }
      S("path", { d: "M " + pts, stroke: C.ink, "stroke-width": 1.3, fill: "none", opacity: 0.85 }, g);
      var specs = [
        { name: "D₁  scale 1", div: 1, col: C.teal, y: 235, note: "raw samples — pitch & waveform detail" },
        { name: "D₂  scale 2", div: 2, col: C.blue, y: 305, note: "pooled 2× — spectral envelope" },
        { name: "D₃  scale 4", div: 4, col: C.purple, y: 375, note: "pooled 4× — coarse shape & energy" }
      ];
      specs.forEach(function (sp) {
        var winW = Math.min(wLine, 420) / sp.div;
        var win = S("rect", { x: x0 + 40, y: sp.y, width: winW, height: 44, rx: 5,
          fill: sp.col, opacity: 0.12, stroke: sp.col, "stroke-width": 1.5 }, g);
        TX(g, 640, sp.y + 27, sp.name, { "font-size": 15, fill: sp.col, "font-weight": 700 });
        var note = TX(g, 640, sp.y + 48, sp.note, { "font-size": 13, fill: C.dim, opacity: 0 });
        sp.win = win; sp.note = note; sp.slide = 40 / sp.div;
      });
      var verdict = TX(g, 60, 452, "", { "font-size": 16, fill: C.ink, "font-weight": 700, opacity: 0 });
      verdict.textContent = "each Di:  D(fake) → ≤ −1 ,  D(real) → ≥ +1   (hinge, Eq. 1–2)";
      function update(t) {
        var e = ease(t);
        specs.forEach(function (sp, i) {
          var local = clamp(e * 3 - i * 0.7, 0, 1);
          var osc = Math.sin(local * Math.PI * 2) * sp.slide;
          sp.win.setAttribute("x", (x0 + 40 + osc).toFixed(1));
          sp.win.setAttribute("opacity", 0.12 + 0.18 * local);
          sp.note.setAttribute("opacity", clamp(local * 2 - 0.8, 0, 1));
        });
        verdict.setAttribute("opacity", clamp(e * 3 - 2.2, 0, 1));
      }
      return { update: update };
    });

  /* ============ scene 5 — losses ============ */
  step("Two losses train the generator: hinge adversarial loss + feature matching at λ = 10 — and NO audio L1.",
    "adding an L1 waveform penalty makes samples sound metallic (ablation, Table 2) — it is deliberately omitted",
    function (g) {
      // left: hinge plots
      TX(g, 60, 125, "hinge losses (Eq. 1–2)", { "font-size": 15, fill: C.sub });
      var axes = [
        { x: 90, y: 165, title: "D loss: min(0, 1−D(x)) + min(0, 1+D(x))", col: C.teal, ty: -8 },
        { x: 90, y: 300, title: "G loss: −D(G(z))  (pushes D up)", col: C.orange, ty: 128 }
      ];
      axes.forEach(function (ax) {
        S("line", { x1: ax.x, y1: ax.y, x2: ax.x, y2: ax.y + 110, stroke: C.line, "stroke-width": 1.5 }, g);
        S("line", { x1: ax.x, y1: ax.y + 110, x2: ax.x + 300, y2: ax.y + 110, stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, ax.x, ax.y + ax.ty, ax.title, { "font-size": 13, fill: C.dim });
      });
      // D hinge: V shape with flat tops, zero at D=-1..1
      var dPts = "M " + 90 + " " + 165 + " L " + (90 + 60) + " " + (165 + 110) + " L " + (90 + 240) + " " + (165 + 110) + " L " + (90 + 300) + " " + 165;
      S("path", { d: dPts, stroke: C.teal, "stroke-width": 2.5, fill: "none" }, g);
      TX(g, 90 + 60, 165 + 128, "D=−1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 90 + 240, 165 + 128, "D=+1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      // G loss: line through origin, decreasing
      S("path", { d: "M " + 90 + " " + (300 + 25) + " L " + (90 + 300) + " " + (300 + 110),
        stroke: C.orange, "stroke-width": 2.5, fill: "none" }, g);
      var gDot = S("circle", { cx: 90, cy: 325, r: 6, fill: C.orange }, g);
      // right: feature matching + no L1
      TX(g, 470, 125, "feature matching (Eq. 3) — λ = 10", { "font-size": 15, fill: C.sub });
      var fmRows = [
        { y: 150, a: "real audio", b: "fake audio" },
        { y: 195, a: "D₁ features ‖D₁ʲ(x) − D₁ʲ(G)‖₁", b: null },
        { y: 240, a: "D₂ features  +  D₃ features, same L1 at every layer j", b: null }
      ];
      fmRows.forEach(function (r) {
        TX(g, 470, r.y, r.a, { "font-size": 14, fill: C.ink });
      });
      var noL1 = S("g", {}, g);
      S("rect", { x: 470, y: 275, width: 420, height: 64, rx: 8, fill: C.red, opacity: 0.12,
        stroke: C.red, "stroke-width": 1.5 }, noL1);
      TX(noL1, 486, 300, "✗ no L1 loss on the raw waveform", { "font-size": 15, fill: C.red, "font-weight": 700 });
      TX(noL1, 486, 324, "L1 adds metallic artifacts to the audio (Table 2)",
        { "font-size": 13, fill: C.dim });
      var final = TX(g, 470, 375, "", { "font-size": 15, fill: C.ink, "font-weight": 700, opacity: 0 });
      final.textContent = "G = adversarial + 10 × feature matching   (Eq. 4)";
      function update(t) {
        var e = ease(t);
        var gx = 90 + 300 * e;
        gDot.setAttribute("cx", gx.toFixed(1));
        gDot.setAttribute("cy", (300 + 25 + 85 * e).toFixed(1));
        noL1.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
        final.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
      }
      return { update: update };
    });

  /* ============ scene 6 — headline results ============ */
  step("Result: MOS 3.61 for 4.26 M params — far above Griffin-Lim, within 0.5 of WaveNet/WaveGlow.",
    "2,500 kHz GPU synthesis — >100× realtime on GTX 1080 Ti, >2× realtime on CPU (Table 1)",
    function (g) {
      TX(g, 60, 122, "MOS, mel-spectrogram inversion (Table 1)", { "font-size": 15, fill: C.sub });
      var rows = [
        { name: "Griffin-Lim", v: 1.57, col: C.red },
        { name: "MelGAN (ours)", v: 3.61, col: C.teal },
        { name: "WaveNet", v: 4.05, col: C.grey },
        { name: "WaveGlow", v: 4.11, col: C.grey },
        { name: "Original audio", v: 4.52, col: C.blue }
      ];
      var y0 = 145, rowH = 44, maxW = 560, scale = 560 / 5;
      var bars = rows.map(function (r, i) {
        var y = y0 + i * rowH;
        TX(g, 60, y + 16, r.name, { "font-size": 14, fill: C.ink });
        var w = r.v * scale;
        var bar = S("rect", { x: 230, y: y, width: 0, height: 26, rx: 4, fill: r.col, opacity: 0.9 }, g);
        var val = TX(g, 236, y + 18, "", { "font-size": 15, fill: C.ink, "font-weight": 700 });
        return { bar: bar, val: val, w: w, v: r.v };
      });
      var c = makeCounters(g, [
        { x: 200, c: C.teal, label: "kHz on GPU (MelGAN)" },
        { x: 480, c: C.blue, label: "params (WaveGlow: 87.9M)" },
        { x: 760, c: C.orange, label: "MOS gap to WaveGlow 4.11" }
      ]);
      function update(t) {
        var e = ease(t);
        bars.forEach(function (b, i) {
          var local = clamp(e * 5 - i * 0.8, 0, 1);
          b.bar.setAttribute("width", (b.w * local).toFixed(1));
          b.val.setAttribute("x", (236 + b.w * local + 8).toFixed(1));
          b.val.textContent = local > 0.95 ? b.v.toFixed(2) : "";
        });
        c.set(e > 0.75 ? [String(Math.round(2500 * clamp((e - 0.75) * 4, 0, 1))), "4.26M", "0.50"] : ["", "", ""]);
      }
      return { update: update };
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
    TX(svg, 40, 54, "How MelGAN turns mels into sound", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A fully convolutional GAN stretches mels to 16 kHz waveforms in one pass — no autoregression.", { "font-size": 17, fill: C.sub });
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