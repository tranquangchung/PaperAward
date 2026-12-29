/* vggt-cvpr2025 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/vggt-cvpr2025.js"></script>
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
  /* ---------- local scene helpers: card / line / arrow / barF ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 32, title, { "font-size": 16, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function line(parent, x, y, str, attrs) {
    return TX(parent, x, y, str, attrs || { "font-size": 15 });
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function barF(parent, x, y, w, label, value, max, color, unit) {
    var grp = S("g", {}, parent);
    if (label) TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 20, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 20, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 15, "", { "font-size": 15, "font-weight": 700, fill: color });
    function __set(t) {
      var v = value * clamp(t, 0, 1);
      fill.setAttribute("width", Math.max(0, w * v / max));
      if (unit === "%") vt.textContent = Math.round(v) + "%";
      else if (unit === "") vt.textContent = "";
      else if (unit) vt.textContent = v.toFixed(1) + unit;
      else vt.textContent = v.toFixed(2);
    }
    return { g: grp, __set: __set, tx: vt };
  }
  function mkbar(parent, x, y, w, value, color, max) {
    var m = max || 100;
    S("rect", { x: x, y: y, width: w, height: 11, rx: 4, fill: "rgba(255,255,255,0.05)", stroke: C.line, "stroke-width": 0.75 }, parent);
    var fill = S("rect", { x: x, y: y, width: 0, height: 11, rx: 4, fill: color }, parent);
    var vt = TX(parent, x + w + 10, y + 10, "", { "font-size": 13, "font-weight": 700, fill: color });
    return {
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / m));
        vt.textContent = v.toFixed(2);
      }
    };
  }  function fade(t, d, sp) { return clamp((t - d) * (sp || 4), 0, 1); }

  // Scene 1: one model, two jobs
  step("InCoder is one 6.7B transformer that both writes code from scratch and fills holes in code.",
    "InCoder - ICLR 2023",
    function (g) {
      var o = [];
      var c1 = card(g, 60, 130, 395, 175, "Synthesis (writes new code)", C.teal);
      line(c1, 80, 205, "prompt: left context only", { "font-size": 14 });
      line(c1, 80, 235, "e.g. docstring in, function body out", { "font-size": 14 });
      line(c1, 80, 265, "HumanEval pass@1: 15.2 (6.7B)", { "font-size": 14, fill: C.teal });
      var c2 = card(g, 505, 130, 395, 175, "Infilling (edits a hole)", C.orange);
      line(c2, 525, 205, "prompt: left ctx + blank + right ctx", { "font-size": 14 });
      line(c2, 525, 235, "generate tokens into the blank span", { "font-size": 14 });
      line(c2, 525, 265, "single-line pass rate: 69.0", { "font-size": 14, fill: C.orange });
      o.push(c1, c2);
      var h = TX(g, 480, 370, "Same 6.7B checkpoint - no fine-tuning for any task", { "font-size": 18, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      o.push(h);
      var up = function (t) {
        for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.09));
      };
      return { update: up };
    });

  // Scene 2: training recipe
  step("Training is pure data construction: blank random spans, move them to the end, keep the plain causal loss.",
    "InCoder - ICLR 2023",
    function (g) {
      var o = [];
      var a = card(g, 50, 140, 260, 180, "1. Mask random spans", C.blue);
      line(a, 70, 215, "pick 1+ contiguous code regions", { "font-size": 13 });
      line(a, 70, 243, "replace each with blank mask", { "font-size": 13 });
      line(a, 70, 271, "tokens, marking the spot", { "font-size": 13 });
      var b = card(g, 350, 140, 260, 180, "2. Move span to end", C.orange);
      line(b, 370, 215, "relocate the span after all", { "font-size": 13 });
      line(b, 370, 243, "remaining code, right after", { "font-size": 13 });
      line(b, 370, 271, "the END_MASK sentinel", { "font-size": 13 });
      var c = card(g, 650, 140, 260, 180, "3. Plain causal loss", C.teal);
      line(c, 670, 215, "standard next-token objective", { "font-size": 13 });
      line(c, 670, 243, "on the rearranged file; no new", { "font-size": 13 });
      line(c, 670, 271, "loss, no new architecture", { "font-size": 13 });
      o.push(a, b, c);
      var ar1 = arrow(g, 315, 230, 345, 230, C.grey);
      var ar2 = arrow(g, 615, 230, 645, 230, C.grey);
      o.push(ar1, ar2);
      var l1 = TX(g, 480, 390, "Corpus: ~670,000 permissive repos, 28+ languages, 52B tokens", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var l2 = TX(g, 480, 420, "248 V100 GPUs for 24 days, one epoch", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      o.push(l1, l2);
      var up = function (t) {
        for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.08));
      };
      return { update: up };
    });

  // Scene 3: the rearranged file
  step("After the move, the masked span sits last, so its causal window already contains the whole rest of the file.",
    "InCoder - ICLR 2023",
    function (g) {
      var o = [];
      var blocks = [
        { x: 60, w: 160, label: "left context", fill: "rgba(45,212,167,0.15)", stroke: C.teal, tc: C.teal },
        { x: 232, w: 180, label: "rest of file", fill: "rgba(90,167,240,0.15)", stroke: C.blue, tc: C.blue },
        { x: 424, w: 120, label: "END_MASK", fill: "rgba(245,166,35,0.15)", stroke: C.orange, tc: C.orange },
        { x: 556, w: 170, label: "masked span", fill: "rgba(240,96,96,0.15)", stroke: C.red, tc: C.red }
      ];
      for (var i = 0; i < blocks.length; i++) {
        var b = blocks[i];
        var r = S("rect", { x: b.x, y: 170, width: b.w, height: 58, rx: 8, fill: b.fill, stroke: b.stroke, "stroke-width": 1.5 }, g);
        var t = TX(g, b.x + b.w / 2, 204, b.label, { "font-size": 15, "font-weight": 700, fill: b.tc, "text-anchor": "middle" });
        o.push(r, t);
      }
      var ar = arrow(g, 640, 250, 140, 250, C.orange);
      var al = TX(g, 390, 285, "span sees both sides at once", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      o.push(ar, al);
      var l1 = TX(g, 480, 360, "Predicting the span at the end, the causal attention window already", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var l2 = TX(g, 480, 388, "holds everything before it - bidirectional context, still causal.", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      o.push(l1, l2);
      var up = function (t) {
        for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.06));
      };
      return { update: up };
    });

  // Scene 4: inference and zero-shot tasks
  step("At inference the prompt decides the behavior: docstring in, code out; blank span in, filled code out.",
    "InCoder - ICLR 2023",
    function (g) {
      var o = [];
      var a = card(g, 60, 130, 400, 205, "Infilling at inference", C.orange);
      line(a, 80, 205, "prompt: left ctx + [blank] + right ctx", { "font-size": 14 });
      line(a, 80, 233, "generate until END_MASK is emitted", { "font-size": 14 });
      line(a, 80, 261, "splice the region back into the hole", { "font-size": 14 });
      line(a, 80, 293, "multi-line pass rate: 38.6", { "font-size": 14, fill: C.orange });
      var b = card(g, 500, 130, 400, 205, "Zero-shot editing tasks", C.teal);
      line(b, 520, 205, "return-type prediction: 58.1 acc", { "font-size": 14 });
      line(b, 520, 233, "variable renaming: 30.6 acc", { "font-size": 14 });
      line(b, 520, 261, "docstrings: BLEU 18.27 zero-shot", { "font-size": 14 });
      line(b, 520, 293, "vs 48.3 for supervised TypeWriter", { "font-size": 14, fill: C.dim });
      o.push(a, b);
      var h = TX(g, 480, 390, "The weights stay fixed; only the prompt changes.", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      o.push(h);
      var up = function (t) {
        for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.08));
      };
      return { update: up };
    });

  // Scene 5: results bars (Table 1)
  step("Single- and multi-line infilling on HumanEval: causal-masked inference beats generation and reranking (Table 1).",
    "InCoder - ICLR 2023",
    function (g) {
      var bars = [];
      var o = [];
      function barP(parent, x, y, w, label, value, max, color) {
        var grp = S("g", {}, parent);
        if (label) TX(grp, x, y - 8, label, { "font-size": 13 });
        S("rect", { x: x, y: y, width: w, height: 18, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
        var fill = S("rect", { x: x, y: y, width: 0, height: 18, rx: 6, fill: color }, grp);
        var vt = TX(grp, x + w + 12, y + 14, "", { "font-size": 14, "font-weight": 700, fill: color });
        function __set(t) {
          var v = value * clamp(t, 0, 1);
          fill.setAttribute("width", Math.max(0, w * v / max));
          vt.textContent = v.toFixed(1);
        }
        return { g: grp, __set: __set };
      }
      var t1 = TX(g, 205, 132, "Single-line infilling (pass rate)", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      var t2 = TX(g, 725, 132, "Multi-line infilling (pass rate)", { "font-size": 15, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      o.push(t1, t2);
      var left = [["InCoder CM", 69.0, C.teal], ["code-davinci-001", 63.0, C.blue], ["InCoder L-R rerank", 54.9, C.grey], ["InCoder L-R", 48.2, C.grey]];
      var right = [["InCoder CM", 38.6, C.teal], ["code-davinci-001", 37.8, C.blue], ["InCoder L-R rerank", 28.2, C.grey], ["InCoder L-R", 24.9, C.grey]];
      for (var i = 0; i < 4; i++) {
        bars.push(barP(g, 90, 160 + i * 48, 230, left[i][0], left[i][1], 75, left[i][2]));
        bars.push(barP(g, 610, 160 + i * 48, 230, right[i][0], right[i][1], 75, right[i][2]));
        o.push(bars[bars.length - 2].g, bars[bars.length - 1].g);
      }
      var note = TX(g, 480, 400, "Table 1: reranking = K = 10 samples rescored by total log prob; CM = causal-masked infilling", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      o.push(note);
      var up = function (t) {
        for (var k = 0; k < bars.length; k++) bars[k].__set(t);
        for (var k2 = 0; k2 < o.length; k2++) o[k2].setAttribute("opacity", fade(t, k2 * 0.06));
      };
      return { update: up };
    });

  // Scene 6: headline
  step("Headline: one checkpoint, zero-shot across infilling, documentation, typing, renaming, and synthesis.",
    "InCoder - ICLR 2023",
    function (g) {
      var o = [];
      var stats = [
        { x: 120, v: "69.0", l1: "single-line", l2: "pass rate", c: C.teal },
        { x: 330, v: "38.6", l1: "multi-line", l2: "pass rate", c: C.teal },
        { x: 540, v: "18.27", l1: "docstring", l2: "BLEU (zero-shot)", c: C.orange },
        { x: 780, v: "58.1", l1: "return-type", l2: "accuracy", c: C.blue }
      ];
      for (var i = 0; i < stats.length; i++) {
        var s = stats[i];
        var v = TX(g, s.x, 220, s.v, { "font-size": 40, "font-weight": 700, fill: s.c, "text-anchor": "middle" });
        var l1 = TX(g, s.x, 258, s.l1, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        var l2 = TX(g, s.x, 278, s.l2, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        o.push(v, l1, l2);
      }
      var h = TX(g, 480, 360, "One 6.7B checkpoint: zero-shot infilling, docs, types, renaming + synthesis", { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var s2 = TX(g, 480, 396, "causal masking is all it takes - ICLR 2023", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      o.push(h, s2);
      var up = function (t) {
        for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.07));
      };
      return { update: up };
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
    TX(svg, 40, 54, "InCoder: mask, move, and infill code", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One 6.7B model that synthesizes and edits code with a plain causal loss", { "font-size": 17, fill: C.sub });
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