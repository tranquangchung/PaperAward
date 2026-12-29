/* SincNet: Speaker Recognition from Raw Waveform with SincNet (Ravanelli & Bengio, SLT 2018; arXiv 1808.00158) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sincnet-slt2018.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function hbar(g, x, y, wMax, val, vmax, color, label) {
    var w = Math.max(4, wMax * val / vmax);
    S("rect", { x: x, y: y, width: w, height: 24, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 10, y + 17, val.toFixed(1), { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 17, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }
  /* bar with explicit value text and lo/hi scale */
  function hb2(g, x, y, wMax, val, lo, hi, color, label, txt) {
    var f = clamp((val - lo) / (hi - lo), 0.02, 1);
    var w = Math.max(4, wMax * f);
    S("rect", { x: x, y: y, width: w, height: 22, rx: 5, fill: color, opacity: 0.9 }, g);
    TX(g, x + w + 8, y + 16, txt, { "font-size": 14, "font-weight": 700, fill: C.ink });
    TX(g, x - 10, y + 16, label, { "font-size": 13, fill: C.sub, "text-anchor": "end" });
  }  /* ---------- Scene 1: hand-crafted front-ends vs raw waveform ---------- */
  step("Two routes to a speaker recognizer: hand-designed features, or CNNs on the raw waveform.", "", function (g) {
    panel(g, 40, 110, 430, 350, "Classic pipeline", C.blue);
    var lx = 70, lw = 370;
    var rowsL = [
      ["Speech waveform", ""],
      ["MFCC (39) / FBANK (40)", "Kaldi, hand-designed filter bank"],
      ["MLP / CNN", "39 MFCCs: MLP; 40 FBANKs: CNN"],
      ["Speaker decision", "softmax over speakers"]
    ];
    for (var i = 0; i < 4; i++) {
      var y = 150 + i * 62;
      S("rect", { x: lx, y: y, width: lw, height: 44, rx: 8, fill: C.bg, stroke: C.line }, g);
      TX(g, lx + lw / 2, y + (rowsL[i][1] ? 20 : 28), rowsL[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      if (rowsL[i][1]) TX(g, lx + lw / 2, y + 38, rowsL[i][1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      if (i < 3) arrow(g, lx + lw / 2, y + 44, lx + lw / 2, y + 62, C.dim);
    }

    panel(g, 500, 110, 420, 350, "Raw-waveform CNN", C.orange);
    var rx = 530, rw = 360;
    var rowsR = [
      ["Speech waveform", "200 ms chunks, 10 ms overlap"],
      ["Conv layer 1", "every filter tap learned freely"],
      ["Pooling, conv x2, FC x3", "Leaky ReLU, layer/batch norm"],
      ["Speaker decision", "softmax + frame-vote"]
    ];
    for (var k = 0; k < 4; k++) {
      var y2 = 150 + k * 62;
      S("rect", { x: rx, y: y2, width: rw, height: 44, rx: 8, fill: C.bg, stroke: k === 1 ? C.orange : C.line }, g);
      TX(g, rx + rw / 2, y2 + (rowsR[k][1] ? 20 : 28), rowsR[k][0], { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      if (rowsR[k][1]) TX(g, rx + rw / 2, y2 + 38, rowsR[k][1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      if (k < 3) arrow(g, rx + rw / 2, y2 + 44, rx + rw / 2, y2 + 62, C.dim);
    }
    TX(g, 40, 492, "SincNet keeps the right-hand pipeline but rewrites its first layer.", { "font-size": 16, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 2: the problem - free-tap first layers ---------- */
  step("A standard first layer learns every tap: thousands of parameters, noisy filters, slow convergence.", "", function (g) {
    panel(g, 40, 110, 500, 260, "What CNN filters look like (Fig. 2a)", C.orange);
    var px = 100, py = 320, pw = 400, ph = 170;
    S("line", { x1: px, y1: py, x2: px + pw, y2: py, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("line", { x1: px, y1: py, x2: px, y2: py - ph, stroke: C.dim, "stroke-width": 1.5 }, g);
    TX(g, px + pw / 2, py + 24, "frequency [Hz]  (0 - 4000)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    TX(g, px - 12, py - ph / 2, "magnitude", { "font-size": 13, fill: C.sub, "text-anchor": "middle", transform: "rotate(-90 " + (px - 12) + " " + (py - ph / 2) + ")" });
    var pts = [];
    for (var i = 0; i <= 40; i++) {
      var xx = px + pw * i / 40;
      var base = i < 6 ? 0.85 : (i > 30 && i < 38 ? 0.75 : 0.12);
      var wig = 0.10 * Math.sin(i * 2.7) + 0.07 * Math.sin(i * 5.3 + 1);
      pts.push(xx + "," + (py - ph * clamp(base + wig, 0.03, 0.95)));
    }
    S("polyline", { points: pts.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
    TX(g, px + pw / 2, py - ph + 22, "noisy or multi-band responses", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle" });

    panel(g, 570, 110, 350, 260, "The cost", C.red);
    bullets(g, 592, 165, [
      "All L taps free:",
      "F x L parameters (8k for F=80, L=100)",
      "",
      "Converges slowly:",
      "1800 epochs on LibriSpeech",
      "",
      "Filters hard to read:",
      "no clear band structure"
    ], C.sub, 14.5, 26);
    TX(g, 40, 420, "Hand-designed filter banks avoid this - but freeze the front-end choices humans made.", { "font-size": 16, fill: C.sub });
    TX(g, 40, 452, "SincNet: force filters to be band-pass, learn only where each band sits.", { "font-size": 16, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 3: SincNet layer ---------- */
  step("One learnable band-pass shape: g is a difference of two sinc functions with two cutoff frequencies.", "", function (g) {
    panel(g, 40, 110, 520, 300, "Learned band-pass response", C.teal);
    var px = 110, py = 350, pw = 410, ph = 190;
    S("line", { x1: px, y1: py, x2: px + pw, y2: py, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("line", { x1: px, y1: py, x2: px, y2: py - ph, stroke: C.dim, "stroke-width": 1.5 }, g);
    TX(g, px + pw / 2, py + 24, "frequency [Hz]  (0 - 4000)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var f1 = px + pw * 0.15, f2 = px + pw * 0.45, top = py - ph * 0.72;
    S("path", { d: "M " + px + " " + py + " L " + f1 + " " + py + " L " + f1 + " " + top + " L " + f2 + " " + top + " L " + f2 + " " + py + " L " + (px + pw) + " " + py, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    S("line", { x1: f1, y1: py, x2: f1, y2: top, stroke: C.teal, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
    S("line", { x1: f2, y1: py, x2: f2, y2: top, stroke: C.teal, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
    TX(g, f1 - 6, py + 40, "f1 (low cutoff)", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, f2 + 6, py + 40, "f2 (high cutoff)", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    TX(g, (f1 + f2) / 2, top - 10, "pass-band", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });

    panel(g, 590, 110, 330, 300, "How it is built", C.blue);
    bullets(g, 610, 162, [
      "g[n,f1,f2] =",
      "2f2 sinc(2\u03c0f2n) \u2212 2f1 sinc(2\u03c0f1n)",
      "(inverse Fourier of two rects)",
      "",
      "Learned via f1'=|f1|,",
      "f2'=f1+|f2\u2212f1|  (keeps f1'\u2264f2')",
      "",
      "Hamming window tapers ends;",
      "symmetric: no phase shift"
    ], C.sub, 14, 24);
    TX(g, 40, 448, "Cutoffs initialized at mel-scale bands; SGD optimizes them jointly with the whole network.", { "font-size": 15.5, "font-weight": 700, fill: C.orange });
  });  /* ---------- Scene 4: parameter economy ---------- */
  step("Two parameters per filter instead of L: longer, sharper filters cost nothing extra.", "", function (g) {
    panel(g, 40, 110, 880, 250, "First-layer parameters (paper's example: F=80, L=100)", C.orange);
    hb2(g, 300, 160, 380, 8000, 0, 8400, C.red, "CNN (F x L)", "8,000");
    hb2(g, 300, 205, 380, 160, 0, 8400, C.teal, "SincNet (2F)", "160");
    bullets(g, 300, 265, [
      "Double the filter length L: CNN goes 8k -> 16k, SincNet stays at 160.",
      "Evaluated model: 80 sinc filters of L=251 -> 20,080 taps vs 160 cutoffs.",
      "Few parameters also suit the few-sample regime (TIMIT: 462 speakers)."
    ], C.sub, 15, 30);
    TX(g, 40, 410, "Band-pass knowledge from DSP = an inductive bias: fewer things to learn,", { "font-size": 16, fill: C.sub });
    TX(g, 40, 440, "faster convergence, and filters a human can read.", { "font-size": 16, "font-weight": 700, fill: C.teal });
  });

  /* ---------- Scene 5: what the filters learn ---------- */
  step("Cumulative filter response (Fig. 3): peaks land on pitch, first and second formants.", "", function (g) {
    panel(g, 40, 110, 560, 310, "SincNet cumulative response", C.teal);
    var px = 110, py = 360, pw = 450, ph = 200;
    S("line", { x1: px, y1: py, x2: px + pw, y2: py, stroke: C.dim, "stroke-width": 1.5 }, g);
    S("line", { x1: px, y1: py, x2: px, y2: py - ph, stroke: C.dim, "stroke-width": 1.5 }, g);
    TX(g, px + pw / 2, py + 24, "frequency [Hz]", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    var marks = [183, 500, 1100];
    var curve = [];
    for (var i = 0; i <= 45; i++) {
      var f = 4000 * i / 45;
      var v = Math.exp(-f / 1600) * 0.9 + 0.08;
      for (var m = 0; m < marks.length; m++) {
        v += 0.16 * Math.exp(-Math.pow(f - marks[m], 2) / (2 * 60 * 60));
      }
      curve.push((px + pw * i / 45) + "," + (py - ph * clamp(v, 0, 1)));
    }
    S("polyline", { points: curve.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
    for (var m2 = 0; m2 < marks.length; m2++) {
      var mx = px + pw * marks[m2] / 4000;
      S("line", { x1: mx, y1: py, x2: mx, y2: py - ph * 0.55, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "3 4" }, g);
    }
    TX(g, px + 8, py - 10, "0", { "font-size": 12, fill: C.dim });
    TX(g, px + pw - 34, py - 10, "4000", { "font-size": 12, fill: C.dim });
    TX(g, px, py + 46, "dashed: pitch 133/234 Hz | 1st formant ~500 Hz | 2nd /a/ ~1100 Hz", { "font-size": 12.5, fill: C.sub });

    panel(g, 630, 110, 290, 310, "Paper's reading", C.blue);
    bullets(g, 650, 162, [
      "Average pitch: 133 Hz (male),",
      "234 Hz (female)",
      "",
      "1st formants ~500 Hz on",
      "English vowels",
      "",
      "2nd formants 900-1400 Hz",
      "(/a/ ~1100 Hz)",
      "",
      "CNN: no such peaks (Fig. 3)"
    ], C.sub, 14, 24);
    TX(g, 40, 458, "The network rediscovered, from data, the filter bank speech science already knew.", { "font-size": 16, "font-weight": 700, fill: C.orange });
  });

  /* ---------- Scene 6: headline results ---------- */
  step("Speaker identification and verification: SincNet wins every head-to-head in the tables.", "", function (g) {
    panel(g, 40, 110, 560, 270, "TIMIT CER % (462 speakers, Table 1)", C.teal);
    hb2(g, 280, 160, 260, 0.85, 0, 1.8, C.teal, "SincNet", "0.85");
    hb2(g, 280, 200, 260, 0.86, 0, 1.8, C.dim, "CNN-FBANK", "0.86");
    hb2(g, 280, 240, 260, 0.99, 0, 1.8, C.dim, "DNN-MFCC", "0.99");
    hb2(g, 280, 280, 260, 1.65, 0, 1.8, C.red, "CNN-Raw", "1.65");
    TX(g, 280, 350, "gap to raw CNN largest with few speakers", { "font-size": 13.5, fill: C.sub });

    panel(g, 630, 110, 290, 270, "Also better (Tables 1-2)", C.blue);
    bullets(g, 650, 162, [
      "LibriSpeech CER: 0.96 vs 1.00",
      "(CNN-Raw; MFCC 2.02)",
      "converged 1200 vs 1800 epochs",
      "",
      "Verification EER (DNN-class):",
      "0.32 vs 0.36 CNN-Raw",
      "(d-vector: 0.51 vs 0.58)",
      "",
      "FER 33.0% vs 37.7% (Fig. 4)"
    ], C.sub, 14, 24);
    TX(g, 40, 425, "One constrained layer: best CER on both corpora, best EER in both", { "font-size": 16, "font-weight": 700, fill: C.teal });
    TX(g, 40, 455, "verification modes, faster convergence, 160 first-layer parameters.", { "font-size": 16, "font-weight": 700, fill: C.teal });
  });  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["Hand-crafted front-ends vs raw waveform", "The problem: free-tap first layers", "SincNet: band-pass filters from two numbers", "2F vs F·L parameters", "Learned filters hear pitch and formants", "Better and faster on both tasks"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  SincNet (Ravanelli & Bengio; SLT 2018)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();