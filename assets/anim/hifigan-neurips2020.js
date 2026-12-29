/* hifigan-neurips2020 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/hifigan-neurips2020.js"></script>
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

    /* ============ scene 1 — the vocoder job ============ */
  step("A vocoder sings what TTS wrote: stretch the mel spectrogram back into a 22,050 Hz waveform.",
    "transposed convolutions with kernels [16, 16, 4, 4] expand hop-256 mels \u00b7 MRF blocks mix kernels 3, 7, 11",
    function (g) {
      var j, k, rnd = mulberry32(23);
      for (j = 0; j < 6; j++) for (k = 0; k < 14; k++) {
        var v = rnd();
        S("rect", { x: 80 + k * 13, y: 160 + j * 16, width: 11, height: 14, rx: 2,
          fill: v < 0.3 ? "#1a222c" : (v < 0.65 ? "#2a4a41" : (v < 0.9 ? C.teal : C.blue)), opacity: 0.9 }, g);
      }
      TX(g, 80, 146, "80-band mel", { "font-size": 15, fill: C.sub });
      TX(g, 80, 282, "hop 256", { "font-size": 14, fill: C.dim });
      S("line", { x1: 272, y1: 208, x2: 320, y2: 208, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      S("rect", { x: 324, y: 150, width: 280, height: 116, rx: 10, fill: "#1a222c", stroke: C.purple }, g);
      TX(g, 348, 182, "generator", { "font-size": 17, "font-weight": 700, fill: C.purple });
      TX(g, 348, 210, "transposed conv \u00b7 k = [16,16,4,4]", { "font-size": 14, fill: C.sub });
      TX(g, 348, 234, "MRF: kernels 3 \u00b7 7 \u00b7 11", { "font-size": 14, fill: C.sub });
      TX(g, 348, 256, "many receptive fields, summed", { "font-size": 14, fill: C.dim });
      S("line", { x1: 610, y1: 208, x2: 654, y2: 208, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      var pts = [], i, wr = mulberry32(17);
      for (i = 0; i <= 56; i++) pts.push((660 + i * 4) + "," + (208 + Math.sin(i * 0.9) * (10 + wr() * 12)));
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 660, 268, "waveform, 22,050 samples/s", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "mel bands" },
        { x: 480, c: C.purple, label: "hop, samples per frame" },
        { x: 780, c: C.orange, label: "output rate" }
      ]);
      return { update: function (t) { ctr.set(["80", "256", "22.05 kHz"]); } };
    });

  /* ============ scene 2 — speech repeats ============ */
  step("Speech is a wave that repeats every p samples. Average pooling blurs fine periodic detail \u2014 HiFi-GAN reshapes instead.",
    "toy: period p = 10 samples \u00b7 real voiced pitch repeats every ~50\u2013300 samples at 22 kHz",
    function (g) {
      var pat = [3, 4, 5, 5, 4, 3, 2, 1, 1, 2], j, k;
      TX(g, 80, 142, "MPD \u00b7 reshape into rows of p", { "font-size": 16, "font-weight": 700, fill: C.teal });
      for (j = 0; j < 5; j++) for (k = 0; k < 20; k++) {
        var h = pat[k % 10];
        S("rect", { x: 80 + k * 12, y: 158 + j * 24 + (5 - h) * 4, width: 10, height: h * 4, rx: 2,
          fill: C.teal, opacity: 0.35 + h * 0.13 }, g);
      }
      TX(g, 80, 300, "each row starts a new period \u2014 convolutions", { "font-size": 14, fill: C.sub });
      TX(g, 80, 320, "within columns see the same rhythm repeat", { "font-size": 14, fill: C.sub });
      TX(g, 520, 142, "MSD \u00b7 average-pool \u00d74", { "font-size": 16, "font-weight": 700, fill: C.orange });
      var sharp = [], smooth = [], i;
      for (i = 0; i <= 60; i++) {
        sharp.push((520 + i * 5.6) + "," + (210 - Math.sin(i * 0.628) * 16));
        smooth.push((520 + i * 5.6) + "," + (270 - Math.sin(i * 0.628) * 3));
      }
      S("polyline", { points: sharp.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2, opacity: 0.8 }, g);
      S("polyline", { points: smooth.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 520, 180, "signal with period p", { "font-size": 14, fill: C.dim });
      TX(g, 520, 300, "pooling low-pass filters fine detail \u2014", { "font-size": 14, fill: C.sub });
      TX(g, 520, 320, "the pitch evidence is destroyed", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "period p, samples (toy)" },
        { x: 480, c: C.blue, label: "prime periods MPD uses" },
        { x: 780, c: C.orange, label: "pooling scales MSD" }
      ]);
      return { update: function (t) { ctr.set(["100", "5", "\u00d71 \u00b7 2 \u00b7 4"]); } };
    });

  /* ============ scene 3 — the probe ============ */
  step("Probe on pure sine waves (99.9% real): MPD catches the pitch 85.3% of the time. MSD is at chance.",
    "five primes [2, 3, 5, 7, 11] keep the five reshaped views from overlapping \u2014 every pitch period gets heard",
    function (g) {
      var rows = [["MPD \u00b7 periods 2,3,5,7,11", 85.3, C.teal], ["MSD \u00b7 pooled \u00d71,\u00d72,\u00d74", 50.4, C.grey]];
      var bars = [], i;
      TX(g, 80, 146, "fraction of sine waves correctly called real", { "font-size": 15, fill: C.sub });
      for (i = 0; i < 2; i++) {
        TX(g, 80, 196 + i * 60, rows[i][0], { "font-size": 15, fill: rows[i][2] === C.grey ? C.sub : rows[i][2] });
        bars.push(S("rect", { x: 80, y: 206 + i * 60, width: 0, height: 26, rx: 4, fill: rows[i][2] }, g));
      }
      var labs = [];
      var chance = S("line", { x1: 80 + 225, y1: 186, x2: 80 + 225, y2: 330, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "4 4" }, g);
      TX(g, 80 + 225 - 55, 352, "50% = chance", { "font-size": 14, fill: C.red });
      var chips = ["2", "3", "5", "7", "11"], cx;
      for (i = 0; i < 5; i++) {
        cx = 600 + i * 56;
        S("rect", { x: cx, y: 190, width: 44, height: 44, rx: 8, fill: "#1a222c", stroke: C.teal }, g);
        TX(g, cx + 14, 219, chips[i], { "font-size": 17, "font-weight": 700, fill: C.teal });
      }
      TX(g, 600, 262, "reshape at each prime", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "MPD catches pitch" },
        { x: 480, c: C.grey, label: "MSD catches pitch" },
        { x: 780, c: C.orange, label: "test ratio" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < 2; i++) {
            var w = rows[i][1] * 4.5 * clamp(e * 3 - i, 0, 1);
            bars[i].setAttribute("width", Math.max(0, w));
            if (!labs[i]) labs[i] = TX(g, 0, 224 + i * 60, "", { "font-size": 15, "font-weight": 700, fill: rows[i][2] === C.grey ? C.sub : rows[i][2], opacity: 0 });
            labs[i].setAttribute("x", 92 + Math.max(0, w));
            labs[i].textContent = rows[i][1] + "%";
            labs[i].setAttribute("opacity", clamp(e * 3 - i - 0.5, 0, 1));
          }
          ctr.set(["85.3%", "50.4%", "99.9%"]);
        }
      };
    });

  /* ============ scene 4 — three losses ============ */
  step("Training is a three-term tug-of-war: fool the critics, match their features, keep the mel spectrum honest.",
    "LSGAN pulls real scores to 1 and fake to 0 \u2014 squared error keeps gradients from vanishing",
    function (g) {
      S("rect", { x: 80, y: 170, width: 180, height: 70, rx: 10, fill: "#1a222c", stroke: C.purple }, g);
      TX(g, 108, 200, "generator", { "font-size": 16, "font-weight": 700, fill: C.purple });
      TX(g, 108, 224, "mel \u2192 fake wav", { "font-size": 14, fill: C.sub });
      S("line", { x1: 264, y1: 205, x2: 310, y2: 205, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      S("rect", { x: 314, y: 170, width: 170, height: 70, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 342, 200, "critics", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 342, 224, "MPD + MSD", { "font-size": 14, fill: C.sub });
      var losses = [
        ["\u2460 LSGAN", "real \u2192 1, fake \u2192 0", C.blue],
        ["\u2461 feature matching", "\u03bb = 2", C.orange],
        ["\u2462 mel L1", "\u03bb = 45", C.teal]
      ];
      var i;
      for (i = 0; i < 3; i++) {
        var y = 130 + i * 74;
        S("line", { x1: 488, y1: 205, x2: 540, y2: y + 26, stroke: C.dim, "stroke-width": 2 }, g);
        S("rect", { x: 544, y: y, width: 330, height: 54, rx: 10, fill: "#1a222c", stroke: losses[i][2] }, g);
        TX(g, 566, y + 24, losses[i][0], { "font-size": 15, "font-weight": 700, fill: losses[i][2] });
        TX(g, 566, y + 44, losses[i][1], { "font-size": 14, fill: C.sub });
      }
      TX(g, 80, 290, "the generator minimizes all three at once", { "font-size": 15, fill: C.ink });
      TX(g, 80, 316, "the critics only minimize \u2460 \u2014 they never see \u2461 or \u2462", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "losses on generator" },
        { x: 480, c: C.orange, label: "feature-match weight" },
        { x: 780, c: C.teal, label: "mel L1 weight" }
      ]);
      return { update: function (t) { ctr.set(["3", "2", "45"]); } };
    });

  /* ============ scene 5 — results ============ */
  step("LJSpeech inversion: MOS 4.36 \u2014 a hair under the 4.45 of real speech \u2014 while running 168\u00d7 faster than real time.",
    "HiFi-GAN V1: 13.9M params \u00b7 \u00d7167.9 real-time on V100 \u00b7 V3: 1.46M params, \u00d713.4 on CPU",
    function (g) {
      var rows = [
        ["MelGAN", 3.79, C.grey],
        ["WaveGlow", 3.81, C.grey],
        ["WaveNet (MoL)", 4.02, C.grey],
        ["HiFi-GAN V1", 4.36, C.teal],
        ["Ground truth", 4.45, C.blue]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 158 + i * 46, rows[i][0], { "font-size": 15, fill: rows[i][2] === C.grey ? C.sub : rows[i][2] });
        bars.push(S("rect", { x: 250, y: 138 + i * 46, width: 0, height: 24, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 258, 156 + i * 46, "", { "font-size": 15, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "MOS, HiFi-GAN V1" },
        { x: 480, c: C.blue, label: "MOS, real speech" },
        { x: 780, c: C.orange, label: "speed, V100 (\u00d7RT)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < rows.length; i++) {
            var w = (rows[i][1] - 3) * 220 * clamp(e * 6 - i, 0, 1);
            bars[i].setAttribute("width", Math.max(0, w));
            labs[i].setAttribute("x", 258 + Math.max(0, w));
            labs[i].textContent = rows[i][1];
            labs[i].setAttribute("opacity", clamp(e * 6 - i - 0.5, 0, 1));
          }
          ctr.set(["4.36", "4.45", "167.9"]);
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
    TX(svg, 40, 54, "How HiFi-GAN turns mels into sound", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A generator stretches mel to 22 kHz waveforms; a multi-period critic reshapes audio at primes to hear pitch.", { "font-size": 17, fill: C.sub });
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