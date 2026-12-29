/* real-nvp-iclr2017 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/pyannote21-interspeech2023.js.
 * Usage: <script src="assets/anim/real-nvp-iclr2017.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 — the problem: no model was exact at all three jobs ============ */
  step("Step 1 — The problem (Section 5 of the paper): generative models must do three jobs - score data (likelihood), create new samples, and encode samples back to latents. Autoregressive models nail the likelihood but sample one pixel at a time; VAEs sample fast but only bound the likelihood; GANs make sharp images but have no likelihood at all. No architecture at the time did all three exactly.",
    "Exact density · exact sampling · exact inference - one model did not do all three.",
    function (g) {
      var a = [];
      function card(x, head, color, lines) {
        a.push(S("rect", { x: x, y: 124, width: 264, height: 176, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 18, 152, head, { "font-size": 14, "font-weight": 800, fill: color, opacity: 0 }));
        for (var i = 0; i < lines.length; i++) {
          a.push(TX(g, x + 18, 182 + i * 26, lines[i], { "font-size": 13.5, fill: C.sub, opacity: 0 }));
        }
      }
      card(55, "AUTOREGRESSIVE", C.orange, [
        "exact log-likelihood",
        "sharp samples",
        "but: sequential - one pass",
        "per pixel, slow generation"
      ]);
      card(348, "VAE", C.blue, [
        "fast parallel sampling",
        "encodes to latents",
        "but: likelihood is a bound",
        "samples often blurry"
      ]);
      card(641, "GAN", C.teal, [
        "sharpest samples",
        "usable latent space",
        "but: no likelihood at all",
        "no exact inference"
      ]);
      a.push(TX(g, 55, 342, "Real NVP's answer: one invertible map between images and Gaussians, whose", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 366, "Jacobian determinant is free - so likelihood, sampling and inference are ALL exact.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "model families compared" },
        { x: 480, c: C.teal, label: "jobs each must do" },
        { x: 760, c: C.purple, label: "exact at all three (then)" }
      ]);
      cnt.set(["3", "3", "0"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 2 — change of variables ============ */
  step("Step 2 — The big picture (Equations 2-3): pick a bijection f from images x to latents z and a simple prior pZ. The model density follows exactly: log pX(x) = log pZ(f(x)) + log|det Jf(x)|. Training maximizes this. Sampling draws z from the Gaussian and applies the inverse g(z) - exact, in parallel. Inference just evaluates f(x) - exact. The only hard part is the determinant: for a generic network it is intractable.",
    "One bijection, three exact operations. The catch: the Jacobian determinant.",
    function (g) {
      var a = [], arrow = arrowFn(a);
      /* left box: image */
      a.push(S("rect", { x: 70, y: 150, width: 210, height: 130, rx: 10, fill: "rgba(90,167,240,0.05)", stroke: C.blue, "stroke-width": 1.3, opacity: 0 }, g));
      for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
        a.push(S("rect", { x: 130 + c * 30, y: 166 + r * 28, width: 26, height: 26, rx: 3,
          fill: "rgba(90,167,240," + (0.08 + 0.1 * ((r + c) % 3)) + ")", stroke: C.line, "stroke-width": 1, opacity: 0 }, g));
      }
      a.push(TX(g, 175, 266, "x  —  image, 32 x 32 x 3", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      /* right: Gaussian bell */
      var d = "M 560 280";
      for (var i = 0; i <= 60; i++) {
        var u = -3 + 6 * i / 60;
        var y = 280 - 110 * Math.exp(-u * u / 2);
        d += " L " + (730 + 45 * u) + " " + y;
      }
      d += " L 830 280";
      a.push(S("path", { d: d, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 2.2, opacity: 0 }, g));
      a.push(S("line", { x1: 560, y1: 280, x2: 900, y2: 280, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 730, 305, "z  ~  N(0, I)   -  simple Gaussian prior", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      /* arrows both ways */
      arrow(300, 195, 545, 195, C.blue, g);
      a.push(TX(g, 422, 183, "f (x)  -  invertible map", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      arrow(545, 240, 300, 240, C.orange, g);
      a.push(TX(g, 422, 262, "g(z) = f⁻¹(z)  -  sampling", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      /* the equation */
      a.push(TX(g, 70, 352, "log pX(x) = log pZ( f(x) )  +  log | det ∂f(x) / ∂xᵀ |        (Eqs. 2-3)", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 70, 380, "Training = maximize this. The determinant term is the hard part - it is what coupling layers make free.", { "font-size": 14, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.blue, label: "one bijection" },
        { x: 480, c: C.teal, label: "exact operations" },
        { x: 760, c: C.red, label: "hard term: det J" }
      ]);
      cnt.set(["f", "3", "1"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 3 — affine coupling layer ============ */
  step("Step 3 — The fix (Equations 4-9): split the input in half. The first half passes through untouched; the second half is scaled by exp(s) and shifted by t, where s and t are deep CNNs that only look at the first half. Because of that one-way dependence the Jacobian is block-triangular, so its determinant is just exp of the sum of the scale outputs (Eq. 6) - one cheap forward pass, no inversion of s or t. On images the halves come from masks: a checkerboard and a channel-wise mask, alternating so every unit gets updated (Figure 4a).",
    "y_B = x_B ⊙ exp(s(x_A)) + t(x_A)  —  triangular Jacobian, free determinant.",
    function (g) {
      var a = [];
      var CW = 44, CY = 150;
      /* 8-cell vector: A identity, B transformed */
      for (var i = 0; i < 8; i++) {
        var x = 70 + i * (CW + 6);
        var col = i < 4 ? C.grey : C.blue;
        a.push(S("rect", { x: x, y: CY, width: CW, height: 44, rx: 6, fill: i < 4 ? "rgba(61,73,86,0.35)" : "rgba(90,167,240,0.18)", stroke: col, "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, x + CW / 2, CY + 28, i < 4 ? "A" : "B", { "font-size": 15, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      a.push(TX(g, 70, 132, "x  —  input vector (8 shown)", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      /* s,t networks fed by A only */
      a.push(S("rect", { x: 90, y: 236, width: 170, height: 46, rx: 8, fill: "rgba(192,132,252,0.08)", stroke: C.purple, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 175, 258, "s(·), t(·)", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 175, 274, "deep CNNs", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("line", { x1: 132, y1: 194, x2: 150, y2: 236, stroke: C.purple, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(S("line", { x1: 200, y1: 194, x2: 190, y2: 236, stroke: C.purple, "stroke-width": 1.5, opacity: 0 }, g));
      a.push(TX(g, 285, 244, "(A only - B cannot influence its own transform)", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      /* output row */
      a.push(TX(g, 70, 320, "y  —  output", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      for (i = 0; i < 8; i++) {
        var x2 = 70 + i * (CW + 6);
        a.push(S("rect", { x: x2, y: 330, width: CW, height: 44, rx: 6, fill: i < 4 ? "rgba(61,73,86,0.35)" : "rgba(45,212,167,0.16)", stroke: i < 4 ? C.grey : C.teal, "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, x2 + CW / 2, 358, i < 4 ? "A" : "yB", { "font-size": 13, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      }
      /* right column: equation + determinant + checkerboard */
      a.push(TX(g, 520, 150, "y_B = x_B ⊙ exp( s(x_A) ) + t(x_A)", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 520, 180, "Jacobian is block-triangular  →  (Eq. 6)", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 520, 208, "log det = Σⱼ s(x_A)ⱼ     -  one forward pass", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 }));
      /* checkerboard masks */
      function checker(cx, cy, title, inv) {
        for (var r = 0; r < 4; r++) for (var c2 = 0; c2 < 4; c2++) {
          var on = ((r + c2) % 2 === 0) !== inv;
          a.push(S("rect", { x: cx + c2 * 17, y: cy + r * 17, width: 16, height: 16, rx: 2,
            fill: on ? "rgba(90,167,240,0.55)" : "rgba(61,73,86,0.3)", stroke: C.line, "stroke-width": 0.7, opacity: 0 }, g));
        }
        a.push(TX(g, cx + 34, cy + 84, title, { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      checker(545, 266, "layer 1 mask", false);
      checker(655, 266, "layer 2 mask (flip)", true);
      a.push(TX(g, 780, 300, "alternate → every", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 780, 318, "unit updated", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 70, 410, "Masks implement the split on images: checkerboard (spatial) and channel-wise, alternating through the stack. Figure 4a.", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 4 — multi-scale architecture ============ */
  step("Step 4 — The full architecture (Section 3.6-3.7, Figure 3): each scale is three checkerboard couplings, then a squeeze that trades space for channels (an s x s x c tensor becomes s/2 x s/2 x 4c), then three channel-wise couplings. At every scale half of the dimensions are factored out as Gaussian latents (Eqs. 13-16) and the rest continue to the next, lower-resolution scale - until the last step works on a tiny 4 x 4 tensor with only checkerboard couplings. Factor-out keeps compute low AND spreads the loss through the network, so early latents learn local features.",
    "Squeeze → couple → factor out half → recurse. Deep on paper, cheap in practice.",
    function (g) {
      var a = [], arrow = arrowFn(a);
      function stage(x, y, w, h, title, sub, color) {
        a.push(S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "rgba(90,167,240,0.05)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + w / 2, y + 24, title, { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, x + w / 2, y + 44, sub, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      }
      /* main pipeline, left to right */
      stage(60, 140, 150, 64, "image", "32 x 32 x 3", C.grey);
      arrow(210, 172, 240, 172, C.blue, g);
      stage(245, 140, 170, 64, "3x checkerboard", "coupling layers", C.blue);
      arrow(415, 172, 445, 172, C.purple, g);
      stage(450, 140, 150, 64, "squeeze", "16 x 16 x 12", C.purple);
      arrow(600, 172, 630, 172, C.blue, g);
      stage(635, 140, 170, 64, "3x channel-wise", "coupling layers", C.blue);
      arrow(805, 172, 835, 172, C.purple, g);
      stage(840, 140, 100, 64, "squeeze", "8 x 8 x 48", C.purple);
      /* factor-out arrows dropping down */
      arrow(330, 204, 330, 258, C.teal, g);
      arrow(720, 204, 720, 258, C.teal, g);
      a.push(S("rect", { x: 270, y: 262, width: 120, height: 44, rx: 8, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 330, 282, "z₁ ~ Gaussian", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 330, 298, "half the dims exit", { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(S("rect", { x: 660, y: 262, width: 120, height: 44, rx: 8, fill: "rgba(45,212,167,0.10)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 720, 282, "z₂ ~ Gaussian", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 720, 298, "half the dims exit", { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* final scale note */
      a.push(TX(g, 525, 282, "…recurse to 4 x 4 x c,", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 525, 300, "then 4 checkerboard couplings.", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      /* notes */
      a.push(TX(g, 60, 344, "Squeeze (Figure 3 right): each s x s block becomes one 2 x 2 cell x 4 channels - resolution halves,", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 364, "channels quadruple. Hidden features of the coupling CNNs double as these squeezed resolutions.", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 60, 392, "Factor-out: half the variables exit as Gaussians at every scale (Eqs. 13-16) - keeps the deep stack cheap.", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.purple, label: "squeeze: space → channels" },
        { x: 480, c: C.teal, label: "dims factored out per scale" },
        { x: 760, c: C.blue, label: "couplings per scale" }
      ]);
      cnt.set(["÷2 res", "½ → z", "3 + 3"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 5 — Table 1: bits/dim ============ */
  step("Step 5 — The numbers (Table 1, bits/dim on CIFAR-10): PixelRNN, an autoregressive model, gets 3.00 - but it conditions on every previous pixel, an expressivity advantage flows have do not have. IAF-VAE: < 3.28. Real NVP: 3.49. ConvDRAW: < 3.59. The same stack also reaches 4.28 bits/dim on ImageNet 32x32, 3.98 on ImageNet 64x64, 2.72 on LSUN bedroom and 3.02 on CelebA - all with exact likelihood, no autoregression, sampling fully parallel.",
    "CIFAR-10 bits/dim: Real NVP 3.49, within reach of autoregressive upper bounds.",
    function (g) {
      var a = [];
      var rows = [
        ["PixelRNN (AR)", 3.00, C.grey],
        ["IAF-VAE", 3.28, C.grey],
        ["Real NVP", 3.49, C.teal],
        ["ConvDRAW", 3.59, C.grey]
      ];
      var x0 = 285, maxW = 375, lo = 2.9, hi = 3.7;
      for (var i = 0; i < rows.length; i++) {
        var name = rows[i][0], m = rows[i][1], col = rows[i][2];
        var y = 130 + i * 52;
        a.push(TX(g, 55, y + 17, name, { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
        var w = maxW * (m - lo) / (hi - lo);
        a.push(S("rect", { x: x0, y: y, width: w, height: 24, rx: 5, fill: col, opacity: 0 }, g));
        a.push(TX(g, x0 + w + 10, y + 17, (name === "IAF-VAE" || name === "ConvDRAW" ? "< " : "") + m.toFixed(2), { "font-size": 13.5, "font-weight": 700, fill: C.sub, opacity: 0 }));
      }
      a.push(TX(g, 55, 356, "bits/dim, CIFAR-10 test set (Table 1). AR sees all previous pixels - not an apples-to-apples expressivity fight.", { "font-size": 12.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 55, 378, "Same architecture elsewhere: ImageNet32 4.28 · ImageNet64 3.98 · LSUN bedroom 2.72 · CelebA 3.02.", { "font-size": 13, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "bits/dim CIFAR-10" },
        { x: 480, c: C.blue, label: "bits/dim ImageNet 64x64" },
        { x: 760, c: C.orange, label: "bits/dim LSUN bedroom" }
      ]);
      cnt.set(["3.49", "3.98", "2.72"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 6 — headline ============ */
  step("Step 6 — The headline (Sections 4-5): one stack of coupling layers gives all three exact operations at once - exact log-likelihood (one forward pass, no bounds, no discriminator), exact parallel sampling (draw z, invert once), exact inference (encode any image). The latent space is usable: interpolating along learned directions walks smoothly between dataset examples (Figure 6 manifolds). Real NVP is the founding architecture of normalizing flows on images - every later flow model builds on its coupling layers.",
    "Exact density · exact parallel sampling · exact inference · semantic latents.",
    function (g) {
      var a = [];
      function line(y, head, body, color) {
        a.push(TX(g, 55, y, head, { "font-size": 16, "font-weight": 700, fill: color, opacity: 0 }));
        a.push(TX(g, 300, y, body, { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      }
      line(148, "Exact likelihood", "one forward pass - no bounds, no discriminator (Eqs. 2-3)", C.teal);
      line(184, "Exact sampling", "draw z ~ N(0, I), invert the stack once - fully parallel", C.blue);
      line(220, "Exact inference", "encode any image to its latent code - just evaluate f(x)", C.purple);
      line(256, "Semantic latents", "smooth interpolation manifolds between real examples (Fig. 6)", C.orange);
      a.push(TX(g, 55, 316, "Results in one line:", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 342, "CIFAR-10 3.49 · ImageNet32 4.28 · ImageNet64 3.98 · LSUN bedroom 2.72 · CelebA 3.02 bits/dim", { "font-size": 14.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 55, 378, "The founding image architecture of normalizing flows - NICE, Glow, and beyond all build on coupling layers.", { "font-size": 14.5, "font-weight": 700, fill: C.teal, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 160, c: C.teal, label: "exact operations" },
        { x: 400, c: C.blue, label: "forward pass for log-det" },
        { x: 640, c: C.orange, label: "CIFAR-10 bits/dim" },
        { x: 860, c: C.purple, label: "latent interpolation" }
      ]);
      cnt.set(["3/3", "1", "3.49", "smooth"]);
      var fade = makeFader(a);
      return { update: fade };
    });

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
    TX(svg, 40, 54, "Real NVP: density estimation with normalizing flows", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Laurent Dinh, Jascha Sohl-Dickstein, Samy Bengio (Google Brain / MILA) · ICLR 2017", { "font-size": 17, fill: C.sub });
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