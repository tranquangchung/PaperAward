/* specaugment-interspeech2019 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/specaugment-interspeech2019.js"></script>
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

    /* ============ scene 1 — audio is an image ============ */
  step("First, treat sound like a photo: turn the waveform into a log mel spectrogram, time across, frequency up.",
    "80 mel filter banks + deltas, normalized to zero mean — erasing to zero means \u201cno information here\u201d",
    function (g) {
      var pts = [], i, wr = mulberry32(19);
      for (i = 0; i <= 40; i++) pts.push((80 + i * 3) + "," + (200 + Math.sin(i * 0.7) * (12 + wr() * 16)));
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 80, 152, "waveform", { "font-size": 15, fill: C.sub });
      S("line", { x1: 210, y1: 200, x2: 268, y2: 200, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      var j, k, rnd = mulberry32(5);
      for (j = 0; j < 16; j++) {
        for (k = 0; k < 38; k++) {
          var v = rnd();
          S("rect", { x: 290 + k * 15, y: 130 + j * 14, width: 13, height: 12, rx: 2,
            fill: v < 0.3 ? "#1a222c" : (v < 0.62 ? "#2a4a41" : (v < 0.88 ? C.teal : C.blue)), opacity: 0.9 }, g);
        }
      }
      TX(g, 290, 118, "log mel spectrogram", { "font-size": 15, fill: C.sub });
      TX(g, 700, 372, "time \u2192", { "font-size": 14, fill: C.dim });
      S("text", { x: 272, y: 372, "font-size": 14, fill: C.dim }, g).textContent = "\u2191 freq";
      S("rect", { x: 110, y: 396, width: 0, height: 0, fill: "none" }, g);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "mel filter banks" },
        { x: 480, c: C.blue, label: "extra data collected" },
        { x: 780, c: C.orange, label: "features at test time" }
      ]);
      return { update: function (t) { ctr.set(["80", "0", "clean"]); } };
    });

  /* ============ scene 2 — the two masks ============ */
  step("During training, punch two kinds of holes: a frequency band up to 27 channels, a time block up to 100 frames.",
    "policy LB from Table 1: F = 27 \u00b7 T = 100 \u00b7 p = 1.0 \u00b7 one mask of each \u00b7 positions and widths random",
    function (g) {
      function grid(gx, gy) {
        var j, k, rnd = mulberry32(9);
        for (j = 0; j < 10; j++) for (k = 0; k < 24; k++) {
          var v = rnd();
          S("rect", { x: gx + k * 15, y: gy + j * 15, width: 13, height: 13, rx: 2,
            fill: v < 0.3 ? "#1a222c" : (v < 0.62 ? "#2a4a41" : (v < 0.88 ? C.teal : C.blue)), opacity: 0.9 }, g);
        }
      }
      grid(80, 150);
      TX(g, 80, 138, "1 \u00b7 frequency mask", { "font-size": 16, "font-weight": 700, fill: C.red });
      S("rect", { x: 78, y: 208, width: 356, height: 46, rx: 4, fill: C.bg, stroke: C.red, "stroke-dasharray": "5 4" }, g);
      TX(g, 80, 322, "zero \u2264 27 consecutive channels", { "font-size": 15, fill: C.sub });
      TX(g, 80, 346, "at a random height (toy band shown)", { "font-size": 14, fill: C.dim });
      grid(520, 150);
      TX(g, 520, 138, "2 \u00b7 time mask", { "font-size": 16, "font-weight": 700, fill: C.orange });
      S("rect", { x: 655, y: 148, width: 76, height: 154, rx: 4, fill: C.bg, stroke: C.orange, "stroke-dasharray": "5 4" }, g);
      TX(g, 520, 322, "zero \u2264 100 consecutive frames,", { "font-size": 15, fill: C.sub });
      TX(g, 520, 346, "capped at p = 1.0 of the utterance", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "F, max channels" },
        { x: 480, c: C.orange, label: "T, max frames" },
        { x: 780, c: C.purple, label: "time warp W (optional)" }
      ]);
      return { update: function (t) { ctr.set(["27", "100", "80"]); } };
    });

  /* ============ scene 3 — toy: still hear \u201ccat\u201d ============ */
  step("Toy step: the word \u201ccat\u201d lives on frames 10\u201312; the time mask erases frames 9\u201311. Say \u201ccat\u201d anyway.",
    "\u2018cat\u2019 frames are illustrative \u2014 the mask sizes and policy come from Table 1",
    function (g) {
      var N = 40, i, cats = [10, 11, 12], er = [9, 10, 11], words = [[2, 7, "the"], [10, 12, "cat"], [15, 22, "sat"], [26, 33, "down"]];
      TX(g, 80, 136, "one utterance, 40 toy frames", { "font-size": 15, fill: C.sub });
      for (i = 0; i < N; i++) {
        var x = 80 + i * 20;
        var inEr = er.indexOf(i) >= 0, inCat = cats.indexOf(i) >= 0;
        S("rect", { x: x, y: 160, width: 16, height: 90, rx: 3,
          fill: inEr ? "#1a222c" : (inCat ? C.teal : "#2a3f56"), stroke: inEr ? C.red : "none", "stroke-width": 1.5 }, g);
        if (inEr) {
          S("line", { x1: x + 2, y1: 246, x2: x + 14, y2: 164, stroke: C.red, "stroke-width": 1.5 }, g);
          S("line", { x1: x + 2, y1: 164, x2: x + 14, y2: 246, stroke: C.red, "stroke-width": 1.5 }, g);
        }
      }
      for (i = 0; i < words.length; i++) {
        var wx = 80 + words[i][0] * 20, ww = (words[i][1] - words[i][0] + 1) * 20 - 4;
        S("line", { x1: wx, y1: 262, x2: wx + ww, y2: 262, stroke: words[i][2] === "cat" ? C.teal : C.dim, "stroke-width": 2 }, g);
        TX(g, wx, 284, words[i][2], { "font-size": 15, "font-weight": words[i][2] === "cat" ? 700 : 400, fill: words[i][2] === "cat" ? C.teal : C.sub });
      }
      TX(g, 80, 322, "2 of the 3 \u201ccat\u201d frames are erased \u2014 the model must finish the word from what is left", { "font-size": 16, fill: C.ink });
      S("rect", { x: 110, y: 344, width: 740, height: 50, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 140, 376, "guessing from partial evidence \u2014 that pressure IS the training", { "font-size": 16, fill: C.teal });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "\u201ccat\u201d frames (toy)" },
        { x: 480, c: C.red, label: "erased by the mask (toy)" },
        { x: 780, c: C.orange, label: "frames left to guess" }
      ]);
      return { update: function (t) { ctr.set(["3", "2", "1"]); } };
    });

  /* ============ scene 4 — train damaged, test clean ============ */
  step("Training sees only damaged images; at test time the same model gets clean features and a beam of 8.",
    "LAS-4-1024 \u00b7 batch 512 \u00b7 peak LR 0.001 \u00b7 ablation: drop the time warp first if you need budget",
    function (g) {
      function spec(x, y, damaged) {
        var j, k, rnd = mulberry32(13);
        for (j = 0; j < 6; j++) for (k = 0; k < 14; k++) {
          var v = rnd();
          var hole = damaged && ((j === 2 && k > 3 && k < 8) || (k === 9 && j > 0 && j < 4));
          S("rect", { x: x + k * 12, y: y + j * 12, width: 10, height: 10, rx: 2,
            fill: hole ? C.bg : (v < 0.4 ? "#2a4a41" : (v < 0.8 ? C.teal : C.blue)), stroke: hole ? C.red : "none", "stroke-width": 1 }, g);
        }
      }
      TX(g, 80, 140, "TRAIN", { "font-size": 16, "font-weight": 700, fill: C.orange });
      spec(80, 156, true);
      S("line", { x1: 258, y1: 192, x2: 306, y2: 192, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      TX(g, 80, 252, "masked spectrogram", { "font-size": 14, fill: C.dim });
      TX(g, 80, 156, " ", { "font-size": 10 }, g);
      S("rect", { x: 310, y: 156, width: 280, height: 72, rx: 10, fill: "#1a222c", stroke: C.purple }, g);
      TX(g, 336, 186, "LAS-4-1024", { "font-size": 17, "font-weight": 700, fill: C.purple });
      TX(g, 336, 210, "shared by train and test", { "font-size": 14, fill: C.sub });
      S("line", { x1: 596, y1: 192, x2: 644, y2: 192, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      S("rect", { x: 648, y: 156, width: 230, height: 72, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 674, 186, "\u201cthe cat sat down\u201d", { "font-size": 16, fill: C.ink });
      TX(g, 674, 210, "loss on transcripts only", { "font-size": 14, fill: C.dim });
      TX(g, 80, 300, "TEST", { "font-size": 16, "font-weight": 700, fill: C.teal });
      spec(80, 316, false);
      S("line", { x1: 258, y1: 352, x2: 306, y2: 352, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      TX(g, 310, 358, "same network, clean features, beam 8 \u2014 nothing is masked at test time", { "font-size": 16, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "training batch" },
        { x: 480, c: C.purple, label: "peak LR" },
        { x: 780, c: C.teal, label: "decode beam" }
      ]);
      return { update: function (t) { ctr.set(["512", "0.001", "8"]); } };
    });

  /* ============ scene 5 — results ============ */
  step("LibriSpeech test-other: 12.5% \u2192 6.8% word error with no augmentation, no language model, no extra data.",
    "test-clean 2.8% (2.5% with LM) \u00b7 Switchboard CallHome 21.6% \u2192 14.6% (no LM) \u00b7 WER lower is better",
    function (g) {
      var rows = [
        ["LAS \u00b7 no augmentation", 12.5, C.grey],
        ["prev best hybrid (Yang 18)", 7.5, C.grey],
        ["LAS + SpecAugment \u00b7 no LM", 6.8, C.teal],
        ["+ LM, shallow fusion", 5.8, C.blue]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 164 + i * 50, rows[i][0], { "font-size": 15, fill: rows[i][2] === C.grey ? C.sub : rows[i][2] });
        bars.push(S("rect", { x: 360, y: 144 + i * 50, width: 0, height: 26, rx: 4, fill: rows[i][2] }, g));
        labs.push(TX(g, 368, 164 + i * 50, "", { "font-size": 15, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "test-other WER, no LM" },
        { x: 480, c: C.blue, label: "test-clean WER, no LM" },
        { x: 780, c: C.orange, label: "language model" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < rows.length; i++) {
            var w = rows[i][1] * 38 * clamp(e * 5.5 - i, 0, 1);
            bars[i].setAttribute("width", w);
            labs[i].setAttribute("x", 368 + w);
            labs[i].textContent = rows[i][1] + "%";
            labs[i].setAttribute("opacity", clamp(e * 5.5 - i - 0.5, 0, 1));
          }
          ctr.set(["6.8", "2.8", "none"]);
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
    TX(svg, 40, 54, "How SpecAugment erases parts of sound", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zero random frequency bands and time blocks \u2014 the model must read words from partial evidence.", { "font-size": 17, fill: C.sub });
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