/* ColBERTv2: Cheap Token Retrieval — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/colbertv2-naacl2022.js"></script>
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
  /* arrow: horizontal line with head at right end; .grow(e) animates it 0→1 */
  function arrow(g, x, y, len, color, w) {
    var grp = S("g", {}, g);
    var ln = S("line", { x1: x, y1: y, x2: x + 2, y2: y, stroke: color, "stroke-width": w || 3 }, grp);
    var hd = S("path", { d: "M" + (x + len) + " " + y + " l-9 -5 v10 z", fill: color, opacity: 0 }, grp);
    return {
      g: grp,
      grow: function (e) {
        ln.setAttribute("x2", x + Math.max(2, len * e - 9));
        hd.setAttribute("transform", "translate(" + (-(1 - e) * len) + ",0)");
        hd.setAttribute("opacity", e > 0.03 ? 1 : 0);
      }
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
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

function box(g, x, y, w, h, fill, stroke) {
  return S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: fill || "none",
    stroke: stroke || C.line, "stroke-width": 1.5}, g);
}
function ramp(t, t0, d) { return clamp((t - t0) / d, 0, 1); }
function chip(g, x, y, w, h, label, color, fs) {
  box(g, x, y, w, h, "#1a222c", color);
  return TX(g, x + w / 2, y + h / 2 + 5, label, {"text-anchor": "middle", fill: color,
    "font-size": fs || 14});
}
function arrow(g, x1, y1, x2, y2, color) {
  const col = color || C.sub;
  const grp = S("g", {}, g);
  S("line", {x1: x1, y1: y1, x2: x2, y2: y2 - 6, stroke: col, "stroke-width": 2}, grp);
  S("polygon", {points: (x2 - 4) + "," + (y2 - 8) + " " + x2 + "," + y2 + " " + (x2 + 4) + "," + (y2 - 8),
    fill: col}, grp);
  return grp;
}
function flatify(els) {
  const flat = [];
  els.forEach(e => { if (Array.isArray(e[0])) e[0].forEach(el => flat.push([el, e[1]])); else flat.push(e); });
  return flat;
}

