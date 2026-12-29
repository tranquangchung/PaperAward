/* assets/anim/recognizing-every-voice-interspeech2025.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/recognizing-every-voice-interspeech2025.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };
  var UNITS = ["#f5a623", "#2dd4a7", "#5aa7f0", "#c084fc", "#f472b6", "#facc15", "#34d399", "#fb923c"];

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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }  /* tile strip: 100 word-tiles, `wrong` of them red */
  function wordStrip(g, x, y, wrong, col) {
    var i, tiles = [];
    for (i = 0; i < 100; i++)
      tiles.push(S("rect", {
        x: x + i * 8.2, y: y, width: 7, height: 16, rx: 2,
        fill: i < wrong ? col : "#232c36"
      }, g));
    return tiles;
  }

  /* ============ scene 1 — the gap: 33.8 vs 15 per 100 words ============ */
  step("No benchmark existed, so first proving the failure: rural Bhojpuri women lose 33.8 of every 100 words.",
    "Hindi on the best reported IndicVoices system: 15 per 100 wrong — the paper points to data, not the language",
    function (g) {
      TX(g, 60, 150, "Bhojpuri women, SRUTI test set (paper numbers)", { "font-size": 16, fill: C.sub });
      var w1 = wordStrip(g, 60, 166, 34, C.red);
      TX(g, 60, 210, "33.8 / 100 words wrong", { "font-size": 20, fill: C.red });
      TX(g, 60, 268, "Hindi speakers, same model", { "font-size": 16, fill: C.sub });
      var w2 = wordStrip(g, 60, 284, 15, C.orange);
      TX(g, 60, 328, "15 / 100 words wrong", { "font-size": 20, fill: C.orange });
      TX(g, 60, 372, "130M Conformer trained on all available Bhojpuri data — still fails", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "women WER (paper)" },
        { x: 480, c: C.orange, label: "Hindi WER" },
        { x: 780, c: C.blue, label: "benchmark utterances" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i;
          for (i = 0; i < w1.length; i++) w1[i].setAttribute("opacity", clamp(e * 120 - i, 0, 1));
          for (i = 0; i < w2.length; i++) w2[i].setAttribute("opacity", clamp(e * 120 - 100 - i, 0, 1));
          ctr.set([e > 0.5 ? "33.8" : "—", e > 0.8 ? "15" : "—", e > 0.9 ? "444" : "—"]);
        }
      };
    });

  /* ============ scene 2 — tiny seeds: 100 × 25–30 s ============ */
  step("Collecting real data is blocked by trust and logistics — so each of 100 women speaks just 25–30 seconds.",
    "39.4 minutes of real audio in total; short recordings respect participants' time and consent",
    function (g) {
      var r = mulberry32(7), i, j, chips = [];
      for (i = 0; i < 100; i++) {
        var cx = 70 + (i % 20) * 42, cy = 128 + Math.floor(i / 20) * 50;
        var cg = S("g", {}, g);
        S("rect", { x: cx, y: cy, width: 36, height: 40, rx: 5, fill: "#151b22", stroke: C.line }, cg);
        for (j = 0; j < 5; j++) {
          var h = 5 + r() * 26;
          S("rect", { x: cx + 5 + j * 6, y: cy + 20 - h / 2, width: 3.4, height: h, rx: 1.5, fill: C.teal, opacity: 0.85 }, cg);
        }
        chips.push(cg);
      }
      TX(g, 70, 398, "each chip = one woman’s 25–30 s seed (toy drawing, real counts)", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "seed speakers" },
        { x: 480, c: C.blue, label: "seconds each" },
        { x: 780, c: C.orange, label: "total real audio" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = Math.floor(e * 101);
          for (var i2 = 0; i2 < chips.length; i2++)
            chips[i2].setAttribute("opacity", i2 < n ? 1 : 0.12);
          ctr.set([String(Math.min(100, n)), "25–30", (e * 39.4).toFixed(1) + " min"]);
        }
      };
    });

  /* ============ scene 3 — clone: 39.4 min → 100 h ============ */
  step("A voice-cloning TTS reads any text in each seed voice: 39.4 minutes of seeds become 100 hours.",
    "F5-TTS: 11 Indian languages, 1,417 h — Bhojpuri unseen, so cloning is zero-shot",
    function (g) {
      /* seed card */
      S("rect", { x: 60, y: 150, width: 150, height: 110, rx: 8, fill: "#151b22", stroke: C.teal, "stroke-width": 1.5 }, g);
      var r = mulberry32(11), j;
      for (j = 0; j < 16; j++) {
        var h = 6 + r() * 40;
        S("rect", { x: 74 + j * 8, y: 205 - h / 2, width: 4, height: h, rx: 2, fill: C.teal }, g);
      }
      TX(g, 60, 138, "seed: audio + transcript", { "font-size": 15, fill: C.teal });
      TX(g, 60, 288, "25–30 s, one woman", { "font-size": 14, fill: C.dim });
      /* model box */
      S("rect", { x: 280, y: 150, width: 300, height: 110, rx: 8, fill: "#1b2530", stroke: C.line }, g);
      TX(g, 430, 182, "F5-TTS (multilingual)", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 430, 210, "11 languages · 1,417 h", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 430, 236, "Bhojpuri unseen → zero-shot", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      S("path", { d: "M216 205 L272 205 m-8 -6 l8 6 l-8 6", stroke: C.sub, fill: "none", "stroke-width": 1.6 }, g);
      TX(g, 244, 190, "prompt", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* synthetic output */
      S("rect", { x: 650, y: 150, width: 250, height: 110, rx: 8, fill: "#151b22", stroke: C.line }, g);
      for (j = 0; j < 28; j++) {
        var h2 = 6 + r() * 40;
        S("rect", { x: 662 + j * 8, y: 205 - h2 / 2, width: 4, height: h2, rx: 2, fill: C.orange, opacity: 0.9 }, g);
      }
      TX(g, 650, 138, "synthetic speech in her voice", { "font-size": 15, fill: C.orange });
      S("path", { d: "M586 205 L642 205 m-8 -6 l8 6 l-8 6", stroke: C.sub, fill: "none", "stroke-width": 1.6 }, g);
      TX(g, 614, 190, "new text", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* multiplier bars */
      TX(g, 60, 330, "all 100 seeds, read 4 domain texts + web text:", { "font-size": 15, fill: C.sub });
      TX(g, 60, 362, "real seeds", { "font-size": 15, fill: C.teal });
      S("rect", { x: 200, y: 348, width: 5, height: 18, rx: 2, fill: C.teal }, g);
      TX(g, 216, 362, "0.66 h (39.4 min)", { "font-size": 15, fill: C.teal });
      TX(g, 60, 392, "synthetic", { "font-size": 15, fill: C.orange });
      var bar = S("rect", { x: 200, y: 378, width: 0, height: 18, rx: 2, fill: C.orange }, g);
      TX(g, 720, 392, "100 h  (≈×152)", { "font-size": 15, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "seed minutes" },
        { x: 480, c: C.orange, label: "synthetic hours" },
        { x: 780, c: C.blue, label: "languages in TTS" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          bar.setAttribute("width", 500 * e);
          ctr.set([e > 0.9 ? "39.4" : "—", e > 0.9 ? "100" : "—", "11"]);
        }
      };
    });

  /* ============ scene 4 — mix everything, retrain ============ */
  step("Mix-and-retrain: the Conformer sees real Bhojpuri + Hindi + both synthetic sets.",
    "one stacked bar = the M4 training mixture (paper hours): 709.4 h total, 200 h of it synthetic",
    function (g) {
      var segs = [
        { w: 133.4, c: C.teal, n: "real Bhojpuri" },
        { w: 376, c: C.blue, n: "Hindi" },
        { w: 100, c: C.orange, n: "synth Bhoj." },
        { w: 100, c: C.red, n: "synth Hindi" }
      ];
      var total = 709.4, X = 60, Y = 200, H = 46, scale = 840 / total;
      var rects = [], x = X, i;
      for (i = 0; i < segs.length; i++) {
        rects.push(S("rect", { x: x, y: Y, width: 0, height: H, rx: i === 0 || i === segs.length - 1 ? 6 : 0, fill: segs[i].c }, g));
        segs[i].x = x; x += segs[i].w * scale;
      }
      for (i = 0; i < segs.length; i++) {
        TX(g, segs[i].x + segs[i].w * scale / 2, Y - 14, segs[i].n, { "font-size": 14, fill: segs[i].c, "text-anchor": "middle" });
        TX(g, segs[i].x + segs[i].w * scale / 2, Y + H + 26, segs[i].w + " h", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 60, 320, "200 of 709.4 h (28%) come from voices cloned in scene 3", { "font-size": 16, fill: C.sub });
      TX(g, 60, 350, "no new fieldwork: synthetic audio multiplies the tiny seeds", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "mixture hours" },
        { x: 480, c: C.orange, label: "synthetic hours" },
        { x: 780, c: C.blue, label: "synthetic share" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < rects.length; i2++)
            rects[i2].setAttribute("width", segs[i2].w * scale * clamp(e * 1.6 - i2 * 0.15, 0, 1));
          ctr.set([e > 0.9 ? "709.4" : "—", e > 0.9 ? "200" : "—", e > 0.9 ? "28%" : "—"]);
        }
      };
    });

  /* ============ scene 5 — toy arithmetic: 1,000 words ============ */
  step("What 4.7 points means on a 1,000-word test set (toy example on real WERs).",
    "338 wrong words before → 291 after: 47 fewer mistakes per thousand words",
    function (g) {
      var i, cols = 50, rows = 10, sz = 8;
      function dotGrid(x0, y0, wrong) {
        var dots = [];
        for (i = 0; i < cols * rows; i++)
          dots.push(S("rect", {
            x: x0 + (i % cols) * sz, y: y0 + Math.floor(i / cols) * sz,
            width: 6, height: 6, rx: 1.5, fill: i < wrong ? C.red : "#232c36"
          }, g));
        return dots;
      }
      TX(g, 60, 140, "before (M1): 338 / 1,000 wrong", { "font-size": 16, fill: C.red });
      var d1 = dotGrid(60, 156, 338);
      TX(g, 500, 140, "after (M4): 291 / 1,000 wrong", { "font-size": 16, fill: C.teal });
      var d2 = dotGrid(500, 156, 291);
      S("path", { d: "M300 250 l60 0 m-10 -7 l10 7 l-10 7", stroke: C.sub, fill: "none", "stroke-width": 2 }, g);
      TX(g, 330, 290, "−47", { "font-size": 24, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 60, 300, "each dot = one test word;", { "font-size": 15, fill: C.dim });
      TX(g, 60, 324, "red = recognised wrong", { "font-size": 15, fill: C.dim });
      TX(g, 500, 300, "1,000-word set = toy arithmetic", { "font-size": 15, fill: C.dim });
      TX(g, 500, 324, "on the paper’s real WERs", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "errors before /1,000" },
        { x: 480, c: C.teal, label: "errors after /1,000" },
        { x: 780, c: C.orange, label: "gain (points)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2, n = Math.floor(e * 501);
          for (i2 = 0; i2 < d1.length; i2++) d1[i2].setAttribute("opacity", i2 < n ? 1 : 0);
          for (i2 = 0; i2 < d2.length; i2++) d2[i2].setAttribute("opacity", i2 < n ? 1 : 0);
          ctr.set([e > 0.9 ? "338" : "—", e > 0.9 ? "291" : "—", e > 0.9 ? "−4.7" : "—"]);
        }
      };
    });

  /* ============ scene 6 — results: SRUTI WER by recipe ============ */
  step("SRUTI benchmark, average WER (lower better): adding Hindi and the synthetic sets wins 4.7 points.",
    "Table 2: M1 33.8 → M2 33.3 (+Hindi) → M3 31.5 (+100 h synth Bhojpuri) → M4 29.1 (+100 h synth Hindi)",
    function (g) {
      var rows = [
        { m: "M1", d: "133.4 h existing Bhojpuri", v: 33.8 },
        { m: "M2", d: "M1 + 376 h Hindi", v: 33.3 },
        { m: "M3", d: "M2 + 100 h synth Bhojpuri", v: 31.5 },
        { m: "M4", d: "M3 + 100 h synth Hindi", v: 29.1 }
      ];
      var maxV = 34, i, bars = [], y = 150;
      for (i = 0; i < rows.length; i++) {
        TX(g, 60, y + 22, rows[i].m, { "font-size": 17, fill: i === 3 ? C.ink : C.sub, "font-weight": 700 });
        TX(g, 105, y + 22, rows[i].d, { "font-size": 15, fill: C.dim });
        bars.push(S("rect", { x: 420, y: y + 6, width: 0, height: 22, rx: 4, fill: i === 3 ? C.teal : "#3d4956" }, g));
        TX(g, 420 + rows[i].v / maxV * 400 + 12, y + 23, rows[i].v.toFixed(1), { "font-size": 17, fill: i === 3 ? C.teal : C.sub, "font-weight": 700 });
        y += 48;
      }
      TX(g, 60, y + 14, "WER (%) — SRUTI, Conformer-L, hybrid CTC + RNN-T", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.red, label: "baseline WER" },
        { x: 480, c: C.teal, label: "M4 WER" },
        { x: 780, c: C.orange, label: "points won" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < bars.length; i2++)
            bars[i2].setAttribute("width", rows[i2].v / maxV * 400 * clamp(e * 1.4 - i2 * 0.1, 0, 1));
          ctr.set([e > 0.9 ? "33.8" : "—", e > 0.9 ? "29.1" : "—", e > 0.9 ? "4.7" : "—"]);
        }
      };
    });  /* ============ mount ============ */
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
    TX(svg, 40, 54, "Recognizing Every Voice", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "100 women give 25-30 s each; cloning turns 39.4 minutes into 100 hours of Bhojpuri speech", { "font-size": 17, fill: C.sub });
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