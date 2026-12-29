/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* ---- shared fade helper ---- */
function fadeN(gs, t) {
  for (var i = 0; i < gs.length; i++) {
    gs[i].setAttribute("opacity", ease(clamp((t - 0.12 * i) / 0.3, 0, 1)));
  }
}

/* ---- Scene 1: the coupled problem ---- */
step("Scene 1 - Gradient descent on a deep network couples every weight to every other. Training was a black-box dynamical system: why does it plateau, then take off, and what sets each weight's timescale?",
  "Saxe, McClelland, Ganguli 2013 (arXiv 1312.6120): deep-net training as a solvable dynamical system",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 480, 138, "tau * dW/dt = -dE/dW        (Eq. 1: batch gradient descent)", { "font-size": 17, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    var xs = [110, 250, 390, 530, 670], labs = ["input x", "W1 (N2)", "W2 (N2)", "W3 ...", "output y-hat"], i;
    for (i = 0; i < xs.length; i++) {
      S("rect", { x: xs[i], y: 195, width: 100, height: 70, rx: 8, fill: i === 0 || i === 4 ? "#12271f" : "#1b2430", stroke: i === 0 || i === 4 ? C.teal : C.line }, g1);
      TX(g1, xs[i] + 50, 236, labs[i], { "font-size": 14, "text-anchor": "middle", fill: i === 0 || i === 4 ? C.ink : C.sub, "font-weight": i === 0 || i === 4 ? 700 : 400 });
    }
    var fwd = S("g", {}, g1), bwd = S("g", {}, g1);
    for (i = 0; i < 4; i++) {
      S("line", { x1: xs[i] + 102, y1: 218, x2: xs[i + 1] - 8, y2: 218, stroke: C.blue, "stroke-width": 2 }, fwd);
      S("polygon", { points: (xs[i + 1] - 8) + ",218 " + (xs[i + 1] - 20) + ",212 " + (xs[i + 1] - 20) + ",224", fill: C.blue }, fwd);
      S("line", { x1: xs[i + 1] - 8, y1: 252, x2: xs[i] + 102, y2: 252, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, bwd);
      S("polygon", { points: (xs[i] + 102) + ",252 " + (xs[i] + 114) + ",246 " + (xs[i] + 114) + ",258", fill: C.red }, bwd);
    }
    TX(g1, 480, 300, "forward: prediction      backward: every W feels every error", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var g2 = S("g", {}, g);
    S("rect", { x: 120, y: 350, width: 340, height: 76, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 290, 380, "why plateau, then sudden", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
    TX(g2, 290, 404, "takeoff in learning?", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
    S("rect", { x: 500, y: 350, width: 340, height: 76, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 670, 380, "what sets the timescale of", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
    TX(g2, 670, 404, "each weight and each mode?", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.35, 0, 1)));
        fadeN([fwd, bwd], clamp((t - 0.2) / 0.4, 0, 1));
        g2.setAttribute("opacity", ease(clamp((t - 0.55) / 0.3, 0, 1)));
      }
    };
  });

/* ---- Scene 2: SVD decoupling ---- */
step("Scene 2 - Write the data correlations with the SVD (Eq. 3). In that basis the whole network splits into independent modes: each mode alpha has one strength u-alpha = a-alpha * b-alpha and obeys its own tiny ODE (Eq. 10).",
  "Eq. 3: Sigma = U Sigma V^T    ->    Eq. 10: tau * du_alpha/dt = 2 u_alpha (s_alpha - u_alpha)",
  function (g) {
    var g1 = S("g", {}, g);
    S("rect", { x: 70, y: 150, width: 200, height: 120, rx: 8, fill: "#1b2430", stroke: C.violet, "stroke-width": 2 }, g1);
    TX(g1, 170, 195, "Sigma", { "font-size": 22, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g1, 170, 222, "data correlations", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g1, 170, 246, "= U Sigma V^T  (Eq. 3)", { "font-size": 14, "text-anchor": "middle", fill: C.violet });
    var g2 = S("g", {}, g);
    S("rect", { x: 330, y: 150, width: 250, height: 120, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 455, 182, "modes alpha = 1, 2, 3, ...", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g2, 455, 210, "strength u = a * b per mode", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(g2, 455, 234, "target s = singular value", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(g2, 455, 258, "s_1 > s_2 > ... (data structure)", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var g3 = S("g", {}, g);
    S("rect", { x: 640, y: 150, width: 250, height: 120, rx: 8, fill: "#12271f", stroke: C.teal, "stroke-width": 2 }, g3);
    TX(g3, 765, 192, "tau du_alpha/dt =", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g3, 765, 220, "2 u_alpha (s_alpha - u_alpha)", { "font-size": 12.5, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    TX(g3, 765, 250, "Eq. 10 - one per mode", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var g4 = S("g", {}, g);
    var arrows = S("g", {}, g4);
    S("line", { x1: 275, y1: 210, x2: 322, y2: 210, stroke: C.blue, "stroke-width": 2 }, arrows);
    S("polygon", { points: "322,210 310,204 310,216", fill: C.blue }, arrows);
    S("line", { x1: 585, y1: 210, x2: 632, y2: 210, stroke: C.blue, "stroke-width": 2 }, arrows);
    S("polygon", { points: "632,210 620,204 620,216", fill: C.blue }, arrows);
    var g5 = S("g", {}, g);
    TX(g5, 480, 340, "the big coupled problem becomes r tiny independent problems", { "font-size": 16, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g5, 480, 372, "conserved quantities a_i^2 - a_j^2 make each mode exactly solvable", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(g5, 480, 400, "deep net (N_l layers): same idea, mode obeys a product of N_l - 1 factors", { "font-size": 14, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        fadeN([g1, g2, g3, g4], t);
        g5.setAttribute("opacity", ease(clamp((t - 0.5) / 0.3, 0, 1)));
      }
    };
  });/* ---- Scene 3: the sigmoid solution ---- */
step("Scene 3 - Eq. 10 integrates to an exact sigmoid (Eq. 12). Mode strength rises from u0 to the target s_alpha; the half-learning time is t ~ (tau/2s) * log(...), i.e. O(tau/s): strong correlations are learned first, weak ones plateau for ages.",
  "Eq. 12: u_f(t) = s * e^{2st/tau} / (e^{2st/tau} - 1 + s/u0)   -   time scale O(tau/s)",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 480, 130, "u_f(t) = s e^{2st/tau} / (e^{2st/tau} - 1 + s/u0)     (Eq. 12)", { "font-size": 17, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    var ox = 110, oy = 410, wdt = 560, hgt = 220, i;
    S("line", { x1: ox, y1: oy, x2: ox + wdt + 25, y2: oy, stroke: C.line, "stroke-width": 2 }, g1);
    S("line", { x1: ox, y1: oy, x2: ox, y2: oy - hgt - 20, stroke: C.line, "stroke-width": 2 }, g1);
    S("line", { x1: ox, y1: oy - hgt * 0.9, x2: ox + wdt, y2: oy - hgt * 0.9, stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "5 5" }, g1);
    TX(g1, ox + 6, oy - hgt * 0.9 - 8, "u = s_alpha (plateau)", { "font-size": 12.5, fill: C.dim });
    TX(g1, ox + wdt / 2, oy + 28, "time t / tau", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(g1, ox - 42, oy - hgt / 2, "u/s", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    var curves = [
      { s: 0.85, col: C.teal, lab: "s large: fast" },
      { s: 0.5, col: C.blue, lab: "s medium" },
      { s: 0.2, col: C.orange, lab: "s small: slow" }
    ];
    var paths = [];
    for (i = 0; i < curves.length; i++) {
      var sc = curves[i].s, d = "", n = 90, j, tt, E, un;
      for (j = 0; j <= n; j++) {
        tt = j / n * 8;
        E = Math.exp(2 * sc * tt);
        un = E / (E - 1 + sc / 0.01);
        d += (j === 0 ? "M" : "L") + (ox + tt / 8 * wdt).toFixed(1) + "," + (oy - un * hgt * 0.9).toFixed(1);
      }
      var p = S("path", { d: d, fill: "none", stroke: curves[i].col, "stroke-width": 3 }, g1);
      paths.push(p);
    }
    var g2 = S("g", {}, g);
    for (i = 0; i < 3; i++) {
      TX(g2, 170 + i * 200, 462, curves[i].lab, { "font-size": 14, "text-anchor": "middle", fill: curves[i].col, "font-weight": 700 });
    }
    var g3 = S("g", {}, g);
    S("rect", { x: 700, y: 170, width: 230, height: 150, rx: 8, fill: "#1b2430", stroke: C.line }, g3);
    TX(g3, 815, 200, "competition + tanh", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink });
    TX(g3, 815, 224, "nonlinearity add delay", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink });
    TX(g3, 815, 250, "(Fig. 3 right: 100 sims,", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    TX(g3, 815, 270, "error bars = std)", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
    TX(g3, 815, 296, "analytics = lower bound", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        for (i = 0; i < paths.length; i++) {
          var p = clamp((t - 0.15 - 0.15 * i) / 0.4, 0, 1);
          paths[i].setAttribute("opacity", p);
          paths[i].setAttribute("stroke-dasharray", (p * 1200) + " 1200");
        }
        fadeN([g2, g3], clamp((t - 0.5) / 0.3, 0, 1));
      }
    };
  });

/* ---- Scene 4: depth limit ---- */
step("Scene 4 - For N_l layers each mode strength is a product of N_l - 1 factors. As depth goes to infinity the mode obeys tau du/dt = N_l u^2 (s - u) (Eq. 16), and with the optimal rate alpha ~ O(1/(N_l s^2)) the number of iterations to learn actually tends to zero as N_l grows (Eq. 17).",
  "Eq. 16: tau du/dt = N_l u^2 (s - u)     -     depth, with the right rate, need not slow learning",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 480, 132, "tau du/dt = N_l u^2 (s - u)      (Eq. 16, depth limit)", { "font-size": 17, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    var g2 = S("g", {}, g);
    S("rect", { x: 90, y: 170, width: 380, height: 120, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 280, 200, "t = (tau/N_l) [ (1/s^2) log(...)", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
    TX(g2, 280, 226, "+ 1/(s u0) - 1/(s u_f) ]   (Eq. 17)", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
    TX(g2, 280, 260, "iterations to learn -> 0 as N_l -> inf", { "font-size": 14, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    var g3 = S("g", {}, g);
    S("rect", { x: 500, y: 170, width: 380, height: 120, rx: 8, fill: "#1b2430", stroke: C.line }, g3);
    TX(g3, 690, 200, "discrete time needs a stable rate:", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(g3, 690, 230, "alpha_opt = O(1/(N_l s^2))", { "font-size": 17, "text-anchor": "middle", fill: C.orange, "font-weight": 700 });
    TX(g3, 690, 262, "rate must shrink as the net deepens", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var g4 = S("g", {}, g);
    var ox = 160, oy = 440, wdt = 620, hgt = 90, i;
    S("line", { x1: ox, y1: oy, x2: ox + wdt + 20, y2: oy, stroke: C.line, "stroke-width": 2 }, g4);
    S("line", { x1: ox, y1: oy, x2: ox, y2: oy - hgt - 15, stroke: C.line, "stroke-width": 2 }, g4);
    TX(g4, ox + wdt / 2, oy + 26, "depth N_l", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g4, ox - 46, oy - hgt / 2, "rate", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    var d = "";
    for (i = 0; i <= 40; i++) {
      var tt = i / 40, yv = 0.15 / (0.15 + tt * 1.6);
      d += (i === 0 ? "M" : "L") + (ox + tt * wdt).toFixed(1) + "," + (oy - yv * hgt * 0.8).toFixed(1);
    }
    S("path", { d: d, fill: "none", stroke: C.orange, "stroke-width": 3 }, g4);
    TX(g4, ox + wdt - 40, oy - 26, "1/(N_l s^2)", { "font-size": 14, fill: C.orange });
    return {
      update: function (t) {
        fadeN([g1, g2, g3, g4], t);
      }
    };
  });/* ---- Scene 5: the initialization race on MNIST ---- */
step("Scene 5 - MNIST, five-layer linear nets, depths 3 to 100, u0 = 0.001, twenty log-spaced learning rates 1e-4 to 1e-7. Learning time (epochs) to threshold versus depth: norm-preserving scaled-Gaussian init gets slower with depth, while greedy pretraining and random orthogonal init stay flat.",
  "Fig. 6A (left): learning time vs depth - orthogonal (red) lies on top of pretrained (green)",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 480, 126, "learning time (epochs) vs depth N_l on MNIST   (Fig. 6A left)", { "font-size": 17, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    var ox = 140, oy = 420, wdt = 640, hgt = 230, i;
    S("line", { x1: ox, y1: oy, x2: ox + wdt + 25, y2: oy, stroke: C.line, "stroke-width": 2 }, g1);
    S("line", { x1: ox, y1: oy, x2: ox, y2: oy - hgt - 25, stroke: C.line, "stroke-width": 2 }, g1);
    TX(g1, ox + wdt / 2, oy + 30, "depth N_l  (3 ... 100)", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(g1, ox - 44, oy - hgt / 2, "epochs", { "font-size": 13, "text-anchor": "middle", fill: C.sub, transform: "rotate(-90 " + (ox - 44) + " " + (oy - hgt / 2) + ")" });
    var series = [
      { col: C.blue, lab: "scaled Gaussian (std 1/sqrt(N))", fn: function (x) { return 0.26 + 0.55 * x * x; } },
      { col: "#4caf7d", lab: "greedy pretraining", fn: function (x) { return 0.24 + 0.03 * x; } },
      { col: C.red, lab: "random orthogonal (on green)", fn: function (x) { return 0.24 + 0.03 * x; } }
    ];
    var paths = [];
    for (i = 0; i < series.length; i++) {
      var d = "", j, x, yv;
      for (j = 0; j <= 40; j++) {
        x = j / 40; yv = series[i].fn(x);
        d += (j === 0 ? "M" : "L") + (ox + x * wdt).toFixed(1) + "," + (oy - yv * hgt).toFixed(1);
      }
      paths.push(S("path", { d: d, fill: "none", stroke: series[i].col, "stroke-width": 3 }, g1));
    }
    var g2 = S("g", {}, g);
    for (i = 0; i < 3; i++) {
      var ly = 150 + i * 26;
      S("line", { x1: 560, y1: ly - 5, x2: 590, y2: ly - 5, stroke: series[i].col, "stroke-width": 3 }, g2);
      TX(g2, 600, ly, series[i].lab, { "font-size": 13, fill: series[i].col });
    }
    var g3 = S("g", {}, g);
    TX(g3, 480, 470, "norm-preserving is not enough: it keeps gradient norms but not isometry", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.3, 0, 1)));
        for (i = 0; i < paths.length; i++) {
          var p = clamp((t - 0.12 - 0.14 * i) / 0.4, 0, 1);
          paths[i].setAttribute("stroke-dasharray", (p * 900) + " 900");
          paths[i].setAttribute("opacity", p > 0 ? 1 : 0);
        }
        fadeN([g2, g3], clamp((t - 0.55) / 0.3, 0, 1));
      }
    };
  });

/* ---- Scene 6: headline ---- */
step("Scene 6 - The payoff: greedy pretraining works exactly when the input principal components line up with the task singular vectors (Q = V11), which MNIST passes; and for nonlinear tanh nets, at the critical gain gc = 1 the deep net sits at the edge of chaos with a near-isometric Jacobian - dynamical isometry.",
  "Headline: exact solutions explain plateaus, the depth effect, pretraining and the edge of chaos",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 480, 132, "Pretraining helps iff  Q = V11   -   MNIST passes the consistency check", { "font-size": 18, "text-anchor": "middle", fill: C.ink, "font-weight": 800 });
    TX(g1, 480, 166, "Fig. 5: V11 Sigma11 V11^T is approximately diagonal, as required", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    var g2 = S("g", {}, g);
    S("rect", { x: 90, y: 200, width: 380, height: 130, rx: 8, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 280, 232, "linear case", { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    TX(g2, 280, 260, "W21 = R2 * M^{1/2} * Q^T  (Eq. 18)", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
    TX(g2, 280, 286, "condition: Q = V11", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    TX(g2, 280, 312, "pretrained init decouples the modes", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var g3 = S("g", {}, g);
    S("rect", { x: 500, y: 200, width: 380, height: 130, rx: 8, fill: "#1b2430", stroke: C.line }, g3);
    TX(g3, 690, 232, "nonlinear case (tanh)", { "font-size": 15, "text-anchor": "middle", fill: C.violet, "font-weight": 700 });
    TX(g3, 690, 260, "critical gain  g_c = 1", { "font-size": 15, "text-anchor": "middle", fill: C.ink });
    TX(g3, 690, 286, "edge of chaos: variance neither dies nor percolates", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g3, 690, 312, "Jacobian acts as a near isometry", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
    var g4 = S("g", {}, g);
    var df = S("defs", {}, g4);
    var rg = S("radialGradient", { id: "dlBlob6" }, df);
    S("stop", { offset: "0", "stop-color": C.teal }, rg);
    S("stop", { offset: "1", "stop-color": "#0a0d12", "stop-opacity": 0 }, rg);
    S("circle", { cx: 480, cy: 420, r: 70, fill: "url(#dlBlob6)" }, g4);
    TX(g4, 480, 428, "O(tau/s)", { "font-size": 22, "text-anchor": "middle", fill: C.ink, "font-weight": 800 });
    TX(g4, 480, 478, "every mode has an exact learning time", { "font-size": 14, "text-anchor": "middle", fill: C.sub });
    return {
      update: function (t) {
        fadeN([g1, g2, g3, g4], t);
      }
    };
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
    TX(svg, 40, 54, "Exact solutions to the nonlinear dynamics of learning in deep linear neural networks", { "font-size": 15, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Saxe, McClelland, Ganguli (2013): exact solutions explain plateaus, depth, pretraining, edge of chaos", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
