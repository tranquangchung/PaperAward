/* Glow: Generative Flow with Invertible 1x1 Convolutions — animated explainer.
 * Diederik P. Kingma, Prafulla Dhariwal — NeurIPS 2018.
 * PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Same engine/style as assets/anim/han-pruning-nips2015.js.
 * Usage: <script src="assets/anim/glow-neurips2018.js"></script>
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
      [x2 - L * Math.cos(ang + sp), y2 + L * 0 + 0]];
    p[2] = [x2 - L * Math.cos(ang + sp), y2 - L * Math.sin(ang + sp)];
    var d = "M" + p[0][0].toFixed(1) + " " + p[0][1].toFixed(1) +
      " L" + p[1][0].toFixed(1) + " " + p[1][1].toFixed(1) +
      " L" + p[2][0].toFixed(1) + " " + p[2][1].toFixed(1) + " Z";
    S("path", { d: d, fill: color }, g);
    return g;
  }
  /* polyline with progressive draw: returns {el, set(e)} */
  function drawPath(g, pts, color, w) {
    var el = S("path", { d: path(pts), fill: "none", stroke: color, "stroke-width": w || 3, "stroke-linecap": "round", "stroke-linejoin": "round" }, g);
    var total = 0, i;
    for (i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    el.setAttribute("stroke-dasharray", total);
    return {
      el: el,
      set: function (e) { el.setAttribute("stroke-dashoffset", total * (1 - e)); el.setAttribute("opacity", e > 0.001 ? 1 : 0); }
    };
  }

  /* ============ scene builders ============ */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* helper: horizontal channel bar of n cells */
  function chBar(g, x, y, w, h, n, color, label) {
    var cw = w / n, i;
    for (i = 0; i < n; i++) {
      S("rect", { x: x + i * cw, y: y, width: cw - 2, height: h, rx: 3, fill: color, opacity: 0.9 }, g);
    }
    if (label) TX(g, x, y - 8, label, { "font-size": 14, fill: C.dim });
    return cw;
  }

  /* ---- Scene 1: RealNVP's problem — fixed permutation + additive coupling ---- */
  step(
    "RealNVP: each coupling layer transforms only half the channels; a fixed permutation shuffles the rest.",
    "Half a passes through, half b is transformed; channels mix only via a fixed reverse/random order.",
    function (g) {
      var X0 = 120, X1 = 840, cw;
      TX(g, 120, 130, "4 channels through 2 RealNVP steps", { "font-size": 20, fill: C.ink, "font-weight": 700 });
      /* step 1: coupling touches only half b */
      TX(g, 120, 175, "step 1: coupling", { "font-size": 15, fill: C.dim });
      cw = chBar(g, X0, 190, 360, 34, 4, C.teal, "");
      S("rect", { x: X0 + 2 * cw, y: 186, width: 2 * cw, height: 42, rx: 5, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      TX(g, X0 + 2 * cw + 6, 250, "half b: x·s+t", { "font-size": 14, fill: C.orange });
      TX(g, X0 + 8, 250, "half a: untouched", { "font-size": 14, fill: C.dim });
      ARR(g, 520, 207, 600, 207, C.grey, 2.5);
      TX(g, 545, 195, "fixed", { "font-size": 14, fill: C.red });
      TX(g, 528, 228, "perm", { "font-size": 14, fill: C.red });
      /* step 2: after reversal */
      TX(g, 640, 175, "after reversing channel order", { "font-size": 15, fill: C.dim });
      chBar(g, 640, 190, 220, 34, 4, C.blue, "");
      /* channel identity tracks */
      var lines = [], i, cols = [C.teal, C.orange, C.purple, C.red], names = ["ch1", "ch2", "ch3", "ch4"];
      for (i = 0; i < 4; i++) {
        var lx = 120 + i * 90;
        TX(g, lx, 320, names[i], { "font-size": 15, fill: cols[i] });
        var ln = S("path", { d: "", fill: "none", stroke: cols[i], "stroke-width": 2.5 }, g);
        lines.push(ln);
      }
      /* static crossing curves: reverse permutation swaps ch1<->ch4, ch2<->ch3 */
      for (var k = 0; k < 4; k++) {
        var sx = 140 + k * 90, ex = 640 + (3 - k) * 55 + 10;
        lines[k].setAttribute("d", "M" + sx + " 300 C 420 360 560 268 " + ex + " 236");
      }
      function upd(t) {
        var e = ph(t, 0.35, 0.8);
        for (var i = 0; i < 4; i++) lines[i].setAttribute("opacity", e);
      }
      TX(g, 120, 420, "Problem: channels meet a network only after several fixed shuffles; additive coupling (s=1) only shifts.", { "font-size": 16, fill: C.sub });
      TX(g, 120, 448, "Glow's fix, one ingredient at a time →", { "font-size": 16, fill: C.teal, "font-weight": 700 });
      return { update: upd };
    }
  );

  /* ---- Scene 2: actnorm ---- */
  step(
    "Actnorm: one data pass sets per-channel scale and bias so activations are zero-mean, unit-variance — then they train as ordinary parameters.",
    "Batch-norm fails at minibatch 1 per PU; actnorm keeps no batch statistics — deep flows train fine.",
    function (g) {
      var i, X0 = 110, bw = 60, gap = 26;
      TX(g, 110, 130, "Activations entering a flow step (before actnorm)", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      /* messy bars left, normalized bars right */
      var messy = [0.9, 0.2, 1.0, 0.45], norm = [1, 1, 1, 1];
      var barsL = [], barsR = [], labs = ["ch1", "ch2", "ch3", "ch4"];
      TX(g, 110, 165, "raw (scale 3.1, drift +5.2)", { "font-size": 14, fill: C.red });
      for (i = 0; i < 4; i++) {
        var x = 110 + i * (bw + gap);
        S("rect", { x: x, y: 180, width: bw, height: 120, rx: 4, fill: C.grey }, g);
        barsL.push(S("rect", { x: x, y: 180, width: bw, height: 10, rx: 4, fill: C.red }, g));
        TX(g, x + 14, 322, labs[i], { "font-size": 14, fill: C.dim });
      }
      ARR(g, 440, 240, 540, 240, C.teal, 3);
      TX(g, 442, 220, "actnorm", { "font-size": 15, fill: C.teal, "font-weight": 700 });
      TX(g, 560, 165, "post-actnorm: μ=0, σ=1 per channel", { "font-size": 14, fill: C.teal });
      for (i = 0; i < 4; i++) {
        var x2 = 560 + i * (bw + gap);
        S("rect", { x: x2, y: 180, width: bw, height: 120, rx: 4, fill: C.grey }, g);
        barsR.push(S("rect", { x: x2, y: 180, width: bw, height: 10, rx: 4, fill: C.teal }, g));
        TX(g, x2 + 14, 322, labs[i], { "font-size": 14, fill: C.dim });
      }
      TX(g, 110, 380, "h′ = ρ((h − μ)/σ) · s + t     — initialized once from a minibatch (data-dependent init),", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      TX(g, 110, 408, "then s, t become regular trainable parameters, independent of the data. No batch statistics, ever.", { "font-size": 17, fill: C.sub });
      TX(g, 110, 448, "Why it matters: at 256×256, memory forces minibatch 1 per PU; batch-norm's variance becomes noise.", { "font-size": 16, fill: C.orange });
      return {
        update: function (t) {
          var e = ph(t, 0.15, 0.7), hL = 100 - 90 * e;
          for (var i = 0; i < 4; i++) {
            barsL[i].setAttribute("height", Math.max(6, messy[i] * 100 - 40 * e));
            barsL[i].setAttribute("y", 180 + (100 - Math.max(6, messy[i] * 100 - 40 * e)));
            barsL[i].setAttribute("fill", e > 0.5 ? C.dim : C.red);
            barsR[i].setAttribute("height", 6 + 94 * e * norm[i]);
            barsR[i].setAttribute("y", 180 + 120 - (6 + 94 * e * norm[i]));
          }
        }
      };
    }
  );

  /* ---- Scene 3: invertible 1x1 convolution ---- */
  step(
    "Invertible 1×1 conv: one matrix W mixes all channels at every pixel — a learned, fully connected generalization of the fixed permutation.",
    "log-det = h·w·log|det W|: one determinant per step; ~7% wallclock, +0.2% parameters.",
    function (g) {
      var i, j;
      TX(g, 110, 130, "y = xW — every channel feeds every channel", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      /* input channels */
      var cols = [C.teal, C.orange, C.purple, C.red];
      for (i = 0; i < 4; i++) {
        S("circle", { cx: 150, cy: 180 + i * 52, r: 16, fill: cols[i] }, g);
        TX(g, 178, 186 + i * 52, "ch" + (i + 1), { "font-size": 15, fill: C.dim });
      }
      /* matrix W */
      var W = [[0.7, -0.3, 0.5, 0.2], [0.2, 0.8, -0.4, 0.1], [-0.5, 0.4, 0.6, -0.3], [0.3, 0.1, 0.2, 0.8]];
      S("rect", { x: 330, y: 168, width: 170, height: 176, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 395, 190, "W (4×4)", { "font-size": 15, fill: C.blue, "font-weight": 700 });
      var cells = [];
      for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) {
        var cx = 355 + j * 34, cy = 226 + i * 28;
        cells.push(TX(g, cx, cy, W[i][j].toFixed(1), { "font-size": 14, fill: W[i][j] < 0 ? C.red : C.sub, "text-anchor": "middle" }));
      }
      /* output channels */
      for (i = 0; i < 4; i++) {
        S("circle", { cx: 640, cy: 180 + i * 52, r: 16, fill: cols[i], opacity: 0.55 }, g);
        TX(g, 668, 186 + i * 52, "ch" + (i + 1) + "′", { "font-size": 15, fill: C.dim });
      }
      var wires = [];
      for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) {
        wires.push({ el: S("line", { x1: 168, y1: 180 + i * 52, x2: 622, y2: 180 + j * 52, stroke: cols[i], "stroke-width": 1.6, opacity: 0 }, g), i: i, j: j });
      }
      TX(g, 110, 400, "log |det d y/d x| = h·w·log|det W|  — one determinant, not h·w of them.", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      TX(g, 110, 430, "det(W) is O(c³); LU parameterization (fixed P, learned L, U, s) brings it to O(c).", { "font-size": 16, fill: C.sub });
      TX(g, 110, 458, "Init W as a random rotation: log-det starts at 0, singular values stay near 1 — well-conditioned.", { "font-size": 16, fill: C.orange });
      return {
        update: function (t) {
          var e = ph(t, 0.1, 0.6);
          for (var k = 0; k < wires.length; k++) {
            var w = wires[k];
            w.el.setAttribute("opacity", (0.25 + 0.55 * ((w.i + w.j) % 2 === 0 ? 1 : 0.3)) * e);
          }
        }
      };
    }
  );
  /* ---- Scene 4: affine coupling ---- */
  step(
    "Affine coupling: split channels; a conv net reads half b and outputs scale s and shift t that affine-transform the other half.",
    "Zero-init the last conv → identity at start. log-det = Σ log|s| — no determinant needed.",
    function (g) {
      var i;
      TX(g, 110, 130, "One affine coupling layer (channel split, not spatial)", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      /* input split */
      TX(g, 110, 175, "x", { "font-size": 18, fill: C.sub });
      chBar(g, 140, 185, 300, 36, 8, C.teal, "");
      S("rect", { x: 140 + 4 * 37.5, y: 181, width: 4 * 37.5, height: 44, rx: 5, fill: "none", stroke: C.orange, "stroke-width": 2.5 }, g);
      TX(g, 140, 250, "xₐ (identity out)", { "font-size": 14, fill: C.teal });
      TX(g, 300, 250, "x_b (conditions)", { "font-size": 14, fill: C.orange });
      /* NN box */
      S("rect", { x: 240, y: 300, width: 220, height: 66, rx: 8, fill: "#141b23", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 258, 328, "NN(x_b): 3 conv layers", { "font-size": 15, fill: C.purple, "font-weight": 700 });
      TX(g, 258, 352, "512-ch ReLU hidden — last conv zero-init", { "font-size": 13, fill: C.dim });
      ARR(g, 380, 227, 360, 296, C.orange, 3);
      /* outputs s,t */
      TX(g, 500, 300, "s, t", { "font-size": 16, fill: C.blue, "font-weight": 700 });
      ARR(g, 466, 330, 560, 330, C.blue, 3);
      /* transformed half */
      TX(g, 560, 175, "y", { "font-size": 18, fill: C.sub });
      chBar(g, 590, 185, 300, 36, 8, C.teal, "");
      var hl = S("rect", { x: 590 + 4 * 37.5, y: 181, width: 4 * 37.5, height: 44, rx: 5, fill: "none", stroke: C.blue, "stroke-width": 2.5 }, g);
      TX(g, 590, 250, "xₐ passes through", { "font-size": 14, fill: C.teal });
      TX(g, 760, 250, "y_b = x_b·eˢ+t", { "font-size": 14, fill: C.blue });
      /* stretch visual: bars in half b grow with t */
      var bars = [];
      for (i = 0; i < 4; i++) {
        bars.push(S("rect", { x: 610 + i * 66, y: 320, width: 40, height: 10, rx: 3, fill: C.blue, opacity: 0.85 }, g));
        TX(g, 610 + i * 66, 358, "e^s₁..₄", { "font-size": 12, fill: C.dim });
      }
      TX(g, 110, 400, "h = xₐ ⊕ (exp(s(x_b)) ⊙ x_b + t(x_b))     log-det J = Σᵢ log|sᵢ|, half b only", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, 110, 430, "Identity at init (zero-init conv); s may go negative — affine, not additive, stays invertible.", { "font-size": 16, fill: C.sub });
      return {
        update: function (t) {
          var e = ph(t, 0.2, 0.75);
          for (var i = 0; i < 4; i++) {
            var h = 8 + 38 * e * (0.5 + 0.5 * ((i % 2) ? 1.4 : 0.7));
            bars[i].setAttribute("height", h);
            bars[i].setAttribute("y", 320 - h);
          }
        }
      };
    }
  );

  /* ---- Scene 5: multi-scale architecture ---- */
  step(
    "Multi-scale: at every level a 1×1 conv peels half the channels off to a learned Gaussian prior; the rest continue down to the next level.",
    "CelebA-HQ run: K=32 levels, L=6 splits, 5-bit images. bits/dim = sum of per-level log-dets.",
    function (g) {
      var i;
      TX(g, 110, 130, "K=32 levels: half the channels exit to a prior at every step", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      /* stacked levels */
      var tops = [];
      for (i = 0; i < 5; i++) {
        var y = 170 + i * 52, x = 300 - i * 26;
        S("rect", { x: x, y: y, width: 300 + i * 26, height: 40, rx: 6, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, x + 12, y + 26, "level " + (i + 1) + "  (actnorm → 1×1 conv → coupling)", { "font-size": 14, fill: C.sub });
        /* exit arrow to prior */
        ARR(g, x + 300 + i * 26 + 6, y + 20, 660, 160 + i * 10, C.orange, 2);
        tops.push(y);
      }
      /* priors column */
      TX(g, 668, 148, "learned Gaussian", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      TX(g, 668, 168, "priors (mean+diag)", { "font-size": 14, fill: C.dim });
      var pdots = [];
      for (i = 0; i < 5; i++) {
        pdots.push(S("circle", { cx: 668 + 8, cy: 196 + i * 26, r: 9, fill: C.orange, opacity: 0 }, g));
      }
      /* final latent + noise */
      TX(g, 110, 448, "latent z ~ N(0,I) → sample by inverting every level → 256×256 face in ≈130 ms (1080 Ti).", { "font-size": 17, fill: C.teal, "font-weight": 700 });
      ARR(g, 174, 190, 174, 400, C.teal, 3);
      TX(g, 190, 300, "z → x (reverse)", { "font-size": 14, fill: C.teal, transform: "rotate(-90 190 300)" });
      /* arrows between levels */
      for (i = 0; i < 4; i++) ARR(g, 300 - i * 26 + 150, 210 + i * 52, 300 - (i + 1) * 26 + 150, 210 + (i + 1) * 52, C.grey, 2);
      TX(g, 640, 420, "bits/dim = Σ levels", { "font-size": 15, fill: C.sub });
      return {
        update: function (t) {
          for (var i = 0; i < 5; i++) {
            pdots[i].setAttribute("opacity", 0.8 * ph(t, 0.1 + i * 0.13, 0.25 + i * 0.13));
          }
        }
      };
    }
  );

  /* ---- Scene 6: headline results ---- */
  step(
    "Every ingredient stacks up: Glow beats RealNVP on all six datasets, and 256×256 CelebA-HQ samples in 130 ms.",
    "bits/dim, lower is better: CIFAR-10 3.35 vs 3.49 · ImageNet-32 4.09 vs 4.28 · LSUN bedroom 2.38 vs 2.72.",
    function (g) {
      var i;
      TX(g, 110, 130, "Table 2 — bits/dim (lower is better)", { "font-size": 19, fill: C.ink, "font-weight": 700 });
      var data = [
        ["CIFAR-10", 3.49, 3.35],
        ["ImageNet 32²", 4.28, 4.09],
        ["ImageNet 64²", 3.98, 3.81],
        ["LSUN bedroom", 2.72, 2.38],
        ["LSUN tower", 2.81, 2.46],
        ["LSUN church-out", 3.08, 2.67]
      ];
      var x0 = 260, wmax = 380, ymax = 4.6, y0 = 170, bh = 30, gap = 40;
      /* gridlines */
      for (var v = 1; v <= 4; v++) {
        var gx = x0 + (v / ymax) * wmax;
        S("line", { x1: gx, y1: 150, x2: gx, y2: 170 + 6 * (bh + gap), stroke: C.line, "stroke-width": 1 }, g);
        TX(g, gx - 6, 145, String(v), { "font-size": 13, fill: C.dim });
      }
      var barsG = [], barsR = [], labT = [];
      for (i = 0; i < 6; i++) {
        var y = y0 + i * gap + 14;
        TX(g, 110, y + 22, data[i][0], { "font-size": 15, fill: C.sub });
        barsR.push(S("rect", { x: x0, y: y, width: 0, height: bh / 2, rx: 3, fill: C.grey }, g));
        barsG.push(S("rect", { x: x0, y: y + bh / 2 + 3, width: 0, height: bh / 2, rx: 3, fill: C.teal }, g));
        labT.push(TX(g, x0 + 8, y + 13, "", { "font-size": 13, fill: C.sub }));
        labT.push(TX(g, x0 + 8, y + bh + 8, "", { "font-size": 13, fill: C.ink, "font-weight": 700 }));
      }
      TX(g, 660, 190, "■ RealNVP", { "font-size": 14, fill: C.grey });
      TX(g, 660, 212, "■ Glow", { "font-size": 14, fill: C.teal });
      /* latency callout */
      S("rect", { x: 655, y: 250, width: 200, height: 110, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 672, 280, "sampling 256²", { "font-size": 15, fill: C.orange, "font-weight": 700 });
      TX(g, 672, 308, "≈130 ms", { "font-size": 26, fill: C.ink, "font-weight": 800 });
      TX(g, 672, 336, "on one 1080 Ti", { "font-size": 14, fill: C.dim });
      TX(g, 110, 440, "affine (+) + invertible 1×1 conv + actnorm: CIFAR-10 3.49 → 3.35, LSUN bedroom 2.72 → 2.38.", { "font-size": 16, fill: C.sub });
      return {
        update: function (t) {
          var e = ph(t, 0.05, 0.65);
          for (var i = 0; i < 6; i++) {
            var wr = (data[i][1] / ymax) * wmax * e, wg = (data[i][2] / ymax) * wmax * e;
            barsR[i].setAttribute("width", Math.max(2, wr));
            barsG[i].setAttribute("width", Math.max(2, wg));
            if (e > 0.9) {
              labT[i * 2].textContent = data[i][1].toFixed(2);
              labT[i * 2 + 1].textContent = data[i][2].toFixed(2);
              labT[i * 2].setAttribute("x", x0 + wr + 8);
              labT[i * 2 + 1].setAttribute("x", x0 + wg + 8);
            }
          }
        }
      };
    }
  );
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
    TX(svg, 40, 54, "Glow: flows that mix channels like convolutions", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Actnorm + invertible 1×1 conv + affine coupling: state-of-the-art likelihoods, faces sampled in 130 ms.", { "font-size": 17, fill: C.sub });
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