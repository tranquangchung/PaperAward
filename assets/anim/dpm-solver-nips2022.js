/* dpm-solver-nips2022.js — animation for "DPM-Solver: A Fast ODE Solver for
   Diffusion Probabilistic Model Sampling in Around 10 Steps" —
   Lu, Zhou, Bao, Chen, Li, Zhu — NeurIPS 2022.
   6 scenes: slow sampling -> semi-linear ODE -> lambda + exact solution ->
   three solvers + order theory -> equal-NFE comparison -> headline FIDs. */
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
  function strip(g, y, txt, color) {
    S("rect", { x: 40, y: y, width: 880, height: 34, fill: "#1a222c", rx: 5, stroke: color, "stroke-opacity": 0.55 }, g);
    TX(g, 480, y + 22, txt, { "font-size": 13, "font-weight": 600, fill: color === C.line ? C.sub : color, "text-anchor": "middle" });
  }
  function poly(g, pts, color, w) {
    S("polyline", { points: pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "), fill: "none", stroke: color, "stroke-width": w || 2.2 }, g);
  }

  /* ================= Scene 1 — sampling is the bottleneck ================= */
  step("Step 1: Diffusion models generate by integrating the probability-flow ODE from noise to data, and every integration step is a full pass of a large network. Typical samplers need hundreds or thousands of such steps; the best training-free samplers of 2021 still needed around 50. DPM-Solver attacks exactly this budget: it reaches FID 4.70 on CIFAR-10 with only 10 network evaluations.",
    "The currency of fast sampling is NFE: sequential network calls",
    function (g) {
      /* left: denoise ladder old vs new */
      TX(g, 60, 130, "Old way: integrate the ODE slowly", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var lx = 60, ly = 150, n = 14, w = 26;
      for (var i = 0; i < n; i++) {
        var v = Math.round(60 + 160 * (i / (n - 1)));
        S("rect", { x: lx + i * (w + 4), y: ly, width: w, height: w, rx: 3, fill: "rgb(" + v + "," + (v + 6) + "," + (v + 14) + ")", stroke: C.line }, g);
      }
      arrowHead(lx + n * (w + 4) + 6, ly + w / 2, "r", C.sub, g);
      TX(g, lx, ly + w + 20, "hundreds to thousands of steps  (DDPM / PNDM era)", { "font-size": 12, fill: C.sub });
      TX(g, 60, 250, "DPM-Solver: the same ODE, 10 steps", { "font-size": 15, "font-weight": 700, fill: C.teal });
      var n2 = 10;
      for (var j = 0; j < n2; j++) {
        var v2 = Math.round(60 + 160 * (j / (n2 - 1)));
        S("rect", { x: lx + j * (44 + 6), y: 270, width: 44, height: 44, rx: 4, fill: "rgb(" + v2 + "," + (v2 + 6) + "," + (v2 + 14) + ")", stroke: C.teal, "stroke-opacity": 0.6 }, g);
      }
      TX(g, lx, 340, "10-20 function evaluations (NFE) reach FID 4.70 / 2.87 on CIFAR-10", { "font-size": 12, fill: C.sub });
      /* right: NFE budget bars */
      var x0 = 640, y0 = 360, bw = 74, gap = 46;
      S("line", { x1: x0 - 16, y1: y0, x2: x0 + 3 * bw + 2 * gap + 16, y2: y0, stroke: C.sub, "stroke-width": 1.4 }, g);
      var bars = [
        { h: 150, c: C.red, lab: "typical DPM", sub1: "100s-1000s NFE", sub2: "old solvers" },
        { h: 52, c: C.orange, lab: "best 2021", sub1: "~50 NFE", sub2: "e.g. DEIS / PNDM" },
        { h: 16, c: C.teal, lab: "DPM-Solver", sub1: "10-20 NFE", sub2: "this paper" }
      ];
      bars.forEach(function (b, i) {
        var x = x0 + i * (bw + gap);
        S("rect", { x: x, y: y0 - b.h, width: bw, height: b.h, fill: b.c, "fill-opacity": 0.8, rx: 3 }, g);
        TX(g, x + bw / 2, y0 - b.h - 26, b.lab, { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, x + bw / 2, y0 - b.h - 11, b.sub1, { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
        TX(g, x + bw / 2, y0 + 16, b.sub2, { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      });
      TX(g, x0 + 130, 118, "network calls per image", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      strip(g, 440, "Quality is fixed by the trained model - the sampler only decides how many steps it takes", C.blue);
    });

  /* ================= Scene 2 — the semi-linear structure ================= */
  step("Step 2: The ODE's right-hand side f(t)x + g-squared(t)/(2 sigma_t) times the noise network is semi-linear: one term is exactly linear in the state, one is a neural network. Black-box solvers (Euler, RK45, adaptive SDE solvers) discretize both terms and pay error on the linear one too - whose exact solution carries exponential coefficients that make the error grow at large steps. DPM-Solver uses variation of constants to compute the linear propagation exactly.",
    "Half of the ODE has a closed-form solution. Stop paying error on it.",
    function (g) {
      TX(g, 60, 126, "dx/dt  =  f(t) x", { "font-size": 19, "font-weight": 700, fill: C.teal, "font-family": "Georgia, serif" });
      TX(g, 250, 126, "+", { "font-size": 19, fill: C.sub, "font-family": "Georgia, serif" });
      TX(g, 272, 126, "g-squared(t) / (2 sigma_t)  eps-theta(x, t)", { "font-size": 19, "font-weight": 700, fill: C.orange, "font-family": "Georgia, serif" });
      /* two part boxes */
      S("rect", { x: 60, y: 146, width: 178, height: 58, fill: "#12241f", stroke: C.teal, rx: 6 }, g);
      TX(g, 149, 170, "LINEAR in x", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, 149, 190, "exact solution exists", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 272, y: 146, width: 300, height: 58, fill: "#241d12", stroke: C.orange, rx: 6 }, g);
      TX(g, 422, 170, "NONLINEAR: noise network", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
      TX(g, 422, 190, "can only be approximated", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      /* two approaches */
      S("rect", { x: 60, y: 232, width: 400, height: 96, fill: "#1a1418", stroke: C.red, rx: 6 }, g);
      TX(g, 76, 256, "BLACK-BOX SOLVERS  (Euler, RK45, adaptive)", { "font-size": 12, "font-weight": 700, fill: C.red });
      TX(g, 76, 278, "discretize f(t)x AND the network term", { "font-size": 12, fill: C.ink });
      TX(g, 76, 296, "linear-term error grows exponentially", { "font-size": 12, fill: C.ink });
      TX(g, 76, 314, "with step size -> unstable at few steps", { "font-size": 12, fill: C.ink });
      S("rect", { x: 484, y: 232, width: 416, height: 96, fill: "#12241f", stroke: C.teal, rx: 6 }, g);
      TX(g, 500, 256, "VARIATION OF CONSTANTS  (Eq. 3.1)", { "font-size": 12, "font-weight": 700, fill: C.teal });
      TX(g, 500, 278, "x_t = e^(int f) x_s  +  int  e^(int f) . network(x) dx", { "font-size": 12, fill: C.ink, "font-family": "Georgia, serif" });
      TX(g, 500, 296, "linear propagation computed EXACTLY", { "font-size": 12, fill: C.ink });
      TX(g, 500, 314, "all error lives in one network integral", { "font-size": 12, fill: C.ink });
      /* arrow between */
      arrowHead(472, 280, "r", C.sub, g);
      strip(g, 352, "Same ODE - but now we know which half is free to solve perfectly", C.teal);
      strip(g, 394, "This is why 2021 solvers plateaued near 50 NFE: their error floor was the linear term", C.line);
    });

  /* ================= Scene 3 — lambda time and the exact solution ================= */
  step("Step 3: One change of variable finishes the job. Half-log-SNR time lambda = log(alpha_t / sigma_t) decreases strictly with t, and the schedule identity g-squared = -2 sigma-squared d lambda/dt turns the solution into Proposition 3.1: rescale the state by alpha_t/alpha_s and subtract an exponentially weighted integral of the network. Everything else is exact - the integral is the only thing a solver has to approximate.",
    "In lambda-time, sampling reduces to one exponential-integrator problem",
    function (g) {
      /* time axis */
      TX(g, 60, 126, "two clocks for the same ODE", { "font-size": 13, "font-weight": 700, fill: C.ink });
      S("line", { x1: 60, y1: 156, x2: 420, y2: 156, stroke: C.sub, "stroke-width": 1.4 }, g);
      arrowHead(420, 156, "r", C.sub, g);
      TX(g, 60, 176, "t:  0", { "font-size": 12, fill: C.sub });
      TX(g, 396, 176, "T", { "font-size": 12, fill: C.sub });
      S("line", { x1: 60, y1: 206, x2: 420, y2: 206, stroke: C.purple, "stroke-width": 1.4 }, g);
      arrowHead(60, 206, "l", C.purple, g);
      TX(g, 60, 226, "lambda:  large", { "font-size": 12, fill: C.purple });
      TX(g, 370, 226, "very negative", { "font-size": 12, fill: C.purple });
      TX(g, 240, 250, "lambda_t = log(alpha_t / sigma_t)   (half log-SNR)", { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-family": "Georgia, serif" });
      /* right: prop 3.1 box */
      S("rect", { x: 470, y: 112, width: 430, height: 150, fill: "#171326", stroke: C.purple, rx: 8 }, g);
      TX(g, 486, 138, "PROPOSITION 3.1 - exact solution", { "font-size": 12, "font-weight": 700, fill: C.purple });
      TX(g, 486, 170, "x_t = (alpha_t / alpha_s) x_s", { "font-size": 15, fill: C.teal, "font-family": "Georgia, serif" });
      TX(g, 712, 170, " -  alpha_t", { "font-size": 15, fill: C.ink, "font-family": "Georgia, serif" });
      TX(g, 486, 198, "int e^(-lam) eps-hat dlam   [lambda_s -> lambda_t]", { "font-size": 14, fill: C.orange, "font-family": "Georgia, serif" });
      TX(g, 486, 224, "linear part: EXACT", { "font-size": 11.5, fill: C.teal });
      TX(g, 640, 224, "integral: approximate this", { "font-size": 11.5, fill: C.orange });
      TX(g, 486, 246, "shape = classic exponential-integrator problem", { "font-size": 11.5, fill: C.sub });
      /* uniform lambda steps */
      TX(g, 60, 306, "steps: uniform in lambda (not in t!)", { "font-size": 13, "font-weight": 700, fill: C.ink });
      var x0 = 60, y0 = 356, W = 360;
      S("line", { x1: x0, y1: y0, x2: x0 + W, y2: y0, stroke: C.sub, "stroke-width": 1.4 }, g);
      for (var i = 0; i <= 6; i++) {
        var x = x0 + (W * i) / 6;
        S("line", { x1: x, y1: y0 - 6, x2: x, y2: y0 + 6, stroke: C.sub }, g);
      }
      TX(g, x0 + W / 2, y0 + 24, "lambda from lambda_T to lambda_0, equal steps h", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, 470, 306, "uniform in t would give tiny steps near t=0", { "font-size": 12, fill: C.sub });
      TX(g, 470, 326, "and huge steps near t=T - wasted accuracy.", { "font-size": 12, fill: C.sub });
      TX(g, 470, 350, "Uniform-in-lambda alone already improves", { "font-size": 12, fill: C.teal });
      TX(g, 470, 370, "few-step FID before any higher order.", { "font-size": 12, fill: C.teal });
      strip(g, 440, "The formulation was new for diffusion models - exponential integrators had it ready for decades", C.purple);
    });
  /* ================= Scene 4 — three solvers, provable order ================= */
  step("Step 4: With the integral isolated, the solvers are Taylor expansions of the network in lambda. Order 1 keeps one term - and its update is algebraically identical to one DDIM step, explaining DDIM's edge over naive Euler. Order 2 adds a midpoint prediction; order 3 adds two intermediate points at one third and two thirds with finite-difference corrections. Theorem 3.2: order k means error O(h to the k), so halving the step cuts error 2, 4, or 8-fold.",
    "DDIM was always DPM-Solver-1 - the paper proves it in Sec. 4.1",
    function (g) {
      var cols = [
        { t: "DPM-Solver-1", n: "1 eval / step", c: C.teal,
          l1: "x <- (a_t/a_s) x", l2: "     - s_t (exp(h) - 1) eps(x, t_s)",
          l3: "first order  O(h-squared)", l4: "= exactly one DDIM step" },
        { t: "DPM-Solver-2", n: "2 evals / step", c: C.blue,
          l1: "predict at midpoint s_i", l2: "u_i = half-step of Solver-1",
          l3: "then update with eps(u_i, s_i)", l4: "second order  O(h-cubed)" },
        { t: "DPM-Solver-3", n: "3 evals / step", c: C.purple,
          l1: "points at r1 = 1/3, r2 = 2/3", l2: "finite-difference corrections D",
          l3: "third order  O(h-fourth)", l4: "converges fastest per step" }
      ];
      cols.forEach(function (col, i) {
        var x = 60 + i * 296, w = 272;
        S("rect", { x: x, y: 118, width: w, height: 196, fill: "#151b23", stroke: col.c, rx: 7 }, g);
        TX(g, x + w / 2, 146, col.t, { "font-size": 15, "font-weight": 700, fill: col.c, "text-anchor": "middle" });
        TX(g, x + w / 2, 166, col.n, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
        S("line", { x1: x + 16, y1: 178, x2: x + w - 16, y2: 178, stroke: C.line }, g);
        TX(g, x + 18, 202, col.l1, { "font-size": 12.5, fill: C.ink, "font-family": "Georgia, serif" });
        TX(g, x + 18, 222, col.l2, { "font-size": 12.5, fill: C.ink, "font-family": "Georgia, serif" });
        TX(g, x + 18, 242, col.l3, { "font-size": 12.5, fill: C.ink, "font-family": "Georgia, serif" });
        TX(g, x + w / 2, 272, col.l4, { "font-size": 12, "font-weight": 600, fill: col.c, "text-anchor": "middle" });
        TX(g, x + w / 2, 296, i === 0 ? "why DDIM beat Euler" : (i === 1 ? "cheap midpoint, big win" : "best quality at 10-15 NFE"),
          { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      });
      /* order theory strip */
      S("rect", { x: 60, y: 336, width: 848, height: 74, fill: "#1a222c", stroke: C.line, rx: 6 }, g);
      TX(g, 80, 362, "THEOREM 3.2:   error  =  O(h_max-squared) for k=1,   O(h-cubed) for k=2,   O(h-fourth) for k=3", { "font-size": 13.5, fill: C.ink, "font-family": "Georgia, serif" });
      TX(g, 80, 388, "halve the step, cut the error 2x / 4x / 8x - the guarantee behind 10-step sampling.  Orders k>=4 need too many intermediate points.", { "font-size": 12, fill: C.sub });
      strip(g, 440, "k = 1, 2, 3: more evaluations per step, far fewer steps - total NFE still drops", C.teal);
    });

  /* ================= Scene 5 — equal NFE, less error ================= */
  step("Step 5: The ablation in Table 1 puts DPM-Solver against classical Runge-Kutta at equal NFE on CIFAR-10, uniform steps in lambda. RK2 and RK3 start catastrophically bad in the few-step regime - 16.40 and 48.75 FID at 12 NFE - because their error includes the linear term. DPM-Solver-2 and 3 are at 5.28 and 6.03 at the same budget, and DPM-Solver-3 converges faster than DPM-Solver-2, exactly as the order theorem predicts.",
    "Same order, same NFE: the semi-linear solver wins where it matters - few steps",
    function (g) {
      var x0 = 90, y0 = 400, W = 420, H = 250;
      var nfe = [12, 18, 24, 30, 36, 42, 48];
      var series = [
        { n: "RK3 (t)", c: C.red, v: [48.75, 21.86, 10.90, 6.96, 5.22, 4.56, 4.12] },
        { n: "RK2 (t)", c: C.orange, v: [16.40, 7.25, 3.90, 3.63, 3.58, 3.59, 3.54] },
        { n: "DPM-Solver-2", c: C.blue, v: [5.28, 3.43, 3.02, 2.85, 2.78, 2.72, 2.69] },
        { n: "DPM-Solver-3", c: C.teal, v: [6.03, 2.90, 2.75, 2.70, 2.67, 2.65, 2.65] }
      ];
      var vmax = 50;
      S("line", { x1: x0, y1: y0, x2: x0 + W, y2: y0, stroke: C.sub, "stroke-width": 1.4 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y0 - H, stroke: C.sub, "stroke-width": 1.4 }, g);
      [0, 10, 20, 30, 40, 50].forEach(function (v) {
        var y = y0 - (H * v) / vmax;
        S("line", { x1: x0 - 4, y1: y, x2: x0, y2: y, stroke: C.sub }, g);
        TX(g, x0 - 8, y + 4, String(v), { "font-size": 10.5, fill: C.dim, "text-anchor": "end" });
        if (v > 0) S("line", { x1: x0, y1: y, x2: x0 + W, y2: y, stroke: C.line, "stroke-opacity": 0.5 }, g);
      });
      series.forEach(function (s) {
        var pts = s.v.map(function (v, i) {
          return [x0 + (W * i) / (nfe.length - 1), y0 - (H * clamp(v, 0, vmax)) / vmax];
        });
        poly(g, pts, s.c, s.c === C.teal || s.c === C.blue ? 2.8 : 2);
        pts.forEach(function (p) { S("circle", { cx: p[0], cy: p[1], r: 3, fill: s.c }, g); });
      });
      nfe.forEach(function (v, i) {
        TX(g, x0 + (W * i) / (nfe.length - 1), y0 + 20, String(v), { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      });
      TX(g, x0 + W / 2, y0 + 42, "NFE (uniform steps in lambda)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, x0 - 56, y0 - H / 2, "FID (lower better)", { "font-size": 12, fill: C.sub, "text-anchor": "middle", transform: "rotate(-90 " + (x0 - 56) + " " + (y0 - H / 2) + ")" });
      /* callouts */
      TX(g, x0 + 26, y0 - (H * 48.75) / vmax - 10, "48.75", { "font-size": 11, "font-weight": 700, fill: C.red });
      TX(g, x0 + 26, y0 - (H * 16.4) / vmax - 10, "16.40", { "font-size": 11, "font-weight": 700, fill: C.orange });
      TX(g, x0 + 26, y0 - (H * 5.28) / vmax + 16, "5.28", { "font-size": 11, "font-weight": 700, fill: C.blue });
      /* legend + readout */
      series.forEach(function (s, i) {
        var ly = 130 + i * 24;
        S("line", { x1: 560, y1: ly - 4, x2: 586, y2: ly - 4, stroke: s.c, "stroke-width": 3 }, g);
        TX(g, 594, ly, s.n, { "font-size": 12, fill: C.ink });
      });
      S("rect", { x: 560, y: 246, width: 340, height: 130, fill: "#1a222c", stroke: C.line, rx: 6 }, g);
      TX(g, 576, 270, "READ-OUT (Table 1, 12 NFE)", { "font-size": 11.5, "font-weight": 700, fill: C.sub });
      TX(g, 576, 292, "RK2(t)  16.40      DPM-2   5.28", { "font-size": 12, fill: C.ink, "font-family": "Georgia, serif" });
      TX(g, 576, 312, "RK3(t)  48.75      DPM-3   6.03", { "font-size": 12, fill: C.ink, "font-family": "Georgia, serif" });
      TX(g, 576, 336, "RK in lambda helps RK (34.29 at 12)", { "font-size": 11, fill: C.sub });
      TX(g, 576, 354, "but exact linear part beats it everywhere", { "font-size": 11, fill: C.teal });
      strip(g, 440, "Largest gaps under 15 NFE - precisely the regime black-box solvers cannot reach", C.blue);
    });

  /* ================= Scene 6 — headline results ================= */
  step("Step 6: The headline: on the CIFAR-10 continuous-time model, DPM-Solver reaches FID 4.70 with 10 function evaluations, 3.75 with 12, 3.24 with 15, 2.87 with 20 - about 5x faster than the previous best continuous solver, which still had large error at 50. Across five datasets it is 4 to 16 times faster than the fastest training-free sampler, beats training-based GGDM, and on ImageNet 256 its 15 NFE matches DDIM at 100.",
    "10 steps was the old fantasy - DPM-Solver made it the default",
    function (g) {
      var x0 = 80, y0 = 390, bw = 54, gap = 16;
      var bars = [
        { lab: "10", v: 4.70, c: C.teal },
        { lab: "12", v: 3.75, c: C.teal },
        { lab: "15", v: 3.24, c: C.teal },
        { lab: "20", v: 2.87, c: C.teal }
      ];
      var vmax = 5;
      S("line", { x1: x0 - 36, y1: y0, x2: x0 + 4 * bw + 3 * gap + 10, y2: y0, stroke: C.sub, "stroke-width": 1.4 }, g);
      S("line", { x1: x0 - 36, y1: y0, x2: x0 - 36, y2: y0 - 260, stroke: C.sub, "stroke-width": 1.4 }, g);
      [0, 1, 2, 3, 4, 5].forEach(function (v) {
        var y = y0 - (260 * v) / vmax;
        TX(g, x0 - 42, y + 4, String(v), { "font-size": 10.5, fill: C.dim, "text-anchor": "end" });
        if (v > 0) S("line", { x1: x0 - 36, y1: y, x2: x0 + 4 * bw + 3 * gap + 10, y2: y, stroke: C.line, "stroke-opacity": 0.5 }, g);
      });
      bars.forEach(function (b, i) {
        var x = x0 + i * (bw + gap), h = (260 * b.v) / vmax;
        S("rect", { x: x, y: y0 - h, width: bw, height: h, fill: b.c, "fill-opacity": 0.85, rx: 3 }, g);
        TX(g, x + bw / 2, y0 - h - 8, b.v.toFixed(2), { "font-size": 12.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, x + bw / 2, y0 + 18, b.lab, { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      });
      TX(g, x0 - 80, y0 - 130, "FID", { "font-size": 12, fill: C.sub, "text-anchor": "middle", transform: "rotate(-90 " + (x0 - 80) + " " + (y0 - 130) + ")" });
      TX(g, x0 + 2 * bw + gap, y0 + 40, "NFE on CIFAR-10 (VP deep, DPM-Solver-fast)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      /* readout column */
      var rx = 480;
      S("rect", { x: rx, y: 120, width: 420, height: 250, fill: "#1a222c", stroke: C.line, rx: 6 }, g);
      TX(g, rx + 16, 146, "WHAT THE PAPER CLAIMS", { "font-size": 11.5, "font-weight": 700, fill: C.sub });
      var lines = [
        ["4.70 FID @ 10 NFE, 2.87 @ 20 - fastest CIFAR-10 sampler", C.teal],
        ["~5x faster than best previous continuous solver", C.ink],
        ["4-16x training-free speedup on 5 datasets", C.ink],
        ["12 steps: FID 4.65 CIFAR / 3.71 CelebA-64 / 19.97 IN-64 / 4.08 IN-128", C.ink],
        ["beats GGDM, which needs extra trajectory training", C.purple],
        ["ImageNet-256: DPM-Solver @ 15 NFE matches DDIM @ 100", C.orange],
        ["runtime ~= DDIM at equal NFE (Table 7): NFE savings are real", C.sub]
      ];
      lines.forEach(function (l, i) {
        TX(g, rx + 16, 176 + i * 27, "-  " + l[0], { "font-size": 12, fill: l[1] });
      });
      strip(g, 440, "Training-free, drop-in, provably convergent - the default fast sampler for diffusion ever since", C.teal);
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
    TX(svg, 40, 54, "Ten-Step Diffusion Sampling", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Lu, Zhou, Bao, Chen, Li, Zhu — NeurIPS 2022 — a fast ODE solver for DPMs", { "font-size": 17, fill: C.sub });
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