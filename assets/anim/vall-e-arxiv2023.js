/* vall-e-arxiv2023 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/OUTvall-e-arxiv2023.js"></script>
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

    /* ============ scene 1 — speech as codec tokens ============ */
  step("A frozen EnCodec turns any waveform into a 225 × 8 grid of discrete codes — 75 frames per second, 8 codebooks.",
    "the 6 kbps configuration — a 10-second clip is a 750 × 8 matrix",
    function (g) {
      S("rect", { x: 60, y: 150, width: 260, height: 120, rx: 10, fill: "#1a222c", stroke: C.line }, g);
      TX(g, 76, 176, "3-second clip", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 76, 198, "\u201cthe yellow lamp lit up\u201d", { "font-size": 14, fill: C.sub });
      var pts = [], i, wr = mulberry32(11);
      for (i = 0; i < 40; i++) {
        pts.push((80 + i * 5) + "," + (245 - wr() * 36));
      }
      S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 330, 218, "EnCodec", { "font-size": 15, "font-weight": 700, fill: C.sub });
      S("line", { x1: 330, y1: 228, x2: 400, y2: 228, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      var cells = [], j, k;
      for (j = 0; j < 8; j++) {
        for (k = 0; k < 22; k++) {
          cells.push({ j: j, k: k, el: S("rect", { x: 420 + k * 23, y: 132 + j * 26, width: 18, height: 20, rx: 3, fill: C.grey, opacity: 0 }, g) });
        }
      }
      TX(g, 420, 122, "8 codebooks \u00d7 1024 entries", { "font-size": 14, fill: C.sub });
      TX(g, 420, 366, "225 frames \u00d7 8 codes \u00b7 75 Hz \u00b7 6 kbps", { "font-size": 15, fill: C.ink });
      var rnd = mulberry32(5);
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "frames / second" },
        { x: 480, c: C.blue, label: "RVQ codebooks" },
        { x: 780, c: C.purple, label: "entries per code" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), n = cells.length;
          for (i = 0; i < n; i++) {
            var c = cells[i];
            var a = clamp(e * (n + 4) - (c.k + c.j * 22) * 0.6, 0, 1);
            c.el.setAttribute("opacity", a * (0.35 + rnd() * 0));
            c.el.setAttribute("fill", a > 0.5 ? (c.j === 0 ? C.teal : C.blue) : C.grey);
          }
          ctr.set(["75", "8", "1,024"]);
        }
      };
    });

  /* ============ scene 2 — prompting, not fine-tuning ============ */
  step("At inference the enrolled recording is just a prompt: its phonemes are prepended, its codes condition both models.",
    "no speaker encoder · no gradient step — voice cloning emerges from prompting alone",
    function (g) {
      TX(g, 60, 150, "enrolled 3-sec clip", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var j, chips = [];
      for (j = 0; j < 8; j++) {
        chips.push(S("rect", { x: 260 + j * 76, y: 130, width: 64, height: 32, rx: 6, fill: "#12352c", stroke: C.teal }, g));
        TX(g, 274 + j * 76, 151, "C[:, " + (j + 1) + "]", { "font-size": 14, fill: C.teal });
      }
      TX(g, 60, 226, "target text", { "font-size": 15, "font-weight": 700, fill: C.blue });
      var ph = ["IY1", "M", "AH1", "S", "T", "D", "UW1"], p;
      for (p = 0; p < ph.length; p++) {
        S("rect", { x: 260 + p * 62, y: 206, width: 52, height: 32, rx: 6, fill: "#132638", stroke: C.blue }, g);
        TX(g, 272 + p * 62, 227, ph[p], { "font-size": 14, fill: C.blue });
      }
      TX(g, 260, 262, "\u201cI must do something about it\u201d  (toy)", { "font-size": 14, fill: C.dim });
      S("line", { x1: 420, y1: 272, x2: 420, y2: 300, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      S("rect", { x: 180, y: 310, width: 260, height: 56, rx: 10, fill: "#1a222c", stroke: C.purple }, g);
      TX(g, 212, 336, "AR model", { "font-size": 16, "font-weight": 700, fill: C.purple });
      TX(g, 212, 356, "conditions on A\u2019s codes", { "font-size": 14, fill: C.sub });
      S("rect", { x: 520, y: 310, width: 260, height: 56, rx: 10, fill: "#1a222c", stroke: C.purple }, g);
      TX(g, 552, 336, "NAR model", { "font-size": 16, "font-weight": 700, fill: C.purple });
      TX(g, 552, 356, "conditions on all 8 codes", { "font-size": 14, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "second prompt" },
        { x: 480, c: C.blue, label: "weight updates" },
        { x: 780, c: C.orange, label: "hours of training data" }
      ]);
      return { update: function (t) { ctr.set(["3", "0", "60K"]); } };
    });

  /* ============ scene 3 — two stages ============ */
  step("Stage 1: AR samples codebook-1 tokens one by one — it picks the length, the pace, the coarse voice.",
    "stage 2: seven greedy NAR passes fill codebooks 2\u20138, all frames at once",
    function (g) {
      TX(g, 60, 140, "STAGE 1 \u00b7 AR \u00b7 codebook 1", { "font-size": 16, "font-weight": 700, fill: C.teal });
      var toks = [], i;
      for (i = 0; i < 10; i++) {
        toks.push(S("rect", { x: 60 + i * 34, y: 162, width: 28, height: 34, rx: 5, fill: C.teal, opacity: 0 }, g));
      }
      TX(g, 60, 226, "left \u2192 right \u00b7 sampling", { "font-size": 14, fill: C.sub });
      TX(g, 60, 248, "duration varies per speaker \u2192 here", { "font-size": 14, fill: C.dim });
      TX(g, 500, 140, "STAGE 2 \u00b7 NAR \u00b7 codebooks 2\u20138", { "font-size": 16, "font-weight": 700, fill: C.blue });
      var cells = [], j, k;
      for (j = 0; j < 8; j++) {
        for (k = 0; k < 4; k++) {
          cells.push({ j: j, k: k, el: S("rect", { x: 500 + j * 30, y: 162 + k * 30, width: 24, height: 24, rx: 4, fill: C.grey, opacity: 0 }, g) });
        }
      }
      TX(g, 500, 300, "all 150 frames at once \u00b7 greedy", { "font-size": 14, fill: C.sub });
      TX(g, 500, 322, "stage index injected via AdaLN", { "font-size": 14, fill: C.dim });
      TX(g, 60, 380, "same decoder-only Transformer both stages \u2014 trained on one random NAR stage per step", { "font-size": 15, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "AR tokens sampled" },
        { x: 480, c: C.blue, label: "NAR passes" },
        { x: 780, c: C.purple, label: "beam search used" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i2;
          for (i2 = 0; i2 < toks.length; i2++) toks[i2].setAttribute("opacity", clamp(e * 14 - i2, 0, 1));
          for (i2 = 0; i2 < cells.length; i2++) {
            var c = cells[i2];
            var fillCol = c.j === 0 ? 0 : c.j;
            var a = c.j === 0 ? clamp(e * 6, 0, 1) : clamp(e * 12 - fillCol, 0, 1);
            c.el.setAttribute("opacity", a);
            c.el.setAttribute("fill", a > 0.5 ? (c.j === 0 ? C.teal : C.blue) : C.grey);
          }
          ctr.set(["~150", "7", "never"]);
        }
      };
    });

  /* ============ scene 4 — end-to-end toy ============ */
  step("End to end (toy numbers): 3-second prompt + target text \u2192 150 AR tokens \u2192 7 NAR passes \u2192 24 kHz speech.",
    "the output keeps speaker A\u2019s voice AND the emotion of the enrolled clip",
    function (g) {
      var steps = [
        ["phonemes", "of target text", C.blue],
        ["+ 3-sec", "prompt codes", C.teal],
        ["AR", "150 tokens", C.purple],
        ["NAR \u00d77", "fill 2\u20138", C.purple],
        ["decode", "24 kHz wav", C.orange]
      ];
      var boxes = [], i;
      for (i = 0; i < steps.length; i++) {
        var x = 60 + i * 176;
        boxes.push(S("rect", { x: x, y: 140, width: 150, height: 76, rx: 10, fill: "#1a222c", stroke: steps[i][2] }, g));
        TX(g, x + 16, 172, steps[i][0], { "font-size": 18, "font-weight": 700, fill: steps[i][2] });
        TX(g, x + 16, 198, steps[i][1], { "font-size": 14, fill: C.sub });
        if (i < 4) S("line", { x1: x + 154, y1: 178, x2: x + 172, y2: 178, stroke: C.dim, "stroke-width": 2, "marker-end": "url(#arr)" }, g);
      }
      S("rect", { x: 150, y: 260, width: 660, height: 90, rx: 12, fill: "#12352c", stroke: C.teal }, g);
      TX(g, 180, 296, "WavLM-TDNN similarity to speaker A", { "font-size": 16, fill: C.ink });
      TX(g, 180, 330, "0.732", { "font-size": 28, "font-weight": 700, fill: C.teal });
      TX(g, 300, 330, "\u2014 beats YourTTS\u2019s 0.337 by a wide margin (toy numbers)", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "AR tokens" },
        { x: 480, c: C.blue, label: "seconds of speech" },
        { x: 780, c: C.orange, label: "WavLM-TDNN similarity" }
      ]);
      return { update: function (t) { ctr.set(["150", "~2", "0.732"]); } };
    });

  /* ============ scene 5 — results ============ */
  step("Unseen speakers, 3-second enrollment: VALL-E cuts word error to 5.9% and lifts speaker similarity to 0.580.",
    "LibriSpeech test-clean \u00b7 similarity by WavLM-TDNN \u00b7 human MOS on the same table",
    function (g) {
      var rows = [
        ["GSLM (speech-to-speech)", 0.126, 12.4, C.grey],
        ["YourTTS", 0.337, 7.7, C.grey],
        ["VALL-E-continual", 0.508, 3.8, C.blue],
        ["VALL-E", 0.580, 5.9, C.teal],
        ["GroundTruth", 0.754, 2.2, C.sub]
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 158 + i * 52, rows[i][0], { "font-size": 15, fill: rows[i][3] === C.grey ? C.sub : rows[i][3] });
        bars.push({ r: S("rect", { x: 300, y: 140 + i * 52, width: 0, height: 24, rx: 4, fill: rows[i][3] }, g), v: rows[i][1],
          l: TX(g, 0, 158 + i * 52, "", { "font-size": 15, "font-weight": 700, fill: rows[i][3], opacity: 0 }) });
      }
      TX(g, 300, 404 - 14, "", { "font-size": 14, fill: C.dim });
      TX(g, 300, 140 + 5 * 52 - 8, "bar = SPK similarity \u00b7 label = WER %", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "WER % (vs 7.7 YourTTS)" },
        { x: 480, c: C.purple, label: "SPK similarity" },
        { x: 780, c: C.orange, label: "SMOS (vs 3.45)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < rows.length; i++) {
            var w = rows[i][1] * 560 * clamp(e * 6 - i, 0, 1);
            bars[i].r.setAttribute("width", w);
            bars[i].l.setAttribute("x", 308 + w);
            bars[i].l.textContent = rows[i][1].toFixed(3) + "  \u00b7  " + rows[i][2] + "%";
            bars[i].l.setAttribute("opacity", clamp(e * 6 - i - 0.5, 0, 1));
          }
          ctr.set(["5.9", "0.580", "4.38"]);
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
    TX(svg, 40, 54, "How VALL-E clones voices from 3 seconds", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "EnCodec tokens + one big LM: AR sets coarse voice and pace, 7 NAR passes fill detail \u2014 no fine-tuning.", { "font-size": 17, fill: C.sub });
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