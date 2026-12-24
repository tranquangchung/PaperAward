/* wavenet-arxiv2016 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/OUTwavenet-arxiv2016.js"></script>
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

    /* ============ scene 1 — audio is tokens too ============ */
  step("WaveNet treats sound like words: a sequence of quantized samples, one predicted per step.",
    "each 16-bit sample is warped by mu-law and quantized to 256 levels — a softmax over them picks the next sample",
    function (g) {
      TX(g, 60, 140, "raw waveform (16-bit)", { "font-size": 15, fill: C.dim });
      var pts = [], i;
      var rnd = mulberry32(7);
      for (i = 0; i < 100; i++) pts.push((60 + i * 8) + "," + (150 + rnd() * 60).toFixed(1));
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 60, 240, "mu-law → 256 levels (sample = token)", { "font-size": 15, fill: C.dim });
      var cells = [];
      for (i = 0; i < 12; i++) {
        var hgt = 8 + Math.round(rnd() * 40);
        cells.push(S("rect", { x: 60 + i * 34, y: 258 + (56 - hgt), width: 24, height: hgt, rx: 2, fill: C.blue }, g));
      }
      TX(g, 480, 300, "…", { "font-size": 22, fill: C.dim });
      TX(g, 520, 300, "softmax → 1 of 256 levels", { "font-size": 16, fill: C.sub });
      S("rect", { x: 520, y: 316, width: 360, height: 40, rx: 6, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 536, 341, "P(next level | all past levels, speaker, text)", { "font-size": 14, fill: C.sub });
      TX(g, 60, 395, "16 kHz audio = ~16,000 predictions per second of sound", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "samples / second" },
        { x: 480, c: C.blue, label: "levels per sample" },
        { x: 780, c: C.orange, label: "predictions / step" }
      ]);
      return { update: function (t) { ctr.set(["16,000", "256", fmt(1)]); } };
    });

  /* ============ scene 2 — dilation grid (toy) ============ */
  step("Toy dilation: three length-2 layers with gaps 1, 2, 4 give the output the past 8 samples — reach grows as 2^layers.",
    "same trick at 1,2,…,512: one block spans 1024 samples; cycling it stacks reach to thousands (~300 ms)",
    function (g) {
      var labels = ["t-7", "t-6", "t-5", "t-4", "t-3", "t-2", "t-1", "t"];
      var i, cols = [C.orange, C.orange, C.orange, C.orange, C.blue, C.blue, C.teal, C.teal];
      for (i = 0; i < 8; i++) {
        S("rect", { x: 80 + i * 90, y: 150, width: 64, height: 40, rx: 6, fill: "#1a222c", stroke: cols[i] }, g);
        TX(g, 112 + i * 90, 176, labels[i], { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      }
      var layers = [
        [6, 7, C.teal, "layer 1 · dilation 1"],
        [4, 5, C.blue, "layer 2 · dilation 2"],
        [0, 3, C.orange, "layer 3 · dilation 4"]
      ];
      for (i = 0; i < 3; i++) {
        var lo = layers[i][0], hi = layers[i][1];
        var x1 = 80 + lo * 90 + 32, x2 = 80 + hi * 90 + 32;
        var mx = (x1 + x2) / 2;
        S("path", { d: "M" + x1 + " 192 C " + x1 + " 250 " + mx + " 240 " + mx + " 268", fill: "none", stroke: layers[i][2], "stroke-width": 2 }, g);
        if (hi > lo) S("path", { d: "M" + x2 + " 192 C " + x2 + " 250 " + mx + " 240 " + mx + " 268", fill: "none", stroke: layers[i][2], "stroke-width": 2 }, g);
        S("rect", { x: mx - 85, y: 268, width: 170, height: 36, rx: 8, fill: "#1a222c", stroke: layers[i][2] }, g);
        TX(g, mx, 291, layers[i][3], { "font-size": 14, "text-anchor": "middle", fill: layers[i][2] });
        S("path", { d: "M" + mx + " 304 L " + 480 + " 356", fill: "none", stroke: layers[i][2], "stroke-width": 2, "stroke-dasharray": "4 4" }, g);
      }
      S("rect", { x: 380, y: 352, width: 200, height: 40, rx: 8, fill: C.teal }, g);
      TX(g, 480, 378, "output at t", { "font-size": 16, "font-weight": 700, "text-anchor": "middle", fill: C.bg });
      TX(g, 620, 378, "sees 8 back · no downsampling", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "dilations per cycle" },
        { x: 480, c: C.blue, label: "block spans" },
        { x: 780, c: C.orange, label: "context at 16 kHz" }
      ]);
      return { update: function (t) { ctr.set(["1…512", "1024", "~300 ms"]); } };
    });

  /* ============ scene 3 — gate and condition ============ */
  step("Every layer gates its own branch: tanh of the filter times a sigmoid gate, plus speaker and text conditioning.",
    "speaker ID enters as a broadcast bias · text features are upsampled to 16 kHz and added to every layer",
    function (g) {
      var rows = [
        ["filter branch", "tanh( W_f·h + V_f·y + b_speaker )", C.teal],
        ["gate branch", "sigmoid( W_g·h + V_g·y )", C.blue],
        ["layer output", "filter × gate  — element-wise product", C.purple]
      ];
      var i;
      for (i = 0; i < 3; i++) {
        var y = 150 + i * 80;
        S("rect", { x: 60, y: y, width: 840, height: 60, rx: 10, fill: "#1a222c", stroke: rows[i][2] }, g);
        TX(g, 84, y + 37, rows[i][0], { "font-size": 16, "font-weight": 700, fill: rows[i][2] });
        TX(g, 320, y + 37, rows[i][1], { "font-size": 16, fill: C.ink });
      }
      TX(g, 60, 130, "h = past audio features · y = upsampled text features", { "font-size": 15, fill: C.dim });
      TX(g, 60, 400, "causal: each layer looks only left — training still predicts every timestep in one pass", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "branches per layer" },
        { x: 480, c: C.blue, label: "conditions" },
        { x: 780, c: C.orange, label: "recurrences" }
      ]);
      return { update: function (t) { ctr.set([fmt(2), "speaker + text", "none"]); } };
    });

  /* ============ scene 4 — train parallel, generate sequential ============ */
  step("Training predicts all timesteps at once from ground truth; generation feeds each sample back as the next input.",
    "the same causal stack runs in both modes — only the input wiring differs",
    function (g) {
      TX(g, 60, 140, "TRAINING — one parallel pass", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var i;
      for (i = 0; i < 8; i++) {
        S("rect", { x: 60 + i * 62, y: 160, width: 46, height: 34, rx: 6, fill: "#1a222c", stroke: C.teal }, g);
        TX(g, 83 + i * 62, 182, "x" + (i + 1), { "font-size": 14, "text-anchor": "middle", fill: C.sub });
      }
      TX(g, 60, 225, "all 8 predicted simultaneously from ground-truth past", { "font-size": 14, fill: C.dim });
      TX(g, 60, 280, "GENERATION — one sample at a time", { "font-size": 16, "font-weight": 700, fill: C.orange });
      for (i = 0; i < 4; i++) {
        S("rect", { x: 60 + i * 130, y: 300, width: 46, height: 34, rx: 6, fill: "#1a222c", stroke: C.orange }, g);
        TX(g, 83 + i * 130, 322, "x" + (i + 1), { "font-size": 14, "text-anchor": "middle", fill: C.sub });
        if (i < 3) TX(g, 60 + i * 130 + 92, 322, "→", { "font-size": 18, fill: C.dim });
      }
      S("path", { d: "M496 334 C 420 380 160 380 84 336", fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
      TX(g, 240, 390, "sampled x₄ appended, repeat", { "font-size": 14, fill: C.orange });
      TX(g, 600, 170, "16 kHz out:", { "font-size": 16, fill: C.sub });
      TX(g, 600, 200, "1 s of audio =", { "font-size": 15, fill: C.dim });
      TX(g, 600, 230, "16,000 steps", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "training passes" },
        { x: 480, c: C.orange, label: "steps per second of audio" },
        { x: 780, c: C.blue, label: "layers per sample" }
      ]);
      return { update: function (t) { ctr.set(["1", "16,000", "24"]); } };
    });

  /* ============ scene 5 — MOS results ============ */
  step("Blind listening tests: WaveNet scores above every prior TTS system and nearly reaches natural speech.",
    "MOS 1–5, Google production TTS datasets — the gap to natural speech is more than halved",
    function (g) {
      var rows = [
        ["LSTM-RNN parametric", 3.67, C.grey],
        ["HMM unit-selection", 3.86, C.grey],
        ["WaveNet", 4.21, C.teal],
        ["natural, 8-bit mu-law", 4.46, C.blue],
        ["natural, 16-bit PCM", 4.55, C.blue]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 168 + i * 50, rows[i][0], { "font-size": 15, fill: rows[i][2] === C.grey ? C.sub : rows[i][2] });
        bars.push(S("rect", { x: 280, y: 152 + i * 50, width: 0, height: 22, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 286, 168 + i * 50, rows[i][1].toFixed(2), { "font-size": 15, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 280, 412, "North American English MOS · Mandarin: 3.79 / 3.47 / 4.08 / 4.25 / 4.21", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "WaveNet MOS (EN)" },
        { x: 480, c: C.blue, label: "Mandarin" },
        { x: 780, c: C.orange, label: "natural ceiling" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < rows.length; i++) {
            var w = (rows[i][1] - 3) * 250 * clamp(e * 6 - i, 0, 1);
            bars[i].setAttribute("width", Math.max(w, 0));
            labs[i].setAttribute("x", 286 + Math.max(w, 0) + 6);
            labs[i].setAttribute("opacity", clamp(e * 6 - i - 0.4, 0, 1));
          }
          ctr.set(["4.21", "4.08", "4.55"]);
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
    TX(svg, 40, 54, "How WaveNet synthesizes raw audio", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Audio as a language model over sound: one 256-level sample at a time, dilated convolutions watching hundreds of ms back.", { "font-size": 17, fill: C.sub });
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