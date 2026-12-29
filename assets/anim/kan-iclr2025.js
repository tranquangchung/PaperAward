/* PaperAward animation: KAN (Kolmogorov-Arnold Networks), ICLR 2025, arXiv 2404.19756 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var W = 960, H = 540;
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
            teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0",
            grey: "#3d4956", purple: "#c084fc" };

  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, fill, size, anchor, weight) {
    var t = S("text", { x: x, y: y, fill: fill || C.sub, "font-size": size || 14,
      "text-anchor": anchor || "start", "font-family": "ui-monospace,Menlo,Consolas,monospace" }, parent);
    if (weight) t.setAttribute("font-weight", weight);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function pathFrom(pts) {
    var d = "";
    for (var i = 0; i < pts.length; i++) d += (i ? " L " : "M ") + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1);
    return d;
  }
  function cubicSplinePts(x0, x1, n, k) {
    // bumps: k local humps between x0 and x1
    var pts = [];
    for (var i = 0; i <= n; i++) {
      var x = x0 + (x1 - x0) * i / n;
      var u = (x - x0) / (x1 - x0) * k;
      var y = 0;
      for (var j = 0; j < k; j++) {
        var c = (j + 0.5) / k;
        var d = Math.abs(u - c);
        if (d < 0.5) y += (0.5 - d) * 2; // triangle-ish local bump
      }
      pts.push([x, -y]);
    }
    return pts;
  }
  function silu(x) { return x / (1 + Math.exp(-x)); }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- Scene 1: MLP vs KAN ---------- */
  step("MLPs keep fixed nonlinearities on nodes and opaque numbers on edges. KANs flip it: every edge carries a learnable function - and there are no linear weights at all.",
    "KAN: Kolmogorov-Arnold Networks - nonlinearity moves from nodes to edges",
    function (g) {
      var panels = [
        { cx: 240, title: "MLP", kind: "mlp" },
        { cx: 720, title: "KAN", kind: "kan" }
      ];
      TX(g, W / 2, 128, "same network, opposite design", C.dim, 13, "middle");
      panels.forEach(function (p) {
        TX(g, p.cx, 165, p.title, p.kind === "kan" ? C.teal : C.orange, 18, "middle", "bold");
        var cols = [[180, 220, 260], [150, 250, 350, 420 - 40]];
        var xs = [p.cx - 130, p.cx, p.cx + 130];
        var rows = [[-70, -25, 20, 65], [-100, -33, 33, 100]];
        // nodes
        var A = [], B = [], O = [];
        [-70, -25, 20, 65].forEach(function (dy) { A.push([xs[0], 300 + dy]); });
        [-100, -33, 33, 100].forEach(function (dy) { B.push([xs[1], 300 + dy]); });
        [-40, 40].forEach(function (dy) { O.push([xs[2], 300 + dy]); });
        function node(pt, col) { S("circle", { cx: pt[0], cy: pt[1], r: 9, fill: C.bg, stroke: col, "stroke-width": 2 }, g); }
        A.forEach(function (pt) { node(pt, C.grey); });
        O.forEach(function (pt) { node(pt, C.grey); });
        if (p.kind === "mlp") {
          B.forEach(function (pt) {
            S("circle", { cx: pt[0], cy: pt[1], r: 11, fill: "#3a2410", stroke: C.orange, "stroke-width": 2 }, g);
            TX(g, pt[0], pt[1] + 4, "r", C.orange, 11, "middle", "bold");
          });
          A.forEach(function (a) { B.forEach(function (b) {
            S("line", { x1: a[0] + 9, y1: a[1], x2: b[0] - 11, y2: b[1], stroke: C.grey, "stroke-width": 1.2 }, g); }); });
          B.forEach(function (b) { O.forEach(function (o) {
            S("line", { x1: b[0] + 11, y1: b[1], x2: o[0] - 9, y2: o[1], stroke: C.grey, "stroke-width": 1.2 }, g); }); });
          TX(g, p.cx, 415, "edges: weights w (numbers)", C.sub, 13, "middle");
          TX(g, p.cx, 435, "nodes: fixed activation (ReLU)", C.dim, 12, "middle");
        } else {
          B.forEach(function (pt) { node(pt, C.teal); });
          A.forEach(function (a, ai) { B.forEach(function (b, bi) {
            var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - 8;
            var d = "M " + (a[0] + 9) + " " + a[1] + " Q " + mx + " " + my + " " + (b[0] - 11) + " " + b[1];
            S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 1.6, opacity: 0.9 }, g); }); });
          B.forEach(function (b, bi) { O.forEach(function (o, oi) {
            var mx = (b[0] + o[0]) / 2, my = (b[1] + o[1]) / 2 - 8;
            var d = "M " + (b[0] + 11) + " " + b[1] + " Q " + mx + " " + my + " " + (o[0] - 9) + " " + o[1];
            S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 1.6, opacity: 0.9 }, g); }); });
          TX(g, p.cx, 415, "edges: functions phi(x)  (splines)", C.teal, 13, "middle");
          TX(g, p.cx, 435, "no linear weights anywhere", C.dim, 12, "middle");
        }
      });
      S("line", { x1: W / 2, y1: 155, x2: W / 2, y2: 445, stroke: C.line, "stroke-width": 1 }, g);
    });

  /* ---------- Scene 2: anatomy of an edge function ---------- */
  step("Each edge function is phi(x) = w_b * SiLU(x) + w_s * spline(x): a fixed smooth part plus a learnable cubic B-spline made of local bumps on G intervals.",
    "every 'weight' is a plottable curve - the network's brain is a wall of 1D functions",
    function (g) {
      var x0 = 140, x1 = 820, y0 = 400, y0top = 150;
      // axes
      S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y0top - 10, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x1 + 8, y0 + 4, "x", C.dim, 14);
      TX(g, x0 - 10, y0top, "phi(x)", C.dim, 14, "end");
      function sx(v) { return x0 + (v + 2) / 4 * (x1 - x0); }
      function sy(v) { return y0 - (v + 1) * 100; }
      // SiLU curve
      var sil = [];
      for (var i = 0; i <= 80; i++) { var xv = -2 + 4 * i / 80; sil.push([sx(xv), sy(silu(xv))]); }
      S("path", { d: pathFrom(sil), fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
      TX(g, sx(1.1), sy(silu(1.1)) - 12, "w_b * SiLU(x)", C.blue, 13);
      // spline bumps (learnable coefficients c_i on grid intervals)
      for (var j = 0; j < 4; j++) {
        var c = [0.8, -0.6, 1.0, -0.4][j];
        var pts = cubicSplinePts(-2 + j, -1 + j, 30, 1);
        var d = "";
        pts.forEach(function (p, pi) {
          var xv = -2 + j + (pi / 30);
          var yv = c * (-p[1]); // positive c -> bump above the axis
          d += (pi ? " L " : "M ") + sx(xv).toFixed(1) + " " + (y0 - yv * 70).toFixed(1);
        });
        S("path", { d: d, fill: "none", stroke: C.orange, "stroke-width": 2, opacity: 0.9 }, g);
        // grid marker
        S("line", { x1: sx(-2 + j), y1: y0 - 4, x2: sx(-2 + j), y2: y0 + 4, stroke: C.dim, "stroke-width": 1.5 }, g);
      }
      TX(g, 565, 312, "w_s * spline(x) = sum c_i B_i(x)", C.orange, 13, "middle");
      TX(g, x0, 118, "phi(x) = w_b * SiLU(x)  +  w_s * sum_i c_i B_i(x)", C.ink, 16, "start", "bold");
      TX(g, x0, 470, "cubic B-splines (k=3) are local: each bump c_i lives on one grid interval -> O(G+k) params per edge", C.sub, 13);
      TX(g, x0, 492, "grid interval marks (bottom axis): refine the grid mid-training to add resolution without restarting", C.dim, 12);
    });

  /* ---------- Scene 3: scaling laws ---------- */
  step("On five function-fitting tasks KANs nearly reach the alpha=4 theory line while MLPs plateau near alpha=1 - with cubic splines (k=3), theory says test RMSE falls as N^-4, the largest exponent of any known scaling law.",
    "scaling: loss ~ N^(-alpha)  |  KAN alpha = k+1 = 4  vs  MLP alpha ~ 1",
    function (g) {
      var x0 = 170, x1 = 800, yTop = 150, yBot = 420;
      S("line", { x1: x0, y1: yBot, x2: x1, y2: yBot, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: yBot, x2: x0, y2: yTop - 10, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, (x0 + x1) / 2, yBot + 34, "log10 parameters  N", C.dim, 13, "middle");
      TX(g, x0 - 40, (yTop + yBot) / 2, "log10 test RMSE", C.dim, 13, "middle");
      // axis labels
      for (var e = 2; e <= 5; e++) {
        var xx = x0 + (e - 2) / 3 * (x1 - x0);
        S("line", { x1: xx, y1: yBot, x2: xx, y2: yBot + 5, stroke: C.dim, "stroke-width": 1 }, g);
        TX(g, xx, yBot + 20, "1e" + e, C.dim, 11, "middle");
      }
      // theory lines: loss falls as N grows -> line descends to the right
      function mkLine(slope, col, dash) {
        var p0 = [x0 + 0.12 * (x1 - x0), 160];
        var p1x = x0 + 0.92 * (x1 - x0);
        var p1y = clamp(p0[1] + slope * 55, yTop + 8, yBot - 6);
        S("line", { x1: p0[0], y1: p0[1], x2: p1x, y2: p1y, stroke: col, "stroke-width": 2.5,
          "stroke-dasharray": dash || "" }, g);
        return [p0, [p1x, p1y]];
      }
      var kan = mkLine(4, C.teal);         // steep: alpha = 4
      var mlp = mkLine(1, C.grey, "7 5");  // shallow: plateaus near alpha ~ 1
      TX(g, kan[1][0] - 6, kan[1][1] + 22, "KAN:  alpha = k+1 = 4", C.teal, 14, "end", "bold");
      TX(g, mlp[1][0] - 6, mlp[1][1] - 10, "MLP:  alpha ~ 1 (plateaus)", C.sub, 13, "end");
      TX(g, x0 + 10, yTop + 16, "theory lines (log-log)", C.dim, 12);
      TX(g, x0, 470, "KAN theory: alpha = (k+1) with spline order k, no 1/d or 1/2 penalty - MLP theories predict (k+1)/d, (k+1)/2, m/2", C.sub, 13);
      TX(g, x0, 492, "experiments: KANs almost saturate the alpha=4 line on 5 targets; MLPs plateau quickly, even below alpha=(k+1)/d", C.dim, 12);
    });

  /* ---------- Scene 4: grid extension staircases ---------- */
  step("Accuracy without a bigger model: every 200 LBFGS steps, each trained spline is refit onto a finer grid by least squares (grid extension). Train loss falls in staircases; test loss is U-shaped with an optimum near the interpolation threshold.",
    "grid extension: refine, drop, plateau  |  test RMSE ~ G^(-3), theory line G^(-4)",
    function (g) {
      var x0 = 160, x1 = 810, yTop = 155, yBot = 400;
      S("line", { x1: x0, y1: yBot, x2: x1, y2: yBot, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: yBot, x2: x0, y2: yTop - 10, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, (x0 + x1) / 2, yBot + 36, "grid size  G  (log scale: 3 -> 1000)", C.dim, 13, "middle");
      TX(g, x0 - 40, (yTop + yBot) / 2, "loss", C.dim, 13, "middle");
      // staircase train loss
      var pts = [], n = 60;
      for (var i = 0; i <= n; i++) {
        var t = i / n;
        var stepIdx = Math.floor(t * 7);
        var frac = t * 7 - stepIdx;
        var base = 1 - stepIdx / 7.5;
        var val = base - 0.06 * ease(clamp(frac * 3, 0, 1)) + 0.01 * Math.sin(i * 1.7);
        pts.push([x0 + t * (x1 - x0), yBot - clamp(val, 0.05, 1) * (yBot - yTop - 20)]);
      }
      S("path", { d: pathFrom(pts), fill: "none", stroke: C.teal, "stroke-width": 2.2 }, g);
      TX(g, x0 + 250, yTop + 8, "train loss (staircase per grid extension)", C.teal, 13);
      // U-shaped test loss
      var up = [];
      for (var j = 0; j <= 60; j++) {
        var tt = j / 60;
        var u = 0.12 + 0.9 * Math.pow(tt - 0.38, 2) * 4.2;
        up.push([x0 + tt * (x1 - x0), yBot - clamp(u, 0, 1) * (yBot - yTop - 20)]);
      }
      S("path", { d: pathFrom(up), fill: "none", stroke: C.orange, "stroke-width": 2.2, "stroke-dasharray": "8 5" }, g);
      var mini = up[23];
      S("circle", { cx: mini[0], cy: mini[1], r: 5, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      TX(g, mini[0] + 12, mini[1] - 8, "test optimum ~ G=50", C.orange, 12);
      TX(g, x0 + 60, yTop + 30, "test loss (U-shaped)", C.orange, 13);
      TX(g, x0, 448, "toy: f(x,y)=exp(sin(pi x)+y^2), [2,5,1] KAN, 1000 samples", C.sub, 12.5);
      TX(g, x0, 468, "interpolation threshold: predicted G ~ 1000/15 = 67, observed ~ 50", C.sub, 12.5);
      TX(g, x0, 488, "test RMSE ~ G^(-3); median-based scaling approaches the G^(-4) theory line", C.dim, 12);
    });

  /* ---------- Scene 5: knot signature headline ---------- */
  step("Headline AI+Science result: a [17,1,14] KAN with ~200 parameters predicts a knot's signature from 17 invariants at 81.6% test accuracy - beating DeepMind's ~300,000-parameter MLP (78%) - and its pruned diagrams plus symbolic snapping recover the known formula in mu_r and lambda at 77.8%.",
    "~200 params > ~300,000 params:  KANs as collaborators for (re)discovering math & physics laws",
    function (g) {
      // bars
      var bx = 165, bw = 175, yBase = 390;
      function bar(cx, h, col, l1, l2, val, sub) {
        S("rect", { x: cx - bw / 2, y: yBase - h, width: bw, height: h, rx: 4, fill: col, opacity: 0.85 }, g);
        TX(g, cx, yBase - h - 26, val, C.ink, 22, "middle", "bold");
        TX(g, cx, yBase - h - 8, sub, C.dim, 12, "middle");
        TX(g, cx, yBase + 22, l1, C.sub, 13, "middle");
        TX(g, cx, yBase + 40, l2, C.dim, 12, "middle");
      }
      bar(bx, (0.816 - 0.7) / 0.15 * 200, C.teal, "[17,1,14] KAN", "~200 params", "81.6%", "test accuracy");
      bar(bx + 235, (0.78 - 0.7) / 0.15 * 200, C.grey, "MLP 4-layer, width 300", "~3x10^5 params", "78%", "test accuracy");
      // note: bar heights scaled from 70% baseline for contrast
      TX(g, bx + 117, yBase + 62, "(bar heights scaled from 70% baseline)", C.dim, 11, "middle");
      // right panel: what the KAN revealed
      var rx = 560;
      TX(g, rx, 175, "what 200 parameters revealed:", C.ink, 15, "start", "bold");
      var lines = [
        ["signature depends mostly on mu_r", C.sub],
        ["(real part of meridinal translation)", C.dim],
        ["mu_r alone: 65.0%   mu_i alone: 43.8%", C.sub],
        ["[3,1,14] KAN, 3 key inputs: 78.2%", C.sub],
        ["symbolic formula (mu_r, lambda): 77.8%", C.teal],
        ["", C.sub],
        ["unsupervised [18,1,1] KANs (200 nets)", C.sub],
        ["cluster into 3 known relations, e.g.", C.dim],
        ["V = mu_r * lambda   (log-like, true by def.)", C.teal]
      ];
      lines.forEach(function (ln, i) { TX(g, rx, 205 + i * 22, ln[0], ln[1], 13); });
      TX(g, W / 2, 470, "KANs are 'collaborators' for AI+Science: small, readable, and they find formulas a scientist would recognize", C.ink, 14, "middle", "bold");
      TX(g, W / 2, 492, "honest limit: KANs train ~10x slower than equal-size MLPs - the win is accuracy, scaling and interpretability", C.dim, 12, "middle");
    });

  /* ---------- player ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", style: "display:block;background:" + C.bg + ";border-radius:10px;" });
    el.appendChild(svg);
    S("rect", { x: 0, y: 0, width: W, height: H, fill: C.bg }, svg);

    var title = TX(svg, 40, 54, "KAN: Kolmogorov-Arnold Networks", C.ink, 26, "start", "bold");
    var subtitle = TX(svg, 40, 84, "Learnable spline activations on edges - ICLR 2025, arXiv 2404.19756 (Liu, Wang, Vaidya, Ruehle, Halverson, Soljacic, Hou, Tegmark)", C.sub, 13);
    var footerTx = TX(svg, 40, 522, "", C.dim, 12.5);

    var g = null;
    var idx = 0, timer = null, playing = false;

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:8px;font-family:ui-monospace,Menlo,Consolas,monospace;";
    function btn(label) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:4px 12px;cursor:pointer;font:inherit;";
      ctrl.appendChild(b);
      return b;
    }
    var prevB = btn("Prev"), playB = btn("Play"), nextB = btn("Next");
    var ind = document.createElement("span");
    ind.style.cssText = "color:#9aa8b6;font-size:12px;margin-left:auto;";
    ctrl.appendChild(ind);
    el.appendChild(ctrl);

    var qstep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    if (qstep >= 1 && qstep <= STEPS.length) idx = qstep - 1;

    function render(i) {
      if (g) g.remove();
      footerTx.textContent = "";
      var st = STEPS[i];
      g = S("g", null, svg);
      st.build(g);
      footerTx.textContent = st.footer || "";
      ind.textContent = "step " + (i + 1) + " / " + STEPS.length;
    }
    function stop() { playing = false; if (timer) { clearTimeout(timer); timer = null; } playB.textContent = "Play"; }
    function schedule() {
      if (!playing) return;
      timer = setTimeout(function () {
        if (idx < STEPS.length - 1) { idx++; render(idx); schedule(); }
        else stop();
      }, DUR + HOLD);
    }
    prevB.onclick = function () { stop(); if (idx > 0) { idx--; render(idx); } };
    nextB.onclick = function () { stop(); if (idx < STEPS.length - 1) { idx++; render(idx); } };
    playB.onclick = function () {
      if (playing) { stop(); return; }
      playing = true; playB.textContent = "Pause";
      if (idx === STEPS.length - 1) { idx = 0; render(idx); }
      schedule();
    };

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    render(idx);
    if (!reduced && !(qstep >= 1)) { playing = true; playB.textContent = "Pause"; schedule(); }

    el._pwaDestroy = function () { stop(); };
  }

  window.PaperAnim = { mount: mount };
})();