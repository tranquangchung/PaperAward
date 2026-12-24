/* owsm-v4-interspeech2025 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/OUTowsm-v4-interspeech2025.js"></script>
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

    /* ============ scene 1 — the funnel ============ */
  step("Every cleaning stage only removes data: 370k hours in, 166k hours out.",
    "370k h raw → 345k h after CTC re-segmentation → 284k h after language-ID vote → 166k h kept",
    function (g) {
      var rows = [
        ["raw web crawl", 370, C.grey],
        ["CTC re-segment", 345, C.blue],
        ["LID vote", 284, C.orange],
        ["confidence trim", 166, C.teal]
      ];
      var bars = [], labs = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 160 + i * 56, rows[i][0], { "font-size": 16, fill: C.sub });
        bars.push(S("rect", { x: 240, y: 142 + i * 56, width: 0, height: 26, rx: 5, fill: rows[i][2] }, g));
        labs.push(TX(g, 250, 161 + i * 56, rows[i][1] + "k h", { "font-size": 17, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
      }
      TX(g, 240, 380, "hours of speech kept at each stage", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.grey, label: "raw hours in" },
        { x: 480, c: C.teal, label: "clean hours out" },
        { x: 780, c: C.orange, label: "languages kept" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < bars.length; i++) {
            var w = rows[i][1] * 1.3 * clamp(e * 5 - i, 0, 1);
            bars[i].setAttribute("width", w);
            labs[i].setAttribute("x", 250 + w);
            labs[i].setAttribute("opacity", clamp(e * 5 - i - 0.4, 0, 1));
          }
          ctr.set(["370k", "166k", fmt(75)]);
        }
      };
    });

  /* ============ scene 2 — LID triple vote ============ */
  step("Three independent language detectors must agree on every utterance's language.",
    "metadata label, fastText and ECAPA-TDNN votes; any disagreement throws the clip away",
    function (g) {
      var voters = ["dataset metadata", "fastText", "ECAPA-TDNN"];
      var cards = [], i;
      for (i = 0; i < 3; i++) {
        cards.push(S("rect", { x: 60 + i * 180, y: 130, width: 160, height: 44, rx: 8, fill: "#1a222c", stroke: C.line }, g));
        TX(g, 140 + i * 180, 157, voters[i], { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      }
      S("path", { d: "M140 174 L140 200 M320 174 L320 200 M500 174 L500 200 M140 200 L500 200", stroke: C.line, "stroke-width": 1.5, fill: "none" }, g);
      /* example 1: agree */
      TX(g, 60, 250, "clip A — votes:", { "font-size": 16, fill: C.dim });
      var a = [];
      S("rect", { x: 220, y: 232, width: 60, height: 24, rx: 4, fill: C.teal, opacity: 0.25, stroke: C.teal }, g);
      TX(g, 250, 249, "amh", { "font-size": 15, "text-anchor": "middle", fill: C.teal });
      TX(g, 300, 249, "amh = amh = amh", { "font-size": 15, fill: C.sub });
      a.push(S("text", { x: 560, y: 249, "font-size": 17, "font-weight": 700, fill: C.teal, opacity: 0 }, g));
      a[0].textContent = "keep";
      /* example 2: disagree */
      TX(g, 60, 300, "clip B — votes:", { "font-size": 16, fill: C.dim });
      S("rect", { x: 220, y: 282, width: 60, height: 24, rx: 4, fill: C.red, opacity: 0.25, stroke: C.red }, g);
      TX(g, 250, 299, "amh", { "font-size": 15, "text-anchor": "middle", fill: C.red });
      TX(g, 300, 299, "amh ≠ swa = amh", { "font-size": 15, fill: C.sub });
      var b = S("text", { x: 560, y: 299, "font-size": 17, "font-weight": 700, fill: C.red, opacity: 0 }, g);
      b.textContent = "drop";
      TX(g, 680, 250, "370k → 284k hours", { "font-size": 16, fill: C.dim });
      TX(g, 680, 276, "unanimous votes only", { "font-size": 16, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "detectors voting" },
        { x: 480, c: C.red, label: "votes needed to keep" },
        { x: 780, c: C.blue, label: "hours after the vote" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          a[0].setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
          b.setAttribute("opacity", clamp(e * 3 - 2, 0, 1));
          ctr.set([fmt(3), "3 / 3", "284k"]);
        }
      };
    });

  /* ============ scene 3 — confidence trim ============ */
  step("A CTC-confidence histogram: the weakest 10% of utterances are cut at θ = 0.10.",
    "score every utterance with the CTC model; drop the bottom decile — 284k → 166k h, 75 languages",
    function (g) {
      var r = mulberry32(11), bars = [], i;
      for (i = 0; i < 48; i++) {
        var h = 30 + r() * 150;
        bars.push(S("rect", {
          x: 70 + i * 17, y: 330 - h, width: 12, height: h, rx: 2,
          fill: i < 5 ? C.red : C.teal, opacity: 0
        }, g));
      }
      S("line", { x1: 60, y1: 330, x2: 900, y2: 330, stroke: C.line, "stroke-width": 1.5 }, g);
      var th = S("line", { x1: 70 + 5 * 17 - 4, y1: 155, x2: 70 + 5 * 17 - 4, y2: 330, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      TX(g, 70 + 5 * 17 + 8, 143, "θ = 0.10", { "font-size": 16, fill: C.orange });
      TX(g, 70, 360, "utterances sorted by CTC confidence", { "font-size": 15, fill: C.dim });
      TX(g, 560, 360, "red decile dropped · teal kept", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "confidence threshold" },
        { x: 480, c: C.red, label: "share of utterances dropped" },
        { x: 780, c: C.teal, label: "languages after trim" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < bars.length; i++) bars[i].setAttribute("opacity", clamp(e * 52 - i, 0, 1));
          th.setAttribute("opacity", clamp(e * 2 - 1, 0, 1));
          ctr.set(["0.10", "10%", fmt(75)]);
        }
      };
    });

  /* ============ scene 4 — train on what's left ============ */
  step("One clean set trains two model families: an AED and a CTC E-Branchformer.",
    "E-Branchformer AED 0.10–1.02B params + CTC 1.01B, trained on 290k h; all weights released",
    function (g) {
      S("rect", { x: 60, y: 140, width: 380, height: 120, rx: 10, fill: "#1a222c", stroke: C.teal }, g);
      TX(g, 80, 172, "AED · E-Branchformer", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(g, 80, 202, "0.10B – 1.02B params", { "font-size": 16, fill: C.sub });
      TX(g, 80, 230, "attention encoder-decoder", { "font-size": 15, fill: C.dim });
      S("rect", { x: 520, y: 140, width: 380, height: 120, rx: 10, fill: "#1a222c", stroke: C.blue }, g);
      TX(g, 540, 172, "CTC · E-Branchformer", { "font-size": 18, "font-weight": 700, fill: C.blue });
      TX(g, 540, 202, "1.01B params", { "font-size": 16, fill: C.sub });
      TX(g, 540, 230, "frame-synchronous, fast decoding", { "font-size": 15, fill: C.dim });
      S("path", { d: "M250 260 L250 300 M710 260 L710 300 M250 300 L710 300", stroke: C.line, "stroke-width": 1.5, fill: "none" }, g);
      S("path", { d: "M480 300 L480 320", stroke: C.line, "stroke-width": 1.5 }, g);
      S("rect", { x: 330, y: 320, width: 300, height: 44, rx: 8, fill: "#1a222c", stroke: C.orange }, g);
      TX(g, 480, 347, "train on 290k h → release all", { "font-size": 16, "text-anchor": "middle", fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "training hours" },
        { x: 480, c: C.blue, label: "CTC params" },
        { x: 780, c: C.orange, label: "model families" }
      ]);
      return {
        update: function (t) { ctr.set(["290k", "1.01B", "2"]); }
      };
    });

  /* ============ scene 5 — results ============ */
  step("OWSM-CTC v4 matches Whisper-large-v3 accuracy at 3.4× the speed.",
    "HF Open ASR Leaderboard: average WER / runtime factor — v4 7.44 WER at 791 RTFx vs 236 for Whisper-large-v3",
    function (g) {
      var rows = [
        ["Whisper-medium-en", 8.06, 289.6, C.grey],
        ["Whisper-large-v3", 7.47, 235.6, C.grey],
        ["OWSM-CTC v3.1", 8.12, 853.4, C.blue],
        ["OWSM-CTC v3.2", 8.24, 841.1, C.blue],
        ["OWSM-CTC v4", 7.44, 791.2, C.teal]
      ];
      TX(g, 250, 132, "WER ↓", { "font-size": 15, fill: C.dim });
      TX(g, 600, 132, "RTFx ↑", { "font-size": 15, fill: C.dim });
      var wb = [], wl = [], rb = [], rl = [], i;
      for (i = 0; i < rows.length; i++) {
        TX(g, 40, 162 + i * 46, rows[i][0], { "font-size": 15, fill: C.sub });
        wb.push(S("rect", { x: 250, y: 148 + i * 46, width: 0, height: 18, rx: 4, fill: rows[i][3] }, g));
        wl.push(TX(g, 256, 162 + i * 46, rows[i][1].toFixed(2), { "font-size": 15, "font-weight": 700, fill: rows[i][3], opacity: 0 }));
        rb.push(S("rect", { x: 600, y: 148 + i * 46, width: 0, height: 18, rx: 4, fill: rows[i][3] }, g));
        rl.push(TX(g, 606, 162 + i * 46, fmt(Math.round(rows[i][2])), { "font-size": 15, "font-weight": 700, fill: rows[i][3], opacity: 0 }));
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "v4 average WER" },
        { x: 480, c: C.blue, label: "v4 RTFx" },
        { x: 780, c: C.orange, label: "speed vs Whisper-large-v3" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (i = 0; i < rows.length; i++) {
            var p = clamp(e * 6 - i, 0, 1);
            var w1 = (rows[i][1] - 6) * 18 * p, w2 = (rows[i][2] - 100) * 0.28 * p;
            wb[i].setAttribute("width", w1);
            wl[i].setAttribute("x", 256 + w1);
            wl[i].setAttribute("opacity", clamp(e * 6 - i - 0.4, 0, 1));
            rb[i].setAttribute("width", w2);
            rl[i].setAttribute("x", 606 + w2);
            rl[i].setAttribute("opacity", clamp(e * 6 - i - 0.4, 0, 1));
          }
          ctr.set(["7.44", "791", "3.4×"]);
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
    TX(svg, 40, 54, "How Open Whisper-style v4 was cleaned", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Three-stage data funnel turns 370k hours of web audio into 166k clean hours across 75 languages.", { "font-size": 17, fill: C.sub });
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