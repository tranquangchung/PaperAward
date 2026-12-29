/* assets/anim/crn-interspeech2018.js - animated explainer for
   Convolutional Recurrent Network for Time-Scale Modification of
   Speech Spectra (Interspeech 2018, Tan & Wang). Shared engine lineage.
 * Usage: <script src="assets/anim/crn-interspeech2018.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* local helpers for this paper's scenes */
  function strip(g, x, y, w, h, col) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 3, fill: col }, g);
  }
  function spec(g, x, y, w, h) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 4, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
    var rows = 8, cols = 4, i, j;
    var colsC = ["#f4587a", "#f5a623", "#2dd4a7", "#5aa7f0"];
    for (i = 0; i < rows; i++) for (j = 0; j < cols; j++) {
      S("rect", {
        x: x + 4 + j * ((w - 8) / cols), y: y + 4 + i * ((h - 8) / rows),
        width: (w - 8) / cols - 1.5, height: (h - 8) / rows - 1.5,
        fill: colsC[(i * 3 + j) % 4], opacity: 0.25 + 0.6 * (((i * 5 + j * 3) % 7) / 7)
      }, g);
    }
  }
  function hbar(g, x, y, w, h, col) {
    return S("rect", { x: x, y: y, width: Math.max(2, w), height: h, rx: 4, fill: col }, g);
  }

  /* ================= scene 1 — causal convolution window ================= */
  step(
    "Every convolution is causal: a 2x3 kernel (2 frames of time, 3 bins of frequency) with zero past padding. The output at frame t reads only frames t-1 and t - the dashed gray arrows to future frames are simply never taken, so no buffering of future audio is needed.",
    "Causal kernel 2x3: output at t sees t-1 and t only",
    function (g) {
      var i, xi;
      for (i = 0; i < 12; i++) {
        xi = 140 + i * 62;
        dot(g, xi, 310, 9, i < 6 ? C.gray : (i === 6 ? C.blue : (i === 7 ? C.teal : C.dim)));
      }
      S("rect", { x: 500, y: 284, width: 86, height: 40, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "6 4" }, g);
      TX(g, 543, 362, "2-frame causal window", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
      dot(g, 574, 170, 11, C.orange);
      TX(g, 596, 176, "output at t", { "font-size": 14, fill: C.orange });
      arrow(g, 512, 298, 566, 184, C.teal);
      arrow(g, 574, 298, 574, 184, C.teal);
      arrow(g, 636, 298, 582, 184, C.dim, "5 4");
      arrow(g, 698, 298, 588, 184, C.dim, "5 4");
      TX(g, 700, 150, "future frames: never read", { "font-size": 13, fill: C.dim });
      TX(g, 512, 342, "t-1", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      TX(g, 574, 342, "t", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      TX(g, 636, 342, "t+1", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g, 698, 342, "t+2", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      arrow(g, 120, 378, 840, 378, C.line);
      TX(g, 852, 383, "time", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "causal kernel (t x f)" },
        { x: 480, c: C.red, label: "future frames read" },
        { x: 760, c: C.orange, label: "objectionable delay" }
      ]);
      ctr.set(["2x3", "0", "10 ms"]);
    }
  );

  /* ================= scene 2 — causal encoder compresses frequency ================= */
  step(
    "The encoder is five causal convolutions with batch norm and ELU. Kernel counts grow 16, 32, 64, 128, 256 while a stride of (1, 2) halves the frequency axis each layer - 161 bins become 80, 39, 19, 9, 4 - and the time axis is never subsampled.",
    "Five conv layers: frequency 161 -> 4, channels 16 -> 256, time kept",
    function (g) {
      var ws = [90, 46, 27, 15, 9, 5];
      var chs = ["input 161f", "16ch 80f", "32ch 39f", "64ch 19f", "128ch 9f", "256ch 4f"];
      var cols = ["#5aa7f0", "#6f8df2", "#8489f0", "#9985ee", "#ad81ec", "#c17cea"];
      var xs = [110, 230, 340, 440, 530, 610], i;
      for (i = 0; i < 6; i++) strip(g, xs[i], 150, ws[i], 150, cols[i]);
      for (i = 0; i < 6; i++) TX(g, xs[i] + ws[i] / 2, 322, chs[i], { "font-size": 11, "text-anchor": "middle", fill: C.sub });
      for (i = 0; i < 5; i++) arrow(g, xs[i] + ws[i] + 4, 225, xs[i + 1] - 6, 225, C.sub);
      TX(g, 380, 122, "stride (1, 2): frequency halves, time kept", { "font-size": 15, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
      TX(g, 380, 352, "Conv + BN + ELU, causal 2x3 kernels, zero past padding", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "freq bins in -> out" },
        { x: 500, c: C.purple, label: "channels at bottleneck" },
        { x: 760, c: C.teal, label: "conv layers" }
      ]);
      ctr.set(["161->4", "256", "5"]);
    }
  );

  /* ================= scene 3 — LSTM latent bottleneck ================= */
  step(
    "The encoder output is reshaped to T vectors of 1024 features and passed through two stacked LSTM layers. The memory cell carries information across frames - speaker identity lives here - and because an LSTM only consumes past states, causality survives the recurrence.",
    "Flatten to T x 1024, then two causal LSTM-1024 layers",
    function (g) {
      var i;
      for (i = 0; i < 11; i++) strip(g, 140 + i * 64, 292, 42, 26, "#274238");
      TX(g, 480, 344, "reshape: T x 1024 latent vectors", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      S("rect", { x: 280, y: 170, width: 170, height: 64, rx: 8, fill: "#1a222c", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 365, 208, "LSTM 1024", { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      S("rect", { x: 520, y: 170, width: 170, height: 64, rx: 8, fill: "#1a222c", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 605, 208, "LSTM 1024", { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
      arrow(g, 200, 288, 300, 240, C.sub);
      arrow(g, 452, 202, 516, 202, C.sub);
      arrow(g, 692, 202, 800, 202, C.sub);
      TX(g, 812, 207, "to decoder", { "font-size": 13, fill: C.sub });
      S("line", { x1: 292, y1: 182, x2: 678, y2: 182, stroke: C.purple, "stroke-width": 2 }, g);
      for (i = 0; i < 7; i++) dot(g, 300 + i * 62, 182, 3.5, C.purple);
      TX(g, 480, 158, "memory cell c_t", { "font-size": 13, "text-anchor": "middle", fill: C.purple });
      TX(g, 480, 262, "c_t = f_t (x) c_{t-1} + i_t (x) g_t ,   h_t = o_t (x) tanh(c_t)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "latent features" },
        { x: 500, c: C.purple, label: "LSTM layers" },
        { x: 760, c: C.blue, label: "sampling rate" }
      ]);
      ctr.set(["1024", "2", "16 kHz"]);
    }
  );

  /* ================= scene 4 — decoder with skip connections ================= */
  step(
    "The decoder mirrors the encoder with five causal deconvolutions. Skip connections concatenate each encoder map onto its decoder input, doubling channels, so low-level time-frequency detail survives the trip. The last layer uses softplus: every predicted magnitude is positive.",
    "Mirror deconv stack + skip connections + softplus output",
    function (g) {
      var i, ex = [90, 132, 174, 216, 258], dx = [560, 615, 675, 740, 810];
      var dw = [30, 40, 50, 62, 76], dh = [70, 90, 110, 130, 160];
      for (i = 0; i < 5; i++) strip(g, ex[i], 170, 26, 120, "#5aa7f0");
      for (i = 0; i < 5; i++) strip(g, dx[i], 290 - dh[i], dw[i], dh[i], "#ad81ec");
      S("rect", { x: 330, y: 170, width: 80, height: 120, rx: 6, fill: "#2a3340" }, g);
      S("rect", { x: 430, y: 170, width: 80, height: 120, rx: 6, fill: "#2a3340" }, g);
      TX(g, 370, 236, "LSTM", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g, 470, 236, "LSTM", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      arrow(g, 288, 230, 326, 230, C.sub);
      arrow(g, 412, 230, 426, 230, C.sub);
      arrow(g, 512, 230, 556, 230, C.sub);
      for (i = 0; i < 5; i++) {
        var x1 = ex[i] + 13, x2 = dx[4 - i] + dw[4 - i] / 2;
        var yt = 290 - dh[4 - i] - 2;
        S("path", {
          d: "M " + x1 + " 168 Q " + ((x1 + x2) / 2) + " " + (108 - 6 * Math.abs(2 - i)) + " " + x2 + " " + yt,
          fill: "none", stroke: C.orange, "stroke-width": 1.5
        }, g);
      }
      TX(g, 480, 100, "skip connections: concat encoder map", { "font-size": 14, "text-anchor": "middle", fill: C.orange });
      TX(g, 200, 320, "encoder", { "font-size": 13, "text-anchor": "middle", fill: C.blue });
      TX(g, 700, 320, "decoder (deconv + BN + ELU)", { "font-size": 13, "text-anchor": "middle", fill: C.purple });
      TX(g, 840, 320, "softplus: out > 0", { "font-size": 13, fill: C.teal });
      TX(g, 480, 352, "frequency restored 4 -> 161 bins, shape matches input", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "output freq bins" },
        { x: 500, c: C.blue, label: "conv + deconv layers" },
        { x: 760, c: C.orange, label: "skip channels factor" }
      ]);
      ctr.set(["161", "10", "x2"]);
    }
  );

  /* ================= scene 5 — parameter efficiency ================= */
  step(
    "Convolution shares weights across time and frequency, so the CRN needs 17.58M trainable parameters where the four-layer LSTMs need 36.81M (window input) or 30.22M (frame input). Fewer parameters also meant faster, lower-MSE convergence on the same data.",
    "Trainable parameters: 36.81M / 30.22M for the LSTMs vs 17.58M for CRN",
    function (g) {
      var bars = [
        { x: 260, h: 180, v: "36.81M", n: "LSTM-1", c: "#5aa7f0" },
        { x: 440, h: 148, v: "30.22M", n: "LSTM-2", c: "#a78bfa" },
        { x: 620, h: 86, v: "17.58M", n: "CRN", c: "#2dd4a7" }
      ];
      var i;
      for (i = 0; i < 3; i++) {
        S("rect", { x: bars[i].x, y: 350 - bars[i].h, width: 90, height: bars[i].h, rx: 4, fill: bars[i].c, opacity: 0.85 }, g);
        TX(g, bars[i].x + 45, 350 - bars[i].h - 10, bars[i].v, { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
        TX(g, bars[i].x + 45, 374, bars[i].n, { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      }
      S("line", { x1: 200, y1: 350, x2: 780, y2: 350, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 200, 140, "trainable params (million)", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "LSTM-1 params" },
        { x: 480, c: C.purple, label: "LSTM-2 params" },
        { x: 720, c: C.teal, label: "CRN params" }
      ]);
      ctr.set(["36.81M", "30.22M", "17.58M"]);
    }
  );

  /* ================= scene 6 — headline result ================= */
  step(
    "On untrained speakers with untrained babble/cafeteria noise at -5 dB, the CRN leads both causal LSTMs on both metrics: 74.85 vs 73.44 / 73.29 STOI and 2.03 vs 1.97 / 1.96 PESQ - with roughly half the parameters.",
    "Untrained speakers, -5 dB: STOI 74.85, PESQ 2.03 - best of all models",
    function (g) {
      var rowsS = [
        { n: "CRN", v: 74.85, c: C.teal }, { n: "LSTM-1", v: 73.44, c: C.blue }, { n: "LSTM-2", v: 73.29, c: C.purple }
      ];
      var rowsP = [
        { n: "CRN", v: 2.03, c: C.teal }, { n: "LSTM-1", v: 1.97, c: C.blue }, { n: "LSTM-2", v: 1.96, c: C.purple }
      ];
      var i, y, w;
      TX(g, 250, 112, "STOI % (untrained, -5 dB)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      for (i = 0; i < 3; i++) {
        y = 126 + i * 36;
        w = (rowsS[i].v - 70) / 6 * 400;
        TX(g, 240, y + 17, rowsS[i].n, { "font-size": 13, "text-anchor": "end", fill: C.sub });
        hbar(g, 250, y, w, 24, rowsS[i].c);
        TX(g, 250 + w + 10, y + 17, rowsS[i].v.toFixed(2), { "font-size": 14, fill: C.ink });
      }
      TX(g, 250, 246, "PESQ (untrained, -5 dB)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      for (i = 0; i < 3; i++) {
        y = 260 + i * 36;
        w = (rowsP[i].v - 1.5) * 400;
        TX(g, 240, y + 17, rowsP[i].n, { "font-size": 13, "text-anchor": "end", fill: C.sub });
        hbar(g, 250, y, w, 24, rowsP[i].c);
        TX(g, 250 + w + 10, y + 17, rowsP[i].v.toFixed(2), { "font-size": 14, fill: C.ink });
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "STOI % (CRN)" },
        { x: 500, c: C.teal, label: "PESQ (CRN)" },
        { x: 760, c: C.orange, label: "STOI gain at -5 dB" }
      ]);
      ctr.set(["74.85", "2.03", "+2%"]);
    }
  );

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
    TX(svg, 40, 54, "CRN: CAUSAL CONV + LSTM SPECTRAL ENHANCER", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Causal conv encoder-decoder + 2 LSTM layers: untrained -5 dB gives STOI 74.85, PESQ 2.03, 17.58M params", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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