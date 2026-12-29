/* Accelerating Stochastic Gradient Descent using Predictive Variance Reduction (SVRG).
 * Johnson & Zhang, NIPS 2013. PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/gp-bo-nips2012.js.
 * Usage: <script src="assets/anim/svrg-nips2013.js"></script>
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
  function ph(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }
  function path(pts) {
    var d = "M", i;
    for (i = 0; i < pts.length; i++) d += pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1) + (i < pts.length - 1 ? " L " : "");
    return d;
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* arrow with a proper head */
  function ARR(parent, x1, y1, x2, y2, color, w) {
    var g = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": w || 3, "stroke-linecap": "round" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 11, sp = 0.42;
    var p = [[x2, y2],
      [x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)],
      [x2 - L * Math.cos(ang + sp), y2 - L * Math.sin(ang + sp)]];
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }
  function axes(g, x0, y0, x1, y1) {
    S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.grey, "stroke-width": 1.5 }, g);
    S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.grey, "stroke-width": 1.5 }, g);
  }

  /* ============ scene builders ============ */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- Scene 1: SGD zigzags inside the noise band, SVRG goes straight ---- */
  step(
    "Plain SGD keeps jumping: each step sees one example, so the update is noisy and a constant step size makes it bounce around the optimum instead of settling.",
    "The floor of the bounce is the gradient variance — that is what SVRG removes.",
    function (g) {
      var x0 = 90, x1 = 500, yTop = 150, yBot = 430;
      axes(g, x0, yBot, x1, yBot);
      /* noise walls */
      S("rect", { x: x0, y: yBot - 110, width: x1 - x0, height: 110, fill: C.red, opacity: 0.07 }, g);
      S("line", { x1: x0, y1: yBot - 110, x2: x1, y2: yBot - 110, stroke: C.red, "stroke-dasharray": "5 5", opacity: 0.5 }, g);
      S("line", { x1: x0, y1: yBot, x2: x1, y2: yBot, stroke: C.red, "stroke-dasharray": "5 5", opacity: 0.5 }, g);
            /* optimum */
      var wStar = 300;
      S("line", { x1: wStar, y1: yTop, x2: wStar, y2: yBot + 14, stroke: C.dim, "stroke-dasharray": "3 4" }, g);
      TX(g, wStar - 16, yBot + 34, "w*", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      /* zigzag SGD path */
      var sgdPts = [], i, u = 0, side = 1, amp = 96;
      for (i = 0; i < 26; i++) {
        u = i / 25;
        var px = 105 + u * 380;
        amp = 48 * (1 - u * 0.7);
        sgdPts.push([px + side * amp * 0.35, yBot - 55 + side * amp]);
        side = -side;
      }
      sgdPts.push([wStar, yBot - 55]);
      var sgdLine = S("path", { d: path(sgdPts), stroke: C.red, "stroke-width": 2.5, fill: "none", opacity: 0.9 }, g);
      /* SVRG straight path */
      var svrgPts = [[110, yBot - 140], [wStar, yBot - 55]];
      var svrgLine = S("path", { d: path(svrgPts), stroke: C.teal, "stroke-width": 3.5, fill: "none" }, g);
      var dot = S("circle", { r: 7, fill: C.ink }, g);
      TX(g, 560, 180, "SGD (red): noisy,", { fill: C.red, "font-size": 16 });
      TX(g, 560, 204, "constant η bounces", { fill: C.red, "font-size": 16 });
      TX(g, 560, 240, "SVRG (teal): variance", { fill: C.teal, "font-size": 16 });
      TX(g, 560, 264, "corrected, straight", { fill: C.teal, "font-size": 16 });
      TX(g, 560, 308, "Dashed band = range of", { fill: C.sub, "font-size": 14 });
      TX(g, 560, 330, "single-example gradients.", { fill: C.sub, "font-size": 14 });
      TX(g, 560, 352, "Its width is the variance", { fill: C.dim, "font-size": 14 });
      TX(g, 560, 374, "SVRG cancels.", { fill: C.dim, "font-size": 14 });
      var lenS = 1400, lenV = 220;
      sgdLine.setAttribute("stroke-dasharray", lenS); svrgLine.setAttribute("stroke-dasharray", lenV);
      return {
        update: function (t) {
          var p = ph(t, 0.05, 0.7);
          sgdLine.setAttribute("stroke-dashoffset", lenS * (1 - p));
          svrgLine.setAttribute("stroke-dashoffset", lenV * (1 - p));
          var q = sgdPts[Math.min(sgdPts.length - 1, Math.floor(p * sgdPts.length))];
          dot.setAttribute("cx", q[0]); dot.setAttribute("cy", q[1]);
          dot.setAttribute("fill", p >= 1 ? C.teal : C.red);
          if (p >= 1) { dot.setAttribute("cx", wStar); dot.setAttribute("cy", yBot - 55); }
        }
      };
    });

  /* ---- Scene 2: snapshot + one full-gradient pass computes μ̃ ---- */
  step(
    "Outer loop: freeze a snapshot w̃, make one pass over all n examples, and average the full gradient μ̃. Cost: exactly n gradients, once per outer pass.",
    "This full-gradient pass is the only expensive part — everything inside the inner loop is O(1) per step.",
    function (g) {
      var n = 12, i;
      var cols = S("g", {}, g);
      var dots = [];
      for (i = 0; i < n; i++) {
        var cx = 120 + (i % 6) * 130, cy = 180 + Math.floor(i / 6) * 120;
        dots.push(S("circle", { cx: cx, cy: cy, r: 16, fill: C.grey, stroke: C.line, "stroke-width": 2 }, cols));
        TX(cols, cx - 5, cy + 5, String(i + 1), { "font-size": 14, fill: C.sub });
      }
      /* sweep bar */
      var bar = S("rect", { x: 90, y: 140, width: 800, height: 4, fill: C.teal, opacity: 0.9 }, g);
      /* snapshot marker */
      var wSnap = S("g", {}, g);
      S("circle", { cx: 78, cy: 240, r: 10, fill: C.purple }, wSnap);
      TX(wSnap, 40, 280, "w̃", { fill: C.purple, "font-size": 22, "font-weight": 800 });
      TX(wSnap, 40, 302, "snapshot", { fill: C.dim, "font-size": 13 });
      /* result box */
      var box = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 360, width: 330, height: 84, rx: 12, fill: "#131a22", stroke: C.line }, box);
      TX(box, 580, 392, "μ̃ = (1/n) Σᵢ ∇ψᵢ(w̃)", { fill: C.teal, "font-size": 21, "font-weight": 700 });
      TX(box, 580, 424, "average gradient at the snapshot", { fill: C.sub, "font-size": 14 });
      TX(g, 90, 160, "one pass over the training set", { fill: C.sub, "font-size": 15 });
      var cnt = TX(g, 720, 160, "", { fill: C.teal, "font-size": 16, "font-weight": 700 });
      return {
        update: function (t) {
          var p = ph(t, 0.05, 0.7);
          var k = Math.floor(p * n);
          cnt.textContent = k >= n ? "n / n done" : k + " / " + n;
          bar.setAttribute("y", 150 + Math.min(1, p) * 190);
          bar.setAttribute("opacity", p >= 1 ? 0 : 0.9);
          for (var j = 0; j < n; j++) {
            dots[j].setAttribute("fill", j < k ? C.teal : C.grey);
            dots[j].setAttribute("opacity", j < k ? 0.9 : 1);
          }
          box.setAttribute("opacity", ph(t, 0.72, 0.9));
        }
      };
    });

  /* ---- Scene 3: corrected gradient v_t cancels the noise ---- */
  step(
    "Inner loop, one step: v = ∇ψᵢ(w) − ∇ψᵢ(w̃) + μ̃. The two per-example gradients are evaluated at nearby points, so their noise cancels — what is left is the true gradient at w̃ plus a small correction.",
    "No extra memory beyond one extra copy of w — unlike dual methods that store a variable per example.",
    function (g) {
      var ox = 180, oy = 360;
      /* fixed full gradient μ̃ (blue) */
      var mu = [150, -60];
      /* noisy per-example gradients */
      var a = [95, -10], b = [-95, 25]; /* ∇ψᵢ(w) and ∇ψᵢ(w̃) */
      var v = [a[0] - b[0] + mu[0], a[1] - b[1] + mu[1]];
      TX(g, 560, 180, "v = ∇ψᵢ(w)", { fill: C.red, "font-size": 18 });
      TX(g, 560, 210, "   − ∇ψᵢ(w̃)", { fill: C.orange, "font-size": 18 });
      TX(g, 560, 240, "   + μ̃", { fill: C.blue, "font-size": 18 });
      TX(g, 560, 282, "= mostly the true", { fill: C.sub, "font-size": 16 });
      TX(g, 560, 306, "  direction + small noise", { fill: C.sub, "font-size": 16 });
      /* legend arrows */
      var ax = S("path", { d: path([[ox, oy], [ox + a[0], oy + a[1]]]), stroke: C.red, "stroke-width": 3.5, fill: "none" }, g);
      var bx = S("path", { d: path([[ox + a[0], oy + a[1]], [ox + a[0] - b[0], oy + a[1] - b[1]]]), stroke: C.orange, "stroke-width": 3.5, fill: "none" }, g);
      var mx = S("path", { d: path([[ox + a[0] - b[0], oy + a[1] - b[1]], [ox + a[0] - b[0] + mu[0], oy + a[1] - b[1] + mu[1]]]), stroke: C.blue, "stroke-width": 3.5, fill: "none" }, g);
      ARR(g, ox + a[0] - b[0] + mu[0], oy + a[1] - b[1] + mu[1], ox + a[0] - b[0] + mu[0] + 4, oy + a[1] - b[1] + mu[1] + 2, C.blue, 3.5);
      /* origin and labels */
      S("circle", { cx: ox, cy: oy, r: 5, fill: C.ink }, g);
      TX(g, ox - 12, oy + 26, "w", { fill: C.ink, "font-size": 17, "font-weight": 700 });
      var labA = TX(g, 0, 0, "∇ψᵢ(w)", { fill: C.red, "font-size": 15 });
      var labB = TX(g, 0, 0, "−∇ψᵢ(w̃)", { fill: C.orange, "font-size": 15 });
      var labM = TX(g, 0, 0, "+μ̃", { fill: C.blue, "font-size": 15 });
      /* noise-cancellation highlight */
      var cancel = TX(g, 90, 450, "∇ψᵢ(w) ≈ ∇ψᵢ(w̃)  (same example, nearby point) ⇒ noise cancels", { fill: C.teal, "font-size": 16, opacity: 0 });
      return {
        update: function (t) {
          var p1 = ph(t, 0.08, 0.3), p2 = ph(t, 0.34, 0.58), p3 = ph(t, 0.62, 0.86);
          ax.setAttribute("opacity", p1); bx.setAttribute("opacity", p2); mx.setAttribute("opacity", p3);
          labA.setAttribute("x", ox + a[0] / 2 - 60); labA.setAttribute("y", oy + a[1] / 2 - 8); labA.setAttribute("opacity", p1);
          labB.setAttribute("x", ox + a[0] - b[0] / 2 + 6); labB.setAttribute("y", oy + a[1] - b[1] / 2 - 6); labB.setAttribute("opacity", p2);
          labM.setAttribute("x", ox + a[0] - b[0] + mu[0] / 2 - 14); labM.setAttribute("y", oy + a[1] - b[1] + mu[1] / 2 - 8); labM.setAttribute("opacity", p3);
          cancel.setAttribute("opacity", ph(t, 0.86, 1));
        }
      };
    });
  /* ---- Scene 4: constant step size works, because variance is gone ---- */
  step(
    "With the variance removed, SVRG can keep a constant step size η through an inner loop of m steps, then refresh the snapshot. Plain SGD needs a decaying η and still stalls.",
    "Paper setting: m = 2n on convex problems, m = 5n on neural nets.",
    function (g) {
      function panel(x, title, color, fn, label) {
        var px0 = x, py0 = 400, w = 330, h = 210, i, pts = [];
        TX(g, x, 150, title, { fill: color, "font-size": 17, "font-weight": 700 });
        axes(g, px0, py0, px0 + w, 190);
        for (i = 0; i <= 60; i++) pts.push([px0 + (i / 60) * w, py0 - fn(i / 60) * h]);
        var ln = S("path", { d: path(pts), stroke: color, "stroke-width": 3, fill: "none" }, g);
        var dot = S("circle", { r: 6, fill: C.ink }, g);
        TX(g, px0 + 4, py0 + 28, "passes over data →", { fill: C.dim, "font-size": 13 });
        TX(g, x - 34, 200, "loss", { fill: C.dim, "font-size": 14 });
        TX(g, x + w - 96, 176, label, { fill: C.sub, "font-size": 13 });
        return { ln: ln, dot: dot, pts: pts, w: w };
      }
      /* SGD: fast then flat + wobble; SVRG: steady geometric decay */
      function fSgd(u) { var v = 1 - Math.pow(1 - u * 1.25, 2); if (v > 0.93) v = 0.93 + 0.02 * Math.sin(u * 40); return clamp(v, 0, 1); }
      function fSvrg(u) { return 1 - Math.pow(0.5, u * 4.2); }
      var L = panel(110, "SGD, decaying η", C.red, fSgd, "stalls near 0");
      var R = panel(560, "SVRG, constant η", C.teal, fSvrg, "geometric decay");
      /* sawtooth cycle markers under right panel */
      var m = 5, cyc = [];
      for (var k = 1; k <= m; k++) {
        var cx = 560 + (k / m) * 330;
        cyc.push(S("line", { x1: cx, y1: 388, x2: cx, y2: 400, stroke: C.purple, "stroke-width": 2, opacity: 0 }, g));
      }
      TX(g, 560, 450, "snapshot refresh every m steps", { fill: C.purple, "font-size": 14, opacity: 0 }).id = "cycTx";
      var cycTx = g.querySelector("#cycTx");
      return {
        update: function (t) {
          var p = ph(t, 0.05, 0.75);
          L.ln.setAttribute("opacity", p); R.ln.setAttribute("opacity", p);
          var li = Math.floor(p * (L.pts.length - 1));
          L.dot.setAttribute("cx", L.pts[li][0]); L.dot.setAttribute("cy", L.pts[li][1]);
          var ri = Math.floor(p * (R.pts.length - 1));
          R.dot.setAttribute("cx", R.pts[ri][0]); R.dot.setAttribute("cy", R.pts[ri][1]);
          var cp = ph(t, 0.75, 0.95);
          for (var j = 0; j < cyc.length; j++) cyc[j].setAttribute("opacity", cp);
          if (cycTx) cycTx.setAttribute("opacity", cp);
        }
      };
    });

  /* ---- Scene 5: Theorem 1 — linear (geometric) convergence ---- */
  step(
    "Theorem 1: on κ-strongly-convex problems the expected suboptimality shrinks geometrically, E[P(w̃ₛ)] − E[P(w*)] ≤ αˢ(…). With α < 1 the cost to ε-accuracy is O(n log 1/ε) gradient evaluations.",
    "Plain SGD on the same problems needs O(n² log 1/ε) — an extra factor of n.",
    function (g) {
      var x0 = 110, y0 = 420, w = 420, h = 240, i;
      axes(g, x0, y0, x0 + w + 20, 150);
      /* log-scale: SVRG straight line, SGD flattening curve */
      var sPts = [], cPts = [];
      for (i = 0; i <= 60; i++) {
        var u = i / 60;
        sPts.push([x0 + u * w, y0 - 30 - u * 180]);                       /* straight: α^s */
        cPts.push([x0 + u * w, y0 - 30 - (1 - Math.pow(1 - u, 2.4)) * 120]); /* SGD: slow tail */
      }
      var sLine = S("path", { d: path(sPts), stroke: C.teal, "stroke-width": 3.5, fill: "none" }, g);
      var cLine = S("path", { d: path(cPts), stroke: C.red, "stroke-width": 3, fill: "none", opacity: 0.9 }, g);
      TX(g, x0 + w - 150, y0 - 224, "SVRG: αˢ", { fill: C.teal, "font-size": 16, "font-weight": 700 });
      TX(g, x0 + w - 150, y0 - 92, "SGD: slow tail", { fill: C.red, "font-size": 16 });
      TX(g, x0 - 60, 170, "log error", { fill: C.dim, "font-size": 14 });
      TX(g, x0 + w - 60, y0 + 30, "passes →", { fill: C.dim, "font-size": 14 });
      /* theorem box */
      var box = S("g", { opacity: 0 }, g);
      S("rect", { x: 590, y: 180, width: 310, height: 190, rx: 12, fill: "#131a22", stroke: C.line }, box);
      TX(box, 610, 214, "Theorem 1 (κ-strongly convex)", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(box, 610, 248, "E[P(w̃ₛ)] − E[P(w*)]", { fill: C.teal, "font-size": 18 });
      TX(box, 610, 274, "   ≤ αˢ (E[P(w̃₀)] − E[P(w*)])", { fill: C.teal, "font-size": 18 });
      TX(box, 610, 306, "α = 1 − γη(1−2Lη)m + 2Lη/(1−2Lη)", { fill: C.sub, "font-size": 14 });
      TX(box, 610, 334, "pick η, m so that α < 1 ⇒ linear rate", { fill: C.sub, "font-size": 14 });
      var epsTx = TX(g, 590, 410, "cost to ε:  O(n log 1/ε)  vs  O(n² log 1/ε)", { fill: C.orange, "font-size": 17, "font-weight": 700, opacity: 0 });
      sLine.setAttribute("stroke-dasharray", 700); cLine.setAttribute("stroke-dasharray", 700);
      return {
        update: function (t) {
          var p = ph(t, 0.05, 0.6);
          sLine.setAttribute("stroke-dashoffset", 700 * (1 - p));
          cLine.setAttribute("stroke-dashoffset", 700 * (1 - p));
          box.setAttribute("opacity", ph(t, 0.55, 0.8));
          epsTx.setAttribute("opacity", ph(t, 0.8, 1));
        }
      };
    });

  /* ---- Scene 6: headline results ---- */
  step(
    "Results: on logistic regression SVRG beats well-tuned SGD by 1–2 orders of magnitude in training residual and overlaps SDCA — with one extra vector instead of a dual variable per example. It also speeds up backpropagation on MNIST and CIFAR-10 neural nets.",
    "SVRG became the standard variance-reduction primitive for finite-sum optimization, convex or not.",
    function (g) {
      /* panel A: convex logistic bars (residual, log scale feel) */
      function bars(x, title, labels, vals, colors, w) {
        var i, base = 340, maxH = 150;
        TX(g, x, 160, title, { fill: C.ink, "font-size": 17, "font-weight": 700 });
        S("line", { x1: x - 10, y1: base, x2: x + w + 10, y2: base, stroke: C.grey, "stroke-width": 1.5 }, g);
        var bs = [];
        for (i = 0; i < vals.length; i++) {
          var bx = x + 14 + i * ((w - 20) / vals.length);
          bs.push(S("rect", { x: bx, y: base, width: (w - 20) / vals.length - 14, height: 0, rx: 4, fill: colors[i] }, g));
          TX(g, bx - 4, base + 26, labels[i], { fill: C.sub, "font-size": 14 });
        }
        return { bs: bs, base: base, maxH: maxH, vals: vals };
      }
      var A = bars(90, "logistic regression (residual)", ["SGD", "SVRG", "SDCA"], [1.0, 0.12, 0.11], [C.red, C.teal, C.purple], 250);
      var B = bars(430, "neural net, MNIST", ["SGD", "SVRG"], [1.0, 0.16], [C.red, C.teal], 200);
      var notes = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 180, width: 260, height: 204, rx: 12, fill: "#131a22", stroke: C.line }, notes);
      TX(notes, 680, 212, "Why it won", { fill: C.ink, "font-size": 16, "font-weight": 700 });
      TX(notes, 680, 242, "• 1–2 orders of magnitude", { fill: C.sub, "font-size": 14 });
      TX(notes, 680, 266, "   faster than tuned SGD", { fill: C.sub, "font-size": 14 });
      TX(notes, 680, 290, "• matches SDCA on convex", { fill: C.sub, "font-size": 14 });
      TX(notes, 680, 314, "• one extra copy of w,", { fill: C.sub, "font-size": 14 });
      TX(notes, 680, 338, "  no per-example variables", { fill: C.sub, "font-size": 14 });
      TX(notes, 680, 362, "• works on nonconvex nets", { fill: C.teal, "font-size": 14 });
      var foot = TX(g, 90, 430, "bar heights: qualitative log-scale residuals, Fig. 2 & 4 of the paper", { fill: C.dim, "font-size": 13 });
      function draw(panel, p) {
        for (var j = 0; j < panel.vals.length; j++) {
          var h = panel.vals[j] * panel.maxH * p;
          panel.bs[j].setAttribute("height", Math.max(0, h));
          panel.bs[j].setAttribute("y", panel.base - Math.max(0, h));
        }
      }
      return {
        update: function (t) {
          draw(A, ph(t, 0.05, 0.4));
          draw(B, ph(t, 0.3, 0.6));
          notes.setAttribute("opacity", ph(t, 0.65, 0.9));
        }
      };
    });

  /* ============ engine (same as gp-bo-nips2012.js) ============ */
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
    TX(svg, 40, 54, "SVRG: predictive variance reduction", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Johnson & Zhang (NIPS 2013): one full-gradient snapshot cancels SGD's noise and buys a linear rate.", { "font-size": 17, fill: C.sub });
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
