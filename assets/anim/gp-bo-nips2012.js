/* Practical Bayesian Optimization of ML Algorithms (Snoek et al., NIPS 2012) — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/gp-bo-nips2012.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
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

  /* ---------- shared math: a synthetic 1-D tuning landscape ---------- */
  /* two local optima; GP-BO should favor the deeper one near x = 0.68 */
  function fObj(x) {
    return 0.62 * Math.exp(-((x - 0.68) * (x - 0.68)) / 0.045) +
           0.34 * Math.exp(-((x - 0.25) * (x - 0.25)) / 0.018) + 0.06;
  }
  var OBS = [0.05, 0.18, 0.30, 0.42, 0.55, 0.62, 0.80, 0.93];
  var FBEST = Math.max.apply(null, OBS.map(fObj));
  function sigmaAt(x) {
    var m = 9, i, d;
    for (i = 0; i < OBS.length; i++) { d = Math.abs(x - OBS[i]); if (d < m) m = d; }
    return 0.05 + 0.22 * m;
  }
  function eiAt(x) { /* expected improvement (maximization) */
    var g = (fObj(x) - FBEST) / sigmaAt(x);
    var pdf = Math.exp(-0.5 * g * g) / Math.sqrt(2 * Math.PI);
    var cdf = 0.5 * (1 + erf(g / Math.SQRT2));
    return sigmaAt(x) * (g * cdf + pdf);
  }
  function erf(z) { /* Abramowitz-Stegun 7.1.26 */
    var s = z < 0 ? -1 : 1; z = Math.abs(z);
    var a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741, a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911;
    var tt = 1 / (1 + p * z);
    var y = 1 - ((((a5 * tt + a4) * tt + a3) * tt + a2) * tt + a1) * tt * Math.exp(-z * z);
    return s * y;
  }
  /* plot geometry: config axis x -> px, score axis y -> py (inverted) */
  function PX(x) { return 80 + x * 480; }
  function PYmain(y) { return 400 - y * 330; }

  /* ============ scene builders ============ */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---- 1. Tuning is an expensive black box ---- */
  step(
    "Every hyperparameter trial means retraining the model — one grid of 288 configs costs 60-120 processor-days.",
    "Black-box optimization: we only ever see a score, never the learner's internals.",
    function (g) {
      TX(g, 60, 150, "config x", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      var cfgs = [["lr", "0.03"], ["reg", "1e-4"], ["batch", "512"], ["epochs", "60"]];
      cfgs.forEach(function (c, i) {
        S("rect", { x: 60, y: 168 + i * 34, width: 120, height: 26, rx: 6, fill: C.grey, opacity: 0.7 }, g);
        TX(g, 72, 186 + i * 34, c[0] + " = " + c[1], { "font-size": 14, fill: C.ink });
      });
      S("line", { x1: 196, y1: 236, x2: 260, y2: 236, stroke: C.teal, "stroke-width": 2 }, g);
      S("polygon", { points: "260,230 274,236 260,242", fill: C.teal }, g);
      S("rect", { x: 280, y: 176, width: 210, height: 120, rx: 12, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 385, 222, "black box:", { "font-size": 17, "text-anchor": "middle", fill: C.ink });
      TX(g, 385, 246, "train the learner", { "font-size": 17, "text-anchor": "middle", fill: C.ink });
      TX(g, 385, 274, "minutes — hours", { "font-size": 14, "text-anchor": "middle", fill: C.orange });
      S("line", { x1: 506, y1: 236, x2: 570, y2: 236, stroke: C.orange, "stroke-width": 2 }, g);
      S("polygon", { points: "570,230 584,236 570,242", fill: C.orange }, g);
      S("rect", { x: 590, y: 206, width: 150, height: 60, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 665, 230, "score on held-out", { "font-size": 16, "text-anchor": "middle", fill: C.ink });
      TX(g, 665, 252, "on held-out data", { "font-size": 13, "text-anchor": "middle", fill: C.dim });
      /* the 288-cell grid */
      var dots = [], cols = 24, rows = 12, i;
      for (i = 0; i < cols * rows; i++) {
        var cx = 80 + (i % cols) * 34, cy = 330 + Math.floor(i / cols) * 12;
        dots.push(S("circle", { cx: cx, cy: cy, r: 4, fill: C.grey }, g));
      }
      var cntTx = TX(g, 80, 500, "", { "font-size": 18, fill: C.orange, "font-weight": 700 });
      TX(g, 640, 392, "grid search:", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(g, 640, 416, "6 x 6 x 8 = 288 configs", { "font-size": 15, fill: C.sub });
      TX(g, 640, 440, "each 5-10 hours", { "font-size": 15, fill: C.sub });
      TX(g, 640, 464, "= 60-120 processor-days", { "font-size": 15, fill: C.red });
      return {
        update: function (t) {
          var n = Math.round(lerp(6, 288, ph(t, 0.15, 0.95)));
          for (var i2 = 0; i2 < dots.length; i2++) dots[i2].setAttribute("fill", i2 < n ? C.orange : C.grey);
          cntTx.textContent = n + " / 288 evaluations";
        }
      };
    }
  );

  /* ---- 2. GP posterior + expected improvement ---- */
  step(
    "The Gaussian process interpolates past runs; expected improvement scores where a new run could beat the best so far.",
    "EI = sigma(x) * [gamma*Phi(gamma) + phi(gamma)] — no tuning parameter needed.",
    function (g) {
      S("line", { x1: 70, y1: 400, x2: 570, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 80, y1: 90, x2: 80, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 82, 420, "hyperparameter space (1-D slice)", { "font-size": 14, fill: C.dim });
      TX(g, 30, 250, "score", { "font-size": 14, fill: C.dim, transform: "rotate(-90 30 250)" });
      /* true function + uncertainty band */
      var pts = [], up = [], dn = [], x, i;
      for (i = 0; i <= 120; i++) {
        x = i / 120;
        pts.push([PX(x), PYmain(fObj(x))]);
        up.push([PX(x), PYmain(fObj(x) + 2 * sigmaAt(x))]);
        dn.push([PX(x), PYmain(fObj(x) - 2 * sigmaAt(x))]);
      }
      function pstr(arr) { return arr.map(function (p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" "); }
      var band = S("polygon", { points: pstr(up) + " " + pstr(dn.slice().reverse()), fill: C.teal, opacity: 0 }, g);
      var meanP = S("path", { d: path(pts), fill: "none", stroke: C.teal, "stroke-width": 2.5, pathLength: 1 }, g);
      meanP.setAttribute("stroke-dasharray", "1");
      meanP.setAttribute("stroke-dashoffset", "1");
      /* observed points */
      var dots = OBS.map(function (o) {
        return S("circle", { cx: PX(o), cy: PYmain(fObj(o)), r: 5.5, fill: C.orange, stroke: C.bg, "stroke-width": 1.5, opacity: 0 }, g);
      });
      var bestTx = TX(g, 585, 150, "", { "font-size": 15, fill: C.orange });
      /* EI subplot */
      S("line", { x1: 70, y1: 470, x2: 570, y2: 470, stroke: C.line, "stroke-width": 1.5 }, g);
      var eiPts = [], eiMax = 0;
      for (i = 0; i <= 120; i++) {
        x = i / 120;
        var e = eiAt(x); if (e > eiMax) eiMax = e;
        eiPts.push([PX(x), 470 - (e / 0.09) * 42]);
      }
      var eiP = S("path", { d: path(eiPts) + " L 560 470 L 80 470 Z", fill: C.purple, opacity: 0.35, stroke: C.purple, "stroke-width": 2 }, g);
      eiP.setAttribute("opacity", "0");
      TX(g, 585, 452, "expected", { "font-size": 14, fill: C.purple });
      TX(g, 585, 470, "improvement", { "font-size": 14, fill: C.purple });
      /* argmax EI marker */
      var pkX = 0.68; for (i = 0; i <= 120; i++) if (eiAt(i / 120) > eiAt(pkX)) pkX = i / 120;
      var mk = S("circle", { cx: PX(0.1), cy: 470, r: 6, fill: C.ink }, g);
      var vline = S("line", { x1: PX(pkX), y1: 90, x2: PX(pkX), y2: 470, stroke: C.purple, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0 }, g);
      TX(g, PX(pkX) + 8, 110, "next config", { "font-size": 14, fill: C.purple, opacity: 0 }).setAttribute("class", "pklbl");
      var pklbl = g.querySelector(".pklbl");
      return {
        update: function (t) {
          dots.forEach(function (d, i2) { d.setAttribute("opacity", ph(t, i2 * 0.04, i2 * 0.04 + 0.08)); });
          var dp = ph(t, 0.35, 0.65);
          meanP.setAttribute("stroke-dashoffset", String(1 - dp));
          band.setAttribute("opacity", 0.12 * ph(t, 0.5, 0.7));
          bestTx.textContent = "best so far: " + FBEST.toFixed(3);
          bestTx.setAttribute("opacity", ph(t, 0.6, 0.7));
          eiP.setAttribute("opacity", String(0.35 * ph(t, 0.65, 0.85)));
          var mx = lerp(0.1, pkX, ph(t, 0.75, 0.95));
          mk.setAttribute("cx", PX(mx)); mk.setAttribute("cy", 470 - (eiAt(mx) / 0.09) * 42);
          vline.setAttribute("opacity", ph(t, 0.92, 1));
          if (pklbl) pklbl.setAttribute("opacity", ph(t, 0.92, 1));
        }
      };
    }
  );

  /* ---- 3. Kernel roughness: squared exp vs Matern 5/2 ---- */
  step(
    "Squared-exponential sample paths are infinitely smooth — unrealistically so. Matérn 5/2 is twice-differentiable, like quasi-Newton landscapes.",
    "Figure 5c: on motif finding, Matérn 5/2 ARD clearly beat both squared-exponential variants.",
    function (g) {
      function panel(y0, label, colr, rough) {
        TX(g, 80, y0 - 14, label, { "font-size": 17, fill: colr, "font-weight": 700 });
        S("line", { x1: 80, y1: y0 + 110, x2: 880, y2: y0 + 110, stroke: C.line, "stroke-width": 1 }, g);
        /* observed data */
        var xs = [150, 300, 470, 640, 810], ys = [70, 30, 55, 20, 60], i;
        for (i = 0; i < xs.length; i++) S("circle", { cx: xs[i], cy: y0 + ys[i], r: 5, fill: C.orange }, g);
        /* two plausible sample paths through the data */
        var p1 = [], p2 = [], x, b;
        for (i = 0; i <= 100; i++) {
          x = i / 100;
          var base = 45 + 28 * Math.sin(4 * Math.PI * x + 0.7) * (0.4 + 0.6 * x);
          if (rough) {
            b = 0.45 * Math.sin(19 * Math.PI * x) + 0.3 * Math.sin(31 * Math.PI * x + 1.2);
          } else {
            b = 0.12 * Math.sin(9 * Math.PI * x);
          }
          p1.push([80 + x * 800, y0 + base + b]);
          p2.push([80 + x * 800, y0 + base - b * 0.8 + 8]);
        }
        var q1 = S("path", { d: path(p1), fill: "none", stroke: colr, "stroke-width": 2.5, pathLength: 1 }, g);
        q1.setAttribute("stroke-dasharray", "1"); q1.setAttribute("stroke-dashoffset", "1");
        var q2 = S("path", { d: path(p2), fill: "none", stroke: colr, "stroke-width": 1.5, opacity: 0.5, pathLength: 1 }, g);
        q2.setAttribute("stroke-dasharray", "1"); q2.setAttribute("stroke-dashoffset", "1");
        return function (t) {
          var d = ph(t, 0.1, 0.8);
          q1.setAttribute("stroke-dashoffset", String(1 - d));
          q2.setAttribute("stroke-dashoffset", String(1 - d));
        };
      }
      var u1 = panel(180, "squared exponential — infinitely smooth, too confident between points", C.red, false);
      var u2 = panel(400, "Matérn 5/2 — twice differentiable, allows real optima", C.teal, true);
      return {
        update: function (t) { u1(t); u2(t); }
      };
    }
  );

  /* ---- 4. Marginalize: don't trust one GP ---- */
  step(
    "One point estimate of the GP hyperparameters is brittle. MCMC samples many; EI is integrated over them.",
    "GP-EI-MCMC: a_hat(x) = integral of EI(x, theta) p(theta | data) d theta.",
    function (g) {
      var i, x;
      var base = [];
      for (i = 0; i <= 100; i++) { x = i / 100; base.push([PX(x), 0]); }
      function eiCurve(shift, amp) {
        var pts = [];
        for (var j = 0; j <= 100; j++) {
          x = j / 100;
          var e = eiAt(clamp(x + shift, 0, 1)) * amp;
          pts.push([PX(x), 380 - (e / 0.062) * 220]);
        }
        return pts;
      }
      var samples = [];
      for (i = 0; i < 7; i++) {
        var p = S("path", { d: path(eiCurve((i - 3) * 0.045, 0.75 + 0.09 * i)), fill: "none", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g);
        samples.push(p);
      }
      var avg = [];
      for (i = 0; i <= 100; i++) {
        x = i / 100;
        var m = 0;
        for (var k = 0; k < 7; k++) m += eiAt(clamp(x + (k - 3) * 0.045, 0, 1)) * (0.75 + 0.09 * k);
        avg.push([PX(x), 380 - (m / 7 / 0.062) * 220]);
      }
      var avgP = S("path", { d: path(avg), fill: "none", stroke: C.teal, "stroke-width": 3.5 }, g);
      var pe = eiCurve(0.19, 0.55);
      var peP = S("path", { d: path(pe), fill: "none", stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "7 5", opacity: 0 }, g);
      S("line", { x1: 70, y1: 380, x2: 570, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: 80, y1: 120, x2: 80, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 80, 404, "one GP hyperparameter set  ->  one EI curve", { "font-size": 15, fill: C.sub });
      var lg = [["MCMC samples of theta", C.purple], ["integrated EI (GP-EI-MCMC)", C.teal], ["single point estimate", C.orange]];
      lg.forEach(function (it, j) {
        S("rect", { x: 600, y: 158 + j * 34, width: 13, height: 13, rx: 3, fill: it[1] }, g);
        TX(g, 620, 169 + j * 34, it[0], { "font-size": 14, fill: C.sub });
      });
      var warn = TX(g, 600, 300, "the point estimate peaks", { "font-size": 14, fill: C.orange, opacity: 0 });
      var warn2 = TX(g, 600, 320, "in the wrong place", { "font-size": 14, fill: C.red, opacity: 0 });
      var peX = 0.5, peE = -1;
      for (i = 0; i <= 100; i++) {
        var ev = eiAt(clamp(i / 100 + 0.19, 0, 1)) * 0.55;
        if (ev > peE) { peE = ev; peX = i / 100; }
      }
      var peMk = S("circle", { cx: PX(peX), cy: 380 - (peE / 0.062) * 220, r: 6, fill: C.red, opacity: 0 }, g);
      TX(g, 600, 370, "hedging beats betting", { "font-size": 15, fill: C.teal, "font-weight": 700, opacity: 0 }).setAttribute("class", "hed");
      var hed = g.querySelector(".hed");
      return {
        update: function (t) {
          samples.forEach(function (p, j) { p.setAttribute("opacity", 0.55 * ph(t, 0.05 + j * 0.06, 0.15 + j * 0.06)); });
          peP.setAttribute("opacity", String(ph(t, 0.55, 0.7)));
          peMk.setAttribute("opacity", ph(t, 0.65, 0.75));
          warn.setAttribute("opacity", ph(t, 0.65, 0.75));
          warn2.setAttribute("opacity", ph(t, 0.7, 0.8));
          hed.setAttribute("opacity", ph(t, 0.82, 0.92));
        }
      };
    }
  );

  /* ---- 5. Parallel queueing ---- */
  step(
    "Evaluations take hours and cores idle. Monte Carlo queueing estimates each pending job's outcome and fills idle slots without duplicates.",
    "3x-5x parallel GP-EI found online-LDA parameters in significantly less wall-clock time.",
    function (g) {
      var rows = 3, slots = 8, i, j;
      var jobs = [];
      for (i = 0; i < rows; i++) {
        TX(g, 80, 175 + i * 70, "core " + (i + 1), { "font-size": 15, fill: C.sub });
        for (j = 0; j < slots; j++) {
          S("rect", { x: 170 + j * 90, y: 150 + i * 70, width: 82, height: 34, rx: 7, fill: "#141b23", stroke: C.line }, g);
          jobs.push({ x: 170 + j * 90, y: 150 + i * 70, row: i, slot: j });
        }
      }
      /* running jobs (blue bars that grow) */
      var run = [];
      [0, 1, 2].forEach(function (i) {
        run.push(S("rect", { x: 172, y: 152 + i * 70, width: 78, height: 30, rx: 6, fill: C.blue, opacity: 0.85 }, g));
      });
      /* queued picks (teal circles) that appear in later idle slots */
      var qd = [];
      var extra = [[1, 2], [1, 4], [2, 1], [0, 5], [2, 6]];
      extra.forEach(function (rc) {
        qd.push(S("circle", { cx: 170 + rc[1] * 90 + 41, cy: 167 + rc[0] * 70, r: 11, fill: C.teal, opacity: 0 }, g));
      });
      TX(g, 170, 420, "1 job queued by argmax EI", { "font-size": 15, fill: C.blue });
      TX(g, 170, 448, "+ 5 extra points chosen by MC roll-outs of pending outcomes", { "font-size": 15, fill: C.teal });
      var wc = TX(g, 170, 486, "", { "font-size": 17, fill: C.orange, "font-weight": 700 });
      return {
        update: function (t) {
          run.forEach(function (r, i2) {
            r.setAttribute("width", String(lerp(20, 78, ph(t, 0.05 + i2 * 0.05, 0.35))));
            r.setAttribute("opacity", ph(t, 0.05, 0.15) * 0.85);
          });
          qd.forEach(function (d, j) {
            d.setAttribute("opacity", String(ph(t, 0.35 + j * 0.09, 0.45 + j * 0.09)));
          });
          wc.textContent = "wall-clock to a good config: " + lerp(5.0, 1.6, ph(t, 0.4, 0.95)).toFixed(1) + "x";
        }
      };
    }
  );

  /* ---- 6. Headline: CIFAR-10 ---- */
  step(
    "Nine CIFAR-10 hyperparameters tuned by GP-EI-MCMC beat the human expert and the published state of the art by over 3%.",
    "Snoek, Larochelle & Adams, NIPS 2012 — Bayesian optimization becomes a practical tool for ML.",
    function (g) {
      var base = 430, scale = 16; /* px per % error */
      var bars = [
        { x: 120, h: 18, colr: C.red, lab: "human expert / SOTA", val: "18.0%" },
        { x: 380, h: 14.98, colr: C.teal, lab: "GP-EI-MCMC (this paper)", val: "14.98%" }
      ];
      S("line", { x1: 80, y1: base, x2: 560, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var vals = [], rects = [], i;
      bars.forEach(function (b, j) {
        var r = S("rect", { x: b.x, y: base, width: 130, height: 0, rx: 8, fill: b.colr, opacity: 0.9 }, g);
        rects.push(r);
        TX(g, b.x + 65, base + 30, b.lab, { "font-size": 15, "text-anchor": "middle", fill: C.sub });
        vals.push(TX(g, b.x + 65, base - 12, "", { "font-size": 26, "text-anchor": "middle", "font-weight": 800, fill: b.colr }));
      });
      var delta = TX(g, 580, 272, "", { "font-size": 20, "text-anchor": "start", "font-weight": 800, fill: C.teal, opacity: 0 });
      TX(g, 580, 200, "three-layer CNN, 9 hyperparameters,", { "font-size": 16, fill: C.sub });
      TX(g, 580, 224, "5 runs, CIFAR-10 test error", { "font-size": 16, fill: C.sub });
      TX(g, 580, 316, "tuning beats the expert who tuned by hand", { "font-size": 16, fill: C.orange });
      return {
        update: function (t) {
          for (var j = 0; j < 2; j++) {
            var h = bars[j].h * scale * ph(t, 0.1 + j * 0.25, 0.45 + j * 0.25);
            rects[j].setAttribute("height", String(h));
            rects[j].setAttribute("y", String(base - h));
            var v = bars[j].h * ph(t, 0.1 + j * 0.25, 0.45 + j * 0.25);
            vals[j].textContent = v.toFixed(2) + "%";
            vals[j].setAttribute("y", String(base - h - 12));
          }
          delta.textContent = "-3.02 points — over 3% better";
          delta.setAttribute("opacity", ph(t, 0.75, 0.9));
        }
      };
    }
  );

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
    TX(svg, 40, 54, "Bayesian optimization for hyperparameter tuning", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Snoek, Larochelle & Adams (NIPS 2012): fit a GP, maximize expected improvement, run in parallel.", { "font-size": 17, fill: C.sub });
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