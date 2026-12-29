/* PaperAward animation — Maxout Networks (ICML 2013), id: maxout-icml2013
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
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

  /* Scene 1 — the maxout unit: max of affine candidates builds the activation */
  step("A maxout unit outputs the max of its affine candidates — the activation function is whatever the winning pieces trace.",
    "§3, Figure 1: max(x, 0) gives the rectifier; max(x, −x) gives the absolute value; more pieces hug a quadratic.",
    function (g) {
      TX(g, 40, 130, "One unit, learned activation: the max of affine pieces", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 40, 158, "The pieces are learned, so the activation function itself is learned — no fixed formula required.", { "font-size": 15, fill: C.dim });
      function panel(x0, title, cand1, cand2, dashed2, envf) {
        var pg = S("g", {}, g);
        TX(pg, x0 + 30, 200, title, { "font-size": 17, "font-weight": 700, fill: C.sub });
        var yb = 390, sc = 46;
        function X(v) { return x0 + 180 + v * sc; }
        function Y(v) { return yb - v * sc; }
        S("line", { x1: x0 + 60, y1: yb, x2: x0 + 300, y2: yb, stroke: C.line, "stroke-width": 1.5 }, pg);
        S("line", { x1: X(0), y1: Y(-2), x2: X(0), y2: Y(2), stroke: C.line, "stroke-width": 1.5 }, pg);
        S("line", { x1: X(-2), y1: Y(cand1(-2)), x2: X(2), y2: Y(cand1(2)), stroke: C.blue, "stroke-width": 2.5, opacity: 0.9 }, pg);
        var l2 = S("line", { x1: X(-2), y1: Y(cand2(-2)), x2: X(2), y2: Y(cand2(2)), stroke: dashed2 ? C.dim : C.red, "stroke-width": 2.5, opacity: 0.9 }, pg);
        if (dashed2) l2.setAttribute("stroke-dasharray", "6 5");
        var env = poly([], C.teal, 4.5, pg);
        var dot = S("circle", { cx: X(-2), cy: Y(envf(-2)), r: 6, fill: C.teal }, pg);
        var win = TX(pg, x0 + 30, 240, "", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
        return {
          draw: function (t) {
            var xw = -2 + 4 * ease(t), pts = [];
            for (var v = -2; v <= xw + 1e-9; v += 0.1) pts.push([X(v), Y(envf(v))]);
            pts.push([X(xw), Y(envf(xw))]);
            env.setAttribute("points", pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "));
            dot.setAttribute("cx", X(xw)); dot.setAttribute("cy", Y(envf(xw)));
            win.textContent = envf === Math.abs ? (xw < 0 ? "winner: z₂ = −x" : "winner: z₁ = x") : (xw < 0 ? "winner: z₂ = 0" : "winner: z₁ = x");
            win.setAttribute("opacity", t > 0.1 ? 1 : 0);
          }
        };
      }
      var pA = panel(60, "max(x, 0) — rectifier", function (v) { return v; }, function () { return 0; }, true, function (v) { return Math.max(v, 0); });
      var pB = panel(520, "max(x, −x) — absolute value", function (v) { return v; }, function (v) { return -v; }, false, Math.abs);
      return {
        update: function (t) {
          pA.draw(clamp(t / 0.55, 0, 1));
          pB.draw(clamp((t - 0.35) / 0.55, 0, 1));
        }
      };
    });

  /* Scene 2 — inside the unit: mask → k candidates → max → winner-only gradient */
  step("Training: the dropout mask hits the inputs before the weights — never inside the max — so every unit still emits one piece.",
    "§3: mask applied immediately prior to the weight multiplication; gradient flows only through the winner.",
    function (g) {
      TX(g, 40, 126, "Anatomy of one maxout unit (k = 5)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var boxes = [];
      function box(x, w, h, y, col, label) {
        var r = S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#131c26", stroke: col || C.line, "stroke-width": 1.5 }, g);
        if (label) TX(g, x + 10, y + 24, label, { "font-size": 14, "font-weight": 700, fill: col || C.sub });
        boxes.push(r);
        return r;
      }
      box(50, 130, 120, 170, C.blue, "input x");
      var cells = [];
      for (var i = 0; i < 6; i++) cells.push(S("rect", { x: 66 + i * 18, y: 210, width: 14, height: 26, rx: 3, fill: C.blue, opacity: 0.8 }, g));
      TX(g, 66, 258, "mask μ zeroes inputs", { "font-size": 12, fill: C.dim });
      box(220, 250, 210, 150, C.purple, "affine candidates z_ij");
      var base = [62, 96, 118, 48, 82], bars = [], maskCells = [];
      for (var b = 0; b < 5; b++) {
        maskCells.push(S("rect", { x: 238 + b * 46, y: 182, width: 34, height: 12, rx: 3, fill: C.teal, opacity: 0 }, g));
        bars.push(S("rect", { x: 238 + b * 46, y: 350 - base[b], width: 34, height: base[b], rx: 3, fill: C.purple, opacity: 0.85 }, g));
      }
      var zlab = TX(g, 238, 386, "", { "font-size": 12, fill: C.dim });
      box(510, 150, 130, 190, C.orange, "max over j");
      box(700, 210, 120, 190, C.teal, "output h_i");
      var hval = TX(g, 716, 268, "", { "font-size": 26, "font-weight": 800, fill: C.ink, opacity: 0 });
      arrow(g, 184, 230, 216, 230, C.sub);
      arrow(g, 474, 250, 506, 250, C.sub);
      arrow(g, 664, 250, 696, 250, C.sub);
      var grad = arrow(g, 470, 300, 372, 300, C.teal);
      grad.setAttribute("opacity", 0);
      var gnote = TX(g, 238, 412, "gradient: winner piece only — never a constant 0", { "font-size": 15, fill: C.teal, opacity: 0 });
      var note2 = TX(g, 50, 444, "Unlike max(0, z), the winning piece is always a function of the parameters, so gradient always flows.", { "font-size": 15, fill: C.dim, opacity: 0 });
      var dropIdx = [1, 4];
      return {
        update: function (t) {
          var m = ease(clamp(t / 0.3, 0, 1));
          for (var i = 0; i < 6; i++) cells[i].setAttribute("opacity", (i === 2 || i === 5) ? 0.25 + 0.75 * (1 - m) : 0.8);
          var live = [], winI = 0;
          for (var b = 0; b < 5; b++) {
            var isD = dropIdx.indexOf(b) >= 0;
            var h = base[b] * (isD ? 1 - 0.75 * m : 1);
            bars[b].setAttribute("height", Math.max(6, h));
            bars[b].setAttribute("y", 350 - Math.max(6, h));
            bars[b].setAttribute("fill", isD ? C.dim : C.purple);
            maskCells[b].setAttribute("opacity", isD ? m : 0);
            if (!isD) live.push([h, b]);
          }
          live.sort(function (a, c) { return c[0] - a[0]; });
          winI = live[0][1];
          bars[winI].setAttribute("stroke", C.teal);
          bars[winI].setAttribute("stroke-width", 2.5);
          zlab.textContent = "after mask: pieces " + live.map(function (p) { return p[1] + 1; }).join(", ");
          var e = ease(clamp((t - 0.45) / 0.3, 0, 1));
          hval.textContent = "h = " + (live[0][0] / 48).toFixed(2);
          hval.setAttribute("opacity", e);
          grad.setAttribute("opacity", t > 0.75 ? 1 : 0);
          gnote.setAttribute("opacity", t > 0.8 ? 1 : 0);
          note2.setAttribute("opacity", t > 0.88 ? 1 : 0);
        }
      };
    });

  /* Scene 3 — universal approximation with two hidden units */
  step("Two maxout units, subtracted with final weights +1 and −1, express any continuous piecewise-linear function.",
    "§4, Figure 3: Prop 4.1 (any PWL = difference of two convex PWL) + Stone-Weierstrass ⇒ two hidden units suffice.",
    function (g) {
      TX(g, 40, 126, "g = h₁ − h₂: any PWL function is a difference of two convex ones", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var x0 = 90, yb = 400, sc = 44;
      S("line", { x1: x0 - 20, y1: yb, x2: 560, y2: yb, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0 + 190, y1: 160, x2: x0 + 190, y2: yb + 14, stroke: C.line, "stroke-width": 1.5 }, g);
      function X(xv) { return x0 + 190 + xv * sc; }
      function Y(yv) { return yb - yv * sc; }
      TX(g, 566, yb + 24, "v", { "font-size": 14, fill: C.dim });
      var h1 = function (v) { return Math.abs(v); };
      var h2 = function (v) { return Math.abs(v + 1); };
      var gg = function (v) { return Math.abs(v) - Math.abs(v + 1); };
      function curve(f, col, w) {
        var pts = [];
        for (var v = -2.5; v <= 2.501; v += 0.25) pts.push([X(v), Y(clamp(f(v), -1.6, 3.6))]);
        return poly(pts, col, w, g);
      }
      var c1 = curve(h1, C.blue, 3), c2 = curve(h2, C.red, 3), cg = curve(gg, C.orange, 4);
      var full1 = c1.getAttribute("points"), full2 = c2.getAttribute("points"), fullg = cg.getAttribute("points");
      function clip(str, frac) {
        var ps = str.split(" "), n = Math.max(2, Math.floor(ps.length * frac));
        return ps.slice(0, n).join(" ");
      }
      var l1 = TX(g, 620, 190, "h₁ = max(v, −v)  convex", { "font-size": 15, fill: C.blue, opacity: 0 });
      var l2 = TX(g, 620, 214, "h₂ = max(v+1, −v−1)  convex", { "font-size": 15, fill: C.red, opacity: 0 });
      var lg = TX(g, 620, 244, "g = h₁ − h₂  (W₁ = +1, W₂ = −1)", { "font-size": 15, "font-weight": 700, fill: C.orange, opacity: 0 });
      var note = TX(g, 60, 478, "With k affine pieces per unit this is exact for any continuous function on a compact domain — two hidden units only.", { "font-size": 15, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          c1.setAttribute("points", clip(full1, clamp(t / 0.3, 0, 1)));
          c2.setAttribute("points", clip(full2, clamp((t - 0.2) / 0.3, 0, 1)));
          cg.setAttribute("points", clip(fullg, clamp((t - 0.45) / 0.35, 0, 1)));
          l1.setAttribute("opacity", t > 0.25 ? 1 : 0);
          l2.setAttribute("opacity", t > 0.45 ? 1 : 0);
          lg.setAttribute("opacity", t > 0.75 ? 1 : 0);
          note.setAttribute("opacity", t > 0.85 ? 1 : 0);
        }
      };
    });

  /* Scene 4 — dropout at test time = one net with weights W/2 */
  step("Dropout at test time costs nothing: one network with every weight divided by 2 matches the geometric mean of all sub-models.",
    "§2, §7: W/2 is exact for a single-layer softmax; the KL gap to true sampling shrinks with more samples (Figs 7–8).",
    function (g) {
      TX(g, 40, 128, "Why dropout training works: model averaging you get for free", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 50, y: 152, width: 390, height: 112, rx: 10, fill: "#131c26", stroke: C.purple, "stroke-width": 1.5 }, g);
      TX(g, 66, 182, "Training", { "font-size": 16, "font-weight": 700, fill: C.purple });
      TX(g, 66, 210, "sample masks μ; each mask defines a sub-model", { "font-size": 15, fill: C.sub });
      TX(g, 66, 234, "softmax(vᵀW + b)  —  2^d of them in total", { "font-size": 15, fill: C.sub });
      arrow(g, 448, 208, 512, 208, C.sub);
      S("rect", { x: 520, y: 152, width: 390, height: 112, rx: 10, fill: "#131c26", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 536, 182, "Test time — no sampling", { "font-size": 16, "font-weight": 700, fill: C.teal });
      TX(g, 536, 210, "softmax(vᵀ W/2 + b)", { "font-size": 17, "font-weight": 800, fill: C.ink });
      TX(g, 536, 236, "exact for one softmax layer; ≈ mean of sub-models", { "font-size": 14, fill: C.sub });
      var yb = 452, xL = 90, xR = 890;
      S("line", { x1: xL, y1: yb, x2: xR, y2: yb, stroke: C.line, "stroke-width": 1.5 }, g);
      var ticks = ["10⁰", "10¹", "10²", "10³"];
      for (var i = 0; i < 4; i++) {
        var tx = xL + 30 + i * 240;
        S("line", { x1: tx, y1: yb, x2: tx, y2: yb + 6, stroke: C.dim, "stroke-width": 1.5 }, g);
        TX(g, tx - 12, yb + 26, ticks[i], { "font-size": 13, fill: C.dim });
      }
      TX(g, xL + 250, 300, "test error vs # samples (schematic shape, Figs 7–8)", { "font-size": 14, fill: C.dim });
      function smooth(x) { return 340 + 90 * (1 - Math.exp(-(x - 120) / 260)); }
      var noises = [
        function (x) { return 20 * Math.sin(x / 23); },
        function (x) { return 15 * Math.sin(x / 17 + 2); },
        function (x) { return 24 * Math.sin(x / 31 + 4); },
        function (x) { return 12 * Math.sin(x / 13 + 1); }
      ];
      var noisy = [];
      for (var n = 0; n < 4; n++) {
        var pts = [];
        for (var x = 120; x <= 860; x += 8) pts.push([x, smooth(x) + 6]);
        noisy.push(poly(pts, C.purple, 2, g));
        noisy[n].setAttribute("stroke-dasharray", "5 4");
        noisy[n].setAttribute("opacity", 0.8);
      }
      var tpts = [];
      for (var x2 = 120; x2 <= 860; x2 += 8) tpts.push([x2, smooth(x2) + 6]);
      poly(tpts, C.teal, 4, g);
      var leg = TX(g, 560, 316, "— — sub-model predictions      — W/2 network", { "font-size": 14, fill: C.sub });
      return {
        update: function (t) {
          var m = ease(t);
          for (var n = 0; n < 4; n++) {
            var pts = [];
            for (var x = 120; x <= 860; x += 8) pts.push([x, smooth(x) + noises[n](x) * (0.22 + 0.78 * (1 - m)) + 6]);
            noisy[n].setAttribute("points", pts.map(function (p) { return p[0] + "," + p[1]; }).join(" "));
          }
          leg.setAttribute("opacity", t > 0.5 ? 1 : 0.35);
        }
      };
    });

  /* Scene 5 — why the missing 0 matters: saturation, sign switches, dead filters */
  step("Without a constant 0 in the max, pooled rectifiers saturate and die under dropout; maxout units always pass gradient.",
    "§8.2: dropout saturation → 60% (SGD < 5%); unused filters 17.6% / 39.2% vs maxout all-but-2-of-2400.",
    function (g) {
      TX(g, 40, 128, "The constant 0: harmless for SGD, fatal for dropout", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* Panel A — saturation */
      TX(g, 60, 170, "Fraction of units stuck at the constant 0", { "font-size": 16, "font-weight": 700, fill: C.sub });
      var ybA = 400, scA = 277; /* 0.65 -> 180px */
      S("line", { x1: 90, y1: ybA, x2: 440, y2: ybA, stroke: C.line, "stroke-width": 1.5 }, g);
      var yticks = [[0, "0%"], [0.3, "30%"], [0.6, "60%"]];
      for (var i = 0; i < 3; i++) {
        var yy = ybA - yticks[i][0] * scA;
        S("line", { x1: 84, y1: yy, x2: 90, y2: yy, stroke: C.dim, "stroke-width": 1.5 }, g);
        TX(g, 44, yy + 5, yticks[i][1], { "font-size": 13, fill: C.dim });
      }
      var sgdPts = [], drPts = [];
      for (var e = 0; e <= 100; e += 2) {
        var px = 90 + e * 3.5;
        sgdPts.push([px, ybA - 0.05 * scA]);
        drPts.push([px, ybA - (0.04 + 0.56 * Math.pow(e / 100, 1.6)) * scA]);
      }
      var sgd = poly(sgdPts, C.dim, 2.5, g);
      sgd.setAttribute("stroke-dasharray", "7 5");
      var dr = poly([], C.red, 3.5, g);
      var drLab = TX(g, 250, 226, "with dropout → 60%", { "font-size": 15, "font-weight": 700, fill: C.red, opacity: 0 });
      var sgdLab = TX(g, 250, 372, "plain SGD < 5%", { "font-size": 14, fill: C.dim, opacity: 0 });
      /* Panel B — sign switches (MNIST MLP, Fig 10, schematic waves) */
      TX(g, 510, 170, "Sign switches per epoch — MNIST MLP", { "font-size": 16, "font-weight": 700, fill: C.sub });
      var ybB = 400, scB = 600; /* value * 600 px */
      S("line", { x1: 540, y1: ybB, x2: 900, y2: ybB, stroke: C.line, "stroke-width": 1.5 }, g);
      var ytb = [[0.05, "0.05"], [0.15, "0.15"], [0.25, "0.25"]];
      for (var j = 0; j < 3; j++) {
        var y2 = ybB - ytb[j][0] * scB;
        S("line", { x1: 534, y1: y2, x2: 540, y2: y2, stroke: C.dim, "stroke-width": 1.5 }, g);
        TX(g, 496, y2 + 5, ytb[j][1], { "font-size": 13, fill: C.dim });
      }
      var et = [20, 50, 100];
      for (var k = 0; k < 3; k++) TX(g, 540 + (et[k] - 1) * 3.6 - 8, 420, String(et[k]), { "font-size": 13, fill: C.dim });
      TX(g, 690, 440, "epoch", { "font-size": 13, fill: C.dim });
      function wave(f, col) {
        var pts = [];
        for (var e2 = 1; e2 <= 100; e2 += 2) pts.push([540 + (e2 - 1) * 3.6, ybB - f(e2) * scB]);
        return poly(pts, col, 2.5, g);
      }
      wave(function (e) { return 0.12 + 0.025 * Math.sin(e / 9); }, C.blue);
      wave(function (e) { return 0.145 + 0.025 * Math.sin(e / 9 + 2); }, C.purple);
      wave(function (e) { return 0.13 + 0.015 * Math.sin(e / 11 + 1); }, C.red);
      var dead = wave(function (e) { return 0.10 - 0.05 * e / 100 + 0.01 * Math.sin(e / 7); }, "#5eead4");
      TX(g, 620, 196, "maxout: pos→neg / neg→pos balanced", { "font-size": 13, fill: C.blue });
      TX(g, 620, 216, "rect w/ 0: pos→zero stays high", { "font-size": 13, fill: C.red });
      TX(g, 620, 236, "rect w/ 0: zero→pos dies out", { "font-size": 13, fill: "#5eead4" });
      /* Bottom chip — dead filters */
      S("rect", { x: 60, y: 452, width: 840, height: 36, rx: 9, fill: "#131c26", stroke: C.line, "stroke-width": 1 }, g);
      var chip = TX(g, 80, 476, "Filters left unused:  17.6% and 39.2% (pooled rectifier, 0 in max)   vs   maxout: all but 2 of 2400", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          var e = ease(t);
          var pts = [];
          var lim = Math.floor(50 * e);
          for (var q = 0; q <= lim * 2; q += 2) pts.push([90 + q * 3.5, ybA - (0.04 + 0.56 * Math.pow(q / 100, 1.6)) * scA]);
          dr.setAttribute("points", pts.length > 1 ? pts.map(function (p) { return p[0] + "," + p[1]; }).join(" ") : "0,0");
          drLab.setAttribute("opacity", t > 0.7 ? 1 : 0);
          sgdLab.setAttribute("opacity", t > 0.25 ? 1 : 0);
          dead.setAttribute("opacity", 0.4 + 0.6 * e);
          chip.setAttribute("opacity", t > 0.6 ? 1 : 0);
        }
      };
    });

  /* Scene 6 — headline: state of the art on four benchmarks */
  step("Convolutional maxout + dropout set the state of the art on all four benchmarks — and optimize deeper, with every filter alive.",
    "Tables 1–5 + §8: 0.45% MNIST · 11.68% CIFAR-10 · 38.57% CIFAR-100 · 2.47% SVHN.",
    function (g) {
      TX(g, 40, 128, "Test error % (lower is better) — prior best vs convolutional maxout + dropout", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 500, y: 146, width: 420, height: 34, rx: 9, fill: "#131c26", stroke: C.teal, "stroke-width": 1.2 }, g);
      TX(g, 514, 169, "perm-MNIST 0.94% — best w/o unsupervised pretraining", { "font-size": 12, "font-weight": 700, fill: C.teal });
      S("rect", { x: 60, y: 158, width: 16, height: 16, rx: 3, fill: "#3d4a58" }, g);
      TX(g, 84, 171, "prior best", { "font-size": 14, fill: C.sub });
      S("rect", { x: 190, y: 158, width: 16, height: 16, rx: 3, fill: C.teal }, g);
      TX(g, 214, 171, "conv. maxout + dropout", { "font-size": 14, fill: C.teal });
      var groups = [
        { cx: 170, name: "MNIST", prior: 0.47, mo: 0.45, pl: "stoch. pooling", ml: "conv. maxout" },
        { cx: 380, name: "CIFAR-10", prior: 14.98, mo: 11.68, pl: "CNN+Spearmint", ml: "conv. maxout" },
        { cx: 590, name: "CIFAR-100", prior: 42.51, mo: 38.57, pl: "stoch. pooling", ml: "conv. maxout" },
        { cx: 800, name: "SVHN", prior: 2.68, mo: 2.47, pl: "rect+augmented", ml: "conv. maxout" }
      ];
      var yb = 388, bars = [];
      S("line", { x1: 60, y1: yb, x2: 900, y2: yb, stroke: C.line, "stroke-width": 1.5 }, g);
      for (var i = 0; i < groups.length; i++) {
        var gr = groups[i], vmax = Math.max(gr.prior, gr.mo);
        var hp = 150 * gr.prior / vmax, hm = 150 * gr.mo / vmax;
        var bp = S("rect", { x: gr.cx - 58, y: yb, width: 50, height: 0, rx: 4, fill: "#3d4a58" }, g);
        var bm = S("rect", { x: gr.cx + 4, y: yb, width: 50, height: 0, rx: 4, fill: C.teal }, g);
        var vp = TX(g, gr.cx - 58, yb - 8, gr.prior + "%", { "font-size": 15, "font-weight": 700, fill: C.sub, opacity: 0 });
        var vm = TX(g, gr.cx + 4, yb - 8, gr.mo + "%", { "font-size": 16, "font-weight": 800, fill: C.teal, opacity: 0 });
        TX(g, gr.cx - 40, yb + 26, gr.name, { "font-size": 16, "font-weight": 700, fill: C.ink });
        bars.push([bp, bm, vp, vm, hp, hm]);
      }
      S("rect", { x: 60, y: 450, width: 420, height: 36, rx: 9, fill: "#131c26", stroke: C.line, "stroke-width": 1 }, g);
      var c1 = TX(g, 76, 474, "SVHN small model, train error:  7.3% stuck → 5.1%", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 });
      S("rect", { x: 500, y: 450, width: 400, height: 36, rx: 9, fill: "#131c26", stroke: C.line, "stroke-width": 1 }, g);
      var c2 = TX(g, 516, 474, "Conv. filters: all but 2 of 2400 stay in use", { "font-size": 14, "font-weight": 700, fill: C.ink, opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i], e = ease(clamp((t - i * 0.13) / 0.4, 0, 1));
            b[0].setAttribute("height", b[4] * e); b[0].setAttribute("y", yb - b[4] * e);
            b[1].setAttribute("height", b[5] * e); b[1].setAttribute("y", yb - b[5] * e);
            b[2].setAttribute("opacity", e > 0.9 ? 1 : 0);
            b[2].setAttribute("y", yb - b[4] * e - 8);
            b[3].setAttribute("opacity", e > 0.9 ? 1 : 0);
            b[3].setAttribute("y", yb - b[5] * e - 8);
          }
          c1.setAttribute("opacity", t > 0.7 ? 1 : 0);
          c2.setAttribute("opacity", t > 0.8 ? 1 : 0);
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
    TX(svg, 40, 54, "Maxout Networks", { "font-size": 31, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Max of k affine maps = a learned piecewise-linear activation that pairs perfectly with dropout.", { "font-size": 17, fill: C.sub });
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