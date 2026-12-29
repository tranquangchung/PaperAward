/* Symbolic Metamodels (Alaa, van der Schaar, NeurIPS 2019) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/symbolic-metamodels-neurips2019.js"></script>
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

  /* ---------- palette (shared with the other PaperAward anims) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function panel(g, x, y, w, h, title, tc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 20, y + 30, title, { "font-size": 19, "font-weight": 700, fill: tc || C.ink });
  }
  function arrow(g, x1, y1, x2, y2, color) {
    var grp = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M " + x2 + " " + y2 + " L " + (x2 - 9 * Math.cos(a - 0.4)) + " " + (y2 - 9 * Math.sin(a - 0.4)) +
         " L " + (x2 - 9 * Math.cos(a + 0.4)) + " " + (y2 - 9 * Math.sin(a + 0.4)) + " Z",
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function bullets(g, x, y, lines, color, fs, dy) {
    for (var i = 0; i < lines.length; i++) {
      TX(g, x, y + i * (dy || 30), lines[i], { "font-size": fs || 15, fill: color || C.sub });
    }
  }
  function xmark(g, x, y, r) {
    S("line", { x1: x - r, y1: y - r, x2: x + r, y2: y + r, stroke: C.red, "stroke-width": 3 }, g);
    S("line", { x1: x - r, y1: y + r, x2: x + r, y2: y - r, stroke: C.red, "stroke-width": 3 }, g);
  }
  function chip(g, x, y, w, h, label, desc) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: C.panel, stroke: C.line }, g);
    TX(g, x + 14, y + 20, label, { "font-size": 13, "font-weight": 700, fill: C.teal });
    TX(g, x + 14, y + 40, desc, { "font-size": 12, fill: C.sub });
  }

  /* ---------- Scene 1: the unreadable model ---------- */
  step("Explainers approximate locally, one prediction at a time. This paper wants a global, human-readable formula for the whole model.", "", function (g) {
    panel(g, 40, 110, 330, 300, "Black box  f(x)");
    var in1 = [100, 200], in2 = [100, 300];
    var h1 = [[185, 180], [185, 250], [185, 320]];
    var h2 = [[255, 180], [255, 250], [255, 320]];
    var out = [325, 250];
    function node(p, r, col) { S("circle", { cx: p[0], cy: p[1], r: r || 11, fill: col || C.blue, opacity: 0.9 }, g); }
    var i;
    for (i = 0; i < 3; i++) { S("line", { x1: in1[0], y1: in1[1], x2: h1[i][0], y2: h1[i][1], stroke: C.line }, g); S("line", { x1: in2[0], y1: in2[1], x2: h1[i][0], y2: h1[i][1], stroke: C.line }, g); }
    for (i = 0; i < 3; i++) for (var j = 0; j < 3; j++) S("line", { x1: h1[i][0], y1: h1[i][1], x2: h2[j][0], y2: h2[j][1], stroke: C.line }, g);
    for (i = 0; i < 3; i++) S("line", { x1: h2[i][0], y1: h2[i][1], x2: out[0], y2: out[1], stroke: C.line }, g);
    node(in1, 11, C.orange); node(in2, 11, C.orange);
    for (i = 0; i < 3; i++) { node(h1[i]); node(h2[i]); }
    node(out, 13, C.purple);
    TX(g, 62, 205, "x₁", { "font-size": 14, fill: C.sub });
    TX(g, 62, 305, "x₂", { "font-size": 14, fill: C.sub });
    TX(g, 313, 282, "y", { "font-size": 14, fill: C.sub });
    TX(g, 60, 370, "Age, blood pressure, ...", { "font-size": 13, fill: C.dim });
    TX(g, 60, 392, "millions of weights - no formula", { "font-size": 13, fill: C.dim });

    panel(g, 410, 110, 510, 300, "What current explainers give");
    bullets(g, 434, 175, [
      "LIME / SHAP: a local approximation around one point",
      "perturb inputs, re-query, refit - thousands of calls",
      "the output: per-feature numbers, never a formula"
    ], C.sub, 15, 44);
    xmark(g, 448, 330, 8);
    TX(g, 468, 336, "a formula you can read", { "font-size": 15, fill: C.red });

    S("rect", { x: 40, y: 428, width: 880, height: 54, rx: 10, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 60, 461, "Goal: one closed-form expression g(x) that reproduces f(x) everywhere - and is readable.", { "font-size": 16, fill: C.ink });
  });

  /* ---------- Scene 2: the metamodeling objective ---------- */
  step("Metamodeling fits a symbolic expression to the model's own outputs - no labels, just queries to f on sampled inputs.", "", function (g) {
    panel(g, 40, 110, 280, 250, "Query the black box");
    S("rect", { x: 70, y: 175, width: 220, height: 130, rx: 8, fill: "none", stroke: C.line }, g);
    var pts = [[95, 205], [130, 240], [160, 195], [200, 260], [235, 210], [265, 250], [110, 275], [180, 230], [250, 190], [215, 290], [140, 290], [275, 225]];
    for (var i = 0; i < pts.length; i++) S("circle", { cx: pts[i][0], cy: pts[i][1], r: 3.5, fill: C.teal }, g);
    TX(g, 70, 330, "n samples  x ~ Uniform([0,1]ᵈ)", { "font-size": 13, fill: C.sub });
    TX(g, 70, 350, "then query f on every point", { "font-size": 13, fill: C.dim });
    arrow(g, 330, 235, 375, 235, C.dim);

    panel(g, 385, 110, 535, 110, "The objective");
    TX(g, 405, 172, "g*  =  argmin   ( g(x) - f(x) )²   over the domain", { "font-size": 19, "font-weight": 700, fill: C.ink });
    TX(g, 405, 200, "mean squared error between the model and its symbolic proxy", { "font-size": 13, fill: C.dim });

    panel(g, 385, 250, 535, 110, "Labels are not the target");
    xmark(g, 415, 305, 9);
    TX(g, 437, 311, "labels", { "font-size": 16, fill: C.red });
    bullets(g, 405, 340, ["The training signal is the model's own output - f is the teacher."], C.sub, 14, 24);

    S("rect", { x: 40, y: 395, width: 880, height: 82, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 425, "Training fits data.   Metamodeling fits the model.", { "font-size": 17, "font-weight": 700, fill: C.ink });
    TX(g, 60, 455, "Works even when ground-truth data is scarce or private - only queries to f are needed.", { "font-size": 14, fill: C.sub });
  });

  /* ---------- Scene 3: one function family ---------- */
  step("The Meijer G-function is one contour-integral family whose parameters reproduce polynomials, exponentials, logs, sines and Bessel functions.", "", function (g) {
    panel(g, 40, 110, 430, 250, "The Meijer G zoo");
    TX(g, 60, 162, "poles a₁..aₚ ,  zeros b₁..b_q   (m, n, p, q)", { "font-size": 13, fill: C.dim });
    var zoo = [["x², x³, ax + b", 60, 180], ["e⁻ˣ ,  aˣ", 255, 180], ["log x ,  sin x", 60, 252], ["Bessel J₀, hypergeom.", 255, 252]];
    for (var i = 0; i < 4; i++) {
      S("rect", { x: zoo[i][1], y: zoo[i][2], width: 180, height: 54, rx: 9, fill: C.bg, stroke: C.line }, g);
      TX(g, zoo[i][1] + 14, zoo[i][2] + 33, zoo[i][0], { "font-size": 14, fill: C.sub });
    }
    TX(g, 60, 340, "every familiar formula is one parameter setting", { "font-size": 13, fill: C.teal });

    panel(g, 500, 110, 420, 250, "One family, tunable poles & zeros");
    bullets(g, 524, 170, [
      "a single contour integral of Gamma functions",
      "real parameters place poles and zeros",
      "slide them - the function morphs",
      "and its derivative is a G-function too"
    ], C.sub, 15, 38);

    S("rect", { x: 40, y: 392, width: 880, height: 92, rx: 10, fill: C.panel, stroke: C.line }, g);
    TX(g, 60, 420, "Kolmogorov-style graph:  g(x) =  sum of  G-out( sum of  G-in(xⱼ) )   - G-function boxes, real parameters θ", { "font-size": 15, fill: C.ink });
    var gx = 60, gy = 428;
    TX(g, gx, gy + 15, "x₁", { "font-size": 13, fill: C.sub });
    TX(g, gx, gy + 37, "x₂", { "font-size": 13, fill: C.sub });
    S("rect", { x: gx + 34, y: gy + 2, width: 44, height: 20, rx: 5, fill: C.bg, stroke: C.teal }, g);
    TX(g, gx + 46, gy + 17, "G-in", { "font-size": 11, fill: C.teal });
    S("rect", { x: gx + 34, y: gy + 26, width: 44, height: 20, rx: 5, fill: C.bg, stroke: C.teal }, g);
    TX(g, gx + 46, gy + 41, "G-in", { "font-size": 11, fill: C.teal });
    S("line", { x1: gx + 78, y1: gy + 12, x2: gx + 108, y2: gy + 24, stroke: C.dim }, g);
    S("line", { x1: gx + 78, y1: gy + 36, x2: gx + 108, y2: gy + 26, stroke: C.dim }, g);
    TX(g, gx + 114, gy + 29, "sum", { "font-size": 13, fill: C.sub });
    arrow(g, gx + 152, gy + 25, gx + 186, gy + 25, C.dim);
    S("rect", { x: gx + 192, y: gy + 13, width: 52, height: 24, rx: 5, fill: C.bg, stroke: C.purple }, g);
    TX(g, gx + 202, gy + 30, "G-out", { "font-size": 11, fill: C.purple });
    arrow(g, gx + 244, gy + 25, gx + 276, gy + 25, C.dim);
    TX(g, gx + 284, gy + 31, "g(x)", { "font-size": 14, "font-weight": 700, fill: C.ink });
  });

  /* ---------- Scene 4: exact gradients + algorithm ---------- */
  step("G-functions are analytic and their derivatives are G-functions, so complex-step differentiation gives exact gradients and plain descent finds the formula.", "", function (g) {
    panel(g, 40, 110, 430, 165, "Complex-step gradient");
    TX(g, 60, 172, "dG/daₖ  =  (1/h) · Im  G(aₖ + i h)", { "font-size": 19, "font-weight": 700, fill: C.ink });
    bullets(g, 60, 205, [
      "exact to machine precision -",
      "no finite differences, no symbolic diff"
    ], C.sub, 14, 24);

    panel(g, 500, 110, 420, 165, "Why it works");
    bullets(g, 524, 170, [
      "G is analytic in its real parameters;",
      "shifting one pole imaginary exposes the",
      "derivative - plain descent on θ follows"
    ], C.sub, 14, 28);

    TX(g, 40, 305, "Algorithm 1 - the fitting loop", { "font-size": 15, "font-weight": 700, fill: C.ink });
    chip(g, 40, 318, 205, 52, "Step 1", "sample n points, query f");
    chip(g, 260, 318, 205, 52, "Step 2", "pick (m,n,p,q,r), init θ");
    chip(g, 480, 318, 205, 52, "Step 3", "build the G-function graph");
    chip(g, 700, 318, 220, 52, "Step 4", "complex-step gradients");
    chip(g, 150, 386, 205, 52, "Step 5", "gradient descent to convergence");
    chip(g, 370, 386, 205, 52, "Step 6", "check the expression class");
    chip(g, 590, 386, 220, 52, "Step 7", "project to nearest, done");
  });

  /* ---------- Scene 5: headline results ---------- */
  step("Fitted expressions recover Bessel targets symbolic regression cannot, and expose why XGBoost beats PREDICT in closed form.", "", function (g) {
    panel(g, 40, 110, 430, 300, "Recovering the Bessel target  J₀(10√x)");
    var base = 360, unit = 190;
    for (var v = 0; v <= 1; v += 0.5) {
      S("line", { x1: 80, y1: base - v * unit, x2: 440, y2: base - v * unit, stroke: C.line, "stroke-dasharray": "3,4" }, g);
      TX(g, 74, base - v * unit + 4, v.toFixed(1), { "font-size": 11, fill: C.dim, "text-anchor": "end" });
    }
    function bar(x, val, col, name) {
      var h = Math.max(0, val * unit);
      S("rect", { x: x, y: base - h, width: 76, height: h, rx: 3, fill: col }, g);
      TX(g, x + 38, 404, name, { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    }
    S("rect", { x: 100, y: base, width: 76, height: 10, rx: 3, fill: C.red }, g);
    arrow(g, 138, base + 14, 138, base + 30, C.red);
    TX(g, 152, base + 30, "-4.75", { "font-size": 13, fill: C.red });
    bar(225, 0.999, C.teal, "SM closed-form");
    TX(g, 263, base - 199, "0.999", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    bar(350, 0.116, C.red, "Sym. regression");
    TX(g, 388, base - 30, "0.116", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
    TX(g, 62, 385, "SM poly", { "font-size": 11, fill: C.sub });

    panel(g, 500, 110, 420, 148, "Breast cancer, 5-fold CV AUC");
    S("rect", { x: 560, y: 168, width: 90, height: 57, rx: 3, fill: C.blue }, g);
    S("rect", { x: 740, y: 173, width: 90, height: 52, rx: 3, fill: C.orange }, g);
    TX(g, 605, 160, "0.833", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    TX(g, 785, 165, "0.762", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    TX(g, 605, 244, "XGBoost", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
    TX(g, 785, 244, "PREDICT", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });

    S("rect", { x: 500, y: 278, width: 420, height: 132, rx: 12, fill: C.panel, stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 524, 310, "Explanation is algebra", { "font-size": 17, "font-weight": 700, fill: C.ink });
    bullets(g, 524, 340, [
      "Taylor 1st order  ->  feature importance",
      "Hessian off-diagonals  ->  interactions",
      "all analytic - no retraining, no sampling"
    ], C.sub, 14, 24);
  });

  /* ---------- mount ---------- */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    el.innerHTML = "";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;border-radius:12px" }, el);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    var headTx = TX(svg, 40, 54, "", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 14, fill: C.dim });
    var sceneG = S("g", {}, svg);

    var ctrl = document.createElement("div");
    ctrl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;";
    function btn(label, fn) {
      var b = document.createElement("button");
      b.textContent = label;
      b.style.cssText = "background:" + C.panel + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      b.addEventListener("click", fn);
      ctrl.appendChild(b);
      return b;
    }
    var playBtn = btn("Pause", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
    btn("Prev", function () { go(cur - 1); });
    btn("Next", function () { go(cur + 1); });
    var capTx = document.createElement("div");
    capTx.style.cssText = "color:" + C.sub + ";font-size:14px;margin-top:8px;line-height:1.5;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;margin-top:4px;";
    el.appendChild(ctrl); el.appendChild(capTx); el.appendChild(indTx);

    var cur = 0, playing = true, t0 = null, cleanup = null, urlStep = false;
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    function go(i) {
      cur = clamp(i, 0, STEPS.length - 1);
      t0 = null;
      var s = STEPS[cur];
      headTx.textContent = ["A model you can't read", "Fit an equation to the model", "One family, all of mathematics", "Exact gradients, descent to a formula", "The equation wins"][cur];
      subTx.textContent = "step " + (cur + 1) + " / " + STEPS.length;
      footerTx.textContent = "step " + (cur + 1) + " / " + STEPS.length + "  -  Symbolic Metamodels (Alaa, van der Schaar, NeurIPS 2019)";
      capTx.textContent = s.caption;
      indTx.textContent = "Scene " + (cur + 1) + " of " + STEPS.length;
      return s;
    }

    function render(ts) {
      while (sceneG.firstChild) sceneG.removeChild(sceneG.firstChild);
      cleanup = STEPS[cur].build(sceneG);
      var t;
      if (reduced || urlStep) t = 1;
      else if (t0 === null) t0 = ts;
      else t = clamp((ts - t0) / DUR, 0, 1);
      if (cleanup) cleanup(t);
      if (!reduced && !urlStep && t >= 1 && playing) {
        setTimeout(function () { if (playing && !urlStep) go(cur + 1); }, HOLD);
        playing = false; playBtn.textContent = "Play";
      }
      if (!reduced && !urlStep) requestAnimationFrame(render);
    }

    go(0);
    if (reduced) { render(0); } else { requestAnimationFrame(render); }

    var q = new URLSearchParams(location.search);
    var s0 = parseInt(q.get("step"), 10);
    if (!isNaN(s0)) { cur = clamp(s0 - 1, 0, STEPS.length - 1); urlStep = true; playing = false; go(cur); render(0); }
  }

  window.PaperAnim = { mount: mount };
})();