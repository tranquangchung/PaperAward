/* Spectrogram — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/f-spectrogram.js"></script>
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



  /* SCENES */

  step("Slice the wave into short frames", "25 ms frames look 'almost stationary'", function (g) {
    var d1 = S("g", { opacity: 0 }, g);
    TX(d1, 90, 122, "Audio is a raw wave: one sample per tick. Speech models rarely eat it directly.", { "font-size": 17, fill: C.sub });
    var pts = [];
    for (var px = 80; px <= 880; px += 2) {
      pts.push(px + "," + (230 - 58 * Math.sin((px - 80) / 26)).toFixed(1));
    }
    S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2.5 }, d1);
    S("line", { x1: 80, y1: 230, x2: 880, y2: 230, stroke: C.line, "stroke-width": 1 }, d1);
    var d2 = S("g", { opacity: 0 }, g);
    S("rect", { x: 300, y: 150, width: 58, height: 160, rx: 6, fill: "rgba(245,166,35,0.12)", stroke: C.orange, "stroke-width": 2 }, d2);
    TX(d2, 329, 140, "one frame ~25 ms", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    var defs = S("defs", {}, d2);
    var mk = S("marker", { id: "sp-m1", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.sub }, mk);
    S("line", { x1: 364, y1: 336, x2: 436, y2: 336, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#sp-m1)" }, d2);
    TX(d2, 400, 362, "slide by the hop", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var cnt = makeCounters(g, [
      { label: "frame length", c: C.teal, x: 260 },
      { label: "hop (slide)", c: C.blue, x: 500 },
      { label: "frames / second", c: C.orange, x: 740 }
    ]);
    cnt.set(["25 ms", "10 ms", "98"]);
    var note = TX(g, 90, 384, "Short frames trade time vs frequency resolution: 25 ms blurs pitch, 5 ms blurs phonemes.", { "font-size": 14, fill: C.dim });
    note.setAttribute("opacity", 0);
    return {
      update: function (t) {
        d1.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
        d2.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)).toFixed(2));
        note.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)).toFixed(2));
      }
    };
  });

  step("FFT each frame: which frequencies, how loud", "Toy frame [1, 0, -1, 0], N = 4", function (g) {
    var d1 = S("g", { opacity: 0 }, g);
    TX(d1, 90, 122, "Take one frame and FFT it: the spectrum says which frequencies are present, with what amplitude.", { "font-size": 17, fill: C.sub });
    var toks = ["1", "0", "-1", "0"];
    for (var i = 0; i < 4; i++) {
      S("rect", { x: 80 + i * 66, y: 160, width: 58, height: 44, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, d1);
      TX(d1, 80 + i * 66 + 29, 189, toks[i], { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    }
    TX(d1, 209, 228, "samples", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    var defs = S("defs", {}, d1);
    var mk = S("marker", { id: "sp-m2", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.teal }, mk);
    S("line", { x1: 356, y1: 182, x2: 428, y2: 182, stroke: C.teal, "stroke-width": 2, "marker-end": "url(#sp-m2)" }, d1);
    TX(d1, 392, 164, "DFT", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var d2 = S("g", { opacity: 0 }, g);
    var mags = [0, 2, 0, 2];
    for (var k = 0; k < 4; k++) {
      var h = mags[k] * 55;
      var bx = 470 + k * 84;
      S("line", { x1: bx, y1: 330, x2: bx + 56, y2: 330, stroke: C.line, "stroke-width": 2 }, d2);
      if (h > 2) {
        S("rect", { x: bx, y: 330 - h, width: 56, height: h, rx: 4, fill: mags[k] === 2 ? C.teal : C.grey }, d2);
        TX(d2, bx + 28, 322 - h, String(mags[k]), { "font-size": 16, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      } else {
        TX(d2, bx + 28, 322, "0", { "font-size": 16, "font-weight": 800, fill: C.dim, "text-anchor": "middle" });
      }
      TX(d2, bx + 28, 354, "bin " + k, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    }
    var cnt = makeCounters(g, [
      { label: "samples in", c: C.blue, x: 260 },
      { label: "frequency bins", c: C.teal, x: 500 },
      { label: "bins with energy", c: C.orange, x: 740 }
    ]);
    cnt.set(["4", "4", "2"]);
    var note = TX(g, 90, 388, "Real signals mirror energy: bin 3 is the mirror of bin 1 (a conjugate pair). Phase is thrown away.", { "font-size": 14, fill: C.dim });
    note.setAttribute("opacity", 0);
    return {
      update: function (t) {
        d1.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
        d2.setAttribute("opacity", ease(clamp((t - 0.35) * 3, 0, 1)).toFixed(2));
        note.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)).toFixed(2));
      }
    };
  });

  /* MORE */

  step("The mel scale: squeeze high frequencies", "mel(f) = 2595 * log10(1 + f/700)", function (g) {
    var d1 = S("g", { opacity: 0 }, g);
    TX(d1, 90, 122, "Human hearing resolves low frequencies finely, high ones coarsely. The mel scale matches that.", { "font-size": 17, fill: C.sub });
    var mel = function (f) { return 2595 * Math.log10(1 + f / 700); };
    S("line", { x1: 140, y1: 340, x2: 800, y2: 340, stroke: C.line, "stroke-width": 2 }, d1);
    S("line", { x1: 140, y1: 340, x2: 140, y2: 160, stroke: C.line, "stroke-width": 2 }, d1);
    TX(d1, 800, 366, "frequency f (Hz)", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
    TX(d1, 128, 156, "mel", { "font-size": 14, fill: C.dim, "text-anchor": "end" });
    var pts = [];
    for (var f = 0; f <= 8000; f += 100) {
      pts.push((140 + f * 0.0825).toFixed(1) + "," + (340 - (mel(f) / 2840) * 160).toFixed(1));
    }
    S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 3 }, d1);
    var d2 = S("g", { opacity: 0 }, g);
    var marks = [
      { f: 100, m: 150.5, c: C.teal },
      { f: 1000, m: 1000.0, c: C.orange },
      { f: 4000, m: 2146.1, c: C.purple }
    ];
    for (var i = 0; i < marks.length; i++) {
      var mx = 140 + marks[i].f * 0.0825, my = 340 - (marks[i].m / 2840) * 160;
      S("line", { x1: mx, y1: my, x2: mx, y2: 340, stroke: marks[i].c, "stroke-width": 1, "stroke-dasharray": "4 4" }, d2);
      S("circle", { cx: mx, cy: my, r: 5, fill: marks[i].c }, d2);
      TX(d2, mx + 8, marks[i].f === 4000 ? my + 28 : my - 10, marks[i].f + " Hz -> " + marks[i].m + " mel", { "font-size": 14, "font-weight": 700, fill: marks[i].c });
    }
    var cnt = makeCounters(g, [
      { label: "Hz spread (100..4000)", c: C.teal, x: 260 },
      { label: "mel spread (150..2146)", c: C.orange, x: 500 },
      { label: "mel ratio", c: C.purple, x: 740 }
    ]);
    cnt.set(["40x", "14x", "14.3"]);
    var note = TX(g, 90, 388, "A 40x stretch in Hz becomes a 14x stretch in mel: high frequencies get pooled, like the cochlea.", { "font-size": 14, fill: C.dim });
    note.setAttribute("opacity", 0);
    return {
      update: function (t) {
        d1.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
        d2.setAttribute("opacity", ease(clamp((t - 0.35) * 3, 0, 1)).toFixed(2));
        note.setAttribute("opacity", ease(clamp((t - 0.6) * 4, 0, 1)).toFixed(2));
      }
    };
  });

  step("Mel filterbanks + log: the picture models eat", "Wave to frames to FFT to mel to log", function (g) {
    var defs = S("defs", {}, g);
    var mk = S("marker", { id: "sp-m3", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: C.sub }, mk);
    var d1 = S("g", { opacity: 0 }, g);
    var boxes = ["wave", "frames", "FFT", "mel banks", "log"];
    for (var i = 0; i < 5; i++) {
      var bx = 60 + i * 176;
      S("rect", { x: bx, y: 130, width: 140, height: 50, rx: 10, fill: "#141b23", stroke: i === 4 ? C.teal : C.line, "stroke-width": i === 4 ? 2 : 1.5 }, d1);
      TX(d1, bx + 70, 161, boxes[i], { "font-size": 16, "font-weight": 700, fill: i === 4 ? C.teal : C.ink, "text-anchor": "middle" });
      if (i < 4) S("line", { x1: bx + 144, y1: 155, x2: bx + 170, y2: 155, stroke: C.sub, "stroke-width": 2, "marker-end": "url(#sp-m3)" }, d1);
    }
    var d2 = S("g", { opacity: 0 }, g);
    var m8 = [
      [0.15, 0.3, 0.75, 0.9, 0.5, 0.25, 0.4, 0.7],
      [0.2, 0.55, 0.95, 0.6, 0.3, 0.5, 0.85, 0.4],
      [0.35, 0.2, 0.6, 0.85, 0.65, 0.3, 0.2, 0.55],
      [0.5, 0.4, 0.25, 0.45, 0.9, 0.7, 0.35, 0.15]
    ];
    TX(d2, 60, 232, "log-mel spectrogram (one picture):", { "font-size": 15, "font-weight": 700, fill: C.sub });
    for (var r = 0; r < 4; r++) {
      for (var c = 0; c < 8; c++) {
        S("rect", { x: 60 + c * 52, y: 246 + r * 32, width: 48, height: 28, rx: 3, fill: C.teal, opacity: (0.12 + 0.85 * m8[r][c]).toFixed(2) }, d2);
      }
    }
    TX(d2, 60, 388, "time flows left to right, frequency bottom to top, brightness = loudness.", { "font-size": 14, fill: C.dim });
    var rp = S("g", { opacity: 0 }, g);
    TX(rp, 560, 232, "typical settings:", { "font-size": 15, "font-weight": 700, fill: C.sub });
    TX(rp, 560, 260, "25 ms frames, 10 ms hop", { "font-size": 15, fill: C.ink });
    TX(rp, 560, 288, "80 mel bins (not 513 FFT bins)", { "font-size": 15, fill: C.ink });
    TX(rp, 560, 316, "log compresses 1e6 dynamic range", { "font-size": 15, fill: C.ink });
    TX(rp, 560, 344, "-> a CNN can 'see' speech", { "font-size": 15, "font-weight": 700, fill: C.teal });
    var cnt = makeCounters(g, [
      { label: "frames / second", c: C.blue, x: 260 },
      { label: "mel bins", c: C.teal, x: 500 },
      { label: "output", c: C.orange, x: 740 }
    ]);
    cnt.set(["98", "80", "image"]);
    return {
      update: function (t) {
        d1.setAttribute("opacity", ease(clamp(t * 2.5, 0, 1)).toFixed(2));
        d2.setAttribute("opacity", ease(clamp((t - 0.3) * 3, 0, 1)).toFixed(2));
        rp.setAttribute("opacity", ease(clamp((t - 0.55) * 3.5, 0, 1)).toFixed(2));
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
    TX(svg, 40, 54, "Spectrogram: sound as an image", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Wave to frames to spectrum to mel: what speech models actually see", { "font-size": 17, fill: C.sub });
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
