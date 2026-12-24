/* voicebox-neurips2023 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/OUTvoicebox-neurips2023.js"></script>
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

    /* ============ scene 1 — one infilling objective ============ */
  step("One objective for everything: mask a span of speech, regenerate it from the transcript and the audio around it.",
    "TTS, editing, denoising, style transfer are all just different ways of choosing what to mask",
    function (g) {
      var i, j, fr = [], N = 44, m0 = 12, m1 = 30;
      TX(g, 80, 148, "transcript says it  \u00b7  the voice comes from the audio on both sides", { "font-size": 15, fill: C.sub });
      for (i = 0; i < N; i++) {
        var x = 80 + i * 18;
        var masked = i >= m0 && i <= m1;
        for (j = 0; j < 3; j++) {
          fr.push(S("rect", { x: x, y: 170 + j * 28, width: 14, height: 24, rx: 3,
            fill: masked ? C.grey : (j === 1 ? C.teal : C.blue), opacity: masked ? 0.5 : 0.85 }, g));
        }
      }
      S("line", { x1: 80 + m0 * 18, y1: 268, x2: 80 + (m1 + 1) * 18 - 4, y2: 268, stroke: C.orange, "stroke-width": 2 }, g);
      S("line", { x1: 80 + m0 * 18, y1: 262, x2: 80 + m0 * 18, y2: 274, stroke: C.orange, "stroke-width": 2 }, g);
      S("line", { x1: 80 + (m1 + 1) * 18 - 4, y1: 262, x2: 80 + (m1 + 1) * 18 - 4, y2: 274, stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, 320, 294, "mask 70\u2013100% of the span  (toy: 70%)", { "font-size": 15, "font-weight": 700, fill: C.orange });
      S("rect", { x: 110, y: 320, width: 740, height: 56, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 140, 356, "no speaker labels, no phone-level forcing \u2014 context just has to be there", { "font-size": 16, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "hours of raw audiobooks" },
        { x: 480, c: C.orange, label: "span masked (toy)" },
        { x: 780, c: C.blue, label: "training objectives" }
      ]);
      return { update: function (t) { ctr.set(["60K", "70\u2013100%", "1"]); } };
    });

  /* ============ scene 2 — two models: durations + audio ============ */
  step("Two models share the work: a duration model guesses phone lengths, a big Transformer fills the mel frames.",
    "toy: \u201chi there\u201d aligns to 6 phones over 40 frames \u2014 80-dim log-mel at 100 Hz",
    function (g) {
      S("rect", { x: 330, y: 118, width: 300, height: 40, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 396, 144, "\u201chi there\u201d  (toy)", { "font-size": 16, "font-weight": 700, fill: C.teal });
      S("line", { x1: 480, y1: 160, x2: 480, y2: 180, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      var ph = [["SIL", 60], ["HH", 50], ["AY1", 90], ["SIL", 40], ["DH", 70], ["ER1", 90]], x = 280, i;
      for (i = 0; i < ph.length; i++) {
        S("rect", { x: x, y: 184, width: ph[i][1] - 4, height: 44, rx: 6, fill: i % 2 ? "#2a3f56" : "#2a4a41", stroke: C.line }, g);
        TX(g, x + (ph[i][1] - 4 - ph[i][0].length * 8.4) / 2, 212, ph[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink });
        x += ph[i][1];
      }
      TX(g, 700, 212, "6 phones \u2192 40 frames", { "font-size": 14, fill: C.sub });
      S("line", { x1: 480, y1: 234, x2: 480, y2: 254, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      S("rect", { x: 100, y: 258, width: 360, height: 96, rx: 10, fill: "#1a222c", stroke: C.orange }, g);
      TX(g, 124, 288, "duration model", { "font-size": 16, "font-weight": 700, fill: C.orange });
      TX(g, 124, 314, "L1-regresses masked phone lengths", { "font-size": 14, fill: C.sub });
      TX(g, 124, 336, "from surrounding durations \u00b7 8 heads", { "font-size": 14, fill: C.sub });
      S("rect", { x: 500, y: 258, width: 360, height: 96, rx: 10, fill: "#1a222c", stroke: C.purple }, g);
      TX(g, 524, 288, "audio model", { "font-size": 16, "font-weight": 700, fill: C.purple });
      TX(g, 524, 314, "330M Transformer fills masked mel", { "font-size": 14, fill: C.sub });
      TX(g, 524, 336, "frames \u00b7 24 layers \u00b7 ALiBi \u00b7 U-Net skips", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "training hours" },
        { x: 480, c: C.purple, label: "audio-model layers" },
        { x: 780, c: C.orange, label: "audio-model params" }
      ]);
      return { update: function (t) { ctr.set(["60K", "24", "330M"]); } };
    });

  /* ============ scene 3 — flow matching on straight paths ============ */
  step("Flow matching: draw a straight line from a noise sample to a real mel frame and learn the constant velocity.",
    "optimal-transport paths barely curve \u2014 so a few solver steps land close to the data",
    function (g) {
      var dots = [[150, 170], [135, 215], [165, 255], [140, 295]], tgt = [790, 235], lines = [], i, movers = [];
      TX(g, 108, 148, "noise \u03b5  (t = 0)", { "font-size": 15, fill: C.sub });
      TX(g, 700, 148, "mel x\u2081  (t = 1)", { "font-size": 15, fill: C.teal });
      for (i = 0; i < 4; i++) {
        S("circle", { cx: dots[i][0], cy: dots[i][1], r: 7, fill: C.grey }, g);
        lines.push(S("line", { x1: dots[i][0] + 10, y1: dots[i][1], x2: tgt[0] - 12, y2: tgt[1], stroke: C.blue, "stroke-width": 2, opacity: 0.7, "marker-end": "url(#arr)" }, g));
        movers.push(S("circle", { cx: dots[i][0], cy: dots[i][1], r: 5, fill: C.orange }, g));
      }
      S("circle", { cx: tgt[0], cy: tgt[1], r: 8, fill: C.teal }, g);
      S("rect", { x: 130, y: 330, width: 700, height: 62, rx: 10, fill: "#1a222c", stroke: C.blue }, g);
      TX(g, 160, 356, "x\u209c = (1 \u2212 (1\u2212\u03c3)\u00b7t)\u00b7\u03b5 + t\u00b7x\u2081        velocity target:  v = x\u2081 \u2212 (1\u2212\u03c3)\u00b7\u03b5", { "font-size": 16, fill: C.ink });
      TX(g, 160, 380, "\u03c3 = \u03c3_min = 1e-5  \u2014  loss touches masked frames only", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "path shape (constant speed)" },
        { x: 480, c: C.orange, label: "\u03c3_min" },
        { x: 780, c: C.teal, label: "solver steps needed" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < 4; i++) {
            var p = clamp(ease(t) * 1.4 - i * 0.1, 0, 1);
            movers[i].setAttribute("cx", dots[i][0] + (tgt[0] - 12 - dots[i][0]) * p);
            movers[i].setAttribute("cy", dots[i][1] + (tgt[1] - dots[i][1]) * p);
          }
          ctr.set(["straight", "1e-5", "< 10"]);
        }
      };
    });

  /* ============ scene 4 — toy end-to-end ============ */
  step("Toy run, end to end: mask 70% of 40 frames, guess durations, flow noise to mels, let HiFi-GAN sing.",
    "classifier-free guidance \u03b1 = 0.7 \u00b7 conditioning dropped with p = 0.2 during training",
    function (g) {
      var cards = [
        ["1 \u00b7 mask", ["40 frames (toy)", "28 masked (70%)"], C.blue],
        ["2 \u00b7 durations", ["L1 lengths", "6 phones"], C.orange],
        ["3 \u00b7 flow", ["noise \u2192 mels", "straight path"], C.teal],
        ["4 \u00b7 solve ODE", ["midpoint solver", "under 10 NFEs"], C.purple],
        ["5 \u00b7 HiFi-GAN", ["mel \u2192 waveform", ""], C.red]
      ], i;
      for (i = 0; i < 5; i++) {
        var x = 48 + i * 180;
        S("rect", { x: x, y: 140, width: 156, height: 110, rx: 10, fill: "#1a222c", stroke: C.line }, g);
        TX(g, x + 16, 168, cards[i][0], { "font-size": 15, "font-weight": 700, fill: cards[i][2] });
        TX(g, x + 16, 196, cards[i][1][0], { "font-size": 14, fill: C.sub });
        if (cards[i][1][1]) TX(g, x + 16, 220, cards[i][1][1], { "font-size": 14, fill: C.sub });
        if (i < 4) S("line", { x1: x + 160, y1: 195, x2: x + 176, y2: 195, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      }
      var pts = [], wr = mulberry32(7), k;
      for (k = 0; k <= 24; k++) pts.push((784 + k * 5.2) + "," + (224 - (wr() - 0.5) * 16));
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      S("rect", { x: 110, y: 290, width: 740, height: 84, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 140, 322, "same 330M model at every step \u2014 masked frames scored, context frames ignored", { "font-size": 16, fill: C.ink });
      TX(g, 140, 350, "v = (1+\u03b1)\u00b7model(x, ctx, z, t)  \u2212  \u03b1\u00b7model(x, t)   \u2014 guidance doubles the passes", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.blue, label: "masked frames (toy)" },
        { x: 480, c: C.purple, label: "NFEs, high quality" },
        { x: 780, c: C.teal, label: "guidance \u03b1" }
      ]);
      return { update: function (t) { ctr.set(["28 / 40", "< 10", "0.7"]); } };
    });

  /* ============ scene 5 — results ============ */
  step("Zero-shot English TTS on Librispeech test-clean: WER 1.9 — better than ground-truth transcripts\u2019 2.2.",
    "cross-sentence setting \u00b7 SIM-o 0.662 \u00b7 QMOS 3.78 vs 3.98 ground truth \u00b7 WER lower is better",
    function (g) {
      var rows = [
        ["A3T", 63.3, C.grey],
        ["YourTTS", 7.7, C.grey],
        ["VALL-E", 5.9, C.grey],
        ["Ground truth", 2.2, C.blue],
        ["Voicebox (VB-En)", 1.9, C.teal]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 158 + i * 44, rows[i][0], { "font-size": 15, fill: rows[i][2] === C.grey ? C.sub : rows[i][2] });
        bars.push(S("rect", { x: 300, y: 140 + i * 44, width: 0, height: 24, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 308, 158 + i * 44, "", { "font-size": 14, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "WER, lower is better" },
        { x: 480, c: C.blue, label: "QMOS" },
        { x: 780, c: C.orange, label: "SIM-o (speaker sim)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < rows.length; i++) {
            var w = rows[i][1] * 7.2 * clamp(e * 6.5 - i, 0, 1);
            bars[i].setAttribute("width", w);
            labs[i].setAttribute("x", 308 + w);
            labs[i].textContent = rows[i][1];
            labs[i].setAttribute("opacity", clamp(e * 6.5 - i - 0.5, 0, 1));
          }
          ctr.set(["1.9", "3.78", "0.662"]);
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
    TX(svg, 40, 54, "How Voicebox infills masked speech", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One infilling objective on 60K hours: flow matching pulls noise toward mel frames along straight lines.", { "font-size": 17, fill: C.sub });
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