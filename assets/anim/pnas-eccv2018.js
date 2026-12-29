/* Progressive Neural Architecture Search
   Liu, Zoph, Neumann, Shlens, Hua, Li, Fei-Fei, Yuille, Huang, Murphy - ECCV 2018 - 5 scenes.
   All numbers from the paper (arxiv 1712.00559): Tables 1-5, Sec 3-5. */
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
  function lerp(a, b, t) { return a + (b - a) * (t < 0 ? 0 : t > 1 ? 1 : t); }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": 600, "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* card box with title + lines; returns group (for fading) */
  function card(g, x, y, w, h, col, title, lines) {
    var grp = S("g", null, g);
    S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a22", stroke: col, "stroke-width": 1.5 }, grp);
    TX(grp, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: col, "text-anchor": "middle" });
    for (var i = 0; i < lines.length; i++) {
      TX(grp, x + 14, y + 54 + i * 22, lines[i], { "font-size": 13.5, fill: C.sub });
    }
    return grp;
  }

  /* arrow with head from (x1,y1) to (x2,y2) */
  function arrow(g, x1, y1, x2, y2, col) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - 9 * Math.cos(ang - 0.45)) + "," + (y2 - 9 * Math.sin(ang - 0.45)) + " " +
        (x2 - 9 * Math.cos(ang + 0.45)) + "," + (y2 - 9 * Math.sin(ang + 0.45)),
      fill: col || C.dim
    }, g);
    return [ln, p];
  }

  /* graph node: circle + label */
  function node(g, cx, cy, r, label, col, fillCol) {
    var grp = S("g", null, g);
    S("circle", { cx: cx, cy: cy, r: r, fill: fillCol || "#141a22", stroke: col, "stroke-width": 2 }, grp);
    TX(grp, cx, cy + r + 20, label, { "font-size": 13.5, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
    return grp;
  }
// ---------- Scene 1: why progressive ----------
step("NAS burns compute blind; PNAS trains small first", "Liu et al., ECCV 2018 — the search-cost problem", function (g, t) {
  var y0 = 160, w = 270, h = 195;
  var x1 = 40, x2 = 345, x3 = 650;
  card(g, x1, y0, w, h, C.red, "RL / evolutionary NAS", [
    "search space: 10^28 cells",
    "trains ~20,000 models",
    "500 P100 GPUs, 4 days",
    "early on: no signal",
    "about what is good"
  ]);
  card(g, x2, y0, w, h, C.orange, "The problem", [
    "navigating an exponential",
    "space of full structures,",
    "evaluating thousands of",
    "models that mostly teach",
    "nothing"
  ]);
  card(g, x3, y0, w, h, C.teal, "PNAS", [
    "search simple to complex:",
    "train small cells first,",
    "predictor ranks the ~10^5",
    "children, train top K.",
    "1,160 models total"
  ]);
  arrow(g, x1 + w + 2, y0 + h / 2, x2 - 2, y0 + h / 2, C.dim);
  arrow(g, x2 + w + 2, y0 + h / 2, x3 - 2, y0 + h / 2, C.dim);
  TX(g, 480, y0 + h + 42, "Same state-of-the-art accuracy on CIFAR-10 and ImageNet - 5x fewer models, 8x less compute than NAS.",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
});

// ---------- Scene 2: anatomy of a cell ----------
step("A cell is a DAG of blocks; a block adds two ops", "8 operators, 2 inputs, combine = addition", function (g, t) {
  var i1 = node(g, 150, 190, 24, "in 1", C.blue);
  var i2 = node(g, 150, 330, 24, "in 2", C.blue);
  var plus = node(g, 420, 260, 24, "+", C.orange);
  var out = node(g, 545, 260, 24, "out", C.teal);
  arrow(g, 174, 198, 380, 248, C.dim);
  arrow(g, 174, 322, 380, 272, C.dim);
  arrow(g, 444, 260, 521, 260, C.dim);
  TX(g, 265, 178, "sep 5x5 conv", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
  TX(g, 265, 352, "sep 3x3 conv", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
  TX(g, 150, 250, "inputs: previous blocks", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
  TX(g, 150, 270, "+ outputs of last 2 cells", { fill: C.dim, "font-size": 13, "text-anchor": "middle" });
  card(g, 620, 150, 300, 235, C.teal, "Operator menu (8)", [
    "sep conv 3x3 / 5x5 / 7x7",
    "1x7 then 7x1 conv",
    "identity",
    "avg pool 3x3",
    "max pool 3x3",
    "dilated conv 3x3"
  ]);
  TX(g, 480, 440, "Block = 4-tuple (I1, I2, O1, O2). Up to 5 blocks per cell:",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, 464, "5.6e14 raw structures (~10^12 unique) - still far too many to train.",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
});

// ---------- Scene 3: the loop ----------
step("Expand, predict, prune, train - one round per depth", "B = 5, K = 256, 20 epochs per child model", function (g, t) {
  var y0 = 165, w = 205, h = 200;
  var xs = [35, 268, 501, 734];
  card(g, xs[0], y0, w, h, C.blue, "1. Train level b=1", [
    "all 136 unique",
    "one-block cells,",
    "20 epochs each,",
    "on CIFAR-10 val.",
    "Fit predictor"
  ]);
  card(g, xs[1], y0, w, h, C.orange, "2. Expand", [
    "each survivor gets",
    "one more block:",
    "256 x 576 =",
    "147,456 candidates",
    "at level 2"
  ]);
  card(g, xs[2], y0, w, h, C.red, "3. Predict + prune", [
    "MLP-ensemble scores",
    "every child (no",
    "training), keep",
    "top K = 256.",
    "Rerank each round"
  ]);
  card(g, xs[3], y0, w, h, C.teal, "4. Train + repeat", [
    "train the top 256,",
    "update predictor,",
    "repeat to b = 5.",
    "Total: 136 + 4x256",
    "= 1,160 models"
  ]);
  arrow(g, xs[0] + w + 2, y0 + h / 2, xs[1] - 2, y0 + h / 2, C.dim);
  arrow(g, xs[1] + w + 2, y0 + h / 2, xs[2] - 2, y0 + h / 2, C.dim);
  arrow(g, xs[2] + w + 2, y0 + h / 2, xs[3] - 2, y0 + h / 2, C.dim);
  TX(g, 480, y0 + h + 45, "Search cost grows linearly in depth: one training round per block, never the whole space.",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
});

// ---------- Scene 4: predictor quality ----------
step("The predictor only has to rank - and MLP ensembles rank best", "Spearman corr predicting 3-block cells from <=2-block data (rho-tilde 3)", function (g, t) {
  var bars = [
    { label: "MLP", val: 0.450, color: C.dim },
    { label: "RNN (LSTM)", val: 0.424, color: C.dim },
    { label: "MLP-ensemble", val: 0.532, color: C.teal },
    { label: "RNN-ensemble", val: 0.418, color: C.dim }
  ];
  var x0 = 300, W = 460, y0 = 180, sp = 56, h = 18, SCALE = 0.6;
  var ups = [];
  for (var jj = 0; jj < bars.length; jj++) {
    (function (j) {
      var y = y0 + j * sp;
      TX(g, x0 - 14, y + 13, bars[j].label, { fill: C.sub, "font-size": 14, "text-anchor": "end" });
      var b = hbar(g, x0, y, W, h, bars[j].color, "", "");
      var vt = TX(g, 0, y + 13, "", { fill: bars[j].color, "font-size": 14, "font-weight": "bold" });
      vt.setAttribute("opacity", 0);
      ups.push(function (tt) {
        var f = clamp(tt * 1.6 - j * 0.06, 0, 1);
        b.set(f * bars[j].val / SCALE, f > 0.9);
        vt.textContent = bars[j].val.toFixed(3);
        vt.setAttribute("x", x0 + W * bars[j].val / SCALE * f + 8);
        vt.setAttribute("opacity", f > 0.9 ? 1 : 0);
      });
    })(jj);
  }
  TX(g, 480, y0 + bars.length * sp + 24, "On sizes it has seen, every predictor ranks at 0.94-0.98; one level up, ensembling helps",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, y0 + bars.length * sp + 48, "and the simple averaged-embedding MLP beats the LSTM (RNN overfits the scarce data).",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
});

// ---------- Scene 5: headline ----------
step("State of the art at 1/20th of NAS compute", "total examples through SGD during search (Table 3)", function (g, t) {
  var bars = [
    { label: "NASNet-A", val: 21.4, color: C.dim },
    { label: "Hier-EA", val: 35.8, color: C.dim },
    { label: "AmoebaNet-B", val: 63.5, color: C.dim },
    { label: "PNASNet-5", val: 1.0, color: C.teal }
  ];
  var x0 = 300, W = 480, y0 = 175, sp = 52, h = 18, SCALE = 70;
  var ups = [];
  for (var jj = 0; jj < bars.length; jj++) {
    (function (j) {
      var y = y0 + j * sp;
      TX(g, x0 - 14, y + 13, bars[j].label, { fill: C.sub, "font-size": 14, "text-anchor": "end" });
      var b = hbar(g, x0, y, W, h, bars[j].color, "", "");
      var vt = TX(g, 0, y + 13, "", { fill: bars[j].color, "font-size": 14, "font-weight": "bold" });
      vt.setAttribute("opacity", 0);
      ups.push(function (tt) {
        var f = clamp(tt * 1.6 - j * 0.06, 0, 1);
        b.set(f * bars[j].val / SCALE, f > 0.9);
        vt.textContent = bars[j].val.toFixed(1) + "B";
        vt.setAttribute("x", x0 + W * bars[j].val / SCALE * f + 8);
        vt.setAttribute("opacity", f > 0.9 ? 1 : 0);
      });
    })(jj);
  }
  TX(g, 480, y0 + bars.length * sp + 26, "3.41% CIFAR-10 error (ties NASNet-A) - 74.2% ImageNet top-1 mobile,",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  TX(g, 480, y0 + bars.length * sp + 50, "82.9% top-1 large setting. 1,160 models searched vs 5,808 for NAS.",
     { fill: C.sub, "font-size": 15, "text-anchor": "middle" });
  return { update: function (tt) { for (var j = 0; j < ups.length; j++) ups[j](tt); } };
    }  );  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Progressive Neural Architecture Search", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Liu et al., ECCV 2018 — train small cells first, let a predictor rank the children; 5x fewer models than RL-based NAS at the same accuracy.",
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
      ".pwa-play{background:" + C.teal + ";color:#08302a}" +
      ".pwa-nav{background:#1b2530;color:" + C.sub + "}";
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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