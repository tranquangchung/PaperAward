/* Neural Tangent Kernel (NeurIPS 2018) — animated explainer.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/ntk-neurips2018.js"></script>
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
  step("1. At initialization a wide net is a Gaussian process",
    "Draw the weights at random: the net's function becomes one sample of a GP; width controls the sampling noise",
    function (g) {
      var rnd = mulberry32(7), K = 5, i, j;
      var coefs = [];
      for (i = 0; i < 6; i++) {
        var cs = [];
        for (j = 1; j <= K; j++) cs.push([(rnd() * 2 - 1) / Math.pow(j, 1.4), rnd() * 6.28]);
        coefs.push(cs);
      }
      function val(c, x) {
        var v = 0;
        for (var k = 0; k < c.length; k++) v += c[k][0] * Math.sin(c[k][1] + k * 1.7 * x);
        return v;
      }
      function px(x) { return 90 + (x + 3.2) / 6.4 * 780; }
      function py(v) { return 265 - v * 150; }
      S("line", { x1: 90, y1: 265, x2: 870, y2: 265, stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 90, 292, "-3", { "font-size": 12, fill: C.dim });
      TX(g, 878, 296, "x", { "font-size": 13, fill: C.dim });
      TX(g, 862, 292, "3", { "font-size": 12, fill: C.dim });
      var paths = [], cols = [C.teal, C.blue, C.orange, C.sub];
      for (i = 0; i < 4; i++) {
        paths.push(S("path", { d: "", fill: "none", stroke: cols[i], "stroke-width": 1.6, opacity: 0.9 }, g));
      }
      TX(g, 620, 130, "four GP samples at initialization", { "font-size": 13, fill: C.sub });
      var dotsA = [], dotsB = [];
      for (i = 0; i < 26; i++) {
        var x = -3 + rnd() * 6, s = Math.floor(rnd() * 4);
        dotsA.push([x, val(coefs[s], x), (rnd() * 2 - 1)]);
        dotsB.push([x, val(coefs[s], x), (rnd() * 2 - 1)]);
        S("circle", { cx: 0, cy: 0, r: 3, fill: C.red, opacity: 0.75 }, g);
        S("circle", { cx: 0, cy: 0, r: 3, fill: C.teal, opacity: 0 }, g);
      }
      var da = g.querySelectorAll("circle");
      TX(g, 480, 420, "n = 50: outputs jump around the sample (red)   ·   n = 10000: they sit on it (teal)", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 452, "Theorem (Prop. 1): as width grows, the random function converges to a Gaussian process with kernel the NTK", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      return { update: function (t) {
        for (var p = 0; p < paths.length; p++) {
          var d = "", m = Math.floor(ease(clamp(t * 1.8 - p * 0.15, 0, 1)) * 80);
          for (var q = 0; q <= m; q++) {
            var x = -3.2 + q / 80 * 6.4;
            d += (q ? "L" : "M") + px(x).toFixed(1) + " " + py(val(coefs[p], x)).toFixed(1);
          }
          paths[p].setAttribute("d", d);
        }
        var tight = ease(clamp((t - 0.45) / 0.5, 0, 1));
        for (var r = 0; r < da.length; r += 2) {
          var dx = dotsA[r / 2][0], off = dotsA[r / 2][2] * 26 * (1 - tight * 0.0);
          da[r].setAttribute("cx", px(dx)); da[r].setAttribute("cy", py(dotsA[r / 2][1] + dotsA[r / 2][2] * 0.14));
          da[r + 1].setAttribute("cx", px(dx) + off * 0.4); da[r + 1].setAttribute("cy", py(dotsB[r / 2][1] + dotsB[r / 2][2] * 0.14 * (1 - tight)));
          da[r + 1].setAttribute("opacity", tight);
        }
      } };
    });

  step("2. The NTK: a Gram matrix of parameter gradients",
    "Θ(x, x') = sum over parameters p of dF(x)/dtheta_p * dF(x')/dtheta_p — the kernel of the gradient flow",
    function (g) {
      TX(g, 90, 130, "Θ(x, x') = Σ_p  ∂F(x)/∂θ_p · ∂F(x')/∂θ_p", { "font-size": 20, fill: C.teal, "font-family": "monospace" });
      TX(g, 90, 158, "gradient flow in function space:  ∂_t f_t = -Θ ∇_f C(f_t, y)", { "font-size": 14, fill: C.sub });
      var rnd = mulberry32(21), i, j;
      var gr = [];
      for (i = 0; i < 6; i++) {
        var v = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1];
        gr.push(v);
        TX(g, 120 + i * 52, 186, "x" + (i + 1), { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        S("line", { x1: 120 + i * 52, y1: 228, x2: 120 + i * 52, y2: 228 - v[0] * 26, stroke: C.blue, "stroke-width": 3 }, g);
      }
      TX(g, 120, 262, "gradient vectors g_i = ∂F(x_i)/∂θ (3 of the many params shown)", { "font-size": 12, fill: C.dim });
      var cells = [], x0 = 520, y0 = 190, cs = 34;
      for (i = 0; i < 6; i++) for (j = 0; j < 6; j++) {
        var dot = (gr[i][0] * gr[j][0] + gr[i][1] * gr[j][1] + gr[i][2] * gr[j][2]) / 3;
        cells.push([S("rect", { x: x0 + j * cs, y: y0 + i * cs, width: cs - 3, height: cs - 3, fill: C.teal, opacity: 0 }, g), dot, i + j]);
        TX(g, x0 + j * cs + 14, y0 + i * cs + 22, dot.toFixed(1), { "font-size": 10, fill: C.bg, "text-anchor": "middle", opacity: 0 });
      }
      var nums = g.querySelectorAll("text");
      TX(g, x0 + 100, y0 + 256, "Θ: symmetric, positive definite", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 250, 330, "one number per pair of inputs:", { "font-size": 14, fill: C.ink });
      TX(g, 250, 356, "how fast training at x drags x' along", { "font-size": 13, fill: C.sub });
      TX(g, 250, 392, "width n makes Θ converge to Θ∞ (Thm 1),", { "font-size": 13, fill: C.teal });
      TX(g, 250, 414, "so a wide net trains with one frozen kernel", { "font-size": 13, fill: C.teal });
      return { update: function (t) {
        for (var c = 0; c < cells.length; c++) {
          var w = ease(clamp(t * 1.6 - cells[c][2] * 0.09, 0, 1));
          cells[c][0].setAttribute("opacity", 0.12 + 0.75 * w * Math.abs(cells[c][1]));
        }
        for (var k = 0; k < nums.length; k++) {
          if (parseFloat(nums[k].getAttribute("y")) >= y0 && nums[k].getAttribute("font-size") === "10") {
            var row = Math.floor((parseFloat(nums[k].getAttribute("y")) - y0 - 22) / cs);
            var col = Math.floor((parseFloat(nums[k].getAttribute("x")) - x0 - 14) / cs);
            nums[k].setAttribute("opacity", ease(clamp(t * 1.6 - (row + col) * 0.09 - 0.25, 0, 1)));
          }
        }
      } };
    });

  step("3. Theorem 1: the kernel converges to a fixed limit",
    "Layer recursion Θ∞(L+1) = Θ∞(L)·Σ̇(L+1) + Σ(L+1); simulations at n = 500 vs n = 10000, t = 0 vs t = 200",
    function (g) {
      var rnd = mulberry32(5), i, j;
      function th(x) { return 0.06 + 0.33 * Math.exp(-(x * x) / (2 * 1.05 * 1.05)); }
      function px(x) { return 100 + (x + 3.2) / 6.4 * 760; }
      function py(v) { return 410 - v * 700; }
      S("line", { x1: 100, y1: 410, x2: 860, y2: 410, stroke: C.line, "stroke-width": 1.2 }, g);
      S("line", { x1: 100, y1: 410, x2: 100, y2: 110, stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 480, 438, "γ = x - x'", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, 120, "Θ", { "font-size": 15, fill: C.dim });
      var waves = [];
      for (i = 0; i < 5; i++) waves.push([rnd() * 6.28, 0.5 + rnd(), rnd() * 6.28]);
      function wig(x, s) {
        var v = 0;
        for (var k = 0; k < waves.length; k++) v += Math.sin(waves[k][1] * x + waves[k][2] + waves[k][0] * s);
        return v / 3;
      }
      var green = [], red = [];
      for (i = 0; i < 6; i++) green.push(S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 1.1, opacity: 0.55 }, g));
      for (i = 0; i < 6; i++) red.push(S("path", { d: "", fill: "none", stroke: C.red, "stroke-width": 1.1, opacity: 0.6 }, g));
      var lim = S("path", { d: "", fill: "none", stroke: C.blue, "stroke-width": 3, opacity: 0 }, g);
      var ld = "";
      for (i = 0; i <= 96; i++) { var x = -3.2 + i / 96 * 6.4; ld += (i ? "L" : "M") + px(x).toFixed(1) + " " + py(th(x)).toFixed(1); }
      lim.setAttribute("d", ld);
      var wtx = TX(g, 640, 150, "n = 500", { "font-size": 16, fill: C.teal, "font-family": "monospace" });
      TX(g, 640, 176, "red family width grows", { "font-size": 12, fill: C.dim });
      TX(g, 480, 470, "Green: n = 500 keeps fluctuating · red: n = 10000 collapses onto the blue limit Θ∞", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      return { update: function (t) {
        var w = Math.round(lerp(500, 10000, ease(t)));
        wtx.textContent = "n = " + w;
        var amp = 0.24 * (1 - ease(clamp((t - 0.3) / 0.7, 0, 1)) * 0.92);
        for (var p = 0; p < green.length; p++) {
          var d = "", s = p * 1.7;
          for (var q = 0; q <= 80; q++) {
            var x = -3.2 + q / 80 * 6.4;
            d += (q ? "L" : "M") + px(x).toFixed(1) + " " + py(th(x) * (1 + 0.5 * wig(x, s) * 0.45)).toFixed(1);
          }
          green[p].setAttribute("d", d);
        }
        for (var r = 0; r < red.length; r++) {
          var d2 = "", s2 = r * 2.3 + 1;
          for (var q2 = 0; q2 <= 80; q2++) {
            var x2 = -3.2 + q2 / 80 * 6.4;
            d2 += (q2 ? "L" : "M") + px(x2).toFixed(1) + " " + py(th(x2) * (1 + amp * wig(x2, s2))).toFixed(1);
          }
          red[r].setAttribute("d", d2);
        }
        lim.setAttribute("opacity", ease(clamp((t - 0.55) / 0.3, 0, 1)));
      } };
    });
  step("4. Theorem 2: during training the kernel stays frozen",
    "∂_t f_t = -Θ(f_t - y): at n = 10000 the kernel at t = 0 and t = 200 matches; at n = 500 it inflates",
    function (g) {
      var rnd = mulberry32(11), i;
      function th(x) { return 0.06 + 0.33 * Math.exp(-(x * x) / (2 * 1.05 * 1.05)); }
      function px(x) { return 100 + (x + 3.2) / 6.4 * 760; }
      function py(v) { return 400 - v * 560; }
      S("line", { x1: 100, y1: 400, x2: 860, y2: 400, stroke: C.line, "stroke-width": 1.2 }, g);
      S("line", { x1: 100, y1: 400, x2: 100, y2: 110, stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 480, 428, "γ = x - x'", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 62, 120, "Θ", { "font-size": 15, fill: C.dim });
      var ph = [];
      for (i = 0; i < 4; i++) ph.push([rnd() * 6.28, 0.6 + rnd() * 1.2, rnd() * 6.28]);
      function wig(x, s) {
        var v = 0;
        for (var k = 0; k < ph.length; k++) v += Math.sin(ph[k][1] * x + ph[k][2] + ph[k][0] * s);
        return v / 2;
      }
      var g0 = [], g1 = [], r0 = [], r1 = [];
      for (i = 0; i < 4; i++) g0.push(S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 1.1, opacity: 0.5 }, g));
      for (i = 0; i < 4; i++) g1.push(S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 1.6, opacity: 0 }, g));
      for (i = 0; i < 4; i++) r0.push(S("path", { d: "", fill: "none", stroke: C.red, "stroke-width": 1.1, opacity: 0.5 }, g));
      for (i = 0; i < 4; i++) r1.push(S("path", { d: "", fill: "none", stroke: C.red, "stroke-width": 1.6, opacity: 0 }, g));
      function mk(arr, s, mult) {
        for (var p = 0; p < arr.length; p++) {
          var d = "";
          for (var q = 0; q <= 70; q++) {
            var x = -3.2 + q / 70 * 6.4;
            d += (q ? "L" : "M") + px(x).toFixed(1) + " " + py(th(x) * mult * (1 + 0.16 * wig(x, s + p * 1.9))).toFixed(1);
          }
          arr[p].setAttribute("d", d);
        }
      }
      mk(g0, 0, 1); mk(r0, 5, 1);
      var ttx = TX(g, 660, 150, "t = 0 steps", { "font-size": 16, fill: C.ink, "font-family": "monospace" });
      TX(g, 140, 150, "n = 10000 (teal)", { "font-size": 13, fill: C.teal });
      TX(g, 140, 172, "t = 0 and t = 200 overlap:", { "font-size": 12, fill: C.dim });
      TX(g, 140, 190, "kernel frozen (Thm 2)", { "font-size": 12, fill: C.dim });
      TX(g, 140, 220, "n = 500 (red): curves drift", { "font-size": 13, fill: C.red });
      TX(g, 140, 240, "apart - the kernel inflates", { "font-size": 12, fill: C.dim });
      TX(g, 480, 470, "Frozen Θ  =>  training is kernel regression:  f_t = f* + e^{-tΘ}(f_0 - f*)", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      return { update: function (t) {
        var steps = Math.round(lerp(0, 200, ease(t)));
        ttx.textContent = "t = " + steps + " steps";
        var infl = ease(t) * 0.14;
        mk(g1, 0.7, 1 + infl * 0.15); mk(r1, 5.7, 1 + infl);
        for (var a = 0; a < 4; a++) { g1[a].setAttribute("opacity", 0.9); r1[a].setAttribute("opacity", 0.9); }
      } };
    });

  step("5. Error decays one principal component at a time",
    "MNIST NTK (N = 512, n = 10000): λ1 = 0.0457, λ2 = 0.00108, λ3 = 0.00078; each dies as e^{-λ t}",
    function (g) {
      var lam = [0.0457, 0.00108, 0.00078], cols = [C.teal, C.blue, C.orange];
      function px(t) { return 110 + t / 1500 * 740; }
      function py(v) { return 400 - v * 280; }
      S("line", { x1: 110, y1: 400, x2: 850, y2: 400, stroke: C.line, "stroke-width": 1.2 }, g);
      S("line", { x1: 110, y1: 400, x2: 110, y2: 100, stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 480, 428, "training time t (steps)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 66, 110, "amp", { "font-size": 13, fill: C.dim });
      for (var q = 0; q <= 5; q++) TX(g, 104, py(q / 5) + 4, (q / 5).toFixed(1), { "font-size": 10, fill: C.dim, "text-anchor": "end" });
      var paths = [];
      for (var k = 0; k < 3; k++) paths.push(S("path", { d: "", fill: "none", stroke: cols[k], "stroke-width": 2.2 }, g));
      var vl = S("line", { x1: 110, y1: 100, x2: 110, y2: 400, stroke: C.sub, "stroke-width": 1.2, opacity: 0.7 }, g);
      var vals = [TX(g, 620, 150, "", { "font-size": 14, fill: C.teal, "font-family": "monospace" }),
                  TX(g, 620, 174, "", { "font-size": 14, fill: C.blue, "font-family": "monospace" }),
                  TX(g, 620, 198, "", { "font-size": 14, fill: C.orange, "font-family": "monospace" })];
      TX(g, 620, 130, "e^{-λ t} at the cursor:", { "font-size": 12, fill: C.dim });
      TX(g, 480, 470, "Direction 1 (high curvature) vanishes first; slow λ2, λ3 directions carry the digits' shape", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      return { update: function (t) {
        var T = ease(t) * 1500;
        vl.setAttribute("x1", px(T)); vl.setAttribute("x2", px(T));
        for (var k = 0; k < 3; k++) {
          var d = "";
          var m = Math.max(1, Math.floor(T / 1500 * 120));
          for (var q = 0; q <= m; q++) {
            var tt = q / 120 * 1500;
            d += (q ? "L" : "M") + px(tt).toFixed(1) + " " + py(Math.exp(-lam[k] * tt)).toFixed(1);
          }
          paths[k].setAttribute("d", d);
          vals[k].textContent = "λ" + (k + 1) + " = " + lam[k] + "  ->  " + Math.exp(-lam[k] * T).toFixed(3);
        }
      } };
    });

  step("6. Headline: wider nets travel in a straighter line",
    "MNIST to f* = f_θ(0) + 0.5 f(2); widths 100/1000/10000; theory: g_t = 0.5 e^{-λ2 t}, h_t = 0",
    function (g) {
      function px(u) { return 90 + u * 300; }
      function py(v) { return 400 - v * 260; }
      S("line", { x1: 90, y1: 400, x2: 410, y2: 400, stroke: C.line, "stroke-width": 1.2 }, g);
      S("line", { x1: 90, y1: 400, x2: 90, y2: 120, stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 250, 428, "2nd principal component", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 60, 130, "3rd", { "font-size": 12, fill: C.dim });
      var tgt = [0.9, 0.85], st = [0.05, 0.1];
      S("circle", { cx: px(tgt[0]), cy: py(tgt[1]), r: 6, fill: C.ink }, g);
      TX(g, px(tgt[0]) + 12, py(tgt[1]) - 8, "f*", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var rnd = mulberry32(31), wob = [[], [], []];
      for (var w = 0; w < 3; w++) for (var s = 0; s < 40; s++) wob[w].push([(rnd() * 2 - 1), (rnd() * 2 - 1)]);
      var tr = [];
      var amp = [0.30, 0.10, 0.02], tcol = [C.red, C.orange, C.teal];
      for (var k = 0; k < 3; k++) tr.push(S("path", { d: "", fill: "none", stroke: tcol[k], "stroke-width": k === 2 ? 2.6 : 1.8, opacity: 0.9 }, g));
      TX(g, 470, 150, "n = 100", { "font-size": 14, fill: C.red, "font-family": "monospace" });
      TX(g, 470, 174, "n = 1000", { "font-size": 14, fill: C.orange, "font-family": "monospace" });
      TX(g, 470, 198, "n = 10000", { "font-size": 14, fill: C.teal, "font-family": "monospace" });
      TX(g, 470, 232, "wider  ->  less deviation h_t", { "font-size": 13, fill: C.sub });
      TX(g, 470, 256, "from the straight line", { "font-size": 13, fill: C.sub });
      var gb = [];
      for (var b = 0; b < 3; b++) gb.push(S("rect", { x: 480, y: 290 + b * 34, width: 0, height: 20, rx: 4, fill: tcol[b] }, g));
      TX(g, 480, 276, "‖h_t‖ deviation (smaller = better)", { "font-size": 12, fill: C.dim });
      TX(g, 480, 402, "measured ‖g_t‖ follows 0.5 e^{-λ2 t}", { "font-size": 13, fill: C.teal });
      TX(g, 480, 470, "Infinite width: training IS kernel regression — frozen Θ∞, exponential convergence along its components", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      return { update: function (t) {
        var pr = ease(t);
        for (var k = 0; k < 3; k++) {
          var d = "", m = Math.max(1, Math.floor(pr * 39));
          for (var q = 0; q <= m; q++) {
            var u = q / 39;
            var x = lerp(st[0], tgt[0], u) + wob[k][q][0] * amp[k] * Math.sin(u * 3.14) * 0.5;
            var y = lerp(st[1], tgt[1], u) + wob[k][q][1] * amp[k] * Math.sin(u * 3.14) * 0.5;
            d += (q ? "L" : "M") + px(x).toFixed(1) + " " + py(y).toFixed(1);
          }
          tr[k].setAttribute("d", d);
        }
        var dev = [0.9, 0.32, 0.06];
        for (var b2 = 0; b2 < 3; b2++) gb[b2].setAttribute("width", Math.max(2, dev[b2] * 260 * ease(clamp(t * 1.4 - b2 * 0.15, 0, 1))));
      } };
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
TX(svg, 40, 54, "The Neural Tangent Kernel of Wide Networks", { "font-size": 33, fill: C.ink });
    TX(svg, 40, 84, "Jacot, Gabriel, Hongler · NeurIPS 2018 · at infinite width, training becomes kernel regression with a frozen kernel", { "font-size": 16, fill: C.sub });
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