step("Train the late-interaction base", "one query, one labeled positive, BM25 negatives", function (g) {
  const els = [];
  els.push([chip(g, 90, 130, 200, 44, "query q", C.blue, 15), 0.06]);
  els.push([chip(g, 380, 130, 200, 44, "passage d+  (labeled)", C.teal, 13), 0.12]);
  els.push([chip(g, 670, 130, 200, 44, "passage d-  (BM25)", C.red, 14), 0.18]);
  els.push([arrow(g, 190, 174, 300, 236, C.blue), 0.24]);
  els.push([arrow(g, 480, 174, 440, 236, C.teal), 0.28]);
  els.push([arrow(g, 770, 174, 620, 236, C.red), 0.32]);
  els.push([box(g, 240, 240, 480, 88, "#141b23", C.blue), 0.38]);
  els.push([TX(g, 480, 270, "ColBERT trained on MS MARCO triples", {"text-anchor": "middle", fill: C.ink, "font-size": 15, "font-weight": 700}), 0.42]);
  els.push([TX(g, 480, 298, "score(q, d) = sum over query tokens of max_j  Qi . Dj", {"text-anchor": "middle", fill: C.sub, "font-size": 13}), 0.46]);
  els.push([TX(g, 90, 372, "Every query token vector picks its best-matching passage token", {fill: C.sub, "font-size": 14}), 0.54]);
  els.push([TX(g, 90, 398, "and the maxima are summed - that is MaxSim.", {fill: C.sub, "font-size": 14}), 0.58]);
  els.push([chip(g, 90, 424, 780, 40, "Problem: BM25 negatives are noisy - some are actually relevant (false negatives)", C.orange, 13), 0.68]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Denoise the supervision", "a 22M cross-encoder scores every candidate", function (g) {
  const els = [];
  els.push([chip(g, 70, 128, 250, 44, "base ColBERT indexes corpus", C.dim, 13), 0.06]);
  els.push([arrow(g, 195, 172, 195, 214, C.dim), 0.12]);
  els.push([chip(g, 70, 218, 250, 44, "retrieve top passages per query", C.blue, 13), 0.16]);
  els.push([arrow(g, 320, 240, 380, 240, C.blue), 0.22]);
  els.push([box(g, 384, 196, 280, 88, "#141b23", C.orange), 0.26]);
  els.push([TX(g, 524, 226, "MiniLM cross-encoder (22M)", {"text-anchor": "middle", fill: C.orange, "font-size": 14, "font-weight": 700}), 0.3]);
  els.push([TX(g, 524, 252, "jointly encodes q + passage,", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.34]);
  els.push([TX(g, 524, 272, "giving soft relevance scores", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.36]);
  els.push([arrow(g, 664, 240, 724, 240, C.orange), 0.42]);
  els.push([chip(g, 728, 218, 165, 44, "64-way tuples", C.teal, 13), 0.46]);
  els.push([TX(g, 90, 330, "Train the retriever to match the soft scores (KL divergence),", {fill: C.ink, "font-size": 15}), 0.54]);
  els.push([TX(g, 90, 356, "plus cross-entropy on in-batch negatives - no hard 0/1 labels.", {fill: C.ink, "font-size": 15}), 0.58]);
  els.push([chip(g, 90, 400, 780, 40, "A high-scoring 'negative' is no longer punished - the noise stops training the model", C.teal, 13), 0.68]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Refresh the index once", "better negatives, better model, repeat", function (g) {
  const els = [];
  els.push([chip(g, 90, 140, 300, 48, "distilled retriever (round 1)", C.teal, 14), 0.06]);
  els.push([arrow(g, 240, 188, 240, 232, C.teal), 0.12]);
  els.push([chip(g, 90, 236, 300, 48, "re-index all training passages", C.blue, 14), 0.16]);
  els.push([arrow(g, 390, 260, 470, 260, C.blue), 0.22]);
  els.push([chip(g, 474, 236, 300, 48, "re-mine the negatives", C.blue, 14), 0.26]);
  els.push([arrow(g, 624, 236, 624, 192, C.blue), 0.32]);
  els.push([chip(g, 474, 140, 300, 48, "distill again (round 2)", C.teal, 14), 0.36]);
  els.push([S("path", {d: "M 774 164 C 850 164 850 260 780 260", fill: "none", stroke: C.dim, "stroke-width": 1.5}, g), 0.44]);
  els.push([TX(g, 812, 222, "repeat", {"text-anchor": "middle", fill: C.dim, "font-size": 12}), 0.48]);
  els.push([TX(g, 90, 340, "The second pass samples negatives with a better retriever,", {fill: C.sub, "font-size": 14}), 0.56]);
  els.push([TX(g, 90, 366, "so round 2 trains on harder, cleaner comparisons.", {fill: C.sub, "font-size": 14}), 0.6]);
  els.push([chip(g, 90, 404, 780, 40, "Cost: two distillation rounds - then never again; the recipe is fixed", C.orange, 13), 0.7]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Cluster, then store a residual", "256 bytes become 20-36 bytes", function (g) {
  const els = [];
  els.push([S("circle", {cx: 190, cy: 250, r: 7, fill: C.teal}, g), 0.06]);
  els.push([S("circle", {cx: 214, cy: 238, r: 7, fill: C.teal}, g), 0.09]);
  els.push([S("circle", {cx: 178, cy: 272, r: 7, fill: C.teal}, g), 0.12]);
  els.push([S("circle", {cx: 226, cy: 268, r: 7, fill: C.teal}, g), 0.15]);
  els.push([S("circle", {cx: 420, cy: 180, r: 7, fill: C.orange}, g), 0.2]);
  els.push([S("circle", {cx: 448, cy: 168, r: 7, fill: C.orange}, g), 0.23]);
  els.push([S("circle", {cx: 408, cy: 158, r: 7, fill: C.orange}, g), 0.26]);
  els.push([TX(g, 196, 320, "'photos' sense", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.3]);
  els.push([TX(g, 428, 130, "'tornado' sense", {"text-anchor": "middle", fill: C.orange, "font-size": 13}), 0.34]);
  els.push([TX(g, 300, 240, "same word, different clusters (Fig. 2)", {fill: C.dim, "font-size": 13}), 0.38]);
  els.push([S("line", {x1: 196, y1: 252, x2: 260, y2: 252, stroke: C.dim, "stroke-width": 1.5}, g), 0.42]);
  els.push([box(g, 560, 150, 330, 140, "#141b23", C.blue), 0.46]);
  els.push([TX(g, 725, 182, "store per token vector:", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.5]);
  els.push([TX(g, 725, 212, "centroid id  =  4 bytes", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.54]);
  els.push([TX(g, 725, 238, "1-2 bit residual  =  16-32 bytes", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.58]);
  els.push([TX(g, 725, 268, "total: 20-36 B  (was 256 B)", {"text-anchor": "middle", fill: C.orange, "font-size": 14, "font-weight": 700}), 0.62]);
  els.push([chip(g, 90, 396, 800, 40, "2-bit residuals leave MS MARCO MRR@10 unchanged: 36.2 vs 36.2 uncompressed (Appendix B)", C.teal, 13), 0.72]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("One inverted list per centroid", "the query only probes a few lists", function (g) {
  const els = [];
  els.push([box(g, 90, 130, 380, 84, "#141b23", C.teal), 0.06]);
  els.push([TX(g, 110, 158, "centroid 'photos'", {fill: C.teal, "font-size": 14, "font-weight": 700}), 0.1]);
  els.push([TX(g, 110, 188, "ids:  41  97  1103  20511  ...", {fill: C.sub, "font-size": 13}), 0.14]);
  els.push([box(g, 90, 232, 380, 84, "#141b23", C.orange), 0.18]);
  els.push([TX(g, 110, 260, "centroid 'tornado'", {fill: C.orange, "font-size": 14, "font-weight": 700}), 0.22]);
  els.push([TX(g, 110, 290, "ids:  8   445   6992  ...", {fill: C.sub, "font-size": 13}), 0.26]);
  els.push([box(g, 90, 334, 380, 84, "#141b23", C.dim), 0.3]);
  els.push([TX(g, 110, 362, "centroid 'bank'", {fill: C.dim, "font-size": 14, "font-weight": 700}), 0.34]);
  els.push([TX(g, 110, 392, "ids:  77  300  3011  ...", {fill: C.sub, "font-size": 13}), 0.38]);
  els.push([chip(g, 560, 180, 330, 48, "query token vector Qi", C.blue, 14), 0.46]);
  els.push([arrow(g, 560, 204, 480, 172, C.teal), 0.52]);
  els.push([arrow(g, 560, 210, 480, 274, C.orange), 0.56]);
  els.push([TX(g, 560, 290, "probe only the nprobe", {fill: C.sub, "font-size": 13}), 0.6]);
  els.push([TX(g, 560, 312, "nearest centroid lists", {fill: C.sub, "font-size": 13}), 0.62]);
  els.push([TX(g, 560, 360, "count of centroids grows with", {fill: C.dim, "font-size": 12}), 0.66]);
  els.push([TX(g, 560, 380, "the square root of corpus size", {fill: C.dim, "font-size": 12}), 0.68]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Probe, bound, rerank - then win", "state of the art on 22 of 28 tests", function (g) {
  const els = [];
  els.push([chip(g, 70, 122, 240, 40, "probe lists -> lower bounds", C.blue, 12), 0.04]);
  els.push([arrow(g, 310, 142, 360, 142, C.blue), 0.08]);
  els.push([chip(g, 364, 122, 240, 40, "exact MaxSim rerank", C.teal, 12), 0.12]);
  els.push([TX(g, 70, 206, "MS MARCO dev MRR@10", {fill: C.ink, "font-size": 15, "font-weight": 700}), 0.18]);
  els.push([TX(g, 90, 248, "ColBERT", {fill: C.dim, "font-size": 13}), 0.22]);
  els.push([S("rect", {x: 250, y: 234, width: 216, height: 20, rx: 4, fill: C.dim}, g), 0.26]);
  els.push([TX(g, 476, 249, "36.0", {fill: C.dim, "font-size": 13}), 0.3]);
  els.push([TX(g, 90, 284, "SPLADEv2", {fill: C.sub, "font-size": 13}), 0.34]);
  els.push([S("rect", {x: 250, y: 270, width: 221, height: 20, rx: 4, fill: C.sub}, g), 0.38]);
  els.push([TX(g, 481, 285, "36.8", {fill: C.sub, "font-size": 13}), 0.42]);
  els.push([TX(g, 90, 320, "RocketQAv2", {fill: C.sub, "font-size": 13}), 0.46]);
  els.push([S("rect", {x: 250, y: 306, width: 233, height: 20, rx: 4, fill: C.sub}, g), 0.5]);
  els.push([TX(g, 493, 321, "38.8", {fill: C.sub, "font-size": 13}), 0.54]);
  els.push([TX(g, 90, 356, "ColBERTv2", {fill: C.teal, "font-size": 13, "font-weight": 700}), 0.58]);
  els.push([S("rect", {x: 250, y: 342, width: 238, height: 20, rx: 4, fill: C.teal}, g), 0.62]);
  els.push([TX(g, 498, 357, "39.7", {fill: C.teal, "font-size": 13, "font-weight": 700}), 0.66]);
  els.push([chip(g, 560, 234, 330, 44, "index: 154 GiB -> 16-25 GiB", C.orange, 14), 0.72]);
  els.push([chip(g, 560, 292, 330, 44, "best on 22 of 28 OOD tests", C.teal, 13), 0.78]);
  els.push([chip(g, 560, 350, 330, 44, "LoTTE pooled: 71.6 success@5", C.blue, 13), 0.84]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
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
    TX(svg, 40, 54, "ColBERTv2: Cheap Token Retrieval", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Residual compression + denoised distillation - NAACL 2022", { "font-size": 17, fill: C.sub });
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