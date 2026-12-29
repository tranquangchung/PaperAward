/* PaperAward animation — Fast Computation of Wasserstein Barycenters (ICML 2014),
   id: wasserstein-barycenter-icml2014.  Engine: vanilla JS + inline SVG, 6 scenes. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    var col2 = col || C.sub;
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var bx = x2 - 12 * ux, by = y2 - 12 * uy;
    S("line", { x1: x1, y1: y1, x2: bx, y2: by, stroke: col2, "stroke-width": 2 }, ag);
    var px = -uy, py = ux;
    S("path", { d: "M " + x2 + " " + y2 + " L " + (bx + 5 * px) + " " + (by + 5 * py) + " L " + (bx - 5 * px) + " " + (by - 5 * py) + " Z", fill: col2 }, ag);
    return ag;
  }
  function poly(pts, col, w, parent) {
    return S("polyline", { points: pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "), fill: "none", stroke: col, "stroke-width": w || 3, "stroke-linejoin": "round" }, parent);
  }
  /* small glyph: a pair of rotated ellipses (one artificial image) */
  function ellipsePair(g, cx, cy, ang, col) {
    var pg = S("g", { transform: "translate(" + cx + " " + cy + ") rotate(" + ang + ")" }, g);
    S("ellipse", { rx: 22, ry: 12, fill: "none", stroke: col || C.sub, "stroke-width": 2.5 }, pg);
    S("ellipse", { rx: 10, ry: 5, fill: "none", stroke: C.red, "stroke-width": 2 }, pg);
    return pg;
  }

  /* Scene 1 — Figure 1 contrast: pixel-wise mush vs transport mean */
  step("Averaging rotated ellipses: Euclidean and kernel means collapse to gray mush, while the 2-Wasserstein barycenter keeps the rings.",
    "Figure 1: pixel means ignore geometry; transport moves mass at minimal cost, so the ring survives.",
    function (g) {
      TX(g, 40, 128, "Mean of 30 images of two nested random ellipses", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var angles = [-35, 20, 55, -10, 40];
      function panel(x0, title, col) {
        TX(g, x0, 168, title, { "font-size": 17, "font-weight": 700, fill: col });
        var glyphs = [];
        for (var i = 0; i < 5; i++) glyphs.push(ellipsePair(g, x0 + 45 + i * 74, 218, angles[i], C.sub));
        return glyphs;
      }
      var gL = panel(50, "Euclidean average (a)–(d)", C.sub);
      var blur = S("g", { opacity: 0 }, g);
      S("ellipse", { cx: 240, cy: 330, rx: 62, ry: 40, fill: "#43505f" }, blur);
      S("ellipse", { cx: 240, cy: 330, rx: 30, ry: 18, fill: "#39434f" }, blur);
      var blurTx = TX(g, 50, 410, "blurry blob — every average washes the ellipses out", { "font-size": 15, fill: C.dim });
      var gR = panel(510, "2-Wasserstein barycenter (e)", C.teal);
      var ring = S("g", { opacity: 0 }, g);
      S("circle", { cx: 705, cy: 330, r: 52, fill: "none", stroke: C.teal, "stroke-width": 5 }, ring);
      S("circle", { cx: 705, cy: 330, r: 24, fill: "none", stroke: C.teal, "stroke-width": 3.5, opacity: 0.85 }, ring);
      var ringTx = TX(g, 510, 410, "rings survive — mass moves, nothing washes out", { "font-size": 15, fill: C.dim });
      var fade = S("g", { opacity: 0 }, g);
      TX(fade, 50, 458, "Why: Euclidean means compare pixels at the same location; Wasserstein means compare mass that is moved.", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var a1 = ease(clamp(t / 0.3, 0, 1));
          for (var i = 0; i < 5; i++) {
            gL[i].setAttribute("opacity", a1);
            gR[i].setAttribute("opacity", a1);
          }
          blur.setAttribute("opacity", ease(clamp((t - 0.35) / 0.3, 0, 1)));
          blurTx.setAttribute("opacity", ease(clamp((t - 0.45) / 0.3, 0, 1)));
          ring.setAttribute("opacity", ease(clamp((t - 0.55) / 0.3, 0, 1)));
          ringTx.setAttribute("opacity", ease(clamp((t - 0.65) / 0.3, 0, 1)));
          fade.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 2 — the transport LP: cost matrix, marginals, min <T, M> */
  step("Discrete optimal transport is a linear program: fill a plan T over the cost matrix M so rows sum to a and columns sum to b, at minimal cost.",
    "Eq. 1–3: M[i,j] = D(x_i, y_j)^p, U(a,b) fixes the marginals, W_p^p = min over plans of ⟨T, M⟩.",
    function (g) {
      TX(g, 40, 128, "One transport problem = one linear program", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var n = 7, cell = 34, gx = 330, gy = 182, i, j;
      /* marginals */
      var a = [0.22, 0.14, 0.1, 0.16, 0.08, 0.18, 0.12], b = [0.15, 0.2, 0.1, 0.12, 0.18, 0.09, 0.16];
      var rowBars = [], colBars = [];
      for (i = 0; i < n; i++) {
        rowBars.push(S("rect", { x: gx - 12 - a[i] * 160, y: gy + i * cell + 5, width: a[i] * 160, height: cell - 10, rx: 4, fill: C.blue, opacity: 0.75 }, g));
        colBars.push(S("rect", { x: gx + i * cell + 5, y: gy - 12 - b[i] * 90, width: cell - 10, height: b[i] * 90, rx: 4, fill: C.orange, opacity: 0.75 }, g));
      }
      TX(g, 90, 150, "row sums = a", { "font-size": 14, fill: C.blue });
      TX(g, gx + 260, gy - 20, "col sums = b", { "font-size": 14, fill: C.orange });
      /* cost grid + plan overlay */
      var cost = [], costOps = [], plan = [];
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
        var d = Math.abs(i - j);
        var op = d === 0 ? 0.85 : d === 1 ? 0.5 : d === 2 ? 0.28 : 0.1;
        costOps.push(op);
        cost.push(S("rect", { x: gx + j * cell, y: gy + i * cell, width: cell - 3, height: cell - 3, rx: 3, fill: C.blue, opacity: 0 }, g));
      }
      var diag = [0, 1, 2, 0, 3, 1, 4];
      for (i = 0; i < n; i++) {
        var j2 = diag[i] % n;
        plan.push(S("rect", { x: gx + j2 * cell, y: gy + i * cell, width: cell - 3, height: cell - 3, rx: 3, fill: C.teal, opacity: 0 }, g));
      }
      var lp = TX(g, 330, 430, "U(a, b) = { T ≥ 0 : T·1 = a, Tᵀ·1 = b }", { "font-size": 16, fill: C.sub });
      var lp2 = TX(g, 330, 456, "W_p^p(μ, ν) = min over T ∈ U(a, b)  of  ⟨T, M⟩", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var warn = TX(g, 330, 480, "nm variables, nm constraints — solvable, but slow at scale", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var gc = ease(clamp(t / 0.35, 0, 1));
          for (var k = 0; k < cost.length; k++) cost[k].setAttribute("opacity", costOps[k] * gc);
          var gb = ease(clamp((t - 0.2) / 0.3, 0, 1));
          for (var k2 = 0; k2 < n; k2++) { rowBars[k2].setAttribute("opacity", gb * 0.75); colBars[k2].setAttribute("opacity", gb * 0.75); }
          var gp = ease(clamp((t - 0.45) / 0.35, 0, 1));
          for (var k3 = 0; k3 < n; k3++) plan[k3].setAttribute("opacity", gp * 0.9);
          lp.setAttribute("opacity", ease(clamp((t - 0.5) / 0.2, 0, 1)));
          lp2.setAttribute("opacity", ease(clamp((t - 0.65) / 0.2, 0, 1)));
          warn.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 3 — the barycenter objective and the cost wall */
  step("The Wasserstein barycenter minimizes average transport cost to N inputs — and one plain gradient step needs N linear-program solves.",
    "Eq. 4–5: f(μ) = (1/N) Σ W_p^p(μ, ν_i); each subgradient needs one dual LP per input.",
    function (g) {
      TX(g, 40, 128, "Barycenter: one measure, pulled toward N inputs", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var mu = S("g", { opacity: 0 }, g);
      S("rect", { x: 400, y: 160, width: 160, height: 56, rx: 12, fill: "#131c26", stroke: C.teal, "stroke-width": 2 }, mu);
      TX(mu, 432, 194, "μ (find me)", { "font-size": 18, "font-weight": 700, fill: C.teal });
      var inputs = [], arrows = [], labs = [];
      var xs = [90, 290, 490, 690];
      for (var i = 0; i < 4; i++) {
        var ig = S("g", { opacity: 0 }, g);
        S("rect", { x: xs[i], y: 320, width: 150, height: 50, rx: 10, fill: "#131c26", stroke: C.blue, "stroke-width": 1.5 }, ig);
        TX(ig, xs[i] + 38, 351, "ν" + ["₁", "₂", "₃", "₄"][i] + "  (input)", { "font-size": 16, fill: C.sub });
        inputs.push(ig);
        arrows.push(arrow(g, 480, 220, xs[i] + 75, 314, C.dim));
        labs.push(TX(g, xs[i] + 40, 268, "W_p^p", { "font-size": 15, fill: C.dim }));
      }
      var f = TX(g, 40, 416, "f(μ) = (1/N) Σᵢ W_p^p(μ, νᵢ)  — minimize the average", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var wall = S("g", { opacity: 0 }, g);
      S("rect", { x: 40, y: 436, width: 880, height: 44, rx: 10, fill: "#2a1620", stroke: C.red, "stroke-width": 1.5 }, wall);
      TX(wall, 60, 464, "Cost wall: N dual LPs per step (nm variables each) — minutes to hours per solve at 2,500² or 57,647 × 48", { "font-size": 15, fill: C.red });
      return {
        update: function (t) {
          mu.setAttribute("opacity", ease(clamp(t / 0.15, 0, 1)));
          for (var i = 0; i < 4; i++) {
            var tt = clamp((t - 0.15 - i * 0.1) / 0.15, 0, 1);
            inputs[i].setAttribute("opacity", ease(tt));
            arrows[i].setAttribute("opacity", ease(tt));
            labs[i].setAttribute("opacity", ease(tt));
          }
          f.setAttribute("opacity", ease(clamp((t - 0.6) / 0.15, 0, 1)));
          wall.setAttribute("opacity", ease(clamp((t - 0.75) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 4 — entropic smoothing: hard constraints become soft penalties */
  step("Add entropy −h(T)/λ to the LP: the objective becomes strictly convex, the dual constraints become smooth penalties, and plans spread out.",
    "§5.1: K = e^{−λM} elementwise — a Gaussian kernel with bandwidth σ = 1/√(2λ) when p = 2.",
    function (g) {
      TX(g, 40, 128, "Smoothing: from hard LP constraints to soft dual penalties", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var n = 6, cell = 40, i, j;
      function grid(x0, label, col, opf) {
        TX(g, x0, 170, label, { "font-size": 17, "font-weight": 700, fill: col });
        var cells = [], ops = [];
        for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
          ops.push(opf(Math.abs(i - j)));
          cells.push(S("rect", { x: x0 + j * cell, y: 190 + i * cell, width: cell - 4, height: cell - 4, rx: 4, fill: col, opacity: 0 }, g));
        }
        return { cells: cells, ops: ops };
      }
      var gm = grid(120, "cost M  (sharp, sparse)", C.blue, function (d) { return d === 0 ? 0.9 : d === 1 ? 0.45 : 0.08; });
      var gk = grid(560, "K = e^{−λM}  (smooth, everywhere > 0)", C.teal, function (d) { return 0.12 + 0.75 * Math.exp(-d * d / 5); });
      var mid = arrow(g, 400, 290, 545, 290, C.sub);
      var midTx = TX(g, 405, 270, "elementwise exp(−λ·)", { "font-size": 15, fill: C.sub });
      var t1 = TX(g, 120, 462, "p_λ = min ⟨T, M⟩ − (1/λ) h(T):  strictly convex, unique optimum", { "font-size": 16, fill: C.ink });
      var t2 = TX(g, 120, 486, "dual: constraint m_ij − α_i − β_j ≥ 0  →  penalty (1/λ) e^{−λ(m_ij − α_i − β_j)}", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          var gm2 = ease(clamp(t / 0.3, 0, 1));
          for (var k = 0; k < gm.cells.length; k++) gm.cells[k].setAttribute("opacity", gm.ops[k] * gm2);
          mid.setAttribute("opacity", ease(clamp((t - 0.3) / 0.2, 0, 1)));
          midTx.setAttribute("opacity", ease(clamp((t - 0.3) / 0.2, 0, 1)));
          var gk2 = ease(clamp((t - 0.4) / 0.3, 0, 1));
          for (var k2 = 0; k2 < gk.cells.length; k2++) gk.cells[k2].setAttribute("opacity", gk.ops[k2] * gk2);
          t1.setAttribute("opacity", ease(clamp((t - 0.72) / 0.15, 0, 1)));
          t2.setAttribute("opacity", ease(clamp((t - 0.82) / 0.15, 0, 1)));
        }
      };
    });

  /* Scene 5 — Sinkhorn scaling: sweeps on K give plan and subgradient */
  step("Sinkhorn's algorithm alternates row and column normalizations of K; its fixed point yields the smoothed plan T* = diag(u) K diag(v) and the subgradient α* = −log(u)/λ.",
    "Alg. 3 + Prop. 2: each sweep is two matrix-vector products — warm-started across outer steps.",
    function (g) {
      TX(g, 40, 128, "Sinkhorn sweeps: normalize, repeat, read off everything", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* left: the sweep formula */
      var f1 = TX(g, 50, 178, "K̃ = diag(1/a) · K", { "font-size": 17, "font-weight": 700, fill: C.sub });
      var f2 = TX(g, 50, 206, "u ← 1 ./ (K̃ (b ./ (Kᵀ u)))   — repeat", { "font-size": 17, "font-weight": 700, fill: C.teal });
      var f3 = TX(g, 50, 248, "v = b ./ (Kᵀ u)", { "font-size": 15, fill: C.sub });
      var f4 = TX(g, 50, 274, "plan:  T*_λ = diag(u) K diag(v)", { "font-size": 15, fill: C.sub });
      var f5 = TX(g, 50, 300, "subgradient:  α*_λ = −log(u)/λ  (normalized)", { "font-size": 15, fill: C.sub });
      var f6 = TX(g, 50, 344, "marginal error after k sweeps", { "font-size": 14, fill: C.dim });
      /* right: convergence chart */
      var x0 = 480, y0 = 170, w = 420, h = 170;
      S("line", { x1: x0, y1: y0 + h, x2: x0 + w, y2: y0 + h, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y0 + h, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x0 + 6, y0 + 16, "error", { "font-size": 13, fill: C.dim });
      TX(g, x0 + w - 78, y0 + h + 20, "sweeps", { "font-size": 13, fill: C.dim });
      var N = 40, pts = [];
      for (var k = 0; k <= N; k++) {
        var xk = k / N;
        var yk = Math.exp(-xk * 5.5) * Math.cos(xk * 14) * 0.9;
        pts.push([x0 + xk * w, y0 + h / 2 - yk * (h / 2 - 12)]);
      }
      var curve = poly([], C.teal, 3, g);
      var target = S("line", { x1: x0, y1: y0 + h / 2, x2: x0 + w, y2: y0 + h / 2, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "5 6" }, g);
      /* sweep counter */
      var cnt = TX(g, 50, 404, "", { "font-size": 30, "font-weight": 800, fill: C.ink });
      var cntL = TX(g, 50, 428, "matrix-vector products: 2 per sweep — no LP, no projection", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          f1.setAttribute("opacity", ease(clamp(t / 0.15, 0, 1)));
          f2.setAttribute("opacity", ease(clamp((t - 0.1) / 0.15, 0, 1)));
          var reveal = ease(clamp((t - 0.2) / 0.6, 0, 1));
          var m = Math.max(1, Math.round(reveal * N));
          curve.setAttribute("points", pts.slice(0, m + 1).map(function (p) { return p[0] + "," + p[1]; }).join(" "));
          target.setAttribute("opacity", ease(clamp((t - 0.2) / 0.2, 0, 1)));
          f3.setAttribute("opacity", ease(clamp((t - 0.3) / 0.15, 0, 1)));
          f4.setAttribute("opacity", ease(clamp((t - 0.42) / 0.15, 0, 1)));
          f5.setAttribute("opacity", ease(clamp((t - 0.54) / 0.15, 0, 1)));
          f6.setAttribute("opacity", ease(clamp((t - 0.2) / 0.15, 0, 1)));
          cnt.textContent = "sweep " + Math.max(1, Math.round(reveal * 8)) + " / 8";
          cnt.setAttribute("opacity", ease(clamp((t - 0.2) / 0.15, 0, 1)));
          cntL.setAttribute("opacity", ease(clamp((t - 0.7) / 0.2, 0, 1)));
        }
      };
    });

  /* Scene 6 — headline: what smoothing buys at scale */
  step("What smoothing buys: MNIST barycenters sharpen from blur to legible digits, and the census clustering runs in seconds where one exact LP takes an hour.",
    "§6 + Figures 2 & 4: 12.5 s (Sinkhorn) vs 1.55 s (k-means) vs ~1 h per exact LP iteration — all on one CPU core.",
    function (g) {
      TX(g, 40, 128, "Entropy smoothing: LP barycenters at matvec cost", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* left: MNIST barycenter sharpening */
      var three = "M -18 -26 C 16 -32 22 -4 2 -1 C 24 1 26 28 -16 26";
      function digit(x0, col, wdt, op, lab, labCol) {
        var pg = S("g", { opacity: 0 }, g);
        S("rect", { x: x0 - 45, y: 150, width: 90, height: 90, rx: 10, fill: "#131c26", stroke: C.line, "stroke-width": 1.5 }, pg);
        S("path", { d: three, transform: "translate(" + x0 + " 195)", fill: "none", stroke: col, "stroke-width": wdt, "stroke-linecap": "round", opacity: op }, pg);
        TX(pg, x0 - 30, 264, lab, { "font-size": 14, fill: labCol || C.dim });
        return pg;
      }
      var d1 = digit(110, C.dim, 26, 0.5, "t = 1");
      S("ellipse", { cx: 110, cy: 195, rx: 30, ry: 22, fill: "#43505f", opacity: 0.85 }, d1);
      var d10 = digit(300, C.sub, 16, 0.7, "t = 10");
      var d60 = digit(490, C.teal, 8, 1, "t = 60", C.teal);
      var mnTx = TX(g, 40, 300, "MNIST threes: ~5,000 images, 2,500-pixel histograms, λ = 60/median(M)", { "font-size": 14, fill: C.dim });
      /* right: time bars */
      function bar(x0, lab, targetW, col, val) {
        var pg = S("g", { opacity: 0 }, g);
        TX(pg, x0, 0, lab, { "font-size": 14, fill: C.sub });
        var r = S("rect", { x: x0, y: 10, width: 4, height: 22, rx: 5, fill: col, opacity: 0.9 }, pg);
        TX(pg, x0 + targetW + 10, 27, val, { "font-size": 15, "font-weight": 700, fill: C.ink });
        return { pg: pg, r: r };
      }
      var bA = bar(620, "uniform barycenter (Sinkhorn)", 42, C.teal, "12.5 s");
      var bB = bar(620, "k-means = free barycenter", 14, C.orange, "1.55 s");
      var bC = bar(620, "one exact LP iteration", 210, C.red, "~1 h");
      bA.pg.setAttribute("transform", "translate(0 170)");
      bB.pg.setAttribute("transform", "translate(0 240)");
      bC.pg.setAttribute("transform", "translate(0 310)");
      TX(g, 620, 145, "census: 57,647 locations, 48 centroids, one CPU core", { "font-size": 14, fill: C.dim });
      var head = TX(g, 40, 380, "One subgradient = one Sinkhorn run — every LP of Algorithms 1–2 replaced.", { "font-size": 18, "font-weight": 800, fill: C.ink });
      var head2 = TX(g, 40, 410, "Trade-off: entropy biases the barycenter slightly; λ large ⇒ closer to exact transport, slower to scale.", { "font-size": 15, fill: C.sub });
      function grow(barObj, tt, targetW) { barObj.r.setAttribute("width", Math.max(4, targetW * ease(tt))); }
      return {
        update: function (t) {
          d1.setAttribute("opacity", ease(clamp(t / 0.15, 0, 1)));
          d10.setAttribute("opacity", ease(clamp((t - 0.15) / 0.15, 0, 1)));
          d60.setAttribute("opacity", ease(clamp((t - 0.3) / 0.15, 0, 1)));
          mnTx.setAttribute("opacity", ease(clamp((t - 0.35) / 0.15, 0, 1)));
          bA.pg.setAttribute("opacity", ease(clamp((t - 0.45) / 0.12, 0, 1)));
          bB.pg.setAttribute("opacity", ease(clamp((t - 0.55) / 0.12, 0, 1)));
          bC.pg.setAttribute("opacity", ease(clamp((t - 0.65) / 0.12, 0, 1)));
          grow(bA, clamp((t - 0.45) / 0.15, 0, 1), 42);
          grow(bB, clamp((t - 0.55) / 0.15, 0, 1), 10);
          grow(bC, clamp((t - 0.65) / 0.2, 0, 1), 210);
          head.setAttribute("opacity", ease(clamp((t - 0.8) / 0.12, 0, 1)));
          head2.setAttribute("opacity", ease(clamp((t - 0.88) / 0.12, 0, 1)));
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Fast Computation of Wasserstein Barycenters", { "font-size": 29, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Entropic smoothing replaces thousands of transportation LPs with Sinkhorn matrix-vector products.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var stx = document.createElement("style");
    stx.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stx);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();