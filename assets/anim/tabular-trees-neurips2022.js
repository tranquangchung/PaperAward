/* Grinsztajn et al. (NeurIPS 2022, arXiv 2207.08815) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/tabular-trees-neurips2022.js"></script>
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
  step("The claim under test: trees vs deep nets on tables", "Section 4: same data, same tuning protocol, two model families", function (g) {
    box(g, 80, 140, 240, 130, C.blue, "Tree ensembles");
    TX(g, 95, 300, "RandomForest", { fill: C.sub, "font-size": 15 });
    TX(g, 95, 324, "GBT / HistGradientBoosting", { fill: C.sub, "font-size": 15 });
    TX(g, 95, 348, "XGBoost", { fill: C.sub, "font-size": 15 });
    box(g, 620, 140, 260, 130, C.teal, "Deep models");
    TX(g, 640, 300, "MLP  ·  Resnet", { fill: C.sub, "font-size": 15 });
    TX(g, 640, 324, "FT_Transformer", { fill: C.sub, "font-size": 15 });
    TX(g, 640, 348, "SAINT", { fill: C.sub, "font-size": 15 });
    arrow(g, 330, 205, 610, 205, C.orange);
    TX(g, 365, 190, "who wins on tabular data?", { fill: C.orange, "font-size": 16 });
    TX(g, 80, 400, "45 OpenML datasets · medium size (train sets cut to 10,000 rows)", { fill: C.ink, "font-size": 16 });
    TX(g, 80, 426, "one shared random-search protocol instead of per-paper tuning claims", { fill: C.sub, "font-size": 15 });
    return { update: function (t) { var e = ease(t); g.setAttribute("opacity", clamp(e * 3, 0, 1)); } };
  });

  step("One protocol: curate, clean, random-search, renormalize", "Section 3: the benchmark methodology in four stages", function (g) {
    var bs = [];
    bs.push(box(g, 60, 150, 170, 80, C.blue, "45 datasets"));
    bs.push(box(g, 290, 150, 190, 80, C.blue, "clean: 10k rows"));
    bs.push(box(g, 540, 150, 210, 80, C.teal, "~400 random iters"));
    bs.push(box(g, 810, 150, 100, 80, C.violet, "ADTM"));
    arrow(g, 235, 190, 285, 190, C.sub);
    arrow(g, 485, 190, 535, 190, C.sub);
    arrow(g, 755, 190, 805, 190, C.sub);
    TX(g, 290, 258, "balanced, no missing,", { fill: C.sub, "font-size": 14 });
    TX(g, 290, 278, "cardinality caps", { fill: C.sub, "font-size": 14 });
    TX(g, 540, 258, "15 shuffles of the", { fill: C.sub, "font-size": 14 });
    TX(g, 540, 278, "search order, from defaults", { fill: C.sub, "font-size": 14 });
    TX(g, 810, 258, "renormalized", { fill: C.sub, "font-size": 14 });
    TX(g, 810, 278, "scores", { fill: C.sub, "font-size": 14 });
    TX(g, 60, 350, "20,000 compute-hours of raw random-search results released on GitHub.", { fill: C.ink, "font-size": 16 });
    TX(g, 60, 376, "New architectures can be compared without re-running any tuning.", { fill: C.sub, "font-size": 15 });
    return {
      update: function (t) {
        var e = ease(t);
        bs.forEach(function (b, i) { b.setAttribute("opacity", clamp(e * 5 - i, 0, 1)); });
      }
    };
  });

  step("Result: trees lead at every tuning budget", "Section 4.2, Figures 1-2: normalized score vs random-search iterations", function (g) {
    box(g, 100, 150, 300, 70, C.teal, "trees: top of every ribbon");
    box(g, 100, 260, 300, 70, C.red, "nets: below at every budget");
    arrow(g, 420, 185, 420, 255, C.orange);
    TX(g, 440, 225, "gap stays wide", { fill: C.orange, "font-size": 16 });
    TX(g, 440, 247, "even at ~400 iterations", { fill: C.sub, "font-size": 14 });
    var notes = [
      "Numerical-only features: 15 classification + 19 regression datasets",
      "With categorical features: 7 classification + 14 regression datasets",
      "Categorical variables narrow the gap but do not close it"
    ];
    notes.forEach(function (s, i) {
      TX(g, 100, 370 + i * 26, "· " + s, { fill: i ? C.sub : C.ink, "font-size": 15 });
    });
    return { update: function (t) { var e = ease(t); g.setAttribute("opacity", clamp(e * 3, 0, 1)); } };
  });
  step("Finding 1: deep nets prefer overly smooth targets", "Section 5.2, Figure 3: smoothing the target with a Gaussian kernel", function (g) {
    TX(g, 80, 150, "Smoothing lengthscale: 0 (raw) → small", { fill: C.sub, "font-size": 15 });
    var bT1 = box(g, 120, 230, 70, 150, C.teal);
    var bT2 = box(g, 220, 310, 70, 70, C.red);
    var bN1 = box(g, 620, 230, 70, 150, C.teal);
    var bN2 = box(g, 720, 240, 70, 140, C.teal);
    TX(g, 120, 410, "trees", { fill: C.sub, "font-size": 15 });
    TX(g, 620, 410, "deep nets", { fill: C.sub, "font-size": 15 });
    TX(g, 220, 200, "markedly worse", { fill: C.red, "font-size": 15 });
    TX(g, 700, 200, "barely impacted", { fill: C.teal, "font-size": 15 });
    TX(g, 330, 260, "Trees need irregular,", { fill: C.ink, "font-size": 16 });
    TX(g, 330, 284, "piecewise-constant", { fill: C.ink, "font-size": 16 });
    TX(g, 330, 308, "targets; nets learn", { fill: C.ink, "font-size": 16 });
    TX(g, 330, 332, "smooth functions better", { fill: C.ink, "font-size": 16 });
    return {
      update: function (t) {
        var e = ease(t);
        bT2.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
        bN2.setAttribute("opacity", clamp(e * 3 - 1, 0, 1));
      }
    };
  });

  step("Findings 2+3: noise columns and rotation", "Sections 5.3-5.4, Figures 5-6: two inductive biases of trees", function (g) {
    box(g, 70, 140, 380, 120, C.blue, "Uninformative columns");
    TX(g, 85, 285, "adding them widens the net gap;", { fill: C.sub, "font-size": 14 });
    TX(g, 85, 305, "GBT trained on removed features stays", { fill: C.sub, "font-size": 14 });
    TX(g, 85, 325, "low up to 20% removed → truly noise", { fill: C.sub, "font-size": 14 });
    TX(g, 85, 352, "→ MLP-like nets hurt most", { fill: C.red, "font-size": 15 });
    box(g, 510, 140, 380, 120, C.violet, "Random rotation X → XU");
    TX(g, 525, 285, "order reverses: NNs above trees,", { fill: C.sub, "font-size": 14 });
    TX(g, 525, 305, "Resnet above FT-Transformer; only", { fill: C.sub, "font-size": 14 });
    TX(g, 525, 325, "Resnets are rotation-invariant", { fill: C.sub, "font-size": 14 });
    TX(g, 70, 400, "Columns have meaning (age, weight); mixing them by rotation destroys that signal.", { fill: C.ink, "font-size": 15 });
    return { update: function (t) { var e = ease(t); g.setAttribute("opacity", clamp(e * 3, 0, 1)); } };
  });

  step("Headline: trees still win on typical tabular data", "Section 6: the benchmark's scale and the three biases behind the result", function (g) {
    var chips = [
      box(g, 80, 150, 240, 90, C.teal, "smooth targets"),
      box(g, 360, 150, 240, 90, C.blue, "noise columns"),
      box(g, 640, 150, 240, 90, C.violet, "rotation")
    ];
    TX(g, 80, 280, "Three inductive biases make trees fit typical tables better than", { fill: C.ink, "font-size": 16 });
    TX(g, 80, 306, "today's deep architectures — and explain the benchmark results.", { fill: C.ink, "font-size": 16 });
    var cnt = makeCounters(g, [
      { x: 130, c: C.teal, label: "datasets benchmarked" },
      { x: 380, c: C.blue, label: "models compared" },
      { x: 610, c: C.orange, label: "random-search iterations" },
      { x: 840, c: C.violet, label: "compute-hours released" }
    ]);
    cnt.set(["45", "7", "~400", "20,000"]);
    return {
      update: function (t) {
        var e = ease(t);
        chips.forEach(function (b, i) { b.setAttribute("opacity", clamp(e * 4 - i, 0, 1)); });
      }
    };
  });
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
    TX(svg, 40, 54, "Trees vs nets on tabular data", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Same protocol, 45 datasets: tree ensembles keep winning on typical tables.",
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