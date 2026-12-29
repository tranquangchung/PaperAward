/*
 * PaperAward animation - Optimal kernel choice for large-scale two-sample tests
 * (Gretton, Sriperumbudur, Sejdinovic, Strathmann, Balakrishnan, Pontil, Fukumizu, NIPS 2012)
 * Host contract: window.PaperAnim.mount(containerEl)
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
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

  function stagger(els, t) {
    var e = ease(t), kk, st = 1.15 / els.length;
    for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
  }

  /* horizontal bar row helper: label left, bar, value at end. returns {set(t)} */
  function barRow(parent, x, y, wMax, row, scale, col) {
    TX(parent, x, y + 4, row.lab, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    var bar = S("rect", { x: x + 12, y: y - 11, width: 0, height: 18, rx: 3, fill: col || C.blue, opacity: 0.9 }, parent);
    var val = TX(parent, x + 20, y + 4, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return {
      set: function (t) {
        var w = row.v * scale * ease(t);
        bar.setAttribute("width", w.toFixed(1));
        val.setAttribute("x", (x + 12 + w + 8).toFixed(1));
        val.textContent = row.dis || row.v;
      }
    };
  }

  /* deterministic pseudo-random for point clouds */
  function lcg(seed) {
    var s = seed;
    return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  }
  function cloud(parent, cx, cy, n, spread, col, seed) {
    var rnd = lcg(seed), out = [], i;
    for (i = 0; i < n; i++) {
      var a = rnd() * Math.PI * 2, r = (rnd() + rnd()) * 0.5 * spread;
      out.push(S("circle", {
        cx: (cx + r * Math.cos(a)).toFixed(1), cy: (cy + r * Math.sin(a)).toFixed(1),
        r: 3.2, fill: col, opacity: 0.85
      }, parent));
    }
    return out;
  }

  /* ============ scene 1 - two-sample test and the MMD ============ */
  step("The two-sample test: given samples {x_i} from p and {y_j} from q, decide p = q. The MMD compares mean embeddings of p and q inside a reproducing kernel Hilbert space: MMD-squared is zero exactly when the distributions coincide (for a characteristic kernel), so the test is just: is the embedding distance bigger than a threshold?",
    "Sec 3: MMD^2(p,q) = ||mu_p - mu_q||^2 in RKHS - test by comparing mean embeddings",
    function (g) {
      var els = [];
      /* left: two sample clouds */
      var dots1 = cloud(g, 150, 225, 34, 46, C.blue, 7);
      var dots2 = cloud(g, 330, 255, 34, 46, C.teal, 99);
      els.push(TX(g, 24, 126, "Samples: {x_i} ~ p   (blue)", { "font-size": 15, "font-weight": 700, fill: C.blue }));
      els.push(TX(g, 24, 150, "             {y_j} ~ q   (teal)", { "font-size": 15, "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 24, 330, "H0: p = q", { "font-size": 14, fill: C.dim }));
      els.push(TX(g, 24, 352, "H1: p differs from q ->", { "font-size": 14, fill: C.dim }));
      els.push(TX(g, 24, 372, "    clouds drift apart", { "font-size": 14, fill: C.dim }));
      var split = ARW(g, 200, 240, 285, 250, C.orange);
      els.push(TX(g, 213, 218, "shift", { "font-size": 13, fill: C.orange }));

      /* right: the MMD formula */
      els.push(TX(g, 480, 140, "MMD^2(p, q)  =", { "font-size": 20, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 480, 172, "E[k(x, x')] + E[k(y, y')]", { "font-size": 17, fill: C.ink }));
      els.push(TX(g, 480, 200, "- 2 E[k(x, y)]", { "font-size": 17, fill: C.ink }));
      els.push(TX(g, 480, 236, "average similarity within x, within y,", { "font-size": 14, fill: C.dim }));
      els.push(TX(g, 480, 256, "minus average cross-similarity", { "font-size": 14, fill: C.dim }));

      /* embedding picture */
      var e1 = S("ellipse", { cx: 560, cy: 330, rx: 44, ry: 22, fill: "none", stroke: C.blue, "stroke-width": 1.5, opacity: 0.9 }, g);
      var e2 = S("ellipse", { cx: 780, cy: 330, rx: 44, ry: 22, fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0.9 }, g);
      S("circle", { cx: 560, cy: 330, r: 3.5, fill: C.blue }, g);
      S("circle", { cx: 780, cy: 330, r: 3.5, fill: C.teal }, g);
      els.push(e1); els.push(e2);
      els.push(TX(g, 560, 372, "mu_p", { "font-size": 15, "text-anchor": "middle", fill: C.blue }));
      els.push(TX(g, 780, 372, "mu_q", { "font-size": 15, "text-anchor": "middle", fill: C.teal }));
      els.push(ARW(g, 612, 330, 728, 330, C.orange));
      els.push(TX(g, 670, 318, "distance", { "font-size": 13, "text-anchor": "middle", fill: C.orange }));
      els.push(TX(g, 480, 410, "p = q  if and only if  distance = 0  (characteristic k)", { "font-size": 14.5, fill: C.sub }));

      var ctr = makeCounters(g, [
        { x: 160, c: C.blue, label: "samples from p" },
        { x: 400, c: C.teal, label: "samples from q" },
        { x: 660, c: C.orange, label: "test level alpha" }
      ]);
      ctr.set(["m", "n", "0.05"]);
      ctr.hide(1);
      els = els.concat(split);
      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(clamp(t * 1.6 - 0.5, 0, 1));
          dots1.forEach(function (d, i) { d.setAttribute("opacity", (0.85 * clamp(e * 2 - (i % 7) * 0.12, 0, 1)).toFixed(2)); });
          dots2.forEach(function (d, i) { d.setAttribute("opacity", (0.85 * clamp(e * 2 - (i % 7) * 0.12, 0, 1)).toFixed(2)); });
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });
  /* ============ scene 2 - the kernel family ============ */
  step("All kernels in play are mixtures: pick base kernels (Gaussian kernels at bandwidths 2^-10 to 2^15, 26 of them) and form a convex mixture K = sum of beta_u k_u with beta_u >= 0 and weights summing to D. Homogeneity of degree zero means only the ratios of the beta_u matter. The classic median heuristic picks one kernel from a distance rule - in the 5x5 Gaussian grid experiment it misses the hidden difference entirely, with 95% error equal to the null rate.",
    "Sec 4: kernel family = convex mixtures of 26 Gaussian kernels; the median heuristic can fail completely",
    function (g) {
      var els = [];
      /* left: stack of base kernels */
      els.push(TX(g, 24, 126, "Base kernels (Gaussian, bandwidths 2^-10 ... 2^15):", { "font-size": 14.5, fill: C.sub }));
      var bw = ["2^-10", "2^-5", "2^0", "2^5", "2^10", "2^15"];
      var rects = [], i;
      for (i = 0; i < 6; i++) {
        var y = 142 + i * 34;
        rects.push(S("rect", { x: 30, y: y, width: 210, height: 26, rx: 5, fill: C.blue, opacity: 0.18 + i * 0.1 }, g));
        els.push(TX(g, 40, y + 18, "k_u  (bandwidth " + bw[i] + ")", { "font-size": 13.5, fill: C.ink }));
        els.push(TX(g, 250, y + 18, "beta_u", { "font-size": 13, fill: C.orange }));
      }
      els.push(ARW(g, 300, 235, 380, 235, C.orange));
      var mix = S("rect", { x: 388, y: 200, width: 92, height: 70, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      els.push(mix);
      els.push(TX(g, 434, 228, "mixture", { "font-size": 14, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 434, 250, "K", { "font-size": 18, "text-anchor": "middle", "font-weight": 700, fill: C.teal }));
      els.push(TX(g, 24, 372, "K = sum_u beta_u k_u ,  beta_u >= 0 ,  sum beta_u = D", { "font-size": 16, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 24, 396, "only the ratios of the beta_u matter (homogeneous of degree 0)", { "font-size": 13.5, fill: C.dim }));

      /* right: median heuristic failure card */
      var card = S("rect", { x: 540, y: 126, width: 396, height: 150, rx: 10, fill: "#141b23", stroke: C.line }, g);
      els.push(card);
      els.push(TX(g, 560, 156, "Median heuristic (classic default)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 560, 182, "one kernel, bandwidth = median pairwise distance", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 560, 214, "5x5 Gaussian grid experiment:", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 560, 236, "95% error = the rate expected under the null", { "font-size": 14.5, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 560, 258, "-> the median kernel misses the difference entirely", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 540, 312, "Power ranking on the grid (best to worst):", { "font-size": 14, fill: C.sub }));
      els.push(TX(g, 540, 342, "1. opt ~= max-ratio    2. xval    3. max-mmd", { "font-size": 14.5, fill: C.teal }));
      els.push(TX(g, 540, 370, "4. l2    5. median (fails)", { "font-size": 14.5, fill: C.red }));

      var ctr = makeCounters(g, [
        { x: 200, c: C.blue, label: "base Gaussian kernels" },
        { x: 480, c: C.orange, label: "mixture weights beta_u" },
        { x: 700, c: C.red, label: "median-heuristic error" },
        { x: 880, c: C.teal, label: "test level alpha" }
      ]);
      ctr.set(["26", "26", "95%", "0.05"]);
      ctr.hide(1);
      return {
        update: function (t) {
          stagger(els, t);
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });

  /* ============ scene 3 - linear-time statistic and threshold ============ */
  step("The full V-statistic costs O(n squared). The paper's trick: pair the samples into quadruples v_i = [x(2i-1), x(2i), y(2i-1), y(2i)], pair consecutive quadruples into w_i, and average the per-quadruple scores h_k - linear time. Under H0 a central limit theorem makes the statistic Gaussian, giving a closed-form threshold t = n^(-1/2) sigma_k sqrt(2) Phi-inverse(1 - alpha). Kernel and threshold are fitted on a training split, so the level stays valid.",
    "Sec 4-5: quadruple pairing gives an O(n) statistic; CLT gives a closed-form Gaussian threshold",
    function (g) {
      var els = [];
      /* left pipeline */
      els.push(TX(g, 24, 126, "Pair samples into quadruples:", { "font-size": 14.5, fill: C.sub }));
      els.push(TX(g, 30, 158, "x(2i-1) , x(2i)          [from p]", { "font-size": 14, fill: C.blue }));
      els.push(TX(g, 30, 182, "y(2i-1) , y(2i)          [from q]", { "font-size": 14, fill: C.teal }));
      els.push(ARW(g, 150, 196, 150, 220, C.dim));
      els.push(TX(g, 30, 248, "v_i = [x(2i-1), x(2i), y(2i-1), y(2i)]", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 30, 276, "pair consecutive quadruples:", { "font-size": 13.5, fill: C.dim }));
      els.push(TX(g, 30, 302, "w_i = [v(2i-1), v(2i)]", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 30, 330, "score h_k(v) per quadruple, average", { "font-size": 14, fill: C.sub }));
      var cost = S("rect", { x: 24, y: 348, width: 300, height: 34, rx: 7, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      els.push(cost);
      els.push(TX(g, 38, 370, "cost O(n)  vs  O(n^2) for U-stat", { "font-size": 14, "font-weight": 700, fill: C.teal }));

      /* right: Gaussian null with threshold */
      var gx = 420, gw = 480, gy0 = 340, gh = 170;
      els.push(TX(g, 420, 126, "Null distribution of the statistic (CLT):", { "font-size": 14.5, fill: C.sub }));
      var pts = [], j;
      for (j = 0; j <= 60; j++) {
        var u = j / 60, xg = gx + u * gw;
        var z = (u - 0.5) * 4.2;
        var yv = gy0 - gh * Math.exp(-z * z / 2) / Math.exp(-0);
        pts.push(xg.toFixed(1) + "," + (gy0 - gh * Math.exp(-z * z / 2)).toFixed(1));
      }
      els.push(S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0.9 }, g));
      els.push(S("line", { x1: gx - 10, y1: gy0, x2: gx + gw + 10, y2: gy0, stroke: C.line, "stroke-width": 1.5 }, g));
      var tx = gx + gw * 0.79;
      els.push(S("line", { x1: tx, y1: gy0 - gh - 14, x2: tx, y2: gy0, stroke: C.orange, "stroke-width": 2 }, g));
      els.push(TX(g, tx + 6, gy0 - gh - 20, "t", { "font-size": 16, "font-weight": 700, fill: C.orange }));
      /* red tail */
      var tail = [], k;
      for (k = 0; k <= 24; k++) {
        var u2 = 0.79 + (k / 24) * 0.21, xg2 = gx + u2 * gw;
        var z2 = (u2 - 0.5) * 4.2;
        tail.push(xg2.toFixed(1) + "," + (gy0 - gh * Math.exp(-z2 * z2 / 2)).toFixed(1));
      }
      tail.push((gx + gw).toFixed(1) + "," + gy0);
      tail.push(tx.toFixed(1) + "," + gy0);
      els.push(S("polygon", { points: tail.join(" "), fill: C.red, opacity: 0.35 }, g));
      els.push(TX(g, tx - 60, gy0 - 40, "alpha = 0.05", { "font-size": 13.5, fill: C.red }));
      els.push(TX(g, 420, 372, "t = n^(-1/2) sigma_k sqrt(2) Phi^-1(1 - alpha)", { "font-size": 15.5, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 420, 396, "train / test split keeps the level alpha valid", { "font-size": 13.5, fill: C.dim }));

      var ctr = makeCounters(g, [
        { x: 180, c: C.ink, label: "samples per quadruple" },
        { x: 430, c: C.teal, label: "cost per statistic" },
        { x: 680, c: C.orange, label: "null shape (CLT)" },
        { x: 890, c: C.red, label: "tail probability" }
      ]);
      ctr.set(["4", "O(n)", "Gaussian", "0.05"]);
      ctr.hide(1);
      return {
        update: function (t) {
          stagger(els, t);
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });

  /* ============ scene 4 - the optimal-kernel criterion ============ */
  step("Which mixture is best? At a fixed level alpha, power is governed by the signal-to-noise ratio eta_k over sigma_k: eta_k is the squared MMD (signal), sigma_k the null standard deviation (noise). The paper selects k* = argmax of that ratio (Hodges-Lehmann relative efficiency). The empirical objective needs regularization: a ridge lambda_m = Theta(m^(-1/3)) keeps the weights bounded when sigma_k is tiny, and Theorem 1 proves the regularized optimum converges at rate m^(-1/3).",
    "Sec 4, Thm 1: pick the kernel maximizing signal-to-noise; ridge lambda_m = Theta(m^-1/3) makes it well-posed",
    function (g) {
      var els = [];
      /* big criterion */
      els.push(TX(g, 480, 140, "k*  =  arg max   eta_k(p, q) / sigma_k", { "font-size": 21, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }));
      els.push(TX(g, 480, 170, "signal (squared MMD)  /  noise (null std)   -  maximized at fixed level alpha", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }));

      /* left plot: power curves */
      var px = 60, py = 210, pw = 300, ph = 160;
      els.push(S("line", { x1: px, y1: py + ph, x2: px + pw, y2: py + ph, stroke: C.line, "stroke-width": 1.5 }, g));
      els.push(S("line", { x1: px, y1: py + ph, x2: px, y2: py - 10, stroke: C.line, "stroke-width": 1.5 }, g));
      els.push(TX(g, px + pw / 2, py + ph + 24, "true distribution difference", { "font-size": 13, "text-anchor": "middle", fill: C.dim }));
      els.push(TX(g, px - 14, py + ph / 2, "power", { "font-size": 13, "text-anchor": "middle", fill: C.dim, transform: "rotate(-90 " + (px - 14) + " " + (py + ph / 2) + ")" }));
      function curvePath(a, t0) {
        var pp = [], j;
        for (j = 0; j <= 48; j++) {
          var u = j / 48;
          var v = 1 / (1 + Math.exp(-a * (u - t0) * 6));
          pp.push((px + u * pw).toFixed(1) + "," + (py + ph - v * (ph - 14)).toFixed(1));
        }
        return pp.join(" ");
      }
      els.push(S("polyline", { points: curvePath(0.9, 0.78), fill: "none", stroke: C.blue, "stroke-width": 2, opacity: 0.9 }, g));
      els.push(S("polyline", { points: curvePath(2.2, 0.52), fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0.95 }, g));
      els.push(TX(g, px + pw - 96, py + 26, "optimal kernel", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, px + pw - 96, py + 46, "bad bandwidth", { "font-size": 13, fill: C.blue }));

      /* right: regularization + theorem */
      els.push(TX(g, 430, 230, "Why a ridge?", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 430, 256, "sigma_k can be near zero: the empirical ratio", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 430, 276, "explodes and beta_u runs to a corner.", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 430, 302, "Add lambda_m to the covariance estimate Q_hat:", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 430, 330, "lambda_m = Theta(m^(-1/3))", { "font-size": 16, "font-weight": 700, fill: C.orange }));
      var th = S("rect", { x: 424, y: 352, width: 512, height: 40, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      els.push(th);
      els.push(TX(g, 438, 378, "Theorem 1: regularized optimum converges at rate m^(-1/3)", { "font-size": 14.5, "font-weight": 700, fill: C.teal }));

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "level alpha held fixed" },
        { x: 440, c: C.orange, label: "ridge exponent" },
        { x: 680, c: C.teal, label: "convergence rate" },
        { x: 860, c: C.ink, label: "optimality notion" }
      ]);
      ctr.set(["0.05", "1/3", "m^-1/3", "H-L"]);
      ctr.hide(1);
      return {
        update: function (t) {
          stagger(els, t);
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });

  /* ============ scene 5 - results across three experiments ============ */
  step("Three experiments, one message. Feature selection: the mixture criteria (opt, l2) beat single-kernel max-ratio and max-mmd. The 5x5 Gaussian grid: opt ties max-ratio, both beat cross-validation, max-mmd, l2 - and the median heuristic fails completely. AM audio (5000 trials, m = n = 10^4, alpha = 0.05): max-ratio first, opt second, median last. Selecting the kernel by signal-to-noise matches or beats the best single kernel on every task.",
    "Figs 1-2: kernel selection wins or ties everywhere; the median heuristic is worse than useless",
    function (g) {
      var els = [];
      var cols = [
        {
          x: 40, head: "Feature selection", sub: "irrelevant dims added",
          rows: [["opt = l2", C.teal], ["max-ratio", C.sub], ["max-mmd", C.sub]]
        },
        {
          x: 360, head: "5x5 Gaussian grid", sub: "correlated q hidden",
          rows: [["opt = max-ratio", C.teal], ["xval", C.blue], ["max-mmd", C.sub], ["l2", C.sub], ["median", C.red]]
        },
        {
          x: 680, head: "AM audio (Fig 2)", sub: "5000 trials",
          rows: [["max-ratio", C.teal], ["opt", C.blue], ["max-mmd", C.sub], ["l2", C.sub], ["median", C.red]]
        }
      ];
      var ci, ri;
      for (ci = 0; ci < cols.length; ci++) {
        var cxx = cols[ci];
        els.push(TX(g, cxx.x, 132, cxx.head, { "font-size": 16, "font-weight": 700, fill: C.ink }));
        els.push(TX(g, cxx.x, 154, cxx.sub, { "font-size": 12.5, fill: C.dim }));
        for (ri = 0; ri < cxx.rows.length; ri++) {
          var y = 186 + ri * 36;
          els.push(S("circle", { cx: cxx.x + 12, cy: y - 5, r: 11, fill: "none", stroke: cxx.rows[ri][1], "stroke-width": 1.5 }, g));
          els.push(TX(g, cxx.x + 12, y, String(ri + 1), { "font-size": 12.5, "font-weight": 700, "text-anchor": "middle", fill: cxx.rows[ri][1] }));
          els.push(TX(g, cxx.x + 32, y, cxx.rows[ri][0], { "font-size": 14.5, fill: cxx.rows[ri][1] }));
        }
      }
      els.push(TX(g, 40, 400, "median heuristic: 95% error on the grid = the null rate -> it detects nothing", { "font-size": 14.5, "font-weight": 700, fill: C.red }));

      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "opt ties / wins on all 3 tasks" },
        { x: 500, c: C.blue, label: "trials on the audio task" },
        { x: 700, c: C.ink, label: "samples m = n per group" },
        { x: 890, c: C.red, label: "level alpha" }
      ]);
      ctr.set(["3/3", "5000", "10^4", "0.05"]);
      ctr.hide(1);
      return {
        update: function (t) {
          stagger(els, t);
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "12px";
    root.style.padding = "10px 10px 8px";
    root.style.boxShadow = "0 2px 18px rgba(0,0,0,0.45)";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 24, 54, "Optimal Kernels for Large-Scale Two-Sample Tests", {
      "font-size": 28, "font-weight": 800, fill: C.ink
    });
    TX(svg, 24, 84, "Gretton et al. (NIPS 2012) - pick the MMD kernel by signal-to-noise: linear-time statistic, provable power", {
      "font-size": 15, fill: C.sub
    });
    S("line", { x1: 24, y1: 496, x2: 936, y2: 496, stroke: C.line }, svg);
    var capTx = null, indTx = null, btnPrev, btnPause, btnNext;
    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var ft = TX(g, 24, 522, st.footer, { "font-size": 14.5, fill: C.dim });
      var scene = st.build(g);
      return { g: g, scene: scene, st: st, ft: ft };
    });
    var DUR = 2600, HOLD = 500;
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    function mkBtn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      return b;
    }
    btnPrev = mkBtn("Prev"); btnPause = mkBtn("Pause"); btnNext = mkBtn("Next");
    capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13.5px;line-height:1.4;";
    indTx = document.createElement("span");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(btnPrev); bar.appendChild(btnPause); bar.appendChild(btnNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);
    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].scene.update(clamp(state.t, 0, 1));
      scenes[state.idx].ft.setAttribute("opacity", 1);
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      btnPause.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }
    btnPrev.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnNext.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnPause.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };
    state.raf = requestAnimationFrame(tick);
    render();
    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();
