/* Adieu features? (ICASSP 2016) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/adieu-icassp2016.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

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
  function box(g, x, y, w, h, str, color, fs) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: "none", stroke: color || C.line, "stroke-width": 1.8 }, g);
    TX(g, x + w / 2, y + h / 2 + 5, str, { "font-size": fs || 14, fill: color || C.ink, "text-anchor": "middle" });
  }
  function wave(g, x, y, w, h, color, seed, sw) {
    var pts = [], i, n = 90;
    for (i = 0; i <= n; i++) {
      var u = i / n;
      var v = Math.sin(u * 19 + seed) * 0.55 + Math.sin(u * 47 + seed * 2) * 0.3 + Math.sin(u * 7 + seed) * 0.35;
      var burst = (u > 0.55 && u < 0.75) ? 1.6 : 0.75;
      pts.push((x + u * w).toFixed(1) + "," + (y - v * h * 0.5 * burst).toFixed(1));
    }
    return S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": sw || 1.6 }, g);
  }

  /* ---------- scene 1: two pipelines ---------- */
  step("For a decade, speech emotion recognition meant hand-crafted descriptors first: eGeMAPS or ComParE functionals computed from the signal, then a regressor on top. This paper deletes the descriptor stage. The raw 16 kHz waveform goes straight into a convolutional recurrent network, and every filter in the front end is learned from the emotion task itself.",
    "Delete the feature stage: waveform in, emotion out",
    function (g) {
      var gt = S("g", { opacity: 0 }, g);
      panel(gt, 40, 112, 880, 112, "Traditional pipeline", C.dim);
      box(gt, 70, 150, 150, 44, "raw waveform", C.dim, 13);
      arrow(gt, 224, 172, 258, 172, C.dim);
      box(gt, 262, 150, 210, 44, "eGeMAPS / ComParE", C.dim, 13);
      arrow(gt, 476, 172, 510, 172, C.dim);
      box(gt, 514, 150, 160, 44, "SVR / BLSTM", C.dim, 13);
      arrow(gt, 678, 172, 712, 172, C.dim);
      box(gt, 716, 150, 140, 44, "arousal/valence", C.dim, 13);
      TX(gt, 70, 214, "features fixed by decades of auditory research, never checked against the emotion task", { "font-size": 12.5, fill: C.dim });

      var ge = S("g", { opacity: 0 }, g);
      panel(ge, 40, 248, 880, 128, "End-to-end (this paper)", C.teal);
      box(ge, 70, 288, 150, 44, "raw waveform", C.teal, 13);
      arrow(ge, 224, 310, 258, 310, C.teal);
      box(ge, 262, 288, 190, 44, "1-D CNN front-end", C.teal, 13);
      arrow(ge, 456, 310, 490, 310, C.purple);
      box(ge, 494, 288, 160, 44, "2 x BLSTM 128", C.purple, 13);
      arrow(ge, 658, 310, 692, 310, C.red);
      box(ge, 696, 288, 160, 44, "arousal / valence", C.red, 13);
      TX(ge, 70, 358, "filters learned from the task; about 1.5M parameters, dropout 0.5 outside the recurrences", { "font-size": 12.5, fill: C.sub });

      var gv = S("g", { opacity: 0 }, g);
      TX(gv, 40, 424, "RECOLA test CCC on arousal: raw signal 0.686 vs 0.382 for the best feature baseline", { "font-size": 15, fill: C.ink });
      TX(gv, 40, 450, "and training on the concordance loss beats MSE training for every model", { "font-size": 14, fill: C.sub });
      TX(gv, 40, 474, "46 French speakers, 5 minutes each, continuous arousal and valence annotations", { "font-size": 13, fill: C.dim });

      return function (t) {
        gt.setAttribute("opacity", ease(t / 0.25));
        ge.setAttribute("opacity", ease((t - 0.3) / 0.3));
        gv.setAttribute("opacity", ease((t - 0.65) / 0.3));
      };
    });

  /* ---------- scene 2: the topology ---------- */
  step("The network is five learned stages. A 6 s clip at 16 kHz is 96000 samples; 40 finite-impulse-response kernels with 5 ms windows convolve it (Equation 1), a half-wave rectifier mimics the cochlea, and temporal max-pooling by 2 drops the rate to 8 kHz. A second convolution with 500 ms kernels reads long-term prosody, channel max-pooling by 20 compresses it, and two bidirectional LSTMs of 128 cells turn 150 frames of 40 ms into arousal and valence.",
    "Five learned stages stand between the samples and the score",
    function (g) {
      wave(g, 40, 190, 190, 26, C.dim, 1.3, 1.4);
      TX(g, 240, 195, "6 s @ 16 kHz", { "font-size": 12, fill: C.dim });
      box(g, 40, 116, 190, 56, "raw 96000 samples", C.dim, 13);
      arrow(g, 234, 144, 262, 144, C.teal);
      box(g, 266, 116, 160, 56, "conv 40 x 5 ms", C.teal, 13);
      arrow(g, 430, 144, 458, 144, C.blue);
      box(g, 462, 116, 170, 56, "rectify + pool 2", C.blue, 13);
      arrow(g, 636, 144, 664, 144, C.teal);
      box(g, 668, 116, 170, 56, "conv 40 x 500 ms", C.teal, 13);
      TX(g, 462, 190, "half-wave rectifier; rate 16 kHz to 8 kHz", { "font-size": 12, fill: C.dim });

      arrow(g, 753, 176, 753, 216, C.blue);
      box(g, 668, 220, 170, 56, "max-pool chan 20", C.blue, 13);
      arrow(g, 664, 248, 636, 248, C.orange);
      box(g, 452, 220, 178, 56, "150 frames x 40 ms", C.orange, 13);
      arrow(g, 448, 248, 420, 248, C.purple);
      box(g, 240, 220, 176, 56, "2 x BLSTM 128", C.purple, 13);
      arrow(g, 236, 248, 208, 248, C.red);
      box(g, 60, 220, 144, 56, "arousal/valence", C.red, 13);

      var gp = S("g", { opacity: 0 }, g);
      panel(gp, 40, 316, 880, 96, "Equation 1: the front end IS a convolution", C.teal);
      TX(gp, 70, 372, "(f * h)(t) = sum over k of f(t) * h(t - k)", { "font-size": 21, fill: C.orange, "font-family": "monospace" });
      TX(gp, 640, 372, "f = learned kernel, h = waveform", { "font-size": 13, fill: C.sub });
      TX(gp, 70, 398, "no filterbank, no descriptors: the kernels are the features", { "font-size": 12.5, fill: C.dim });

      var gn = S("g", { opacity: 0 }, g);
      TX(gn, 40, 448, "Every arrow above is learned jointly by backpropagation - one objective, one model", { "font-size": 14, fill: C.sub });

      return function (t) {
        gp.setAttribute("opacity", ease((t - 0.55) / 0.3));
        gn.setAttribute("opacity", ease((t - 0.8) / 0.2));
      };
    });

  /* ---------- scene 3: the loss ---------- */
  step("Earlier systems minimized MSE while being scored with the concordance correlation coefficient, so gradients never touched the metric. This paper trains on Lc = 1 - rho_c directly. The CCC rewards matched mean, variance and covariance between prediction and annotation, and its gradient couples statistics over the whole batch.",
    "Train on the score: Lc = 1 - rho_c",
    function (g) {
      var gl = S("g", { opacity: 0 }, g);
      panel(gl, 40, 112, 430, 250, "One unseen recording, 5 minutes", C.sub);
      S("line", { x1: 70, y1: 300, x2: 440, y2: 300, stroke: C.line }, gl);
      S("line", { x1: 70, y1: 160, x2: 70, y2: 300, stroke: C.line }, gl);
      var pg = [], pp = [], i, n = 120;
      for (i = 0; i <= n; i++) {
        var u = i / n;
        var gy = 238 - 42 * (Math.sin(u * 12.6) * 0.6 + Math.sin(u * 31) * 0.25 + Math.sin(u * 3.5) * 0.4);
        var py = 238 - 40 * (Math.sin(u * 12.6 + 0.35) * 0.55 + Math.sin(u * 31 + 0.5) * 0.2 + Math.sin(u * 3.5) * 0.42);
        pg.push((70 + u * 370).toFixed(1) + "," + gy.toFixed(1));
        pp.push((70 + u * 370).toFixed(1) + "," + py.toFixed(1));
      }
      S("polyline", { points: pg.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2 }, gl);
      S("polyline", { points: pp.join(" "), fill: "none", stroke: C.red, "stroke-width": 2, opacity: 0.9 }, gl);
      TX(gl, 80, 164, "gold-standard annotation", { "font-size": 12.5, fill: C.blue });
      TX(gl, 250, 164, "network prediction", { "font-size": 12.5, fill: C.red });
      TX(gl, 70, 330, "0:00", { "font-size": 11, fill: C.dim });
      TX(gl, 410, 330, "5:00", { "font-size": 11, fill: C.dim });

      var gr = S("g", { opacity: 0 }, g);
      panel(gr, 490, 112, 430, 250, "Objective (Eq. 2)", C.orange);
      TX(gr, 515, 170, "Lc = 1 - rho_c", { "font-size": 26, "font-weight": 700, fill: C.orange, "font-family": "monospace" });
      TX(gr, 515, 210, "rho_c = 2*s_xy^2 /", { "font-size": 16, fill: C.ink, "font-family": "monospace" });
      TX(gr, 515, 234, "        (s_x^2 + s_y^2 + (m_x - m_y)^2)", { "font-size": 16, fill: C.ink, "font-family": "monospace" });
      TX(gr, 515, 272, "MSE trains distance; CCC trains agreement -", { "font-size": 13, fill: C.sub });
      TX(gr, 515, 292, "the exact quantity AVEC scores. Equation 3 gives", { "font-size": 13, fill: C.sub });
      TX(gr, 515, 312, "its element-wise gradient for backpropagation.", { "font-size": 13, fill: C.sub });

      var gb = S("g", { opacity: 0 }, g);
      TX(gb, 40, 408, "Result: the CCC objective improves arousal CCC for every model - 0.686 vs 0.684 proposed, 0.316 vs 0.300 BLSTM+eGeMAPS", { "font-size": 14, fill: C.ink });
      TX(gb, 40, 434, "Valence stays harder for everyone: 0.261 best, against 0.686 on arousal", { "font-size": 13.5, fill: C.sub });
      TX(gb, 40, 458, "Predictions still pass the AVEC post-processing chain: median filter, centre, scale, time-shift", { "font-size": 13, fill: C.dim });

      return function (t) {
        gl.setAttribute("opacity", ease(t / 0.25));
        gr.setAttribute("opacity", ease((t - 0.25) / 0.3));
        gb.setAttribute("opacity", ease((t - 0.6) / 0.3));
      };
    });
  /* ---------- scene 4: the numbers ---------- */
  step("Table 1, arousal on the RECOLA test set, in CCC. The raw-signal model reaches 0.684 under MSE and 0.686 under the concordance loss. The best hand-crafted pipeline - BLSTM on ComParE features - tops out at 0.382, and BLSTM trained with MSE on ComParE collapses to 0.132. Valence tells the same story at a lower level for everyone.",
    "Arousal test CCC: learned front end wins by 1.8x",
    function (g) {
      TX(g, 40, 118, "RECOLA test CCC, arousal (Table 1)", { "font-size": 18, "font-weight": 700, fill: C.ink });
      var rows = [
        ["Proposed, CCC loss", 0.686, C.teal],
        ["Proposed, MSE loss", 0.684, C.teal],
        ["BLSTM + ComParE", 0.382, C.blue],
        ["SVR + ComParE", 0.366, C.blue],
        ["SVR + eGeMAPS", 0.318, C.dim],
        ["BLSTM + eGeMAPS", 0.316, C.dim],
        ["BLSTM + ComParE, MSE", 0.132, C.dim]
      ];
      var x0 = 300, maxW = 430, maxV = 0.8, base = 140, rh = 40;
      var bars = S("g", {}, g);
      rows.forEach(function (r, i) {
        var y = base + i * rh;
        TX(bars, x0 - 14, y + 16, r[0], { "font-size": 14, fill: C.sub, "text-anchor": "end" });
        var w = r[1] / maxV * maxW;
        S("rect", { x: x0, y: y, width: w, height: 24, rx: 5, fill: r[2] }, bars);
        TX(bars, x0 + w + 10, y + 17, r[1].toFixed(3), { "font-size": 14, fill: r[2], "font-weight": 700 });
      });
      var gn = S("g", { opacity: 0 }, g);
      TX(gn, 40, 452, "0.686 versus 0.382: the learned front end nearly doubles agreement on arousal", { "font-size": 14.5, fill: C.ink });
      TX(gn, 40, 476, "Development-set values in brackets in the paper: 0.741 for the proposed model", { "font-size": 13, fill: C.dim });
      return function (t) {
        gn.setAttribute("opacity", ease((t - 0.6) / 0.3));
      };
    });

  /* ---------- scene 5: interpretable cells ---------- */
  step("Opening the black box: on a recording the network never saw, some LSTM gate activations behave like textbook prosodic features. One cell tracks the range of RMS energy (rho 0.81), another loudness (0.73), a third the mean fundamental frequency (0.72) - the very cues decades of auditory research said convey arousal.",
    "Learned cells rediscover the prosody literature",
    function (g) {
      TX(g, 40, 116, "cell activations (red) vs prosodic feature (blue), unseen recording", { "font-size": 14, fill: C.sub });
      S("rect", { x: 700, y: 104, width: 14, height: 4, fill: C.red }, g);
      TX(g, 720, 112, "activation", { "font-size": 12, fill: C.dim });
      S("rect", { x: 810, y: 104, width: 14, height: 4, fill: C.blue }, g);
      TX(g, 830, 112, "prosody", { "font-size": 12, fill: C.dim });
      var labels = [["RMS-energy range", 0.81, 2.1], ["Loudness", 0.73, 4.2], ["Mean F0", 0.72, 6.3]];
      labels.forEach(function (L, i) {
        var yc = 170 + i * 92;
        TX(g, 40, yc + 5, L[0], { "font-size": 15, fill: C.ink });
        wave(g, 250, yc, 420, 56, C.blue, L[2], 1.6);
        wave(g, 250, yc, 420, 50, C.red, L[2] + 0.4, 1.6);
        TX(g, 700, yc + 6, "rho = " + L[1].toFixed(2), { "font-size": 16, fill: C.orange, "font-weight": 700 });
        S("line", { x1: 250, y1: yc + 34, x2: 670, y2: yc + 34, stroke: C.line }, g);
      });
      var gn = S("g", { opacity: 0 }, g);
      TX(gn, 40, 452, "The model does not forget the literature - it rediscovers loudness, energy range and pitch on its own", { "font-size": 14.5, fill: C.ink });
      TX(gn, 40, 476, "Fig. 2 of the paper: three gate activations over five minutes of speech", { "font-size": 13, fill: C.dim });
      return function (t) {
        gn.setAttribute("opacity", ease((t - 0.6) / 0.3));
      };
    });

  /* ---------- scene 6: headline ---------- */
  step("End-to-end speech emotion recognition works. A convolutional front end learns its own filterbanks from raw samples, a concordance loss aligns training with scoring, and interpretable cells show what was learned. On RECOLA the raw-signal model scores 0.686 CCC on arousal against 0.382 for the best engineered-feature pipeline.",
    "Features adieu: 0.686 CCC from raw samples",
    function (g) {
      var gp = S("g", {}, g);
      panel(gp, 40, 112, 880, 250, "Why this paper mattered", C.teal);
      TX(gp, 70, 170, "1.  Raw waveform in, arousal and valence out - no descriptors", { "font-size": 16, fill: C.ink });
      TX(gp, 70, 206, "2.  Learned 1-D convolutions replace the hand-engineered front end", { "font-size": 16, fill: C.ink });
      TX(gp, 70, 242, "3.  Training on Lc = 1 - rho_c beats MSE for every model", { "font-size": 16, fill: C.ink });
      TX(gp, 70, 278, "4.  Gate activations track loudness, RMS-energy range and mean F0", { "font-size": 16, fill: C.ink });
      TX(gp, 70, 314, "5.  940 citations: the reference point for end-to-end speech emotion recognition", { "font-size": 16, fill: C.sub });

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "arousal CCC, raw signal" },
        { x: 480, c: C.blue, label: "samples per 6 s clip" },
        { x: 760, c: C.orange, label: "parameters, dropout 0.5" }
      ]);
      return function (t) {
        var e = ease(t);
        ctr.set([
          lerp(0.382, 0.686, e).toFixed(3),
          (96000 * e).toFixed(0),
          lerp(0, 1.5, e).toFixed(1) + "M"
        ]);
      };
    });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var header = TX(svg, 40, 54, "Adieu features? Emotion from the waveform", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subtitle = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var controls = document.createElement("div");
    controls.setAttribute("style", "display:flex;gap:10px;align-items:center;margin-top:10px;font-family:inherit;");
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.setAttribute("style", "background:#141b23;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font-size:14px;");
      controls.appendChild(b);
      return b;
    }
    var bPrev = btn("Prev"), bPlay = btn("Pause"), bNext = btn("Next");
    var capTx = document.createElement("div");
    capTx.setAttribute("style", "flex:1;color:#9aa8b6;font-size:14px;");
    var indTx = document.createElement("div");
    indTx.setAttribute("style", "color:#66737f;font-size:13px;min-width:90px;text-align:right;");
    controls.appendChild(capTx); controls.appendChild(indTx);
    el.appendChild(controls);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function render(ts) {
      var st = STEPS[cur];
      header.textContent = headerText;
      subtitle.textContent = st.footer;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Adieu features (Trigeorgis, Ringeval, Brueckner, Marchi, Nicolaou, Schuller & Zafeiriou, ICASSP 2016)";
      capTx.textContent = st.caption;
      indTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      if (cleanup) { cleanup(); cleanup = null; }
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      var r = st.build(sceneG) || null;
      cleanup = r;
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (r) r(t);
      if (!reduced && !urlStep) {
        if (t >= 1 && playing) {
          if (ts - t0 > DUR + HOLD) { go((cur + 1) % STEPS.length); return; }
        }
        requestAnimationFrame(render);
      }
    }
    var headerText = header.textContent;
    function go(i) { cur = i; t0 = null; requestAnimationFrame(render); }
    bPrev.onclick = function () { go((cur + STEPS.length - 1) % STEPS.length); };
    bNext.onclick = function () { go((cur + 1) % STEPS.length); };
    bPlay.onclick = function () {
      playing = !playing;
      urlStep = false;
      bPlay.textContent = playing ? "Pause" : "Play";
      if (playing) { t0 = null; requestAnimationFrame(render); }
    };
    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; }
    requestAnimationFrame(render);
    if (reduced || urlStep) bPlay.textContent = "Play";
  }

  window.PaperAnim = { mount: mount };
})();