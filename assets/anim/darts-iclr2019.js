/* DARTS: Differentiable Architecture Search (ICLR 2019) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ollda-nips2010.js"></script>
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: the relaxed supernet ---------- */
  step("DARTS: every edge holds a softmax mixture of all candidate ops",
    "The supernet is one over-parameterized DAG containing every candidate architecture",
    function (g) {
      var ops = ["sep_conv_3x3", "skip_connect", "max_pool_3x3"];
      var cols = [C.teal, C.orange, C.blue];
      var mix = [[0.55, 0.35, 0.10], [0.62, 0.28, 0.10], [0.51, 0.39, 0.10], [0.70, 0.20, 0.10], [0.44, 0.46, 0.10]];
      TX(g, 120, 128, "Before: choices are discrete", { "font-size": 15, fill: C.ink });
      TX(g, 560, 128, "Relaxed: mixtures with weights alpha", { "font-size": 15, fill: C.ink });
      function dag(cx, mixed) {
        var P = { 0: [cx, 165], 1: [cx - 95, 255], 2: [cx + 95, 255], 3: [cx, 345] };
        var E = [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3]];
        E.forEach(function (e, i) {
          var a = P[e[0]], b = P[e[1]];
          if (!mixed) {
            S("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g);
            TX(g, (a[0] + b[0]) / 2 - 5, (a[1] + b[1]) / 2, "?", { "font-size": 14, fill: C.dim });
          } else {
            S("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: cols[i % 3], "stroke-width": 1.6, opacity: 0.75 }, g);
            var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 10, wts = mix[i];
            var x = mx - 42;
            wts.forEach(function (w, j) {
              S("rect", { x: x, y: my, width: 84 * w, height: 9, fill: cols[j], opacity: 0.9 }, g);
              x += 84 * w;
            });
            S("rect", { x: mx - 42, y: my, width: 84, height: 9, fill: "none", stroke: C.line, "stroke-width": 1 }, g);
          }
        });
        Object.keys(P).forEach(function (k) {
          S("rect", { x: P[k][0] - 16, y: P[k][1] - 14, width: 32, height: 28, rx: 5, fill: "#182029", stroke: C.sub, "stroke-width": 1.2 }, g);
          TX(g, P[k][0], P[k][1] + 5, k, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        });
      }
      dag(230, false);
      dag(700, true);
      legend(g, [{ c: C.teal, label: ops[0] }, { c: C.orange, label: ops[1] }, { c: C.blue, label: ops[2] }], 396, 300);
      var ct = makeCounters(g, [
        { x: 250, c: C.blue, label: "candidate ops per edge (CIFAR-10)" },
        { x: 640, c: C.teal, label: "nodes per cell (conv / recurrent)" }
      ]);
      ct.set(["8", "7 / 12"]);
      return { update: function () {} };
    });

  /* ---------- scene 2: the bilevel loop ---------- */
  step("w trains on training data; alpha trains on validation data",
    "Drop the validation split and alpha overfits: 4.16% error, worse than random search",
    function (g) {
      S("rect", { x: 70, y: 160, width: 350, height: 160, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 90, 192, "Inner problem — weights w", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, 90, 222, "SGD on the training split", { "font-size": 15 });
      TX(g, 90, 250, "min_w  L_train(w, alpha)", { "font-size": 16, fill: C.blue });
      TX(g, 90, 282, "one step per search iteration", { "font-size": 14, fill: C.dim });
      S("rect", { x: 540, y: 160, width: 350, height: 160, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 560, 192, "Outer problem — alpha", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, 560, 222, "Adam on the validation split", { "font-size": 15 });
      TX(g, 560, 250, "min_alpha  L_val(w*(alpha), alpha)", { "font-size": 16, fill: C.teal });
      TX(g, 560, 282, "alpha = the mixture logits on every edge", { "font-size": 14, fill: C.dim });
      S("line", { x1: 425, y1: 200, x2: 535, y2: 200, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "535,200 523,194 523,206", fill: C.sub }, g);
      TX(g, 480, 188, "w*(alpha)", { "font-size": 14, "text-anchor": "middle" });
      S("line", { x1: 535, y1: 280, x2: 425, y2: 280, stroke: C.sub, "stroke-width": 2 }, g);
      S("polygon", { points: "425,280 437,274 437,286", fill: C.sub }, g);
      TX(g, 480, 302, "alpha", { "font-size": 14, "text-anchor": "middle" });
      TX(g, 480, 360, "alpha is a hyperparameter: scored on held-out data, never on training errors", { "font-size": 15, "text-anchor": "middle", fill: C.sub });
      var ct = makeCounters(g, [
        { x: 245, c: C.blue, label: "learning rate for w (CIFAR search)" },
        { x: 715, c: C.teal, label: "learning rate for alpha (CIFAR search)" }
      ]);
      ct.set(["0.025", "3e-4"]);
      return { update: function () {} };
    });

  /* ---------- scene 3: one-step lookahead on the toy problem ---------- */
  step("One weight step ahead turns the bilevel gradient into backprop",
    "Finite difference: two forward passes for w, two backward for alpha; no matrix formed",
    function (g) {
      function X(a) { return 140 + a * 120; }
      function Y(w) { return 380 - (w + 2) * 40; }
      S("line", { x1: 140, y1: 380, x2: 580, y2: 380, stroke: C.sub, "stroke-width": 1.5 }, g);
      S("line", { x1: 140, y1: 380, x2: 140, y2: 120, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 585, 385, "alpha", { "font-size": 15 });
      TX(g, 128, 112, "w", { "font-size": 15 });
      [1, 2, 3].forEach(function (a) { TX(g, X(a) - 4, 398, String(a), { "font-size": 13, fill: C.dim }); });
      [-2, 0, 1, 2, 3].forEach(function (w) { TX(g, 108, Y(w) + 4, String(w), { "font-size": 13, fill: C.dim }); });
      S("line", { x1: X(0), y1: Y(0), x2: X(3.5), y2: Y(3.5), stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "6 5", opacity: 0.8 }, g);
      TX(g, X(2.5), Y(2.5) - 8, "feasible set w = alpha", { "font-size": 13, fill: C.red });
      S("circle", { cx: X(2), cy: Y(-2), r: 6, fill: C.ink }, g);
      TX(g, X(2), 414, "start (2, -2)", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      S("circle", { cx: X(1), cy: Y(1), r: 9, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      TX(g, X(1) - 96, Y(1) - 6, "optimum (1, 1)", { "font-size": 13, fill: C.red });
      S("polyline", { points: "380,380 355,350 300,300 260,260", fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      TX(g, 160, 160, "second order (xi = 0.5)", { "font-size": 14, fill: C.orange });
      S("polyline", { points: "380,380 410,345 450,315 470,290", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      TX(g, 452, 268, "first order (xi = 0)", { "font-size": 14, fill: C.teal });
      TX(g, 640, 150, "The exact bilevel gradient needs the", { "font-size": 15, fill: C.sub });
      TX(g, 640, 174, "full inner optimization - unaffordable.", { "font-size": 15, fill: C.sub });
      TX(g, 640, 206, "So evaluate L_val one weight-step ahead:", { "font-size": 15, fill: C.ink });
      TX(g, 640, 230, "then swap the mixed term for a finite", { "font-size": 15, fill: C.ink });
      TX(g, 640, 254, "difference in alpha.  Toy losses (Fig 2):", { "font-size": 15, fill: C.ink });
      TX(g, 640, 296, "cost  O(|alpha||w|)  ->  O(|alpha| + |w|)", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      TX(g, 640, 330, "L_val = a*w - 2a + 1; valley w = a.", { "font-size": 14, fill: C.dim });
      TX(g, 640, 352, "L_train = w^2 - 2aw + a^2.", { "font-size": 14, fill: C.dim });
      return { update: function () {} };
    });

  /* ---------- scene 4: search progress ---------- */
  step("CIFAR-10: best validation error passes the expensive refs in ~20 h",
    "4 search runs, snapshots retrained 100 epochs each (Fig 3); PTB panel similar vs ENAS",
    function (g) {
      function X(h) { return 100 + h * 20.8; }
      function Y(e) { return 380 - (e - 8) * 40; }
      S("line", { x1: 100, y1: 380, x2: 660, y2: 380, stroke: C.sub, "stroke-width": 1.5 }, g);
      S("line", { x1: 100, y1: 380, x2: 100, y2: 130, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 646, 412, "GPU hours", { "font-size": 14 });
      TX(g, 60, 124, "valid err %", { "font-size": 14 });
      [8, 10, 12, 14].forEach(function (e) {
        S("line", { x1: 96, y1: Y(e), x2: 100, y2: Y(e), stroke: C.sub, "stroke-width": 1 }, g);
        TX(g, 76, Y(e) + 4, String(e), { "font-size": 13, fill: C.dim });
      });
      [0, 5, 10, 15, 20, 25].forEach(function (h) { TX(g, X(h) - 6, 398, String(h), { "font-size": 13, fill: C.dim }); });
      S("line", { x1: X(0), y1: Y(8.2), x2: X(26), y2: Y(8.2), stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "7 5" }, g);
      S("line", { x1: X(0), y1: Y(8.1), x2: X(26), y2: Y(8.1), stroke: C.blue, "stroke-width": 1.5, "stroke-dasharray": "2 4" }, g);
      TX(g, 646, 368, "AmoebaNet-A ref (3150 GPU days)", { "font-size": 12, fill: C.orange });
      TX(g, 646, 392, "NASNet-A ref (2000 GPU days)", { "font-size": 12, fill: C.blue });
      var pts = [[0, 10.5], [2, 10.4], [5, 9.7], [10, 11.2], [15, 9.0], [20, 8.0], [24, 8.2], [26, 8.2]];
      S("polyline", { points: pts.map(function (p) { return X(p[0]) + "," + Y(p[1]); }).join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      pts.forEach(function (p) { S("circle", { cx: X(p[0]), cy: Y(p[1]), r: 4, fill: C.teal }, g); });
      TX(g, 700, 150, "Refs retrained under the same", { "font-size": 14, fill: C.dim });
      TX(g, 700, 172, "setup at comparable size:", { "font-size": 14, fill: C.dim });
      TX(g, 700, 202, "NASNet-A: 2000 GPU days", { "font-size": 15, fill: C.blue });
      TX(g, 700, 228, "AmoebaNet-A: 3150 GPU days", { "font-size": 15, fill: C.orange });
      TX(g, 700, 258, "DARTS: 1.5 (1st) / 4 (2nd)", { "font-size": 15, fill: C.teal });
      var ct = makeCounters(g, [
        { x: 350, c: C.teal, label: "GPU days, 1st order" },
        { x: 650, c: C.blue, label: "GPU days, 2nd order" }
      ]);
      ct.set(["1.5", "4"]);
      return { update: function () {} };
    });

  /* ---------- scene 5: discretization ---------- */
  step("Discretize: keep the top-k ops per edge, two predecessors per node",
    "Zero ops excluded: batch norm makes their strength unidentifiable; k=2 conv, k=1 recurrent",
    function (g) {
      var cols = [C.teal, C.orange, C.blue];
      TX(g, 80, 128, "strength of op o on an edge = softmax(alpha_o); zero ops excluded", { "font-size": 15, fill: C.sub });
      var rows = [
        { lab: "normal edge", wts: [0.55, 0.35, 0.10], keep: "sep_conv_3x3 + skip_connect" },
        { lab: "normal edge", wts: [0.70, 0.20, 0.10], keep: "sep_conv_3x3 + skip_connect" },
        { lab: "reduction edge", wts: [0.15, 0.45, 0.40], keep: "skip_connect + max_pool_3x3" }
      ];
      rows.forEach(function (r, i) {
        var y = 170 + i * 80;
        TX(g, 80, y + 6, r.lab, { "font-size": 14, fill: C.dim });
        var x = 220;
        r.wts.forEach(function (w, j) {
          var top2 = j !== 2 || i === 2;
          S("rect", { x: x, y: y - 8, width: 340 * w, height: 16, fill: cols[j], opacity: top2 ? 0.9 : 0.22 }, g);
          x += 340 * w;
        });
        S("rect", { x: 220, y: y - 8, width: 340, height: 16, fill: "none", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 580, y + 6, r.keep, { "font-size": 15, fill: C.ink });
        TX(g, 830, y + 6, "drop rest", { "font-size": 13, fill: C.dim });
      });
      TX(g, 80, 372, "Learned normal cell (Fig 4): sep_conv_3x3 and skip_connect on almost every edge,", { "font-size": 15, fill: C.sub });
      TX(g, 80, 394, "one dil_conv_3x3 into node 3.  Reduction cell (Fig 5): max_pool_3x3 everywhere.", { "font-size": 15, fill: C.sub });
      var ct = makeCounters(g, [
        { x: 250, c: C.teal, label: "ops kept per node (conv)" },
        { x: 500, c: C.orange, label: "ops kept per node (recurrent)" },
        { x: 760, c: C.blue, label: "predecessors per node" }
      ]);
      ct.set(["2", "1", "2"]);
      return { update: function () {} };
    });

  /* ---------- scene 6: headline result ---------- */
  step("DARTS matches the 2000-GPU-day RL search using 4 GPU days",
    "2.76 +/- 0.09% test error, 3.3M params; same cell transfers: ImageNet 26.7%, PTB 55.7 ppl",
    function (g) {
      var bars = [
        ["AmoebaNet-B+cutout", 2.55, C.blue, 0.35],
        ["NASNet-A+cutout", 2.65, C.blue, 0.35],
        ["DARTS 2nd+cutout", 2.76, C.teal, 1.0],
        ["ENAS+cutout", 2.89, C.blue, 0.35],
        ["DARTS 1st+cutout", 3.00, C.teal, 0.6],
        ["random+cutout", 3.29, C.blue, 0.35],
        ["AmoebaNet-A", 3.34, C.blue, 0.35]
      ];
      S("line", { x1: 70, y1: 390, x2: 900, y2: 390, stroke: C.sub, "stroke-width": 1.5 }, g);
      TX(g, 60, 118, "CIFAR-10 test error (%) - lower is better", { "font-size": 15, fill: C.sub });
      bars.forEach(function (b, i) {
        var x = 92 + i * 116, h = b[1] / 3.6 * 250;
        S("rect", { x: x, y: 390 - h, width: 70, height: h, fill: b[2], opacity: b[3] }, g);
        TX(g, x + 35, 382 - h, b[1].toFixed(2), { "font-size": 14, fill: b[3] === 1 ? C.ink : C.sub, "text-anchor": "middle", "font-weight": b[3] === 1 ? 800 : 400 });
        TX(g, x + 35, 408, b[0], { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      });
      var ct = makeCounters(g, [
        { x: 250, c: C.teal, label: "test error (%) CIFAR-10" },
        { x: 520, c: C.orange, label: "search GPU days" },
        { x: 790, c: C.blue, label: "NASNet-A search GPU days" }
      ]);
      ct.set(["2.76", "4", "2000"]);
      return { update: function () {} };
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
    TX(svg, 40, 54, "Searching a Network by Its Gradient", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hanxiao Liu, Karen Simonyan & Yiming Yang · ICLR 2019 · differentiable architecture search",
      { "font-size": 16, fill: C.sub });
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