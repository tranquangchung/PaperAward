/* vggt-cvpr2025 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/vggt-cvpr2025.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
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
  /* ---------- local scene helpers: card / line / arrow / barF ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 32, title, { "font-size": 16, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function line(parent, x, y, str, attrs) {
    return TX(parent, x, y, str, attrs || { "font-size": 15 });
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function barF(parent, x, y, w, label, value, max, color, unit) {
    var grp = S("g", {}, parent);
    if (label) TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 20, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 20, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 15, "", { "font-size": 15, "font-weight": 700, fill: color });
    function __set(t) {
      var v = value * clamp(t, 0, 1);
      fill.setAttribute("width", Math.max(0, w * v / max));
      if (unit === "%") vt.textContent = Math.round(v) + "%";
      else if (unit === "") vt.textContent = "";
      else if (unit) vt.textContent = v.toFixed(1) + unit;
      else vt.textContent = v.toFixed(2);
    }
    return { g: grp, __set: __set, tx: vt };
  }
  function mkbar(parent, x, y, w, value, color, max) {
    var m = max || 100;
    S("rect", { x: x, y: y, width: w, height: 11, rx: 4, fill: "rgba(255,255,255,0.05)", stroke: C.line, "stroke-width": 0.75 }, parent);
    var fill = S("rect", { x: x, y: y, width: 0, height: 11, rx: 4, fill: color }, parent);
    var vt = TX(parent, x + w + 10, y + 10, "", { "font-size": 13, "font-weight": 700, fill: color });
    return {
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / m));
        vt.textContent = v.toFixed(2);
      }
    };
  }  function fade(t, d, sp) { return clamp((t - d) * (sp || 4), 0, 1); }

  /* ---- scene 1: the classical U-curve and its sweet spot ---- */
  step("Classical theory: test error is U-shaped, with an optimal middle capacity.",
    "Too little capacity underfits; too much capacity overfits. That is the bias-variance trade-off.",
    function (g) {
      var o = [], i;
      var c1 = card(g, 40, 104, 460, 352, "CLASSICAL U-CURVE", C.ink);
      o.push(c1);
      S("line", { x1: 80, y1: 380, x2: 470, y2: 380, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: 80, y1: 150, x2: 80, y2: 380, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 200, 404, "model capacity", { "font-size": 13, fill: C.sub });
      TX(g, 52, 250, "test error", { "font-size": 13, fill: C.sub, transform: "rotate(-90 52 250)" });
      var pts = [], y;
      for (i = 0; i <= 48; i++) {
        var x = i / 48;
        y = 0.62 * Math.exp(-9 * x) + 0.55 * x * x + 0.06;
        pts.push((80 + x * 380).toFixed(1) + "," + (380 - y * 220).toFixed(1));
      }
      var curve = S("polyline", { points: pts.join(" "), fill: "none", stroke: C.blue, "stroke-width": 3 }, g);
      o.push(curve);
      var sx = 80 + 0.30 * 380, sy = 380 - (0.62 * Math.exp(-2.7) + 0.55 * 0.09 + 0.06) * 220;
      S("circle", { cx: sx, cy: sy, r: 7, fill: C.teal }, g);
      TX(g, sx - 46, sy - 16, "sweet spot", { "font-size": 14, "font-weight": 700, fill: C.teal });
      o.push(TX(g, 88, 172, "underfit", { "font-size": 13, fill: C.dim }));
      o.push(TX(g, 400, 172, "overfit", { "font-size": 13, fill: C.dim }));
      var c2 = card(g, 530, 104, 390, 352, "THE PROBLEM", C.orange);
      o.push(c2);
      var notes = ["Models kept growing anyway:", "millions of parameters,", "far more than training examples.", "", "Interpolating networks", "often generalize just fine.", "", "Two stories, one contradiction."];
      for (i = 0; i < notes.length; i++) TX(g, 556, 172 + i * 30, notes[i], { "font-size": 15, fill: i === 7 ? C.orange : C.ink, "font-weight": i === 7 ? 700 : 400 });
      var up = function (t) {
        for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.08));
      };
      return { update: up };
    });

  /* ---- scene 2: the RFF laboratory on MNIST ---- */
  step("A random Fourier feature model turns capacity into one number: N, the feature count.",
    "MNIST with n = 10^4 samples; fit the minimum-l2-norm interpolator for each N.",
    function (g) {
      var o = [], i;
      var c1 = card(g, 40, 104, 460, 240, "THE LAB: RANDOM FOURIER FEATURES", C.purple);
      o.push(c1);
      TX(g, 66, 176, "h(x) = a1 phi(x; v1) + ... + aN phi(x; vN)", { "font-size": 15, fill: C.ink });
      var lab = ["N random Gaussian directions v_k", "only coefficients a_k are learned", "N > n: unique min-norm solution"];
      for (i = 0; i < 3; i++) TX(g, 66, 214 + i * 30, lab[i], { "font-size": 14, fill: C.sub });
      var c2 = card(g, 530, 104, 390, 240, "THE SWEEP: MNIST, n = 10^4", C.teal);
      o.push(c2);
      var sw = ["grow N from tiny to huge", "train risk hits 0 once N >= n", "test risk peaks at N = 10^4"];
      for (i = 0; i < 3; i++) TX(g, 556, 176 + i * 32, sw[i], { "font-size": 15, fill: i === 2 ? C.teal : C.ink, "font-weight": i === 2 ? 700 : 400 });
      var c3 = card(g, 40, 364, 880, 92, null, C.ink);
      o.push(c3);
      TX(g, 66, 402, "At the threshold the predictor \"has no predictive ability for classification\";", { "font-size": 16, "font-weight": 700, fill: C.orange });
      TX(g, 66, 432, "yet past it, the kernel-limit machine beats every finite N. Zero training error, better test error.", { "font-size": 15, fill: C.ink });
      var up = function (t) {
        for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.09));
      };
      return { update: up };
    });

  /* ---- scene 3: headline - the double descent curve ---- */
  step("Double descent: risk falls, spikes at the interpolation threshold, then falls again.",
    "Training risk (dashed) hits zero at N = n; test risk (solid) peaks there, then descends.",
    function (g) {
      var o = [], i;
      var x0 = 96, x1 = 880, yb = 400, yt = 150, xt = x0 + 0.44 * (x1 - x0);
      S("line", { x1: x0, y1: yb, x2: x1, y2: yb, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: x0, y1: yt - 10, x2: x0, y2: yb, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, x0 + 300, yb + 26, "capacity N  (growing)", { "font-size": 13, fill: C.sub });
      TX(g, 46, 260, "risk", { "font-size": 13, fill: C.sub, transform: "rotate(-90 46 260)" });
      var tp = [], pp = [], xx, yy;
      for (i = 0; i <= 64; i++) {
        xx = i / 64;
        var spike = 0.52 * Math.exp(-Math.pow(xx - 0.44, 2) / 0.0032);
        yy = 0.66 * Math.exp(-9 * xx) + spike + (0.16 - 0.07 * xx);
        tp.push((x0 + xx * (x1 - x0)).toFixed(1) + "," + (yb - yy * 215).toFixed(1));
        var tr = xx < 0.44 ? 0.60 * Math.exp(-9 * xx) + 0.05 : 0.02;
        pp.push((x0 + xx * (x1 - x0)).toFixed(1) + "," + (yb - tr * 215).toFixed(1));
      }
      var trainC = S("polyline", { points: pp.join(" "), fill: "none", stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, g);
      o.push(trainC);
      var testC = S("polyline", { points: tp.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
      o.push(testC);
      o.push(S("line", { x1: xt, y1: yt - 6, x2: xt, y2: yb, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "4 5" }, g));
      o.push(TX(g, xt + 10, yt + 6, "interpolation threshold: N = n", { "font-size": 14, "font-weight": 700, fill: C.red }));
      o.push(TX(g, xt - 100, yb - 100, "peak", { "font-size": 14, "font-weight": 800, fill: C.teal }));
      o.push(TX(g, 640, 200, "modern regime: zero train risk,", { "font-size": 14, fill: C.ink }));
      o.push(TX(g, 640, 222, "test risk below the sweet spot", { "font-size": 14, fill: C.ink }));
      o.push(TX(g, 130, 200, "classical regime: the U-curve", { "font-size": 14, fill: C.dim }));
      var lg = S("g", {}, g);
      S("line", { x1: 640, y1: 128, x2: 676, y2: 128, stroke: C.teal, "stroke-width": 3 }, lg);
      TX(lg, 684, 133, "test risk", { "font-size": 13, fill: C.sub });
      S("line", { x1: 776, y1: 128, x2: 812, y2: 128, stroke: C.orange, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, lg);
      TX(lg, 820, 133, "training risk", { "font-size": 13, fill: C.sub });
      o.push(lg);
      o.push(TX(g, 96, 460, "Same shape on MNIST (RFF, FCNN), random forests, and a synthetic model.", { "font-size": 16, "font-weight": 700, fill: C.teal }));
      var up = function (t) {
        for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.07));
      };
      return { update: up };
    });

  /* ---- scene 4: mechanism - the norm peaks at the threshold ---- */
  step("Why it works: past the threshold, bigger classes hold smaller-norm interpolators.",
    "10 points, random ReLU features: min-norm solution is 695 at N = 40 vs 159 at N = 4000.",
    function (g) {
      function pbar(x, y, w, label, v, color) {
        var grp = S("g", {}, g);
        TX(grp, x, y - 10, label, { "font-size": 15, fill: C.sub });
        S("rect", { x: x, y: y, width: w, height: 26, rx: 7, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
        var fill = S("rect", { x: x, y: y, width: 0, height: 26, rx: 7, fill: color }, grp);
        TX(grp, x + w + 14, y + 19, String(v), { "font-size": 17, "font-weight": 800, fill: color });
        return { g: grp, __set: function (t) { fill.setAttribute("width", Math.max(0, w * (v / 720) * clamp(t, 0, 1))); } };
      }
      var o = [];
      var c1 = card(g, 40, 104, 560, 210, "COEFFICIENT NORM AT THE THRESHOLD", C.red);
      o.push(c1);
      var b1 = pbar(66, 170, 360, "at threshold: N = 40", 695, C.red);
      var b2 = pbar(66, 250, 360, "100x capacity: N = 4000", 159, C.teal);
      TX(g, 66, 300, "(norms scaled by sqrt(N); toy: 10 training points)", { "font-size": 13, fill: C.dim });
      var c2 = card(g, 630, 104, 290, 210, "READ THIS AS", C.teal);
      o.push(c2);
      var notes = ["the norm peaks", "exactly where fitting", "first becomes possible", "", "extra capacity = extra", "regularization"];
      for (var i = 0; i < notes.length; i++) TX(g, 656, 168 + i * 26, notes[i], { "font-size": 15, fill: i === 5 ? C.teal : C.ink, "font-weight": i === 5 ? 700 : 400 });
      var c3 = card(g, 40, 340, 880, 116, null, C.ink);
      o.push(c3);
      TX(g, 66, 380, "Minimum-norm fitting is the Occam's razor the U-curve assumed.", { "font-size": 16, "font-weight": 700, fill: C.ink });
      TX(g, 66, 410, "Gradient descent from zero init and GP posterior mean pick the SAME min-norm solution.", { "font-size": 15, fill: C.sub });
      TX(g, 66, 438, "Over-parameterized models are also easier to optimize.", { "font-size": 15, fill: C.sub });
      var up = function (t) {
        for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, 0.1));
        b1.__set(fade(t, 0.2));
        b2.__set(fade(t, 0.45));
      };
      return { update: up };
    });

  /* ---- scene 5: evidence across model families (headline) ---- */
  step("The threshold marks the peak in every family tested — and the second descent follows.",
    "Interpolation threshold = smallest capacity that fits all n training points exactly.",
    function (g) {
      var o = [], i;
      var rows = [
        ["Random Fourier features", "MNIST, n = 10^4", "threshold N = 10^4", C.teal],
        ["FCNN, 1 hidden layer", "MNIST, n = 4*10^3", "threshold n*K = 4*10^4 params", C.blue],
        ["Random forests", "MNIST, n = 10^4", "threshold: dashed line in figure", C.purple],
        ["Synthetic model", "grid M = 4096, n = 256", "peak at N = n = 256", C.orange]
      ];
      var c1 = card(g, 40, 104, 880, 300, "WHERE THE PEAK SITS", C.ink);
      o.push(c1);
      TX(g, 66, 168, "MODEL", { "font-size": 13, "font-weight": 700, fill: C.dim });
      TX(g, 350, 168, "DATA", { "font-size": 13, "font-weight": 700, fill: C.dim });
      TX(g, 600, 168, "PEAK LOCATION", { "font-size": 13, "font-weight": 700, fill: C.dim });
      for (i = 0; i < rows.length; i++) {
        var y = 200 + i * 48;
        S("rect", { x: 56, y: y - 22, width: 848, height: 40, rx: 8, fill: "rgba(255,255,255,0.03)", stroke: C.line }, g);
        TX(g, 66, y + 4, rows[i][0], { "font-size": 15, fill: rows[i][3], "font-weight": 700 });
        TX(g, 350, y + 4, rows[i][1], { "font-size": 14, fill: C.ink });
        TX(g, 600, y + 4, rows[i][2], { "font-size": 14, fill: C.sub });
      }
      var c2 = card(g, 40, 420, 880, 60, null, C.teal);
      o.push(c2);
      TX(g, 66, 458, "Bigger is not just survivable — past the threshold it beats the classical sweet spot.", { "font-size": 17, "font-weight": 800, fill: C.teal });
      var up = function (t) {
        for (var k = 0; k < o.length; k++) o[k].setAttribute("opacity", fade(t, k * 0.09));
      };
      return { update: up };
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
    TX(svg, 40, 54, "Double Descent: Bigger Can Beat the U-Curve", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "PNAS 2019: sweep capacity, watch test risk peak at N = n, then fall again.", { "font-size": 17, fill: C.sub });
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