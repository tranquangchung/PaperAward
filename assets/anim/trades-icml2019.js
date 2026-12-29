/* trades-icml2019 — animated explainer for Zhang, Yu, Jiao, Xing, El Ghaoui & Jordan,
 * ICML 2019, "Theoretically Principled Trade-off between Robustness and Accuracy"
 * (arXiv 1901.08573). Scenes: 1 the boundary-error identity; 2 the lambda trade-off;
 * 3 TRADES loss vs adversarial training; 4 the training step;
 * 5 white-box results (Table 5); 6 headline — NeurIPS 2018 AVC win.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc", gold: "#eab308"
  };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function arrow(g, x1, y1, x2, y2, col) {
    var grp = S("g", { opacity: 0 }, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a - 0.5)) + " " + (y2 - 8 * Math.sin(a - 0.5)) +
         " L" + (x2 - 8 * Math.cos(a + 0.5)) + " " + (y2 - 8 * Math.sin(a + 0.5)) + " Z",
      fill: col || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, lines, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
    var out = [];
    lines.forEach(function (ln, i) {
      out.push(TX(g, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20 + 5, ln,
        { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
    });
    return out;
  }
  function curve(g, pts, col, wdt) {
    var d = "M" + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L");
    return S("path", { d: d, fill: "none", stroke: col, "stroke-width": wdt || 3, "stroke-linecap": "round" }, g);
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- scene 1: robust error = natural error + boundary error ---- */
  step("Robust error splits exactly: already-wrong points plus correct points that sit too close to the boundary",
    "Eqn (1): R_rob = R_nat + R_bdy — adversarial examples live in the second term.",
    function (g) {
      /* panel A: natural training, wiggly boundary */
      var gA = S("g", { opacity: 0 }, g);
      TX(gA, 240, 128, "Natural training", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" });
      S("line", { x1: 70, y1: 420, x2: 440, y2: 420, stroke: C.line, "stroke-width": 2 }, gA);
      var wav = [];
      for (var x = 70; x <= 440; x += 8) {
        wav.push([x, 300 + 42 * Math.sin((x - 70) / 46) + 14 * Math.sin((x - 70) / 17)]);
      }
      curve(gA, wav, C.purple, 3);
      TX(gA, 440, 410, "decision boundary", { fill: C.purple, "font-size": 12, "text-anchor": "end" });
      /* dots: teal left, red right, one teal far right near the wiggle */
      var dots = [[110, 220], [150, 350], [120, 300], [190, 250], [170, 390], [240, 340], [330, 210], [380, 300], [400, 380], [350, 390]];
      dots.forEach(function (d) { S("circle", { cx: d[0], cy: d[1], r: 6, fill: d[0] < 255 ? C.teal : C.red }, gA); });
      /* the vulnerable point + eps ball */
      var vulT = S("circle", { cx: 262, cy: 292, r: 6, fill: C.teal }, gA);
      var ball = S("circle", { cx: 262, cy: 292, r: 0, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" }, gA);
      var vulR = S("circle", { cx: 262, cy: 292, r: 6, fill: C.red, opacity: 0 }, gA);
      TX(gA, 262, 178, "ε-ball crosses the boundary →", { fill: C.orange, "font-size": 13, "text-anchor": "middle" });
      TX(gA, 262, 196, "attacker flips it: boundary error", { fill: C.orange, "font-size": 13, "text-anchor": "middle" });

      /* panel B: TRADES, flat boundary far from data */
      var gB = S("g", { opacity: 0 }, g);
      TX(gB, 700, 128, "TRADES", { fill: C.ink, "font-size": 17, "font-weight": 700, "text-anchor": "middle" });
      S("line", { x1: 530, y1: 420, x2: 900, y2: 420, stroke: C.line, "stroke-width": 2 }, gB);
      S("line", { x1: 700, y1: 150, x2: 700, y2: 420, stroke: C.teal, "stroke-width": 3 }, gB);
      var dots2 = [[580, 220], [620, 350], [590, 300], [650, 250], [640, 390], [760, 210], [810, 300], [830, 380], [780, 390], [750, 320]];
      dots2.forEach(function (d) { S("circle", { cx: d[0], cy: d[1], r: 6, fill: d[0] < 700 ? C.teal : C.red }, gB); });
      var ball2 = S("circle", { cx: 640, cy: 300, r: 0, fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "5 4" }, gB);
      TX(gB, 700, 448, "boundary pushed into the empty margin", { fill: C.teal, "font-size": 13, "text-anchor": "middle" });

      /* identity banner */
      var gEq = S("g", { opacity: 0 }, g);
      box(gEq, 200, 452, 560, 34, ["R_rob  =  R_nat  +  R_bdy      (exact identity)"], C.line);

      return {
        update: function (t) {
          gA.setAttribute("opacity", fade(t, 0.02, 0.18));
          gB.setAttribute("opacity", fade(t, 0.3, 0.5));
          var bf = fade(t, 0.55, 0.75);
          ball.setAttribute("r", 34 * bf);
          vulT.setAttribute("opacity", 1 - fade(t, 0.78, 0.9));
          vulR.setAttribute("opacity", fade(t, 0.78, 0.9));
          ball2.setAttribute("r", 34 * fade(t, 0.6, 0.8));
          gEq.setAttribute("opacity", fade(t, 0.82, 0.97));
        }
      };
    });

  /* ---- scene 2: the lambda trade-off (Table 4) ---- */
  step("One knob λ trades natural accuracy for robust accuracy (Table 4, CIFAR-10)",
    "1/λ = 0.1 → 5 buys +24 points of robustness for ~10 points of accuracy.",
    function (g) {
      var gAx = S("g", { opacity: 0 }, g);
      var X0 = 130, X1 = 880, Y0 = 140, Y1 = 420;
      S("line", { x1: X0, y1: Y1, x2: X1, y2: Y1, stroke: C.line, "stroke-width": 2 }, gAx);
      S("line", { x1: X0, y1: Y0 - 10, x2: X0, y2: Y1, stroke: C.line, "stroke-width": 2 }, gAx);
      [0, 25, 50, 75, 100].forEach(function (v) {
        var y = Y1 - (v / 100) * (Y1 - Y0);
        S("line", { x1: X0 - 5, y1: y, x2: X0, y2: y, stroke: C.line, "stroke-width": 2 }, gAx);
        TX(gAx, X0 - 12, y + 5, String(v), { fill: C.dim, "font-size": 12, "text-anchor": "end" });
        if (v > 0) S("line", { x1: X0, y1: y, x2: X1, y2: y, stroke: C.line, "stroke-width": 1, opacity: 0.4 }, gAx);
      });
      var xs = [0.1, 1.0, 2.0, 5.0];
      var px = xs.map(function (_, i) { return X0 + 60 + i * (X1 - X0 - 120) / 3; });
      xs.forEach(function (v, i) { TX(gAx, px[i], Y1 + 24, String(v), { fill: C.dim, "font-size": 13, "text-anchor": "middle" }); });
      TX(gAx, (X0 + X1) / 2, Y1 + 50, "1/λ  (bigger = weaker consistency weight)", { fill: C.sub, "font-size": 14, "text-anchor": "middle" });
      TX(gAx, X0 + 8, Y0 - 22, "accuracy (%)", { fill: C.sub, "font-size": 13 });

      function yOf(v) { return Y1 - (v / 100) * (Y1 - Y0); }
      var robV = [26.53, 44.68, 48.22, 50.64];
      var natV = [91.31, 87.01, 85.22, 81.72];
      var robPts = px.map(function (x, i) { return [x, yOf(robV[i])]; });
      var natPts = px.map(function (x, i) { return [x, yOf(natV[i])]; });
      var robPath = S("path", { d: "M" + px[0] + " " + robPts[0][1], fill: "none", stroke: C.blue, "stroke-width": 3, "stroke-linecap": "round" }, g);
      var natPath = S("path", { d: "M" + px[0] + " " + natPts[0][1], fill: "none", stroke: C.teal, "stroke-width": 3, "stroke-linecap": "round" }, g);
      function dotsFor(pts, col) {
        return pts.map(function (p) { return S("circle", { cx: p[0], cy: p[1], r: 5, fill: col, opacity: 0 }, g); });
      }
      var robDots = dotsFor(robPts, C.blue), natDots = dotsFor(natPts, C.teal);
      var labRob = TX(g, px[3] - 6, robPts[3][1] + 26, "robust 50.64", { fill: C.blue, "font-size": 13, "text-anchor": "end", opacity: 0 });
      var labRob0 = TX(g, px[0] + 10, robPts[0][1] + 4, "26.53", { fill: C.blue, "font-size": 13, opacity: 0 });
      var labNat = TX(g, px[3] - 6, natPts[3][1] - 12, "natural 81.72", { fill: C.teal, "font-size": 13, "text-anchor": "end", opacity: 0 });
      var labNat0 = TX(g, px[0] + 10, natPts[0][1] - 10, "91.31", { fill: C.teal, "font-size": 13, opacity: 0 });
      var note = TX(g, 620, 252, "λ → 0:  robustness wins", { fill: C.ink, "font-size": 14, opacity: 0 });
      var note2 = TX(g, 620, 274, "λ → ∞:  accuracy wins", { fill: C.ink, "font-size": 14, opacity: 0 });

      function partial(pts, f) {
        var n = Math.max(2, Math.ceil(pts.length * f));
        var seg = pts.slice(0, n);
        var lt = (pts.length * f) - (n - 1);
        if (n < pts.length && lt > 0) {
          var a = pts[n - 1], b = pts[n];
          seg.push([lerp(a[0], b[0], lt), lerp(a[1], b[1], lt)]);
        }
        return "M" + seg.map(function (p) { return p[0] + " " + p[1]; }).join(" L");
      }

      return {
        update: function (t) {
          gAx.setAttribute("opacity", fade(t, 0.02, 0.15));
          var fr = fade(t, 0.15, 0.45), fn = fade(t, 0.4, 0.7);
          robPath.setAttribute("d", partial(robPts, fr));
          natPath.setAttribute("d", partial(natPts, fn));
          robDots.forEach(function (d, i) { d.setAttribute("opacity", fade(fr, i / 4, i / 4 + 0.18)); });
          natDots.forEach(function (d, i) { d.setAttribute("opacity", fade(fn, i / 4, i / 4 + 0.18)); });
          labRob0.setAttribute("opacity", fade(t, 0.42, 0.55));
          labNat0.setAttribute("opacity", fade(t, 0.68, 0.8));
          labRob.setAttribute("opacity", fade(t, 0.44, 0.57));
          labNat.setAttribute("opacity", fade(t, 0.66, 0.79));
          note.setAttribute("opacity", fade(t, 0.82, 0.92));
          note2.setAttribute("opacity", fade(t, 0.86, 0.96));
        }
      };
    });

  /* ---- scene 3: TRADES loss vs adversarial training ---- */
  step("The loss: cross-entropy on the label, plus a consistency penalty between clean and adversarial predictions",
    "Madry AT pushes f(x′) toward the label; TRADES only asks f(x′) ≈ f(x).",
    function (g) {
      /* row 1: Madry-style adversarial training */
      var g1 = S("g", { opacity: 0 }, g);
      TX(g1, 60, 148, "Adversarial training  (prior work)", { fill: C.red, "font-size": 16, "font-weight": 700 });
      box(g1, 70, 168, 90, 44, ["x"], C.line);
      var a1 = arrow(g1, 160, 190, 230, 190, C.dim);
      box(g1, 230, 168, 150, 44, ["x′ = attack"], C.orange);
      var a2 = arrow(g1, 380, 190, 450, 190, C.dim);
      box(g1, 450, 168, 130, 44, ["f(x′)"], C.line);
      var a3 = arrow(g1, 590, 190, 690, 190, C.red);
      box(g1, 450, 236, 110, 40, ["label y"], C.line);
      var a4 = arrow(g1, 505, 236, 505, 216, C.red);
      TX(g1, 700, 185, "penalty:", { fill: C.sub, "font-size": 14 });
      TX(g1, 700, 207, "L(f(x′), y)", { fill: C.red, "font-size": 17, "font-weight": 700 });
      TX(g1, 700, 231, "adversary vs LABEL", { fill: C.dim, "font-size": 12 });

      /* row 2: TRADES */
      var g2 = S("g", { opacity: 0 }, g);
      TX(g2, 60, 320, "TRADES  (this paper)", { fill: C.teal, "font-size": 16, "font-weight": 700 });
      box(g2, 70, 336, 90, 40, ["x"], C.line);
      box(g2, 70, 392, 90, 40, ["x′ = PGD(x)"], C.orange);
      var a5 = arrow(g2, 160, 356, 235, 366, C.dim);
      var a6 = arrow(g2, 160, 412, 235, 382, C.dim);
      box(g2, 235, 350, 90, 44, ["f"], C.line);
      TX(g2, 360, 350, "f(x)", { fill: C.blue, "font-size": 15, "font-weight": 700 });
      TX(g2, 360, 410, "f(x′)", { fill: C.orange, "font-size": 15, "font-weight": 700 });
      var a7 = arrow(g2, 410, 348, 500, 348, C.blue);
      var a8 = arrow(g2, 410, 408, 500, 408, C.teal);
      box(g2, 500, 326, 240, 40, ["accuracy:  L(f(x), y)"], C.blue);
      box(g2, 500, 388, 300, 40, ["stability:  L(f(x), f(x′)) / λ"], C.teal);
      TX(g2, 820, 372, "minimize the sum", { fill: C.ink, "font-size": 13, "text-anchor": "middle" });

      /* contrast banner */
      var g3 = S("g", { opacity: 0 }, g);
      box(g3, 130, 448, 700, 36, ["no label appears in the regularizer — the boundary is what gets pushed away"], C.line);

      return {
        update: function (t) {
          g1.setAttribute("opacity", fade(t, 0.03, 0.2));
          [a1, a2, a3, a4].forEach(function (a) { a.setAttribute("opacity", fade(t, 0.1, 0.28)); });
          g2.setAttribute("opacity", fade(t, 0.4, 0.6));
          [a5, a6, a7, a8].forEach(function (a, i) { a.setAttribute("opacity", fade(t, 0.5 + i * 0.05, 0.68 + i * 0.05)); });
          g3.setAttribute("opacity", fade(t, 0.82, 0.97));
        }
      };
    });

  /* ---- scene 4: one training step ---- */
  step("One batch: build adversarial twins with PGD, then take a single gradient step on the combined loss",
    "Random start matters: the consistency loss has zero gradient exactly at x′ = x.",
    function (g) {
      /* left: the algorithm lines */
      var lines = [
        ["1.  x′ ← x + 0.001 · N(0, I)", C.orange],
        ["2.  repeat K times:", C.ink],
        ["       x′ ← Π( η₁·sign(∇ₓ′ L(f(x), f(x′))) + x′ )", C.ink],
        ["3.  θ ← θ − (η₂/m) · Σ ∇θ [ L(f(x), y) + L(f(x), f(x′))/λ ]", C.teal]
      ];
      var lineEls = [];
      lines.forEach(function (ln, i) {
        var grp = S("g", { opacity: 0 }, g);
        TX(grp, 60, 168 + i * 52, ln[0], { fill: ln[1], "font-size": 15, "font-family": "ui-monospace,monospace" });
        lineEls.push(grp);
      });
      TX(g, 60, 420, "K inner attack steps, one outer update — same cost as", { fill: C.dim, "font-size": 13 });
      TX(g, 60, 440, "standard adversarial training, so it scales to Tiny ImageNet.", { fill: C.dim, "font-size": 13 });

      /* right: 1-D picture of the inner attack inside the eps-ball */
      var gR = S("g", { opacity: 0 }, g);
      var YL = 300;
      S("line", { x1: 540, y1: YL, x2: 900, y2: YL, stroke: C.line, "stroke-width": 2 }, gR);
      S("line", { x1: 640, y1: 220, x2: 640, y2: 380, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, gR);
      S("line", { x1: 820, y1: 220, x2: 820, y2: 380, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, gR);
      TX(gR, 640, 208, "x − ε", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
      TX(gR, 820, 208, "x + ε", { fill: C.dim, "font-size": 12, "text-anchor": "middle" });
      S("circle", { cx: 730, cy: YL, r: 5, fill: C.ink }, gR);
      TX(gR, 730, 330, "x (clean)", { fill: C.ink, "font-size": 13, "text-anchor": "middle" });
      var hops = [[738, 762], [766, 790], [794, 812]];
      var hopEls = hops.map(function (h) {
        var grp = S("g", { opacity: 0 }, gR);
        arrow(grp, h[0], YL - 14, h[1], YL - 14, C.orange).setAttribute("opacity", 1);
        S("circle", { cx: h[1], cy: YL - 14, r: 4, fill: C.orange }, grp);
        return grp;
      });
      TX(gR, 720, 366, "K ascent steps maximize the disagreement", { fill: C.orange, "font-size": 13, "text-anchor": "middle" });
      TX(gR, 720, 386, "L(f(x), f(x′));  projection Π keeps x′ in the ε-ball", { fill: C.orange, "font-size": 13, "text-anchor": "middle" });

      return {
        update: function (t) {
          lineEls.forEach(function (grp, i) { grp.setAttribute("opacity", fade(t, 0.06 + i * 0.14, 0.2 + i * 0.14)); });
          gR.setAttribute("opacity", fade(t, 0.5, 0.68));
          hopEls.forEach(function (a, i) { a.setAttribute("opacity", fade(t, 0.58 + i * 0.07, 0.7 + i * 0.07)); });
        }
      };
    });

  /* ---- scene 5: white-box results (Table 5) ---- */
  step("White-box results: the highest robust accuracy, with clean accuracy still near 85%",
    "CIFAR-10, PGD-20, ε = 0.031:  56.61% robust vs 47.04% for the prior best defense.",
    function (g) {
      var B0 = 120, BASE = 400, HH = 240;
      S("line", { x1: B0 - 20, y1: BASE, x2: 900, y2: BASE, stroke: C.line, "stroke-width": 2 }, g);
      [0, 25, 50, 75, 100].forEach(function (v) {
        var y = BASE - (v / 100) * HH;
        S("line", { x1: B0 - 20, y1: y, x2: 880, y2: y, stroke: C.line, "stroke-width": 1, opacity: 0.35 }, g);
        TX(g, B0 - 28, y + 5, String(v), { fill: C.dim, "font-size": 12, "text-anchor": "end" });
      });
      TX(g, B0 - 28, 130, "%", { fill: C.dim, "font-size": 12, "text-anchor": "end" });

      var methods = [
        ["Kurakin-style", 85.25, 45.89],
        ["Madry AT", 87.30, 47.04],
        ["TRADES 1/λ=1", 88.64, 49.14],
        ["TRADES 1/λ=6", 84.92, 56.61]
      ];
      var bars = [];
      methods.forEach(function (m, i) {
        var gx = B0 + 40 + i * 190;
        var grp = S("g", { opacity: 0 }, g);
        var hb = S("rect", { x: gx, y: BASE, width: 44, height: 0, fill: C.grey }, grp);
        var hr = S("rect", { x: gx + 52, y: BASE, width: 44, height: 0, fill: i >= 2 ? C.teal : C.blue }, grp);
        var vt = TX(grp, gx + 22, BASE - 8, "", { fill: C.sub, "font-size": 13, "text-anchor": "middle" });
        var vr = TX(grp, gx + 74, BASE - 8, "", { fill: i >= 2 ? C.teal : C.blue, "font-size": 14, "font-weight": 700, "text-anchor": "middle" });
        bars.push({ grp: grp, hb: hb, hr: hr, nat: m[1], rob: m[2], vt: vt, vr: vr });
        TX(g, gx + 48, BASE + 24, m[0], { fill: C.ink, "font-size": 13, "text-anchor": "middle" });
      });
      /* legend + annotation */
      var gL = S("g", { opacity: 0 }, g);
      S("rect", { x: 140, y: 448, width: 14, height: 12, fill: C.grey }, gL);
      TX(gL, 160, 459, "natural accuracy", { fill: C.sub, "font-size": 13 });
      S("rect", { x: 320, y: 448, width: 14, height: 12, fill: C.blue }, gL);
      TX(gL, 340, 459, "robust accuracy (PGD-20)", { fill: C.sub, "font-size": 13 });
      var note = TX(g, 880, 459, "+9.6 pts robust over best prior defense", { fill: C.gold, "font-size": 14, "font-weight": 700, "text-anchor": "end", opacity: 0 });

      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var f = fade(t, 0.08 + i * 0.12, 0.3 + i * 0.12);
            var hn = (b.nat / 100) * HH * f, hr = (b.rob / 100) * HH * f;
            b.hb.setAttribute("height", hn); b.hb.setAttribute("y", BASE - hn);
            b.hr.setAttribute("height", hr); b.hr.setAttribute("y", BASE - hr);
            b.vt.setAttribute("y", BASE - hn - 8); b.vt.textContent = f > 0.85 ? b.nat.toFixed(2) : "";
            b.vr.setAttribute("y", BASE - hr - 8); b.vr.textContent = f > 0.85 ? b.rob.toFixed(2) : "";
            b.grp.setAttribute("opacity", Math.min(1, f * 2));
          });
          gL.setAttribute("opacity", fade(t, 0.62, 0.78));
          note.setAttribute("opacity", fade(t, 0.78, 0.92));
        }
      };
    });

  /* ---- scene 6: headline — NeurIPS 2018 Adversarial Vision Challenge ---- */
  step("Headline result: 1st place out of ~2,000 submissions in the NeurIPS 2018 Adversarial Vision Challenge",
    "Attackers need a mean ℓ₂ distance of 2.256 to force a wrong label — 11.41% beyond the runner-up.",
    function (g) {
      var B0 = 130, BASE = 410, HH = 250;
      S("line", { x1: B0 - 20, y1: BASE, x2: 880, y2: BASE, stroke: C.line, "stroke-width": 2 }, g);
      [0, 0.5, 1.0, 1.5, 2.0].forEach(function (v) {
        var y = BASE - (v / 2.5) * HH;
        S("line", { x1: B0 - 20, y1: y, x2: 860, y2: y, stroke: C.line, "stroke-width": 1, opacity: 0.35 }, g);
        TX(g, B0 - 28, y + 5, v.toFixed(1), { fill: C.dim, "font-size": 12, "text-anchor": "end" });
      });
      TX(g, 60, 130, "mean ℓ₂ distance to fool", { fill: C.sub, "font-size": 13 });

      var vals = [2.256, 2.025, 1.637, 1.585, 1.476, 1.401];
      var ranks = ["1st  TRADES", "2nd", "3rd", "4th", "5th", "6th"];
      var bars = [];
      vals.forEach(function (v, i) {
        var w = 78, gx = B0 + 30 + i * 118;
        var grp = S("g", { opacity: 0 }, g);
        var r = S("rect", { x: gx, y: BASE, width: w, height: 0, rx: 4, fill: i === 0 ? C.gold : C.grey }, grp);
        var vt = TX(grp, gx + w / 2, BASE - 8, "", { fill: i === 0 ? C.gold : C.sub, "font-size": 15, "font-weight": 700, "text-anchor": "middle" });
        bars.push({ grp: grp, r: r, v: v, vt: vt });
        TX(g, gx + w / 2, BASE + 24, ranks[i], { fill: i === 0 ? C.gold : C.dim, "font-size": 13, "text-anchor": "middle", "font-weight": i === 0 ? 800 : 400 });
      });
      var gN = S("g", { opacity: 0 }, g);
      box(gN, 240, 448, 480, 36, ["NeurIPS 2018 Adversarial Vision Challenge — higher = harder to fool"], C.line);

      return {
        update: function (t) {
          bars.forEach(function (b, i) {
            var f = fade(t, 0.06 + i * 0.09, 0.26 + i * 0.09);
            var h = (b.v / 2.5) * HH * f;
            b.r.setAttribute("height", h); b.r.setAttribute("y", BASE - h);
            b.vt.setAttribute("y", BASE - h - 8); b.vt.textContent = f > 0.85 ? b.v.toFixed(3) : "";
            b.grp.setAttribute("opacity", Math.min(1, f * 2));
          });
          gN.setAttribute("opacity", fade(t, 0.72, 0.9));
        }
      };
    });

  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "TRADES — Principled Trade-off: Robustness vs Accuracy", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhang, Yu, Jiao, Xing, El Ghaoui & Jordan — ICML 2019 (arXiv 1901.08573)",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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