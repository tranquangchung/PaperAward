/* dcca-icml2013 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/repa-iclr2025.js.
 * Usage: <script src="assets/anim/hgpo-iclr2026.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 - the problem: linear and kernel CCA both stop short ============ */
  step("Step 1 - Canonical correlation analysis aligns two views with one linear projection per view: corr(w1'X1, w2'X2) = w1'Sigma12w2 / sqrt((w1'Sigma11w1)(w2'Sigma22w2)) (Eq. 1). If the shared structure is nonlinear in the inputs, no linear pair can find it. Kernel CCA runs CCA in a kernel feature space (Eqs. 6-8) but is nonparametric: a test point's representation depends on the whole training set and kernel matrices grow quadratically with data. A parametric nonlinear model per view is missing.",
    "linear CCA misses nonlinearity · KCCA is nonparametric",
    function (g) {
      var a = [];
      a.push(S("rect", { x: 60, y: 112, width: 400, height: 196, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 80, 140, "CCA · linear projections", { "font-size": 13.5, "font-weight": 800, fill: C.blue, opacity: 0 }));
      a.push(TX(g, 80, 172, "corr(w1'X1, w2'X2) = w1'Sigma12 w2", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 80, 192, "        / sqrt((w1'Sigma11 w1)(w2'Sigma22 w2))   (Eq. 1)", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 80, 226, "one straight direction per view; the solution", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 80, 246, "is the SVD of the whitened cross-covariance.", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 80, 276, "Nonlinear shared structure: invisible.", { "font-size": 13.5, fill: C.red, opacity: 0 }));
      a.push(S("rect", { x: 520, y: 112, width: 380, height: 196, rx: 10, fill: "rgba(192,132,252,0.04)", stroke: C.purple, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 540, 140, "KCCA · kernel feature space", { "font-size": 13.5, "font-weight": 800, fill: C.purple, opacity: 0 }));
      a.push(TX(g, 540, 172, "top eigenvectors of (K1+r1I)^-1 K2 (K2+r2I)^-1 K1", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 540, 192, "centered Gram matrices K1, K2 (Eqs. 6-8)", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 540, 226, "nonlinear, but nonparametric: a test point", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 540, 246, "needs the whole training set; kernel matrices", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 540, 266, "grow quadratically with data.", { "font-size": 13.5, fill: C.red, opacity: 0 }));
      a.push(TX(g, 60, 344, "Missing piece: a parametric nonlinear map per view, trained so the", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 60, 366, "two representations are maximally correlated - deep CCA.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, fs: 26, label: "CCA view map" },
        { x: 480, c: C.purple, fs: 26, label: "KCCA view map" },
        { x: 760, c: C.teal, fs: 26, label: "DCCA view map" }
      ]);
      cnt.set(["linear w", "kernel K(X)", "deep net f"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 2 - the model: two deep nets, one scalar objective ============ */
  step("Step 2 - DCCA replaces both projections with deep feedforward networks, one per view, trained jointly on a single scalar (Eqs. 9-10): maximize corr(f1(X1;theta1), f2(X2;theta2)). With centered output activations H1, H2 and regularized covariances (Eq. 5), the total correlation equals the trace norm ||T||_tr = tr(T'T)^(1/2) of T = Sigma11_hat^-1/2 Sigma12_hat Sigma22_hat^-1/2 - one number, no labels, no per-view loss.",
    "objective: one trace-norm scalar over all parameters · Eqs. 5, 9, 10",
    function (g) {
      var a = [];
      var nets = [
        { x: 90, t: "View 1 · deep net f1(·; theta1)" },
        { x: 560, t: "View 2 · deep net f2(·; theta2)" }
      ];
      for (var ni = 0; ni < nets.length; ni++) {
        var nx = nets[ni].x;
        a.push(S("rect", { x: nx, y: 112, width: 310, height: 232, rx: 10, fill: "rgba(45,212,167,0.03)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, nx + 16, 138, nets[ni].t, { "font-size": 13, "font-weight": 800, fill: C.teal, opacity: 0 }));
        var rows = [
          { y: 158, c: C.blue, t: "input features X" },
          { y: 208, c: C.grey, t: "hidden layer h = s(W x + b)" },
          { y: 258, c: C.grey, t: "hidden layer h = s(W x + b)" },
          { y: 308, c: C.red, t: "output H  (o units)" }
        ];
        for (var ri = 0; ri < rows.length; ri++) {
          a.push(S("rect", { x: nx + 24, y: rows[ri].y, width: 262, height: 30, rx: 6, fill: "rgba(61,73,86,0.3)", stroke: rows[ri].c, "stroke-width": 1.2, opacity: 0 }, g));
          a.push(TX(g, nx + 155, rows[ri].y + 20, rows[ri].t, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
          if (ri < rows.length - 1) {
            a.push(S("line", { x1: nx + 155, y1: rows[ri].y + 30, x2: nx + 155, y2: rows[ri + 1].y, stroke: C.dim, "stroke-width": 1.5, opacity: 0 }, g));
          }
        }
      }
      a.push(S("line", { x1: 410, y1: 323, x2: 550, y2: 323, stroke: C.orange, "stroke-width": 2.5, opacity: 0 }, g));
      a.push(TX(g, 480, 310, "maximize", { "font-size": 13, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 344, "corr", { "font-size": 13, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 366, "(theta1*, theta2*) = argmax corr(f1(X1; theta1), f2(X2; theta2))   (Eq. 9)", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 60, 390, "corr(H1, H2) = ||T||_tr = tr(T'T)^(1/2),  T = Sigma11_hat^-1/2 Sigma12_hat Sigma22_hat^-1/2   (Eq. 10)", { "font-size": 14, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, fs: 26, label: "networks trained" },
        { x: 480, c: C.orange, fs: 26, label: "scalar training signal" },
        { x: 760, c: C.blue, fs: 26, label: "labels needed" }
      ]);
      cnt.set(["2", "1", "0"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 3 - training: pretrain, SVD gradient, full-batch L-BFGS ============ */
  step("Step 3 - Training runs in three moves. (1) Each layer is pre-trained as a denoising autoencoder (Eq. 14): Gaussian noise of variance sigma_a^2, reconstruction loss ||X_hat - X||_F^2 + lambda_a (||W||_F^2 + ||b||_2^2), because random init lands in poor local optima. (2) The trace-norm gradient is closed-form from one SVD T = U D V' (Eqs. 11-13) and backpropagates through both nets. (3) The full-data objective is optimized with full-batch L-BFGS plus a lambda_b parameter penalty - mini-batch training was tried and worked much worse.",
    "DAE pretraining · SVD gradient Eqs. 11-13 · full-batch L-BFGS",
    function (g) {
      var a = [];
      var chips = [
        { x: 50, t: "1 · pre-train each layer", s: ["noisy input X_tilde = X + noise", "min ||X_hat - X||_F^2", "  + lambda_a (||W||_F^2 + ||b||_2^2)", "        with L-BFGS  (Eq. 14)"], c: C.blue },
        { x: 345, t: "2 · gradient by one SVD", s: ["T = Sigma11_hat^-1/2 Sigma12_hat", "        Sigma22_hat^-1/2 = U D V'", "d corr / d H1 from Eqs. 11-13,", "then backprop through both nets"], c: C.teal },
        { x: 640, t: "3 · full-batch L-BFGS", s: ["objective couples ALL training", "points; mini-batch tried and", "much worse; full-batch L-BFGS", "plus lambda_b penalty"], c: C.orange }
      ];
      for (var ci = 0; ci < chips.length; ci++) {
        var ch = chips[ci];
        a.push(S("rect", { x: ch.x, y: 112, width: 270, height: 196, rx: 10, fill: "rgba(61,73,86,0.15)", stroke: ch.c, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, ch.x + 16, 140, ch.t, { "font-size": 13.5, "font-weight": 800, fill: ch.c, opacity: 0 }));
        for (var li = 0; li < ch.s.length; li++) {
          a.push(TX(g, ch.x + 16, 172 + li * 26, ch.s[li], { "font-size": 12.5, fill: C.sub, opacity: 0 }));
        }
        if (ci < 2) {
          a.push(S("line", { x1: ch.x + 276, y1: 210, x2: ch.x + 284, y2: 210, stroke: C.dim, "stroke-width": 2, opacity: 0 }, g));
          a.push(S("path", { d: "M " + (ch.x + 291) + " 210 L " + (ch.x + 281) + " 205 L " + (ch.x + 281) + " 215 Z", fill: C.dim, opacity: 0 }, g));
        }
      }
      a.push(TX(g, 60, 344, "Hidden nonlinearity: the cube-root sigmoid s (next scene) - odd, unit slope at 0,", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 60, 366, "never saturating, with s'(x) = (s^2(x) + 1)^-1 from the value alone.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, fs: 26, label: "DAE noise variance" },
        { x: 480, c: C.teal, fs: 26, label: "parameter penalty" },
        { x: 760, c: C.orange, fs: 26, label: "optimizer" }
      ]);
      cnt.set(["sigma_a^2", "lambda_b", "L-BFGS"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 4 - the cube-root sigmoid vs tanh ============ */
  step("Step 4 - The hidden nonlinearity s inverts g(y) = y^3/3 + y (Figure 2): odd, unit slope at x = 0, sigmoid-shaped but unbounded, so its derivative falls off far more gradually than tanh or logistic - gradients keep flowing in deep stacks. Its value comes from Newton iteration y_(n+1) = (2 y_n^3/3 + x)/(y_n^2 + 1) started at y_0 = x, monotone and converging in a few steps; the derivative is s'(x) = (s^2(x) + 1)^-1.",
    "Figure 2 · red: cube-root sigmoid s · blue: tanh",
    function (g) {
      var a = [];
      var x0 = 480, y0 = 240, sx = 60;
      a.push(S("line", { x1: 140, y1: y0, x2: 820, y2: y0, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: x0, y1: 96, x2: x0, y2: 380, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      var ticks = [-4, -2, 2, 4];
      for (var ti = 0; ti < ticks.length; ti++) {
        a.push(TX(g, x0 + ticks[ti] * sx, y0 + 18, String(ticks[ti]), { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, x0 + 10, y0 - 6, "0", { "font-size": 12, fill: C.dim, opacity: 0 }));
      function sSig(x) {
        var y = x;
        for (var it = 0; it < 12; it++) y = (2 * y * y * y / 3 + x) / (y * y + 1);
        return y;
      }
      function pathOf(fn) {
        var d = "";
        for (var xi = -4.5; xi <= 4.51; xi += 0.15) {
          var px = x0 + xi * sx, py = y0 - fn(xi) * 60;
          d += (d === "" ? "M " : " L ") + px.toFixed(1) + " " + py.toFixed(1);
        }
        return d;
      }
      a.push(S("path", { d: pathOf(Math.tanh), stroke: C.blue, "stroke-width": 2.5, fill: "none", opacity: 0 }, g));
      a.push(S("path", { d: pathOf(sSig), stroke: C.red, "stroke-width": 2.5, fill: "none", opacity: 0 }, g));
      a.push(TX(g, 640, 300, "s (red): keeps growing", { "font-size": 13, fill: C.red, opacity: 0 }));
      a.push(TX(g, 640, 322, "tanh (blue): flat at 1", { "font-size": 13, fill: C.blue, opacity: 0 }));
      a.push(TX(g, 120, 150, "odd, unit slope at 0;", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 120, 172, "derivative decays slowly", { "font-size": 13, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 374, "Newton iteration from y_0 = x converges monotonically to machine precision", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 60, 396, "y_(n+1) = (2 y_n^3/3 + x) / (y_n^2 + 1);   s'(x) = (s^2(x) + 1)^-1", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, fs: 26, label: "shape" },
        { x: 480, c: C.red, fs: 26, label: "parity" },
        { x: 760, c: C.red, fs: 26, label: "slope at 0" }
      ]);
      cnt.set(["non-saturating", "odd", "1"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 5 - MNIST results (Table 1) ============ */
  step("Step 5 - MNIST split into left/right halves (392 features per view, 60k train, 10k test, 6k dev). Correlation of 50-dimensional representations on test digits: CCA 28.0, RBF kernel CCA 33.0, DCCA-50-2 39.7 (Table 1). The deep model wins by a wide margin at equal dimensionality; dev and test agree (39.4 vs 39.7), so the gain is not overfitting.",
    "Table 1 · MNIST split-halves · test correlation, 50 dims",
    function (g) {
      var a = [];
      var bars = [
        { x: 180, v: 28.0, c: C.grey, t: "CCA" },
        { x: 420, v: 33.0, c: C.purple, t: "KCCA-RBF" },
        { x: 660, v: 39.7, c: C.teal, t: "DCCA-50-2" }
      ];
      var base = 372;
      for (var bi = 0; bi < bars.length; bi++) {
        var b = bars[bi];
        var h = b.v * 5.4;
        a.push(S("rect", { x: b.x, y: base - h, width: 120, height: h, rx: 6, fill: b.c, opacity: 0.85 }, g));
        a.push(TX(g, b.x + 60, base - h - 12, b.v.toFixed(1), { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, b.x + 60, base + 24, b.t, { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 60, 130, "test correlation of 50-dim representations (higher is better)", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 60, 156, "widths 2038 (left view) / 1608 (right view); dev 28.1 / 33.5 / 39.4", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, fs: 26, label: "DCCA test correlation" },
        { x: 480, c: C.purple, fs: 26, label: "best kernel variant" },
        { x: 760, c: C.grey, fs: 26, label: "linear CCA" }
      ]);
      cnt.set(["39.7", "33.0", "28.0"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 6 - speech + depth headline ============ */
  step("Step 6 - On XRMB speech (acoustic X1 in R^273 vs articulatory X2 in R^112, five folds), DCCA-50-2 reaches 34.0-39.4 test correlation per fold versus 15.8-16.9 for CCA and 25.3-34.0 for the best kernel variant (Table 2). Depth helps monotonically (Table 3, fold 1): test correlation climbs 80.4 -> 88.6 as layers go from 3 to 8, with no saturation yet - DCCA keeps improving where linear and kernel methods have plateaued.",
    "Table 2 folds 34.0-39.4 vs 15.8-16.9 · Table 3 depth 80.4 -> 88.6",
    function (g) {
      var a = [];
      var ds = [3, 4, 5, 6, 7, 8];
      var vs = [80.4, 81.9, 84.0, 86.1, 88.5, 88.6];
      var base = 372;
      for (var di = 0; di < ds.length; di++) {
        var bx = 90 + di * 78;
        var h = (vs[di] - 70) * 7.5;
        a.push(S("rect", { x: bx, y: base - h, width: 52, height: h, rx: 5, fill: di === ds.length - 1 ? C.teal : C.blue, opacity: 0.85 }, g));
        a.push(TX(g, bx + 26, base - h - 10, vs[di].toFixed(1), { "font-size": 12.5, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, bx + 26, base + 22, "d=" + ds[di], { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 60, 130, "speech, fold 1: test correlation vs number of layers (Table 3)", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 60, 156, "monotone in depth; 8 layers still improving", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 580, y: 180, width: 320, height: 204, rx: 10, fill: "rgba(45,212,167,0.04)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 600, 210, "speech folds (Table 2)", { "font-size": 13.5, "font-weight": 800, fill: C.teal, opacity: 0 }));
      a.push(TX(g, 600, 242, "DCCA-50-2:  34.0 - 39.4", { "font-size": 14, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 600, 268, "KCCA-Poly:  29.1 - 34.0", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 600, 294, "KCCA-RBF:  25.3 - 30.8", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 600, 320, "CCA:  15.8 - 16.9", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 600, 352, "X1 = 273-d acoustic, X2 = 112-d", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 600, 370, "articulatory, ~50k frames/speaker", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, fs: 26, label: "depth-8 test correlation" },
        { x: 480, c: C.teal, fs: 26, label: "DCCA folds (Table 2)" },
        { x: 760, c: C.grey, fs: 26, label: "CCA folds (Table 2)" }
      ]);
      cnt.set(["88.6", "34.0-39.4", "15.8-16.9"]);
      var fade = makeFader(a);
      return { update: fade };
    });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DCCA: deep canonical correlation analysis", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Galen Andrew, Raman Arora, Jeff A. Bilmes, Karen Livescu · ICML 2013", { "font-size": 17, fill: C.sub });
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