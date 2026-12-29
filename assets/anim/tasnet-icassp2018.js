/* TasNet (ICASSP 2018) — animated explainer.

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
  /* ---------- scene 1: pipeline ---------- */
  step("Mixture -> weights -> masks -> waveforms: separation in time domain", "TasNet: Luo & Mesgarani, ICASSP 2018 · Fig. 1 of the paper", function (g) {
    function wave(parent, x, y, w, h, n, seed, col) {
      var rnd = mulberry32(seed), pts = [], i;
      for (i = 0; i <= n; i++) pts.push((x + (w * i) / n) + "," + (y + h / 2 + (rnd() - 0.5) * h * (0.35 + 0.65 * Math.abs(Math.sin(i * 0.6 + seed)))));
      return S("polyline", { points: pts.join(" "), fill: "none", stroke: col, "stroke-width": 1.5 }, parent);
    }
    var g1 = S("g", { opacity: 0 }, g);
    wave(g1, 40, 150, 130, 60, 40, 7, C.sub);
    TX(g1, 40, 138, "mixture x(t)", { "font-size": 14, fill: C.dim });
    S("line", { x1: 175, y1: 180, x2: 203, y2: 180, stroke: C.line, "stroke-width": 2 }, g1);
    var g2 = S("g", { opacity: 0 }, g);
    S("rect", { x: 205, y: 148, width: 150, height: 64, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, g2);
    TX(g2, 222, 174, "gated conv", { "font-size": 15, fill: C.ink });
    TX(g2, 222, 196, "encoder", { "font-size": 15, fill: C.ink });
    S("line", { x1: 357, y1: 180, x2: 383, y2: 180, stroke: C.line, "stroke-width": 2 }, g2);
    var g3 = S("g", { opacity: 0 }, g);
    for (var i = 0; i < 5; i++) S("rect", { x: 385, y: 146 + i * 14, width: 26, height: 10, fill: C.teal, opacity: 0.5 + 0.1 * i }, g3);
    TX(g3, 380, 226, "w (500)", { "font-size": 13, fill: C.dim });
    S("line", { x1: 413, y1: 180, x2: 438, y2: 180, stroke: C.line, "stroke-width": 2 }, g3);
    var g4 = S("g", { opacity: 0 }, g);
    S("rect", { x: 440, y: 148, width: 120, height: 64, rx: 8, fill: "none", stroke: C.orange, "stroke-width": 2 }, g4);
    TX(g4, 456, 174, "LSTM + FC", { "font-size": 15, fill: C.ink });
    TX(g4, 456, 196, "masks", { "font-size": 15, fill: C.ink });
    S("line", { x1: 562, y1: 180, x2: 588, y2: 180, stroke: C.line, "stroke-width": 2 }, g4);
    var g5 = S("g", { opacity: 0 }, g);
    for (i = 0; i < 5; i++) S("rect", { x: 590, y: 146 + i * 14, width: 26, height: 10, fill: C.orange, opacity: 0.35 + 0.13 * i }, g5);
    TX(g5, 585, 226, "m_i", { "font-size": 13, fill: C.dim });
    S("line", { x1: 618, y1: 180, x2: 643, y2: 180, stroke: C.line, "stroke-width": 2 }, g5);
    var g6 = S("g", { opacity: 0 }, g);
    S("rect", { x: 645, y: 148, width: 140, height: 64, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g6);
    TX(g6, 660, 174, "transposed", { "font-size": 15, fill: C.ink });
    TX(g6, 660, 196, "conv decoder", { "font-size": 15, fill: C.ink });
    S("line", { x1: 787, y1: 180, x2: 812, y2: 180, stroke: C.line, "stroke-width": 2 }, g6);
    var g7 = S("g", { opacity: 0 }, g);
    wave(g7, 815, 132, 150, 44, 30, 11, C.teal);
    TX(g7, 815, 124, "Speaker 1", { "font-size": 14, fill: C.teal });
    wave(g7, 815, 212, 150, 44, 30, 12, C.red);
    TX(g7, 815, 204, "Speaker 2", { "font-size": 14, fill: C.red });
    var gs = [g1, g2, g3, g4, g5, g6, g7];
    var cnt = makeCounters(g, [
      { x: 200, c: C.blue, label: "segment length (ms)" },
      { x: 450, c: C.teal, label: "basis signals N" },
      { x: 700, c: C.orange, label: "total latency (ms)" }
    ]);
    cnt.set(["5", "500", "5.23"]);
    return { update: function (t) {
      for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", clamp(t * 3.2 - i * 0.35, 0, 1));
    } };
  });

  /* ---------- scene 2: factorization ---------- */
  step("The waveform is a nonnegative mix of 500 learned basis filters", "factorization x = wB · s_i = d_iB · d_i = m_i ⊙ w", function (g) {
    function wave(parent, x, y, w, h, n, seed, col) {
      var rnd = mulberry32(seed), pts = [], i;
      for (i = 0; i <= n; i++) pts.push((x + (w * i) / n) + "," + (y + h / 2 + (rnd() - 0.5) * h * (0.3 + 0.7 * Math.abs(Math.sin(i * 0.5 + seed)))));
      return S("polyline", { points: pts.join(" "), fill: "none", stroke: col, "stroke-width": 1.5 }, parent);
    }
    TX(g, 60, 114, "x = w B    (nonnegative weights over learned filters)", { "font-size": 16, fill: C.sub });
    TX(g, 60, 138, "s_i = d_i B   with   d_i = m_i ⊙ w", { "font-size": 16, fill: C.sub });
    var g1 = S("g", { opacity: 0 }, g);
    wave(g1, 60, 190, 200, 56, 40, 3, C.sub);
    TX(g1, 60, 178, "mixture segment x", { "font-size": 14, fill: C.dim });
    TX(g, 275, 222, "=", { "font-size": 22, fill: C.ink });
    var g2 = S("g", { opacity: 0 }, g);
    wave(g2, 310, 160, 200, 28, 30, 21, C.teal);
    TX(g2, 310, 154, "b_1  (w_1)", { "font-size": 13, fill: C.teal });
    wave(g2, 310, 215, 200, 28, 30, 22, C.blue);
    TX(g2, 310, 209, "b_2  (w_2)", { "font-size": 13, fill: C.blue });
    wave(g2, 310, 270, 200, 28, 30, 23, C.orange);
    TX(g2, 310, 264, "b_N  (w_N)", { "font-size": 13, fill: C.orange });
    TX(g, 525, 222, "=", { "font-size": 22, fill: C.ink });
    var g3 = S("g", { opacity: 0 }, g);
    wave(g3, 560, 190, 200, 56, 40, 3, C.teal);
    TX(g3, 560, 178, "source s_i = d_i B", { "font-size": 14, fill: C.teal });
    TX(g, 60, 320, "separating = splitting w into per-source masks m_i", { "font-size": 16, fill: C.ink });
    TX(g, 60, 348, "no STFT, no phase: everything stays in time", { "font-size": 14, fill: C.dim });
    var cnt = makeCounters(g, [
      { x: 200, c: C.blue, label: "samples per segment" },
      { x: 450, c: C.teal, label: "basis signals N" },
      { x: 700, c: C.orange, label: "sampling rate" }
    ]);
    cnt.set(["40", "500", "8 kHz"]);
    return { update: function (t) {
      g1.setAttribute("opacity", clamp(t * 3, 0, 1));
      g2.setAttribute("opacity", clamp(t * 3 - 0.6, 0, 1));
      g3.setAttribute("opacity", clamp(t * 3 - 1.2, 0, 1));
    } };
  });

  /* ---------- scene 3: gated encoder ---------- */
  step("Gated conv: ReLU path times sigmoid path gives nonnegative weights", "encoder w_k = ReLU(x_k * U) ⊙ sigmoid(x_k * V)", function (g) {
    var rnd = mulberry32(5), pts = [], i;
    for (i = 0; i <= 30; i++) pts.push((60 + i * 4) + "," + (215 + (rnd() - 0.5) * 44 * Math.abs(Math.sin(i * 0.5))));
    S("polyline", { points: pts.join(" "), fill: "none", stroke: C.sub, "stroke-width": 1.5 }, g);
    TX(g, 60, 178, "x_k (unit L2 norm)", { "font-size": 14, fill: C.dim });
    S("line", { x1: 185, y1: 215, x2: 235, y2: 175, stroke: C.line, "stroke-width": 2 }, g);
    S("line", { x1: 185, y1: 215, x2: 235, y2: 255, stroke: C.line, "stroke-width": 2 }, g);
    S("rect", { x: 237, y: 148, width: 190, height: 52, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 252, 180, "conv U -> ReLU", { "font-size": 15, fill: C.ink });
    S("rect", { x: 237, y: 230, width: 190, height: 52, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 252, 262, "conv V -> sigmoid", { "font-size": 15, fill: C.ink });
    var rb = [], sb = [];
    var rv = [0.9, 0.4, 0.7, 0.2, 0.8, 0.5], sv = [0.6, 0.9, 0.3, 0.8, 0.4, 0.7];
    for (i = 0; i < 6; i++) {
      rb.push(S("rect", { x: 450 + i * 16, y: 196, width: 10, height: 2, fill: C.teal }, g));
      sb.push(S("rect", { x: 450 + i * 16, y: 282, width: 10, height: 2, fill: C.blue }, g));
    }
    S("circle", { cx: 580, cy: 215, r: 16, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, 572, 222, "x", { "font-size": 18, fill: C.orange });
    var ob = [];
    for (i = 0; i < 6; i++) ob.push(S("rect", { x: 630 + i * 20, y: 250, width: 14, height: 2, fill: C.orange }, g));
    TX(g, 630, 278, "w_k  (N = 500)", { "font-size": 14, fill: C.dim });
    TX(g, 450, 130, "ReLU path", { "font-size": 13, fill: C.teal });
    TX(g, 450, 300, "sigmoid path", { "font-size": 13, fill: C.blue });
    var cnt = makeCounters(g, [
      { x: 200, c: C.teal, label: "conv paths" },
      { x: 450, c: C.blue, label: "weights per segment" },
      { x: 700, c: C.orange, label: "L2 norm of x_k" }
    ]);
    cnt.set(["2", "500", "1"]);
    return { update: function (t) {
      for (i = 0; i < 6; i++) {
        var e = ease(clamp(t * 2 - i * 0.08, 0, 1));
        rb[i].setAttribute("height", 2 + rv[i] * 60 * e);
        rb[i].setAttribute("y", 196 - rv[i] * 60 * e);
        sb[i].setAttribute("height", 2 + sv[i] * 50 * e);
        sb[i].setAttribute("y", 282 - sv[i] * 50 * e);
        ob[i].setAttribute("height", 2 + rv[i] * sv[i] * 120 * e);
        ob[i].setAttribute("y", 250 - rv[i] * sv[i] * 120 * e);
      }
    } };
  });

  /* ---------- scene 4: mask + decode ---------- */
  step("Masks gate the weights; transposed conv with basis filters rebuilds speech", "D_i = W ⊙ M_i   then   S_i = D_i B", function (g) {
    TX(g, 60, 122, "D_i = W ⊙ M_i      then      S_i = D_i B", { "font-size": 16, fill: C.sub });
    var wv = [0.8, 0.5, 0.9, 0.3, 0.6, 0.4, 0.7, 0.5];
    var mv = [0.9, 0.1, 0.2, 0.8, 0.1, 0.5, 0.05, 0.3];
    var rows = [
      { y: 170, col: "#5b6a78", vals: wv, lab: "w (mixture)" },
      { y: 230, col: C.orange, vals: mv, lab: "m_i (mask)" },
      { y: 290, col: C.teal, vals: null, lab: "d_i = w ⊙ m_i" }
    ];
    var bars = [[], [], []];
    for (var r = 0; r < 3; r++) {
      TX(g, 60, rows[r].y + 14, rows[r].lab, { "font-size": 13, fill: C.dim });
      for (var i = 0; i < 8; i++) {
        var v = rows[r].vals ? rows[r].vals[i] : wv[i] * mv[i];
        bars[r].push({ el: S("rect", { x: 200 + i * 40, y: rows[r].y, width: 26, height: 2, fill: rows[r].col }, g), v: v, base: rows[r].y });
      }
    }
    S("line", { x1: 540, y1: 230, x2: 580, y2: 230, stroke: C.line, "stroke-width": 2 }, g);
    S("rect", { x: 582, y: 198, width: 150, height: 64, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
    TX(g, 598, 224, "transposed conv", { "font-size": 15, fill: C.ink });
    TX(g, 598, 246, "basis B (500)", { "font-size": 15, fill: C.ink });
    S("line", { x1: 734, y1: 230, x2: 764, y2: 230, stroke: C.line, "stroke-width": 2 }, g);
    var rnd = mulberry32(9), pts = [];
    for (var i = 0; i <= 36; i++) pts.push((768 + i * 6) + "," + (230 + (rnd() - 0.5) * 48 * Math.abs(Math.sin(i * 0.55))));
    S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 768, 190, "s_i(t)", { "font-size": 14, fill: C.teal });
    var cnt = makeCounters(g, [
      { x: 200, c: C.blue, label: "LSTM layers" },
      { x: 450, c: C.teal, label: "units per layer" },
      { x: 700, c: C.orange, label: "masks per segment" }
    ]);
    cnt.set(["4", "1000", "2"]);
    return { update: function (t) {
      for (var r = 0; r < 3; r++) {
        for (var i = 0; i < 8; i++) {
          var e = ease(clamp(t * 2.4 - r * 0.35 - i * 0.05, 0, 1));
          var h = 2 + bars[r][i].v * 46 * e;
          bars[r][i].el.setAttribute("height", h);
          bars[r][i].el.setAttribute("y", bars[r][i].base - h);
        }
      }
    } };
  });

  /* ---------- scene 5: latency ---------- */
  step("Latency: STFT windows force >=32 ms; TasNet totals 5.23 ms", "Table 2 · minimum latency of causal methods (ms)", function (g) {
    var base = 384, sc = 7.0, i, bars = [], labs = [];
    var defs = [
      { x: 180, w: 100, col: C.red, h: 32 * sc, lab: ">32", name: "uPIT-LSTM (STFT)" },
      { x: 520, w: 100, col: C.teal, h: 5.23 * sc, lab: "5.23", name: "TasNet-LSTM" }
    ];
    for (i = 0; i < 2; i++) {
      var d = defs[i];
      bars.push(S("rect", { x: d.x, y: base - 2, width: d.w, height: 2, fill: d.col }, g));
      labs.push(TX(g, d.x + d.w / 2, base - d.h - 10, d.lab, { "font-size": 17, fill: C.ink, "text-anchor": "middle" }));
      TX(g, d.x + d.w / 2, base + 22, d.name, { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    }
    S("line", { x1: 626, y1: base - 5 * sc, x2: 638, y2: base - 5 * sc, stroke: C.dim, "stroke-width": 2 }, g);
    TX(g, 644, base - 5 * sc + 5, "5 ms initial + 0.23 ms processing", { "font-size": 13, fill: C.dim });
    var cnt = makeCounters(g, [
      { x: 200, c: C.blue, label: "STFT window (ms)" },
      { x: 450, c: C.teal, label: "initial delay (ms)" },
      { x: 700, c: C.orange, label: "processing per segment (ms)" }
    ]);
    cnt.set(["32", "5", "0.23"]);
    return { update: function (t) {
      for (i = 0; i < 2; i++) {
        var h = Math.max(2, defs[i].h * ease(clamp(t * 2 - i * 0.2, 0, 1)));
        bars[i].setAttribute("y", base - h);
        bars[i].setAttribute("height", h);
        labs[i].setAttribute("opacity", clamp(t * 2 - i * 0.2 - 0.6, 0, 1));
      }
    } };
  });

  /* ---------- scene 6: headline SDRi ---------- */
  step("SDRi on WSJ0-2mix: TasNet wins causal and noncausal", "Table 1 · WSJ0-2mix, 8 kHz", function (g) {
    var vals = [7.0, 8.0, 10.0, 11.1];
    var names = ["uPIT-LSTM", "TasNet-LSTM", "uPIT-BLSTM-ST", "TasNet-BLSTM"];
    var cols = [C.red, C.teal, C.red, C.teal];
    var base = 384, sc = 22.0, i, bars = [], labs = [];
    TX(g, 265, 112, "causal", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(g, 745, 112, "noncausal", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    for (i = 0; i < 4; i++) {
      bars.push(S("rect", { x: 140 + i * 230, y: base - 2, width: 100, height: 2, fill: cols[i] }, g));
      labs.push(TX(g, 140 + i * 230 + 50, base - 10, vals[i].toFixed(1), { "font-size": 16, fill: C.ink, "text-anchor": "middle" }));
      TX(g, 140 + i * 230 + 50, base + 22, names[i], { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    }
    S("line", { x1: 495, y1: 120, x2: 495, y2: base, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
    var cnt = makeCounters(g, [
      { x: 200, c: C.teal, label: "SI-SNRi causal (dB)" },
      { x: 450, c: C.teal, label: "SI-SNRi noncausal (dB)" },
      { x: 700, c: C.orange, label: "latency (ms)" }
    ]);
    cnt.set(["7.7", "10.8", "5.23"]);
    return { update: function (t) {
      for (i = 0; i < 4; i++) {
        var h = Math.max(2, vals[i] * sc * ease(clamp(t * 2 - i * 0.12, 0, 1)));
        bars[i].setAttribute("y", base - h);
        bars[i].setAttribute("height", h);
        labs[i].setAttribute("y", base - h - 8);
        labs[i].setAttribute("opacity", clamp(t * 2 - i * 0.12 - 0.5, 0, 1));
      }
    } };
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
    TX(svg, 40, 54, "Time-domain separation beats the STFT", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Luo & Mesgarani · ICASSP 2018 · TasNet separates raw waveforms in 5 ms chunks",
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