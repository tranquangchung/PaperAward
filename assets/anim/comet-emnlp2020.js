/* COMET: A Neural Metric for MT — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/comet-emnlp2020.js"></script>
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

step("Why does MT need a new metric?", "WMT 2019: the shared task that exposed the gap", function (g) {
  const els = [];
  els.push([box(g, 70, 126, 370, 118, "#141b23", C.red), 0.04]);
  els.push([TX(g, 255, 158, "153", {"text-anchor": "middle", fill: C.red, "font-size": 42, "font-weight": 700}), 0.08]);
  els.push([TX(g, 255, 188, "machine-translation systems", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.1]);
  els.push([TX(g, 255, 214, "submitted to WMT 2019", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.12]);
  els.push([box(g, 520, 126, 370, 118, "#141b23", C.orange), 0.16]);
  els.push([TX(g, 705, 158, "24", {"text-anchor": "middle", fill: C.orange, "font-size": 42, "font-weight": 700}), 0.2]);
  els.push([TX(g, 705, 188, "evaluation metrics", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.22]);
  els.push([TX(g, 705, 214, "submitted alongside them", {"text-anchor": "middle", fill: C.sub, "font-size": 12}), 0.24]);
  els.push([TX(g, 70, 286, "BLEU counts n-gram overlap with a reference, not meaning.", {fill: C.ink, "font-size": 15}), 0.34]);
  els.push([TX(g, 70, 314, "At the segment level its correlation with humans is weak,", {fill: C.ink, "font-size": 15}), 0.42]);
  els.push([TX(g, 70, 342, "so the very best systems become nearly indistinguishable.", {fill: C.red, "font-size": 15}), 0.5]);
  els.push([chip(g, 70, 396, 400, 40, "goal: predict human quality per segment", C.teal, 13), 0.6]);
  els.push([chip(g, 490, 396, 400, 40, "COMET: one cross-lingual encoder, thin heads", C.blue, 13), 0.66]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("One encoder reads all three segments", "Source, hypothesis and reference share XLM-RoBERTa", function (g) {
  const els = [];
  els.push([box(g, 80, 122, 220, 46, "#141b23", C.blue), 0.04]);
  els.push([TX(g, 190, 151, "source  s", {"text-anchor": "middle", fill: C.blue, "font-size": 15}), 0.06]);
  els.push([box(g, 370, 122, 220, 46, "#141b23", C.orange), 0.08]);
  els.push([TX(g, 480, 151, "hypothesis  h", {"text-anchor": "middle", fill: C.orange, "font-size": 15}), 0.1]);
  els.push([box(g, 660, 122, 220, 46, "#141b23", C.teal), 0.12]);
  els.push([TX(g, 770, 151, "reference  r", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.14]);
  els.push([arrow(g, 190, 168, 190, 210, C.blue), 0.18]);
  els.push([arrow(g, 480, 168, 480, 210, C.orange), 0.2]);
  els.push([arrow(g, 770, 168, 770, 210, C.teal), 0.22]);
  els.push([box(g, 140, 212, 680, 54, "#141b23", C.sub), 0.26]);
  els.push([TX(g, 480, 245, "XLM-RoBERTa (base) — one shared multilingual encoder", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.3]);
  els.push([arrow(g, 480, 266, 480, 302), 0.36]);
  els.push([box(g, 140, 304, 680, 54, "#141b23", C.sub), 0.4]);
  els.push([TX(g, 480, 331, "layer-wise pooling:  e = mu · Eᵀ α", {"text-anchor": "middle", fill: C.ink, "font-size": 15}), 0.44]);
  els.push([TX(g, 480, 350, "layer dropout p = 0.1 zeroes a random layer", {"text-anchor": "middle", fill: C.sub, "font-size": 11}), 0.46]);
  els.push([arrow(g, 480, 358, 480, 394), 0.52]);
  els.push([box(g, 140, 396, 680, 44, "#141b23", C.teal), 0.56]);
  els.push([TX(g, 480, 424, "average pooling → one sentence vector each for s, h, r", {"text-anchor": "middle", fill: C.teal, "font-size": 14}), 0.6]);
  els.push([TX(g, 140, 476, "Different encoder layers carry different signals — last-layer-only pooling loses them.", {fill: C.sub, "font-size": 13}), 0.7]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Head 1: regress a human score", "The Estimator learns what quality looks like", function (g) {
  const els = [];
  els.push([box(g, 70, 122, 820, 52, "#141b23", C.blue), 0.04]);
  els.push([TX(g, 480, 154, "x = [h; r;  h⊙s;  h⊙r;  |h−s|;  |h−r|]", {"text-anchor": "middle", fill: C.blue, "font-size": 17}), 0.08]);
  els.push([TX(g, 70, 204, "Products and differences expose semantic mismatches; the raw source s is left out:", {fill: C.ink, "font-size": 14}), 0.16]);
  els.push([TX(g, 70, 228, "adding it helped only 8 of 18 pairs, by +0.0009 tau on average.", {fill: C.red, "font-size": 14}), 0.2]);
  els.push([arrow(g, 480, 244, 480, 280), 0.26]);
  els.push([box(g, 330, 282, 300, 48, "#141b23", C.sub), 0.3]);
  els.push([TX(g, 480, 312, "feed-forward (2304, 1152)", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.34]);
  els.push([arrow(g, 480, 330, 480, 362), 0.38]);
  els.push([TX(g, 480, 384, "trained with MSE against human labels", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.42]);
  els.push([chip(g, 70, 408, 270, 40, "COMET-HTER ← QT21, 173K tuples", C.orange, 12), 0.5]);
  els.push([chip(g, 355, 408, 270, 40, "COMET-MQM ← 12K, errors 1/5/10", C.teal, 12), 0.54]);
  els.push([chip(g, 640, 408, 250, 40, "gradual unfreeze 3e-5 → 1e-5", C.sub, 12), 0.58]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Head 2: learn a distance space", "The Ranking model never sees a scalar score", function (g) {
  const els = [];
  els.push([box(g, 70, 120, 430, 300, "#141b23", C.line), 0.04]);
  els.push([TX(g, 90, 148, "trained embedding space", {fill: C.sub, "font-size": 12}), 0.08]);
  els.push([S("circle", {cx: 160, cy: 260, r: 9, fill: C.blue}, g), 0.12]);
  els.push([TX(g, 160, 292, "s", {"text-anchor": "middle", fill: C.blue, "font-size": 15}), 0.14]);
  els.push([S("circle", {cx: 420, cy: 200, r: 9, fill: C.teal}, g), 0.16]);
  els.push([TX(g, 420, 182, "r", {"text-anchor": "middle", fill: C.teal, "font-size": 15}), 0.18]);
  els.push([S("line", {x1: 160, y1: 260, x2: 300, y2: 214, stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4"}, g), 0.24]);
  els.push([S("circle", {cx: 300, cy: 214, r: 9, fill: C.teal}, g), 0.26]);
  els.push([TX(g, 300, 240, "h+ better", {"text-anchor": "middle", fill: C.teal, "font-size": 13}), 0.28]);
  els.push([S("line", {x1: 160, y1: 260, x2: 232, y2: 366, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4"}, g), 0.32]);
  els.push([S("circle", {cx: 232, cy: 366, r: 9, fill: C.red}, g), 0.34]);
  els.push([TX(g, 250, 394, "h− worse", {"text-anchor": "middle", fill: C.red, "font-size": 13}), 0.36]);
  els.push([box(g, 540, 140, 350, 64, "#141b23", C.line), 0.42]);
  els.push([TX(g, 715, 166, "L(u, h+, h−) =", {"text-anchor": "middle", fill: C.ink, "font-size": 14}), 0.46]);
  els.push([TX(g, 715, 190, "max{0, d(u,h+) − d(u,h−) + ε}", {"text-anchor": "middle", fill: C.ink, "font-size": 13}), 0.48]);
  els.push([chip(g, 540, 224, 350, 36, "anchored on BOTH s and r,  ε = 1.0", C.blue, 12), 0.54]);
  els.push([chip(g, 540, 276, 350, 36, "trained on DARR 2017-18 quadruplets", C.orange, 12), 0.6]);
  els.push([chip(g, 540, 328, 350, 36, "fine-tune all at lr 1e-5, no extra head", C.teal, 12), 0.66]);
  els.push([TX(g, 70, 452, "Better translations are pulled close to the anchors; worse ones are pushed away by at least the margin.", {fill: C.sub, "font-size": 13}), 0.74]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("From a distance to a score", "Inference: one hypothesis, two anchors", function (g) {
  const els = [];
  els.push([box(g, 110, 126, 740, 56, "#141b23", C.blue), 0.04]);
  els.push([TX(g, 480, 160, "f = 2 · d(r, ĥ) · d(s, ĥ) / (d(r, ĥ) + d(s, ĥ))", {"text-anchor": "middle", fill: C.blue, "font-size": 17}), 0.08]);
  els.push([arrow(g, 480, 182, 480, 216), 0.14]);
  els.push([box(g, 260, 218, 440, 50, "#141b23", C.teal), 0.18]);
  els.push([TX(g, 480, 250, "f̂ = 1 / (1 + f)     →  score in (0, 1]", {"text-anchor": "middle", fill: C.teal, "font-size": 16}), 0.22]);
  els.push([TX(g, 110, 312, "Toy example: d(r, ĥ) = 0.4,  d(s, ĥ) = 0.6", {fill: C.ink, "font-size": 15}), 0.32]);
  els.push([TX(g, 110, 342, "f = 2 × 0.4 × 0.6 / (0.4 + 0.6) = 0.48,   f̂ = 1 / 1.48 ≈ 0.68", {fill: C.ink, "font-size": 15}), 0.38]);
  els.push([TX(g, 110, 392, "A harmonic mean punishes imbalance: far from either anchor", {fill: C.sub, "font-size": 14}), 0.48]);
  els.push([TX(g, 110, 418, "and the score collapses toward 0 — closeness to BOTH is required.", {fill: C.sub, "font-size": 14}), 0.52]);
  return {update: function (t) { for (const e of flatify(els)) e[0].setAttribute("opacity", ramp(t, e[1], 0.1)); }};
});

step("Headline: COMET tops WMT 2019", "Segment-level tau, en-cs direction (Table 1)", function (g) {
  const els = [];
  const rows = [["COMET-RANK", 0.603, C.teal], ["BERTSCORE (xlmr)", 0.503, C.orange], ["BLEU", 0.364, C.red]];
  rows.forEach((r, i) => {
    const y = 140 + i * 62;
    els.push([TX(g, 70, y + 26, r[0], {fill: C.ink, "font-size": 15}), 0.06 + i * 0.08]);
    els.push([box(g, 300, y, r[1] * 700, 36, "#141b23", r[2]), 0.1 + i * 0.08]);
    els.push([TX(g, 310 + r[1] * 700, y + 24, "τ = " + r[1].toFixed(3), {fill: r[2], "font-size": 15, "font-weight": 700}), 0.14 + i * 0.08]);
  });
  els.push([TX(g, 70, 330, "COMET-RANK wins 7 of the 8 from-English pairs", {fill: C.teal, "font-size": 15, "font-weight": 700}), 0.4]);
  els.push([TX(g, 70, 358, "and beats BLEURT in 5 of 7 into-English pairs", {fill: C.teal, "font-size": 15}), 0.46]);
  els.push([chip(g, 70, 400, 270, 40, "holds at top-10 … top-4 systems", C.blue, 12), 0.54]);
  els.push([chip(g, 355, 400, 270, 40, "12K-tuple MQM still competitive", C.orange, 12), 0.58]);
  els.push([chip(g, 640, 400, 250, 40, "one GPU, open-source package", C.teal, 12), 0.62]);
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
    TX(svg, 40, 54, "COMET: A Neural Metric for MT", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Cross-lingual encoder + a trained head — EMNLP 2020", { "font-size": 17, fill: C.sub });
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