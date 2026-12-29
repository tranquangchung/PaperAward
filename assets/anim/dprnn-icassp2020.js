/* SenseVoice / FunAudioLLM (An et al.; Alibaba, arXiv 2024; arXiv 2407.04051) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/sensevoice-arxiv2024.js"></script>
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
  }/* DPRNN scenes 1-3 */

/* ---- Scene 1: the long-sequence problem ---- */
step("Time-domain separators ingest sample-rate sequences. CNNs only see a window; a plain RNN over all L steps will not optimize. DPRNN needs global context at sublinear cost.", "", function (g) {
  panel(g, 40, 110, 430, 190, "Why the obvious fixes fail", C.red);
  bullets(g, 62, 168, [
    "1-D CNN separators (TCN, TasNet):",
    "   fixed receptive field = local only",
    "Plain RNNs over all L steps:",
    "   optimization difficulties",
    "Hierarchical RNNs: more complexity",
  ], C.sub, 14, 28);
  panel(g, 500, 110, 420, 190, "What separation needs", C.teal);
  bullets(g, 522, 168, [
    "utterance-level global context",
    "a simple, stackable structure",
    "cost sublinear in L",
    "sample-level time-domain modeling",
  ], C.sub, 14, 28);
  panel(g, 40, 330, 880, 140, "The bottleneck");
  S("rect", { x: 70, y: 384, width: 820, height: 30, rx: 6, fill: C.panel, stroke: C.line }, g);
  S("rect", { x: 70, y: 378, width: 96, height: 42, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
  TX(g, 178, 404, "mixture sequence, length L", { "font-size": 14, fill: C.sub });
  TX(g, 70, 448, "CNNs cover only the highlighted window; an RNN over all L steps is hard to optimize.", { "font-size": 14, fill: C.sub });
});

/* ---- Scene 2: segmentation ---- */
step("Segmentation chops the sequence into S overlapping chunks of length K (50% overlap, hop P = K/2) and stacks them into a 3-D tensor. Edges are padded so every sample is covered.", "", function (g) {
  S("rect", { x: 60, y: 140, width: 380, height: 34, rx: 6, fill: C.panel, stroke: C.line }, g);
  TX(g, 76, 162, "sequential input (length L)", { "font-size": 14, fill: C.sub });
  arrow(g, 250, 182, 250, 216, C.dim);
  for (var i = 0; i < 4; i++) {
    S("rect", { x: 60 + i * 92, y: 226, width: 150, height: 34, rx: 6, fill: C.panel, stroke: C.orange, "stroke-width": 2 }, g);
  }
  TX(g, 60, 288, "chunk length K", { "font-size": 13, fill: C.orange });
  TX(g, 200, 288, "hop P = K/2  (50% overlap)", { "font-size": 13, fill: C.orange });
  arrow(g, 452, 243, 556, 243, C.dim);
  for (var j = 5; j >= 0; j--) {
    S("rect", { x: 600 + j * 14, y: 186 - j * 10, width: 200, height: 70, rx: 6, fill: j === 0 ? "#101c1a" : C.panel, stroke: j === 0 ? C.teal : C.line }, g);
  }
  TX(g, 640, 228, "N x K x S", { "font-size": 16, "font-weight": 700, fill: C.ink });
  TX(g, 600, 300, "S = ceil(2L/K) + 1 chunks stacked", { "font-size": 13, fill: C.sub });
  S("rect", { x: 40, y: 380, width: 880, height: 90, rx: 12, fill: C.panel, stroke: C.line }, g);
  bullets(g, 62, 424, [
    "first and last samples padded so every sample falls in some chunk",
    "chunks concatenated along a new chunk dimension -> one 3-D tensor",
  ], C.sub, 14, 26);
});

/* ---- Scene 3: one block, two paths ---- */
step("Each DPRNN block runs a bi-directional RNN inside every chunk (in parallel), then an RNN across chunks for global context; FC + LayerNorm after each, residual in between. Six blocks stack.", "", function (g) {
  panel(g, 40, 110, 430, 260, "Intra-chunk: local", C.teal);
  for (var i = 0; i < 3; i++) {
    var x = 70 + i * 120;
    S("rect", { x: x, y: 166, width: 104, height: 26, rx: 5, fill: C.panel, stroke: C.teal }, g);
    arrow(g, x + 8, 179, x + 96, 179, C.teal);
    arrow(g, x + 96, 179, x + 8, 179, C.dim);
  }
  bullets(g, 62, 236, [
    "bi-directional RNN inside each chunk",
    "all S chunks processed in parallel",
    "then FC + LayerNorm (H -> N channels)",
  ], C.sub, 14, 28);
  panel(g, 500, 110, 420, 260, "Inter-chunk: global", C.purple);
  for (var k = 0; k < 5; k++) {
    S("rect", { x: 540 + k * 66, y: 160, width: 42, height: 110, rx: 5, fill: C.panel, stroke: C.purple }, g);
  }
  arrow(g, 561, 148, 561, 282, C.purple);
  bullets(g, 522, 306, [
    "RNN across chunks: global dependency",
    "residual + FC + LayerNorm on top",
  ], C.sub, 14, 28);
  S("rect", { x: 40, y: 400, width: 880, height: 70, rx: 12, fill: C.panel, stroke: C.line }, g);
  TX(g, 480, 442, "x 6 blocks stacked,  then overlap-add reconstructs the output sequence Q", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
});/* DPRNN scenes 4-6 */

/* ---- Scene 4: the square-root trick ---- */
step("Per block the two RNNs see K + S steps in total. At 50% overlap S = ceil(2L/K) + 1, so minimizing K + S picks K ~ sqrt(2L): each RNN's input grows as O(sqrt(L)) instead of O(L).", "", function (g) {
  panel(g, 40, 110, 430, 270, "The argument", C.teal);
  bullets(g, 62, 170, [
    "per-block RNN input: K + S",
    "S = ceil(2L/K) + 1   (50% hop)",
    "minimize K + S  ->  K ~ sqrt(2L)",
    "then S ~ sqrt(2L) ~ K",
    "each RNN: O(sqrt(L)), not O(L)",
  ], C.sub, 14, 32);
  panel(g, 500, 110, 420, 270, "Growth (schematic)");
  var pts = [];
  for (var t = 0; t <= 1.001; t += 0.1) {
    pts.push((560 + 300 * t).toFixed(1) + "," + (340 - 140 * Math.sqrt(t)).toFixed(1));
  }
  S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
  S("line", { x1: 560, y1: 340, x2: 860, y2: 160, stroke: C.red, "stroke-width": 3, "stroke-dasharray": "6 5" }, g);
  TX(g, 852, 150, "O(L)", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "end" });
  TX(g, 596, 246, "O(sqrt L)", { "font-size": 14, "font-weight": 700, fill: C.teal });
  S("line", { x1: 560, y1: 340, x2: 860, y2: 340, stroke: C.line }, g);
  S("line", { x1: 560, y1: 340, x2: 560, y2: 150, stroke: C.line }, g);
  TX(g, 560, 362, "utterance length L", { "font-size": 12, fill: C.dim });
  S("rect", { x: 40, y: 410, width: 880, height: 62, rx: 12, fill: C.panel, stroke: C.line }, g);
  TX(g, 62, 438, "toy: a 4x longer utterance needs only ~2x longer per-RNN input", { "font-size": 14, fill: C.sub });
  TX(g, 62, 460, "schematic growth rates, not measured values", { "font-size": 12, fill: C.dim });
});

/* ---- Scene 5: noisy reverberant (Table 3) ---- */
step("Under 16 kHz noise and reverberation (window 32 samples = 2 ms, chunk 100 frames) DPRNN still wins: WER on both separated speakers drops from 28.7% to 25.9%; noise-free reverberant speech scores 9.1%.", "", function (g) {
  TX(g, 430, 150, "WER on separated speakers (%)", { "font-size": 15, "font-weight": 700, fill: C.ink });
  hb2(g, 430, 176, 380, 28.7, 0, 32, C.red, "TCN-TasNet", "28.7");
  hb2(g, 430, 232, 380, 25.9, 0, 32, C.orange, "DPRNN-TasNet", "25.9");
  hb2(g, 430, 288, 380, 9.1, 0, 32, C.teal, "noise-free reverb", "9.1");
  panel(g, 40, 360, 880, 112, "Setting (Table 3)");
  bullets(g, 62, 412, [
    "16 kHz mixtures; window 32 samples (2 ms); chunk 100 frames",
    "SI-SNRi: 7.6 dB (TCN, 5.1M) vs 8.4 dB (DPRNN, 2.6M)",
    "WER measured on both separated speakers with a hybrid recognizer",
  ], C.sub, 13, 22);
});

/* ---- Scene 6: WSJ0-2mix headline (Table 2) ---- */
step("On WSJ0-2mix, DPRNN-TasNet reaches 18.8 dB SI-SNRi / 19.0 dB SDRi with 2.6M parameters - a new record with a 20-times-smaller model than the previous best system.", "", function (g) {
  TX(g, 430, 144, "SI-SNRi on WSJ0-2mix (dB, Table 2)", { "font-size": 15, "font-weight": 700, fill: C.ink });
  hb2(g, 430, 168, 380, 15.3, 8, 20, C.blue, "Conv-TasNet-gLN", "15.3");
  hb2(g, 430, 220, 380, 15.3, 8, 20, C.blue, "Sign Prediction Net", "15.3");
  hb2(g, 430, 272, 380, 17.7, 8, 20, C.purple, "Deep CASA", "17.7");
  hb2(g, 430, 324, 380, 18.8, 8, 20, C.teal, "DPRNN-TasNet", "18.8");
  panel(g, 40, 372, 880, 108, "Record, small model");
  bullets(g, 62, 424, [
    "18.8 dB SI-SNRi / 19.0 dB SDRi with 2.6M parameters",
    "20x smaller than previous best system (FurcaNeXt, 51.4M)",
    "abstract: 0.7 dB (4.6%) rel. SI-SNR gain, 49% smaller model",
  ], C.sub, 13, 22);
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
      headTx.textContent = ["The long-sequence problem", "Segment: chunks, not frames", "One block, two paths", "The square-root trick", "Noisy, reverberant, still better", "WSJ0-2mix: new record"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  DPRNN (Luo, Chen, Yoshioka; ICASSP 2020)";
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