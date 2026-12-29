/* sgd-nonsmooth-icml2013.js — animation for "Stochastic Gradient Descent for Non-smooth
   Optimization: Convergence Results and Optimal Averaging Schemes" — Shamir & Zhang —
   ICML 2013 (arXiv 1212.1824, PMLR v28). 5 scenes: non-smooth reality -> three return
   rules -> the w_{T-k} comparison trick -> polynomial-decay averaging -> headline.
   Engine from perceptual-losses. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) {
    STEPS.push({ caption: caption, footer: footer, build: build });
  }

  function arrowHead(x, y, dir, color, parent) {
    var d = { r: "M 0 -5 L 8 0 L 0 5 Z", l: "M 0 -5 L -8 0 L 0 5 Z", u: "M -5 0 L 0 -8 L 5 0 Z", d: "M -5 0 L 0 8 L 5 0 Z" }[dir];
    return S("path", { d: d, fill: color, transform: "translate(" + x + "," + y + ")" }, parent);
  }

  /* ================= Scene 1 — non-smooth reality vs smooth theory ================= */
  step("Step 1: Modern losses are non-smooth. The SVM hinge loss max{0, 1-y<w,w>} has a kink wherever the margin flips — even at the optimal solution — so the Lipschitz-gradient assumptions behind classical SGD convergence theory simply fail. Existing non-smooth theory controlled only averages of the iterates, and the optimal suffix-averaging scheme of Rakhlin et al. (2011) cannot be computed on the fly. Nothing was known about the single iterate you actually return, the last one w_T, in the general convex case.",
    "The gap: smoothness-based theory does not cover hinge losses, and nobody bounded the last iterate",
    function (g) {
      /* left card: hinge loss plot */
      S("rect", { x: 46, y: 128, width: 400, height: 252, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 62, 156, "REALITY: SVM HINGE LOSS", { "font-size": 13, "font-weight": 800, fill: C.teal });
      /* axes */
      S("line", { x1: 80, y1: 330, x2: 420, y2: 330, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: 80, y1: 175, x2: 80, y2: 330, stroke: C.line, "stroke-width": 2 }, g);
      /* hinge: descending line then flat, kink at optimum */
      S("line", { x1: 120, y1: 195, x2: 260, y2: 330, stroke: C.ink, "stroke-width": 3 }, g);
      S("line", { x1: 260, y1: 330, x2: 410, y2: 330, stroke: C.ink, "stroke-width": 3 }, g);
      S("circle", { cx: 260, cy: 330, r: 6, fill: "none", stroke: C.red, "stroke-width": 2.5 }, g);
      TX(g, 274, 316, "kink at optimum w*", { "font-size": 12, fill: C.red, "font-weight": 700 });
      TX(g, 92, 190, "F(w)", { "font-size": 11.5, fill: C.sub });
      TX(g, 400, 348, "w", { "font-size": 11.5, fill: C.sub });
      TX(g, 62, 368, "no gradient at the kink; no Lipschitz gradient", { "font-size": 12, fill: C.sub });
      /* right card: old theory */
      S("rect", { x: 466, y: 128, width: 448, height: 252, rx: 10, fill: "none", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 482, 156, "OLD THEORY: SMOOTH F ONLY ✗", { "font-size": 13, "font-weight": 800, fill: C.red });
      TX(g, 482, 190, "classical bounds need Lipschitz gradients / higher-order smoothness", { "font-size": 13, fill: C.ink });
      TX(g, 482, 216, "non-smooth online theory bounds AVERAGES of iterates", { "font-size": 13, fill: C.ink });
      TX(g, 482, 242, "optimal suffix averaging needs T known in advance", { "font-size": 13, fill: C.ink });
      TX(g, 482, 278, "the point you actually return, w_T :  no bound at all ?", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
      TX(g, 482, 312, "(open problem of Shamir 2012, in the strongly convex case)", { "font-size": 12, fill: C.dim });
      TX(g, 62, 412, "This paper: keep plain SGD, drop smoothness, and bound w_T itself — plus an average that is optimal AND online.", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      return { update: function (t) { void t; } };
    });

  /* ================= Scene 2 — three return rules ================= */
  step("Step 2: SGD is one line: draw one example, form an unbiased stochastic subgradient, project one step. The question the paper settles is what to RETURN after T rounds. The last iterate was unbounded by prior theory; the simple average of all iterates is on-the-fly but provably suboptimal in the stochastic setting; suffix averaging (last alpha*T iterates) is rate-optimal but needs the horizon T and iterate history. Polynomial-decay averaging is the missing option: optimal rates with a one-line on-the-fly recursion.",
    "Three return rules, each with a defect — the paper supplies the fourth that has none",
    function (g) {
      /* SGD chain */
      S("rect", { x: 60, y: 130, width: 240, height: 44, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 76, 157, "one example (x_i, y_i)", { "font-size": 13, fill: C.ink });
      S("line", { x1: 300, y1: 152, x2: 344, y2: 152, stroke: C.sub, "stroke-width": 2 }, g);
      arrowHead(348, 152, "r", C.sub, g);
      S("rect", { x: 356, y: 130, width: 268, height: 44, rx: 8, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 372, 150, "g_hat = λw − 1[y<w,w> ≤ 1]·y·x", { "font-size": 12.5, fill: C.ink });
      TX(g, 372, 167, "(unbiased stochastic subgradient)", { "font-size": 10.5, fill: C.dim });
      S("line", { x1: 624, y1: 152, x2: 668, y2: 152, stroke: C.sub, "stroke-width": 2 }, g);
      arrowHead(672, 152, "r", C.sub, g);
      S("rect", { x: 680, y: 130, width: 226, height: 44, rx: 8, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 692, 150, "w_{t+1} = Π_W(w_t − η_t g_hat)", { "font-size": 11, fill: C.teal, "font-weight": 700 });
      TX(g, 692, 167, "η_t = 1/(λt) or c/√t", { "font-size": 10, fill: C.dim });
      /* three cards */
      S("rect", { x: 46, y: 210, width: 280, height: 168, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 62, 238, "RETURN LAST ITERATE w_T", { "font-size": 12.5, "font-weight": 800, fill: C.teal });
      TX(g, 62, 268, "O(log T / T)  strong convex", { "font-size": 13, fill: C.ink });
      TX(g, 62, 292, "O(log T / √T)  convex", { "font-size": 13, fill: C.ink });
      TX(g, 62, 322, "FIRST finite-sample bound on", { "font-size": 12, fill: C.sub });
      TX(g, 62, 342, "an individual iterate (Thm 1-2)", { "font-size": 12, fill: C.sub });
      S("rect", { x: 346, y: 210, width: 280, height: 168, rx: 10, fill: "none", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 362, 238, "SIMPLE AVERAGE (ALL ITERATES)", { "font-size": 12.5, "font-weight": 800, fill: C.red });
      TX(g, 362, 268, "on-the-fly: 1 multiply-add / round", { "font-size": 13, fill: C.ink });
      TX(g, 362, 296, "but PROVABLY SUBOPTIMAL", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
      TX(g, 362, 322, "in the stochastic setting", { "font-size": 12, fill: C.sub });
      TX(g, 362, 342, "(Rakhlin, Shamir, Sridharan 2011)", { "font-size": 12, fill: C.sub });
      S("rect", { x: 646, y: 210, width: 268, height: 168, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 662, 238, "SUFFIX AVERAGE (LAST αT)", { "font-size": 12.5, "font-weight": 800, fill: C.orange });
      TX(g, 662, 268, "optimal O(1/T) rate", { "font-size": 13, fill: C.ink });
      TX(g, 662, 296, "BUT needs T in advance", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      TX(g, 662, 320, "+ iterate history in memory", { "font-size": 12, fill: C.sub });
      TX(g, 662, 342, "(doubling trick only a patch)", { "font-size": 12, fill: C.sub });
      TX(g, 46, 412, "Polynomial-decay averaging: the return rule that is optimal AND computable online — one recursion, O(1) memory.", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      return { update: function (t) { void t; } };
    });
  /* ================= Scene 3 — the w_{T-k} comparison trick ================= */
  step("Step 3: The proof's core move. Standard analysis compares every iterate's progress to the unknown optimum w*, which leaves the late iterates uncontrolled. Shamir and Zhang instead compare each iterate to the LATE iterate w_{T-k} at the end of a window: the averaged suffixes S_k telescope back to w_T, each telescoping step costs at most O(1/(kT)) by strong convexity, and summing 1/k over the window gives 1+log T. That single change turns an average-based bound into a bound on the last iterate itself.",
    "Theorem 1: E[F(w_T) − F(w*)] ≤ 17G²(1 + log T) / (λT) — strongly convex, non-smooth losses",
    function (g) {
      /* iterate timeline */
      var x0 = 80, xT = 880, y = 190;
      S("line", { x1: x0, y1: y, x2: xT + 20, y2: y, stroke: C.grey, "stroke-width": 2 }, g);
      var n = 13;
      for (var i = 0; i < n; i++) {
        var x = x0 + (xT - x0) * i / (n - 1);
        var late = i >= n - 5; /* last k+1 window */
        S("circle", { cx: x, cy: y, r: late ? 6 : 4, fill: late ? C.blue : C.dim }, g);
      }
      /* shaded window over last k+1 iterates */
      var wx = x0 + (xT - x0) * (n - 5) / (n - 1) - 12;
      S("rect", { x: wx, y: y - 26, width: xT - wx + 16, height: 52, rx: 8, fill: C.blue, opacity: 0.13 }, g);
      TX(g, wx + 4, y - 36, "last k+1 iterates: suffix averages S_k", { "font-size": 12.5, fill: C.blue, "font-weight": 700 });
      TX(g, x0 - 4, y + 34, "w_1", { "font-size": 12, fill: C.sub });
      TX(g, xT - 8, y + 34, "w_T", { "font-size": 12, fill: C.sub });
      /* two comparison panels */
      S("rect", { x: 46, y: 258, width: 424, height: 100, rx: 10, fill: "none", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 62, 286, "STANDARD: compare to w*", { "font-size": 12.5, "font-weight": 800, fill: C.red });
      TX(g, 62, 312, "needs the distances ‖w_t − w*‖ — uncontrolled", { "font-size": 12.5, fill: C.ink });
      TX(g, 62, 334, "for the late iterates (the ones that matter)", { "font-size": 12.5, fill: C.ink });
      S("rect", { x: 490, y: 258, width: 424, height: 100, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 506, 286, "TRICK: compare to w_{T−k}", { "font-size": 12.5, "font-weight": 800, fill: C.teal });
      TX(g, 506, 312, "‖w_t − w_{T−k}‖² ≤ 32G² / (λ²T) inside the window", { "font-size": 12.5, fill: C.ink });
      TX(g, 506, 334, "late iterates are provably close to each other", { "font-size": 12.5, fill: C.ink });
      /* telescoping chain */
      TX(g, 46, 398, "S_{T/2} → S_{T/2−1} → … → S_0 = F(w_T),  each step pays ≤ O(1/(kT))", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      TX(g, 46, 428, "summing 1/k over k ≤ T/2 gives the harmonic bound 1 + log T", { "font-size": 13, fill: C.sub });
      return { update: function (t) { void t; } };
    });

  /* ================= Scene 4 — polynomial-decay averaging ================= */
  step("Step 4: The optimal online rule: give the newest iterate more weight. Instead of every iterate's 1/t share (simple average), weight iterate t by (η+1)/(t+η) — a polynomially decaying tilt toward recency. One multiply-add per round, O(1) memory, no knowledge of T. η=0 recovers the suboptimal simple average; the paper's choice η=3 is rate-optimal in both the strongly convex and convex cases. In the toy run: after 4 rounds the new iterate carries weight 4/7 ≈ 0.57 versus 1/4 for simple averaging.",
    "Theorem 4: with η=3 the recursion achieves the optimal O(1/T) rates — still on the fly",
    function (g) {
      /* left: recursion card */
      S("rect", { x: 46, y: 130, width: 430, height: 230, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 62, 158, "THE ON-THE-FLY RECURSION", { "font-size": 13, "font-weight": 800, fill: C.blue });
      TX(g, 62, 192, "wbar₁ = w₁", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g, 62, 220, "wbarₜ = (1 − a)·wbarₜ₋₁ + a·wₜ ,   a = (η+1)/(t+η)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g, 62, 254, "η = 0 → simple average (provably suboptimal)", { "font-size": 13, fill: C.red });
      TX(g, 62, 280, "η = 3 → the paper's choice: optimal rates", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(g, 62, 312, "1 multiply-add per round; O(1) memory;", { "font-size": 12.5, fill: C.sub });
      TX(g, 62, 334, "T never needed in advance", { "font-size": 12.5, fill: C.sub });
      /* right: weight curves */
      S("rect", { x: 496, y: 130, width: 418, height: 230, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 512, 158, "WEIGHT ON ITERATE t", { "font-size": 13, "font-weight": 800, fill: C.ink });
      var ax0 = 536, ax1 = 886, ay0 = 320, ay1 = 180;
      S("line", { x1: ax0, y1: ay0, x2: ax1, y2: ay0, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: ax0, y1: ay0, x2: ax0, y2: ay1, stroke: C.line, "stroke-width": 2 }, g);
      /* simple average 1/t (grey) vs poly (η+1)/(t+η) with η=3 (blue) */
      function curve(fn, color, dash) {
        var pts = [];
        for (var t = 1; t <= 24; t += 0.5) {
          var px = ax0 + (ax1 - ax0) * (t - 1) / 23;
          var py = ay0 - (ay0 - ay1) * Math.min(1, fn(t)) * 0.92;
          pts.push(px.toFixed(1) + "," + py.toFixed(1));
        }
        S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
      }
      curve(function (t) { return 1 / t; }, C.dim, "6,4");
      curve(function (t) { return 4 / (t + 3); }, C.blue, "none");
      TX(g, ax1 - 168, ay1 + 20, "1/t simple", { "font-size": 12, fill: C.dim });
      TX(g, ax1 - 168, ay1 + 40, "(η+1)/(t+η), η=3", { "font-size": 12, fill: C.blue });
      /* marker at t=4: poly weight 4/7 vs simple 1/4 */
      var t4 = 4, mx = ax0 + (ax1 - ax0) * (t4 - 1) / 23;
      var py4 = ay0 - (ay0 - ay1) * (4 / 7) * 0.92;
      S("line", { x1: mx, y1: ay0, x2: mx, y2: py4, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4,3" }, g);
      TX(g, mx + 6, py4 - 8, "t=4: 4/7 vs 1/4", { "font-size": 12, fill: C.orange, "font-weight": 700 });
      TX(g, ax1 - 26, ay0 + 20, "t", { "font-size": 11.5, fill: C.sub });
      TX(g, 46, 410, "Recency tilt = polynomial weight decay: optimal rate, still computable online — no suffix bookkeeping, no horizon.", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      return { update: function (t) { void t; } };
    });

  /* ================= Scene 5 — headline: experiments ================= */
  step("Step 5: On three LIBSVM datasets (astro-ph, ccat, cov1) all three averaging schemes converge — but Simple averaging is visibly slower, while Suffix (α=1/2) and Poly. Decay (η=3) sit together on the faster, optimal track in the log-log plots of Section 5. The rates match: the last iterate pays only a log; the decaying average removes even that, at O(1/T), with the same one-line recursion used in training.",
    "Headline: averaging buys at most a log — and a two-line decaying average is optimal, online",
    function (g) {
      /* left: schematic log-log curves (reproducing the paper's figure) */
      S("rect", { x: 46, y: 128, width: 400, height: 258, rx: 10, fill: "none", stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 62, 156, "LOG-LOG ERROR vs T (SEC. 5 FIGURE)", { "font-size": 12.5, "font-weight": 800, fill: C.ink });
      var px0 = 90, px1 = 420, py0 = 340, py1 = 176;
      S("line", { x1: px0, y1: py0, x2: px1, y2: py0, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: px0, y1: py0, x2: px0, y2: py1, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, px1 - 60, py0 + 20, "log T", { "font-size": 11.5, fill: C.sub });
      TX(g, 58, py1 - 6, "log err", { "font-size": 11.5, fill: C.sub });
      function slope(fn, color, dash) {
        var pts = [];
        for (var u = 0; u <= 1.0001; u += 0.05) {
          var xx = px0 + (px1 - px0) * u;
          var yy = py0 - (py0 - py1) * fn(u);
          pts.push(xx.toFixed(1) + "," + yy.toFixed(1));
        }
        S("polyline", { points: pts.join(" "), fill: "none", stroke: color, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
      }
      slope(function (u) { return 1 - 0.70 * Math.pow(u, 0.82); }, C.ink, "7,5");   /* Simple: shallow, on top */
      slope(function (u) { return 1 - 0.84 * Math.pow(u, 0.72); }, C.red, "none");   /* Suffix */
      slope(function (u) { return 1 - 0.90 * Math.pow(u, 0.62); }, C.blue, "none");  /* Poly. Decay, lowest */
      /* legend top-right, clear of the curves */
      function legend(y, color, dash, label) {
        S("line", { x1: 296, y1: y - 4, x2: 322, y2: y - 4, stroke: color, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
        TX(g, 328, y, label, { "font-size": 11.5, fill: color, "font-weight": 700 });
      }
      legend(196, C.ink, "7,5", "Simple avg");
      legend(220, C.red, "none", "Suffix α=1/2");
      legend(244, C.blue, "none", "Poly. Decay η=3");
      TX(g, 62, 374, "astro-ph · ccat · cov1 — same picture on all three", { "font-size": 12, fill: C.dim });
      /* right: rate table */
      S("rect", { x: 466, y: 128, width: 448, height: 258, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 482, 156, "RATES DELIVERED", { "font-size": 12.5, "font-weight": 800, fill: C.teal });
      TX(g, 482, 192, "last iterate w_T (Thm 1, 2)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g, 482, 216, "O(log T/T) strong · O(log T/√T) convex", { "font-size": 13, fill: C.sub });
      TX(g, 482, 250, "suffix average (Thm 3)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g, 482, 274, "O(log(1/min{α,1−α})/T) — needs T", { "font-size": 13, fill: C.sub });
      TX(g, 482, 308, "poly-decay average (Thm 4, η=3) ★", { "font-size": 13, fill: C.blue, "font-weight": 800 });
      TX(g, 482, 332, "O(1/T) — optimal AND online", { "font-size": 13, fill: C.blue, "font-weight": 700 });
      TX(g, 482, 366, "first finite-sample bounds on a single SGD iterate", { "font-size": 12.5, fill: C.dim });
      /* headline */
      S("rect", { x: 46, y: 404, width: 868, height: 44, rx: 10, fill: C.teal, opacity: 0.14 }, g);
      TX(g, 480, 432, "Averaging buys at most a log — and a two-line decaying average is optimal, online.", { "font-size": 14.5, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      return { update: function (t) { void t; } };
    });  /* ================= engine ================= */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "SGD for Non-smooth Optimization", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Shamir & Zhang — ICML 2013 — the last SGD iterate is nearly optimal, no smoothness needed", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    var stl = document.createElement("style");
    stl.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(stl);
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