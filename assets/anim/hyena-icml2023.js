/* Hyena (arXiv 2302.10866, ICML 2023) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/hyena-icml2023.js"></script>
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
  function box(parent, x, y, w, h, color, label, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: color, "stroke-width": 1.6 }, parent);
    if (label) TX(parent, x + w / 2, y + h / 2 + (fs || 15) * 0.35, label,
      { "font-size": fs || 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return r;
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), a1 = ang + 2.6, a2 = ang - 2.6;
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a1), y2: y2 + 8 * Math.sin(a1), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
    S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(a2), y2: y2 + 8 * Math.sin(a2), stroke: color || C.dim, "stroke-width": 1.8 }, parent);
  }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc"
  };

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
  /* ============ scene 1 — attention's matrix vs Hyena's factorization ============ */
  step("Attention builds an L-by-L data-controlled matrix; Hyena writes the same job as a short product of structured pieces.",
    "Properties kept: data control, sublinear parameter scaling, unrestricted context — at O(N·L·log2 L) instead of O(L²)",
    function (g) {
      TX(g, 60, 128, "Attention operator", { "font-size": 18, "font-weight": 800, fill: C.blue });
      TX(g, 520, 128, "Hyena operator (order 2)", { "font-size": 18, "font-weight": 800, fill: C.teal });
      var cellsA = [], i, j, r;
      for (i = 0; i < 9; i++) for (j = 0; j < 9; j++) {
        var on = (i * 7 + j * 3) % 5 !== 0;
        cellsA.push(S("rect", { x: 70 + j * 19, y: 150 + i * 19, width: 16, height: 16,
          fill: on ? C.blue : C.line, opacity: 0 }, g));
      }
      TX(g, 70, 340, "every cell = a lookup between two positions", { "font-size": 15, fill: C.sub });
      var mats = [], xs = [520, 610, 700], names = ["D¹ₓ", "S¹ₕ", "D²ₓ S²ₕ"];
      for (r = 0; r < 3; r++) {
        var grp = [];
        for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) {
          var diag = (r === 0 || r === 2) ? (i === j) : (j <= i);
          if (diag) grp.push(S("rect", { x: xs[r] + j * 12, y: 150 + i * 12, width: 10, height: 10,
            fill: r === 1 ? C.teal : C.violet, opacity: 0 }, g));
        }
        mats.push(grp);
        TX(g, xs[r], 240, names[r], { "font-size": 15, fill: C.sub });
      }
      TX(g, 520, 340, "gate diagonals × Toeplitz filters — never built", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 240, c: C.blue, label: "attention cost" },
        { x: 660, c: C.teal, label: "Hyena cost" }
      ]);
      var allA = cellsA, allM = mats;
      return { update: function (t) {
        for (var k = 0; k < allA.length; k++) allA[k].setAttribute("opacity", ease(clamp(t * 2.2 - (k % 17) * 0.02, 0, 1)));
        for (var m = 0; m < allM.length; m++) for (var k2 = 0; k2 < allM[m].length; k2++)
          allM[m][k2].setAttribute("opacity", ease(clamp(t * 2.2 - 0.4 - k2 * 0.01, 0, 1)));
        ctr.set(t > 0.6 ? ["L²", "N·L·log₂ L"] : ["", ""]);
      } };
    });

  /* ============ scene 2 — the recurrence ============ */
  step("One Hyena layer: project into v and gates, then alternate an implicit long convolution with element-wise gating.",
    "Filters come from FFN(positional encodings) × exponential decay window; convolution runs in the FFT domain",
    function (g) {
      var bs = [], i;
      var labels = ["u", "v = z¹", "h₁ ∗ z", "⊙ x¹", "h₂ ∗ z", "⊙ x²", "y = z³"];
      var cols = [C.dim, C.blue, C.teal, C.violet, C.teal, C.violet, C.teal];
      for (i = 0; i < 7; i++) bs.push(box(g, 40 + i * 108, 190, 96, 46, cols[i], labels[i], 16));
      function arw(x1, y1, x2, y2, col) {
        var gg = S("g", { opacity: 0 }, g);
        S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 1.8 }, gg);
        var ang = Math.atan2(y2 - y1, x2 - x1);
        S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(ang + 2.6), y2: y2 + 8 * Math.sin(ang + 2.6), stroke: col, "stroke-width": 1.8 }, gg);
        S("line", { x1: x2, y1: y2, x2: x2 + 8 * Math.cos(ang - 2.6), y2: y2 + 8 * Math.sin(ang - 2.6), stroke: col, "stroke-width": 1.8 }, gg);
        return gg;
      }
      var ar = [];
      for (i = 0; i < 6; i++) ar.push(arw(140 + i * 108, 213, 146 + i * 108, 213, C.sub));
      var fb = box(g, 300, 108, 250, 44, C.orange, "FFN(pos enc) × Window", 15);
      var fa = [arw(360, 152, 300, 188, C.orange), arw(520, 152, 516, 188, C.orange)];
      TX(g, 60, 290, "z¹ = v", { "font-size": 15, fill: C.sub });
      TX(g, 276, 290, "z² = x¹ ⊙ (h₁ ∗ z¹)", { "font-size": 15, fill: C.sub });
      TX(g, 500, 290, "z³ = x² ⊙ (h₂ ∗ z²) = y", { "font-size": 15, fill: C.sub });
      TX(g, 60, 330, "order N = repeat this alternation N times", { "font-size": 15, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "alternating primitives" },
        { x: 640, c: C.blue, label: "cost growth in L" }
      ]);
      var els = bs.concat(fa);
      return { update: function (t) {
        for (var k = 0; k < els.length; k++) els[k].setAttribute("opacity", ease(clamp(t * 2.4 - k * 0.09, 0, 1)));
        for (var k2 = 0; k2 < ar.length; k2++) ar[k2].setAttribute("opacity", ease(clamp(t * 2.4 - k2 * 0.12 - 0.1, 0, 1)));
        ctr.set(t > 0.75 ? ["2", "L log₂ L"] : ["", ""]);
      } };
    });

  /* ============ scene 3 — associative recall collapse ============ */
  step("Associative recall (vocab 30): Hyena keeps ~100% while every attention-free rival collapses as sequences grow.",
    "30k tokens, then 131k tokens. Table 4.2; all models share width and 2 layers",
    function (g) {
      var hdr = TX(g, 60, 122, "accuracy (%) — 30k tokens", { "font-size": 17, "font-weight": 800, fill: C.ink });
      var rows = [
        { n: "Hyena", c: C.teal, a: 100.0, b: 97.2 },
        { n: "FlashTransformer", c: C.blue, a: 32.4, b: -1 },
        { n: "RWKV", c: C.violet, a: 12.4, b: 2.3 },
        { n: "H3", c: C.orange, a: 8.4, b: 0.6 },
        { n: "GSS", c: C.red, a: 5.3, b: 0.1 },
        { n: "AFT-conv", c: C.dim, a: 2.3, b: 0.8 }
      ];
      var bars = [], vals = [], i;
      for (i = 0; i < 6; i++) {
        TX(g, 60, 152 + i * 47, rows[i].n, { "font-size": 16, fill: C.sub });
        bars.push(S("rect", { x: 250, y: 138 + i * 47, width: 0, height: 24, fill: rows[i].c, rx: 3 }, g));
        vals.push(TX(g, 258, 156 + i * 47, "", { "font-size": 15, fill: C.ink }));
      }
      var ctr = makeCounters(g, [
        { x: 260, c: C.teal, label: "Hyena @ 131k" },
        { x: 620, c: C.red, label: "GSS @ 131k" }
      ]);
      return { update: function (t) {
        var sw = t > 0.55;
        hdr.textContent = sw ? "accuracy (%) — 131k tokens" : "accuracy (%) — 30k tokens";
        var e = ease(clamp(t * 2.0, 0, 1));
        for (i = 0; i < 6; i++) {
          var v = sw ? rows[i].b : rows[i].a;
          if (v < 0) { bars[i].setAttribute("width", 4); vals[i].textContent = "does not fit"; }
          else {
            var w = 450 * (v / 100) * e;
            bars[i].setAttribute("width", Math.max(w, 2));
            vals[i].textContent = (sw ? v.toFixed(1) : rows[i].a.toFixed(1)) + (sw ? "" : " %");
            vals[i].setAttribute("x", 258 + w);
          }
        }
        ctr.set(sw ? ["97.2", "0.1"] : ["100.0", "5.3"]);
      } };
    });

  /* ============ scene 4 — runtime crossover ============ */
  step("Runtime benchmark (batch 64, fused CUDA FFTConv kernel): Hyena crosses over with attention at length 2048.",
    "Schematic of Figure 4.3. Against FlashAttention the crossover is between 4096 and 8196 (the paper's range)",
    function (g) {
      TX(g, 60, 122, "forward runtime vs sequence length (schematic)", { "font-size": 17, "font-weight": 800, fill: C.ink });
      S("line", { x1: 100, y1: 400, x2: 780, y2: 400, stroke: C.line, "stroke-width": 1 }, g);
      S("line", { x1: 100, y1: 400, x2: 100, y2: 150, stroke: C.line, "stroke-width": 1 }, g);
      var ticks = ["1k", "2k", "8k", "64k"], txs = [100, 212, 436, 780];
      for (var i = 0; i < 4; i++) TX(g, txs[i], 424, ticks[i], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var pA = S("polyline", { points: "", fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
      var pF = S("polyline", { points: "", fill: "none", stroke: C.teal, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, g);
      var pH = S("polyline", { points: "", fill: "none", stroke: C.red, "stroke-width": 3 }, g);
      var lg = [[C.red, "Hyena"], [C.blue, "Attention"], [C.teal, "FlashAttention"]];
      for (i = 0; i < 3; i++) {
        S("rect", { x: 480 + i * 105, y: 148, width: 22, height: 4, fill: lg[i][0] }, g);
        TX(g, 508 + i * 105, 155, lg[i][1], { "font-size": 14, fill: C.sub });
      }
      var mk = TX(g, 240, 348, "crossover @2048", { "font-size": 14, fill: C.orange });
      function pts(fn) {
        var s = "", n = 24;
        for (var k = 0; k <= n; k++) { var f = k / n; s += (100 + f * 680) + "," + (400 - fn(f) * 250) + " "; }
        return s;
      }
      var ctr = makeCounters(g, [
        { x: 300, c: C.red, label: "speedup @ 8K" },
        { x: 640, c: C.red, label: "speedup @ 64K" }
      ]);
      return { update: function (t) {
        var e = ease(clamp(t * 1.6, 0, 1));
        var n = Math.max(2, Math.round(24 * e));
        function sub(fn) { var s = ""; for (var k = 0; k <= n; k++) { var f = k / 24; s += (100 + f * 680) + "," + (400 - fn(f) * 250) + " "; } return s; }
        pA.setAttribute("points", sub(function (f) { return 0.06 + 0.94 * Math.pow(f, 2.6); }));
        pF.setAttribute("points", sub(function (f) { return 0.03 + 0.9 * Math.pow(clamp((f - 0.25) / 0.75, 0, 1), 2.2); }));
        pH.setAttribute("points", sub(function (f) { return 0.10 + 0.10 * f; }));
        mk.setAttribute("opacity", t > 0.5 ? 1 : 0);
        ctr.set(t > 0.8 ? ["2×", "100×"] : ["", ""]);
      } };
    });

  /* ============ scene 5 — headline: Transformer quality, less compute ============ */
  step("Headline: Hyena matches GPT quality on The Pile with 20% less training FLOPs (table shows 4.77 vs 3.93), and matches a Transformer on WikiText103.",
    "355M models on The Pile (Table 4.4); 125M WikiText103 (Table 4.3); few-shot SuperGLUE (Table 4.6)",
    function (g) {
      TX(g, 60, 128, "The Pile, 355M, 15B tokens — training FLOPs", { "font-size": 17, "font-weight": 800, fill: C.ink });
      var b1 = S("rect", { x: 70, y: 150, width: 0, height: 30, fill: C.blue, rx: 3 }, g);
      var b2 = S("rect", { x: 70, y: 196, width: 0, height: 30, fill: C.teal, rx: 3 }, g);
      TX(g, 320, 172, "GPT — 4.77", { "font-size": 16, fill: C.blue });
      TX(g, 320, 218, "Hyena-2 — 3.93", { "font-size": 16, fill: C.teal });
      TX(g, 560, 128, "WikiText103, 125M — perplexity", { "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(g, 560, 172, "Transformer 18.6", { "font-size": 16, fill: C.sub });
      TX(g, 560, 200, "Hyena-3-slim 18.5", { "font-size": 16, fill: C.teal });
      TX(g, 560, 240, "SuperGLUE few-shot avg", { "font-size": 16, fill: C.sub });
      TX(g, 560, 268, "Hyena 49.3 · GPTNeo 49.1", { "font-size": 16, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "FLOP reduction (table)" },
        { x: 520, c: C.blue, label: "claim (abstract)" },
        { x: 760, c: C.red, label: "faster @ 64K" }
      ]);
      return { update: function (t) {
        var e = ease(clamp(t * 1.8, 0, 1));
        b1.setAttribute("width", 240 * e);
        b2.setAttribute("width", 240 * (3.93 / 4.77) * e);
        ctr.set(t > 0.7 ? ["−17.6%", "20%", "100×"] : ["", "", ""]);
      } };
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
    TX(svg, 40, 54, "Hyena: convolutions + gates, no attention", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A recurrence of implicit long convolutions and data-controlled gates reaches Transformer quality.",
      { "font-size": 17, fill: C.sub });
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