/* spectral-bias-icml2019.js — animation for "On the Spectral Bias of Neural Networks"
   — Rahaman et al. — ICML 2019 (arXiv 1806.08734).
   5 scenes: target sinusoids -> training low-first -> Theorem 1 decay -> robustness -> manifolds + headline.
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

  /* target: three equal-amplitude sinusoids, kappa = (5, 20, 50) */
  var KF = [5, 20, 50], AM = [1, 1, 1], PH = [0.4, 1.7, 2.9];
  function waveAt(x, comp) {
    var s = 0;
    for (var i = 0; i < KF.length; i++) s += AM[i] * Math.sin(2 * Math.PI * KF[i] * x + PH[i]);
    return s / 3;
  }
  /* path of the full target over x in [0,1] mapped to [x0,x1] around yc with amp a */
  function wavePath(x0, x1, yc, a, upto) {
    var d = "", N = 240, n = Math.max(2, Math.floor(N * upto));
    for (var i = 0; i <= n; i++) {
      var x = i / N;
      d += (i ? "L" : "M") + (x0 + x * (x1 - x0)).toFixed(1) + "," + (yc - waveAt(x) * a).toFixed(1);
    }
    return d;
  }

  /* ================= Scene 1 — the target signal ================= */
  step("Step 1: The target is a superposition of sinusoids  \u03bb(z) = \u03a3 A\u1d62 sin(2\u03c0k\u1d62z + \u03c6\u1d62)  with equal amplitudes A\u1d62 = 1 at k = 5, 20, 50 (Fig. 1-2 setup). A 6-layer, 256-wide ReLU net sees 200 equally spaced samples and trains with full-batch gradient descent.",
    "Ground truth is known frequency by frequency — the learned spectrum can be scored against it",
    function (g) {
      var x0 = 60, x1 = 500, yc = 270, a = 85;
      S("line", { x1: x0, y1: yc, x2: x1, y2: yc, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, x0, 150, "TARGET  \u03bb(z) ON [0,1]", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var path = S("path", { d: wavePath(x0, x1, yc, a, 0), fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      /* three component labels */
      var comps = [5, 20, 50].map(function (k, i) {
        var grp = S("g", {}, g);
        var cx = x0 + 60 + i * 150;
        S("rect", { x: cx - 34, y: 372, width: 100, height: 26, rx: 6, fill: "none", stroke: C.grey, "stroke-width": 1.2 }, grp);
        TX(grp, cx + 16, 390, "k = " + k + ", A = 1", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
        return grp;
      });
      /* spectrum bars, right */
      TX(g, 620, 150, "SPECTRUM (GROUND TRUTH)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      S("line", { x1: 600, y1: 340, x2: 900, y2: 340, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = KF.map(function (k, i) {
        return S("rect", { x: 640 + i * 90, y: 340 - 130, width: 46, height: 130, rx: 4, fill: C.blue }, g);
      });
      bars.forEach(function (b, i) { TX(g, 663 + i * 90, 362, "k=" + KF[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle" }); });
      TX(g, 600, 400, "equal heights = equal amplitudes", { "font-size": 12, fill: C.dim });
      return {
        update: function (t) {
          path.setAttribute("d", wavePath(x0, x1, yc, a, ease(clamp(t * 1.6, 0, 1))));
          for (var c = 0; c < comps.length; c++) comps[c].setAttribute("opacity", clamp((t - 0.35) * 5 - c * 0.5, 0, 1));
          for (var i = 0; i < bars.length; i++) {
            var gr = clamp((t - 0.55) * 4 - i * 0.4, 0, 1);
            bars[i].setAttribute("height", (130 * gr).toFixed(1));
            bars[i].setAttribute("y", (340 - 130 * gr).toFixed(1));
          }
        }
      };
    });

  /* ================= Scene 2 — training fits low frequencies first ================= */
  step("Step 2: Watch the learned curve appear (Fig. 2). By iteration 100 the slow wave is fitted; medium frequencies follow; the sharp k = 50 spikes are only tracked near 80,000 iterations — even though all amplitudes are equal. The spectrum columns light up left to right, low k first.",
    "Spectral bias: fitting order is set by frequency, not by amplitude",
    function (g) {
      var x0 = 60, x1 = 500, yc = 240, a = 75;
      S("line", { x1: x0, y1: yc, x2: x1, y2: yc, stroke: C.line, "stroke-width": 1 }, g);
      S("path", { d: wavePath(x0, x1, yc, a, 1), fill: "none", stroke: C.blue, "stroke-width": 1.5, opacity: 0.35 }, g);
      TX(g, x0, 140, "LEARNED (GREEN) vs TARGET (FAINT BLUE)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var learned = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var iterTx = TX(g, x1, 140, "iteration 0", { "font-size": 13, fill: C.orange, "text-anchor": "end", "font-weight": 700 });
      /* partial-sum curve: component i arrives at staggered times */
      var STARTS = [0.02, 0.34, 0.62], RATES = [3.2, 3.2, 3.2];
      function learnedPath() {
        var d = "", N = 240;
        for (var i = 0; i <= N; i++) {
          var x = i / N, s = 0;
          for (var c = 0; c < KF.length; c++) {
            var ac = ease(clamp((tCur - STARTS[c]) * RATES[c], 0, 1));
            s += ac * AM[c] * Math.sin(2 * Math.PI * KF[c] * x + PH[c]);
          }
          d += (i ? "L" : "M") + (x0 + x * (x1 - x0)).toFixed(1) + "," + (yc - s / 3 * a).toFixed(1);
        }
        return d;
      }
      var tCur = 0;
      /* spectrum column row: k = 5..50 */
      var cols = [];
      TX(g, 60, 356, "SPECTRUM FITTED — COLUMN OPACITY = FRACTION FITTED", { "font-size": 12, "font-weight": 800, fill: C.sub });
      for (var j = 0; j < 10; j++) {
        var grp = S("g", {}, g);
        S("rect", { x: 60 + j * 46, y: 372, width: 34, height: 52, rx: 4, fill: C.teal }, grp);
        TX(grp, 77 + j * 46, 442, String(5 * (j + 1)), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
        cols.push(grp);
      }
      TX(g, 560, 400, "low k first", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      arrowHead(650, 396, "r", C.teal, g);
      TX(g, 680, 400, "high k last", { "font-size": 12.5, fill: C.dim, "font-weight": 700 });
      return {
        update: function (t) {
          tCur = t;
          learned.setAttribute("d", learnedPath());
          iterTx.textContent = "iteration " + Math.round(clamp(t, 0, 1) * 80000).toLocaleString("en-US");
          for (var c = 0; c < cols.length; c++) {
            var th = 0.12 + c * 0.078;
            cols[c].setAttribute("opacity", clamp((t - th) * 9, 0, 1));
          }
        }
      };
    });

  /* ================= Scene 3 — Theorem 1: the spectrum decays with k ================= */
  step("Step 3: Theorem 1 makes this structural: every ReLU net's Fourier spectrum is a rational function  \u2211 C\u2099(\u03b8,k)\u00b71(k)/k\u207f\u207a\u00b9  — generic decay k^(-d-1), slowest possible k^(-2) when k \u22a5 a face. Forcing amplitude at high k means growing weight norms (Eq. 7): the six layer norms stay flat, then rise exactly when the high frequency must be fitted.",
    "High frequencies are suppressed by the denominator — the numerator is bounded by layer norms",
    function (g) {
      /* left: decay curves, log-ish axes */
      var x0 = 80, x1 = 430, y0 = 170, y1 = 400;
      S("line", { x1: x0, y1: y1, x2: x1, y2: y1, stroke: C.line, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: y0, x2: x0, y2: y1, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, x0, 150, "AMPLITUDE vs FREQUENCY k", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      TX(g, x1 - 40, y1 + 24, "k \u2192", { "font-size": 12, fill: C.dim });
      TX(g, x0 - 10, y0 + 6, "|f\u0303|", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      function decayPath(p) {
        var d = "", N = 120;
        for (var i = 0; i <= N; i++) {
          var k = 2 * Math.pow(2, (i / N) * 5); /* 2 .. 64 */
          var y = y1 - (y1 - y0 - 20) * Math.pow(2 / k, p) * 0.92;
          d += (i ? "L" : "M") + (x0 + (i / N) * (x1 - x0)).toFixed(1) + "," + y.toFixed(1);
        }
        return d;
      }
      var c6 = S("path", { d: decayPath(6), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var c2 = S("path", { d: decayPath(2), fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, g);
      var l6 = TX(g, 330, 250, "generic  k^(-d-1)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var l2 = TX(g, 330, 190, "slowest  k^(-2)", { "font-size": 13, fill: C.red, "font-weight": 700 });
      /* right: layer norms */
      TX(g, 560, 150, "LAYER SPECTRAL NORMS", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var norms = [];
      for (var i = 0; i < 6; i++) {
        var d = "", N = 100;
        for (var j = 0; j <= N; j++) {
          var x = j / N;
          var y = 380 - 14 * i - 90 * Math.pow(clamp((x - 0.55) / 0.45, 0, 1), 2) * (1 + i * 0.08);
          d += (j ? "L" : "M") + (560 + x * 320).toFixed(1) + "," + y.toFixed(1);
        }
        norms.push(S("path", { d: d, fill: "none", stroke: C.grey, "stroke-width": 2 }, g));
      }
      S("line", { x1: 560, y1: 392, x2: 880, y2: 392, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 700, 416, "training iterations \u2192", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var note = TX(g, 560, 176, "norms rise only when k = 50 arrives", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
      var full6 = decayPath(6), full2 = decayPath(2);
      return {
        update: function (t) {
          var r6 = ease(clamp(t * 1.8, 0, 1));
          c6.setAttribute("d", r6 >= 1 ? full6 : partial(decayPath(6), r6));
          var r2 = ease(clamp((t - 0.25) * 1.8, 0, 1));
          c2.setAttribute("d", r2 >= 1 ? full2 : partial(decayPath(2), r2));
          l6.setAttribute("opacity", clamp((t - 0.4) * 5, 0, 1));
          l2.setAttribute("opacity", clamp((t - 0.55) * 5, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.6) * 4, 0, 1));
          for (var i = 0; i < norms.length; i++) {
            norms[i].setAttribute("opacity", clamp((t - 0.15) * 3 - i * 0.1, 0, 1));
            norms[i].setAttribute("stroke", t > 0.6 ? C.orange : C.grey);
          }
        }
      };
      function partial(d, frac) {
        var pts = d.split("L"), n = Math.max(2, Math.floor(pts.length * frac));
        return pts.slice(0, n).join("L");
      }
    });
  /* ================= Scene 4 — robustness: perturbations kill high k ================= */
  step("Step 4: Add isotropic Gaussian noise \u03b4\u03b8 to the trained weights and re-measure (Fig. 3). Low-frequency mass survives perturbations that wipe out the high-frequency mass: high frequencies live in a tiny volume of parameter space. The spectral bias is baked into the parameterization, not just the training path.",
    "Same trained net — only the weights are nudged. Bass stays, treble vanishes.",
    function (g) {
      TX(g, 60, 150, "SPECTRAL MAGNITUDE AFTER PERTURBATION  \u03b8 \u2192 \u03b8 + \u03b4\u03b8", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var yBase = 380, bars = [], ghosts = [];
      for (var j = 0; j < 10; j++) {
        var h0 = 210 / Math.pow(j + 1, 0.85);
        ghosts.push(S("rect", { x: 70 + j * 50, y: yBase - h0, width: 36, height: h0, rx: 4, fill: "none", stroke: C.grey, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, g));
        bars.push(S("rect", { x: 70 + j * 50, y: yBase - h0, width: 36, height: h0, rx: 4, fill: C.teal }, g));
        TX(g, 88 + j * 50, 404, String(5 * (j + 1)), { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 60, y1: yBase, x2: 570, y2: yBase, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 60, 430, "target frequency k  \u2192   (dashed = before perturbation)", { "font-size": 12, fill: C.dim });
      /* right: interpretation panel */
      var low = S("g", {}, g);
      TX(low, 640, 190, "LOW k", { "font-size": 13, "font-weight": 800, fill: C.teal });
      TX(low, 640, 214, "persists down to", { "font-size": 12.5, fill: C.sub });
      TX(low, 640, 234, "large \u03b4", { "font-size": 12.5, fill: C.sub });
      var high = S("g", {}, g);
      TX(high, 640, 290, "HIGH k", { "font-size": 13, "font-weight": 800, fill: C.red });
      TX(high, 640, 314, "gone by \u03b4 \u2248 1:", { "font-size": 12.5, fill: C.sub });
      TX(high, 640, 334, "tiny parameter volume", { "font-size": 12.5, fill: C.sub });
      var deltaTx = TX(g, 640, 400, "\u03b4 = 0", { "font-size": 15, fill: C.orange, "font-weight": 800 });
      return {
        update: function (t) {
          var p = ease(clamp((t - 0.2) * 1.5, 0, 1));
          deltaTx.textContent = "\u03b4 = " + p.toFixed(2);
          for (var j = 0; j < bars.length; j++) {
            var shrink = clamp(p * (0.15 + j * 0.12), 0, 1); /* higher k shrinks more */
            var h0 = 210 / Math.pow(j + 1, 0.85);
            var h = h0 * (1 - shrink);
            bars[j].setAttribute("height", Math.max(2, h).toFixed(1));
            bars[j].setAttribute("y", (yBase - Math.max(2, h)).toFixed(1));
            bars[j].setAttribute("fill", shrink > 0.75 ? C.red : C.teal);
            ghosts[j].setAttribute("opacity", clamp(t * 3, 0, 1) * 0.8);
          }
          low.setAttribute("opacity", clamp((t - 0.5) * 4, 0, 1));
          high.setAttribute("opacity", clamp((t - 0.6) * 4, 0, 1));
        }
      };
    });

  /* ================= Scene 5 — manifolds hand the net high frequencies ================= */
  step("Step 5: But geometry can beat the bias (Figs. 8-9). Put the same target on a flower manifold \u03b3_L — a circle whose radius wiggles L times. Stationary phase (Eq. 15: l = J\u03b3(z\u0304)k) says the embedding's own oscillation multiplies the fundamental into high harmonics, so accuracy stays bright at 400 Hz for L = 20 while the circle (L = 0) fails past ~200 Hz.",
    "Headline: nets fit bass first — unless the data manifold itself supplies the treble",
    function (g) {
      /* left: circle -> flower, animated petals */
      TX(g, 60, 150, "\u03b3_L(z): R(z) = 1 + \u00bd sin(2\u03c0Lz)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var cx = 170, cy = 290, R = 95;
      var fl = S("path", { d: "", fill: "none", stroke: C.purple, "stroke-width": 2.5 }, g);
      S("circle", { cx: cx, cy: cy, r: R * 0.5, fill: "none", stroke: C.grey, "stroke-width": 1, "stroke-dasharray": "3 4" }, g);
      var labL = TX(g, cx, 430, "L = 0  (circle)", { "font-size": 13, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      /* right: accuracy heat rows */
      TX(g, 430, 150, "TRAINING ACCURACY vs (k, L)  — FIG. 9", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var rows = [0, 6, 13, 20], cells = [];
      for (var r = 0; r < rows.length; r++) {
        TX(g, 430, 196 + r * 52, "L=" + rows[r], { "font-size": 12.5, fill: C.sub, "font-weight": 700 });
        for (var c = 0; c < 10; c++) {
          var reach = 0.25 + rows[r] * 0.037; /* more petals -> reach further */
          var ok = c / 9 <= reach;
          cells.push({ el: S("rect", { x: 480 + c * 42, y: 180 + r * 52, width: 36, height: 38, rx: 4, fill: ok ? C.teal : C.red, opacity: 0 }, g), row: r, col: c, ok: ok });
        }
        TX(g, 920, 196 + r * 52, "", { "font-size": 10, fill: C.dim });
      }
      TX(g, 480, 404, "k \u2192  50", { "font-size": 11.5, fill: C.dim });
      TX(g, 852, 404, "400", { "font-size": 11.5, fill: C.dim, "text-anchor": "end" });
      TX(g, 430, 432, "teal = fitted, red = fails", { "font-size": 12, fill: C.dim });
      var head = TX(g, 60, 480, "", { "font-size": 15, fill: C.ink, "font-weight": 800 });
      return {
        update: function (t) {
          var L = 20 * ease(clamp(t * 1.6, 0, 1));
          var d = "", N = 220;
          for (var i = 0; i <= N; i++) {
            var z = i / N, th = 2 * Math.PI * z;
            var rr = R * (1 + 0.5 * (L / 20) * Math.sin(2 * Math.PI * L * z)) * 0.72;
            d += (i ? "L" : "M") + (cx + rr * Math.cos(th)).toFixed(1) + "," + (cy + rr * Math.sin(th)).toFixed(1);
          }
          fl.setAttribute("d", d);
          labL.textContent = "L = " + Math.round(L) + (L < 0.5 ? "  (circle)" : "  (flower)");
          for (var i2 = 0; i2 < cells.length; i2++) {
            var cc = cells[i2];
            var th2 = 0.35 + cc.row * 0.1 + cc.col * 0.012;
            cc.el.setAttribute("opacity", clamp((t - th2) * 8, 0, 1) * (cc.ok ? 0.9 : 0.55));
          }
          head.textContent = "Spectral bias: gradient descent fits low frequencies first — manifold geometry can hand it the high ones.";
          head.setAttribute("opacity", clamp((t - 0.7) * 5, 0, 1));
        }
      };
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
    TX(svg, 40, 54, "On the Spectral Bias of Neural Networks", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Rahaman et al. — ICML 2019 — gradient descent fits bass before treble", { "font-size": 17, fill: C.sub });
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