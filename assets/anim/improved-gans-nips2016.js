/* improved-gans-nips2016.js — animation for "Improved Techniques for Training GANs"
   — Salimans, Goodfellow, Zaremba, Cheung, Radford, Chen — NIPS 2016.
   5 scenes: mode collapse -> feature matching -> minibatch discrimination ->
   smoothing/averaging/VBN -> headline Inception-score ablation. */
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

  /* ================= Scene 1 — mode collapse ================= */
  step("Step 1: The GAN game fails in a very specific way. The discriminator scores each sample independently, so once two generated samples look alike they receive nearly identical gradients - nothing in the objective tells any sample to become different from the others. All outputs therefore race toward the single most realistic-looking point; the generator has collapsed onto one mode, entropy is zero, and the game is stuck.",
    "Per-sample scoring gives duplicates the same gradient - the outputs pile onto one mode",
    function (g) {
      TX(g, 60, 132, "THE GAN LOOP", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* left: the loop diagram */
      var lg = S("g", {}, g);
      S("rect", { x: 60, y: 158, width: 110, height: 44, fill: "#1a222c", rx: 4, stroke: C.line }, lg);
      TX(lg, 115, 185, "noise z", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 60, y: 232, width: 110, height: 44, fill: "#12241f", rx: 4, stroke: C.teal, "stroke-opacity": 0.5 }, lg);
      TX(lg, 115, 259, "G(z)", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      S("line", { x1: 115, y1: 202, x2: 115, y2: 226, stroke: C.sub, "stroke-width": 1.5 }, lg);
      arrowHead(115, 230, "d", C.sub, lg);
      S("rect", { x: 60, y: 306, width: 110, height: 44, fill: "#2a1620", rx: 4, stroke: C.red, "stroke-opacity": 0.5 }, lg);
      TX(lg, 115, 333, "D scores", { "font-size": 12.5, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      S("line", { x1: 115, y1: 276, x2: 115, y2: 300, stroke: C.sub, "stroke-width": 1.5 }, lg);
      arrowHead(115, 304, "d", C.sub, lg);
      S("path", { d: "M 60 328 L 34 328 L 34 180 L 54 180", stroke: C.dim, "stroke-width": 1.4, fill: "none" }, lg);
      arrowHead(56, 180, "r", C.dim, lg);
      TX(lg, 20, 260, "gradient", { "font-size": 10.5, fill: C.dim, transform: "rotate(-90 20 260)", "text-anchor": "middle" });
      TX(lg, 60, 378, "each sample judged alone", { "font-size": 10.5, fill: C.dim });
      /* right: collapse canvas */
      var rg = S("g", {}, g);
      S("rect", { x: 340, y: 130, width: 580, height: 292, fill: "#12161d", rx: 6, stroke: C.line }, rg);
      TX(rg, 360, 158, "output space", { "font-size": 12, "font-weight": 700, fill: C.ink });
      TX(rg, 360, 176, "three distinct outputs: two look alike", { "font-size": 10.5, fill: C.dim });
      /* distinct target cluster (left) */
      S("circle", { cx: 470, cy: 290, r: 34, fill: "none", stroke: C.blue, "stroke-dasharray": "4 4", opacity: 0.7 }, rg);
      TX(rg, 470, 348, "mode A", { "font-size": 11, fill: C.blue, "text-anchor": "middle" });
      /* collapse target (right) */
      S("circle", { cx: 790, cy: 290, r: 34, fill: "none", stroke: C.red, "stroke-dasharray": "4 4", opacity: 0.7 }, rg);
      TX(rg, 790, 348, "mode B (the winner)", { "font-size": 11, fill: C.red, "text-anchor": "middle" });
      /* three samples: two alike, one different; identical arrows pull them to one point */
      var p1 = S("circle", { cx: 600, cy: 230, r: 7, fill: C.teal }, rg);
      var p2 = S("circle", { cx: 640, cy: 300, r: 7, fill: C.teal }, rg);
      var p3 = S("circle", { cx: 580, cy: 370, r: 7, fill: C.orange }, rg);
      var ar1 = S("line", { x1: 610, y1: 236, x2: 770, y2: 280, stroke: C.teal, "stroke-width": 1.6, opacity: 0.85 }, rg);
      var ar2 = S("line", { x1: 646, y1: 302, x2: 772, y2: 292, stroke: C.teal, "stroke-width": 1.6, opacity: 0.85 }, rg);
      var ar3 = S("line", { x1: 590, y1: 366, x2: 774, y2: 300, stroke: C.orange, "stroke-width": 1.6, opacity: 0.85 }, rg);
      var ah1 = arrowHead(770, 280, "r", C.teal, rg);
      var ah2 = arrowHead(772, 292, "r", C.teal, rg);
      var ah3 = arrowHead(774, 300, "r", C.orange, rg);
      TX(rg, 620, 200, "same gradient direction", { "font-size": 10.5, fill: C.sub });
      var warn = S("g", { opacity: 0 }, rg);
      S("rect", { x: 360, y: 388, width: 540, height: 26, fill: "#2a1620", rx: 4 }, warn);
      TX(warn, 372, 406, "t = 0: three outputs      →      all arrows point at one spot      →      entropy = 0, game stuck", { "font-size": 10.5, fill: C.red });
      /* bottom note */
      var bn = S("g", {}, g);
      S("rect", { x: 60, y: 440, width: 860, height: 40, fill: "#151c24", rx: 4, stroke: C.line }, bn);
      TX(bn, 490, 465, "the discriminator never compares samples - so it cannot say 'these two are too similar'", { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      function up(t) {
        var e = ease(t);
        var cx = 600 + (790 - 600) * e * 0.55;
        var cy = 290 + 0 * e;
        p1.setAttribute("cx", 600 + (cx - 600) * 1.0);
        p1.setAttribute("cy", 230 + (272 - 230) * e * 0.55);
        p2.setAttribute("cy", 300 - (300 - 286) * e * 0.55);
        p3.setAttribute("cx", 580 + (cx - 580) * 0.8);
        p3.setAttribute("cy", 370 + (306 - 370) * e * 0.55);
        warn.setAttribute("opacity", clamp(e * 1.6 - 0.7, 0, 1));
        ah1.setAttribute("opacity", 0.4 + 0.6 * e);
        ah2.setAttribute("opacity", 0.4 + 0.6 * e);
        ah3.setAttribute("opacity", 0.4 + 0.6 * e);
      }
      up(0);
      return { update: up };
    });

  /* ================= Scene 2 — feature matching ================= */
  step("Step 2: Fix #1 - feature matching. The generator stops trying to fool the discriminator's scalar output and instead matches the discriminator's own intermediate features: minimize the L2 distance between the expected activations of real data and of generated samples. The discriminator still trains as usual to make those features discriminative, so the statistics being matched are exactly the ones that separate real from fake - a smoother, richer target than the ever-moving game value, with the same distribution-matching fixed point.",
    "Match intermediate discriminator features instead of chasing its scalar output",
    function (g) {
      TX(g, 60, 132, "THE FIX", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* left: D network with highlighted layer */
      var ng = S("g", {}, g);
      var layers = [[60, 300, 26], [104, 276, 34], [152, 240, 44], [212, 196, 52], [282, 158, 44]];
      var names = ["conv", "conv", "conv", "features f", "score"];
      for (var i = 0; i < layers.length; i++) {
        var L = layers[i];
        var hot = i === 3;
        S("rect", { x: L[0], y: L[1], width: 34, height: L[2], fill: hot ? "#12241f" : "#1a222c", rx: 3, stroke: hot ? C.teal : C.line, "stroke-width": hot ? 2 : 1 }, ng);
        TX(ng, L[0] + 17, L[1] + L[2] + 16, names[i], { "font-size": 9.5, fill: hot ? C.teal : C.dim, "text-anchor": "middle" });
      }
      S("path", { d: "M 94 288 L 104 282 M 138 270 L 152 258 M 186 236 L 212 218 M 246 208 L 282 186", stroke: C.dim, "stroke-width": 1.3, fill: "none" }, ng);
      TX(ng, 60, 400, "D is trained as usual - only G's", { "font-size": 10.5, fill: C.dim });
      TX(ng, 60, 416, "objective changes", { "font-size": 10.5, fill: C.dim });
      /* middle: old vs new */
      var og = S("g", {}, g);
      S("rect", { x: 360, y: 140, width: 250, height: 120, fill: "#1a222c", rx: 4, stroke: C.line }, og);
      TX(og, 376, 166, "old: maximize D(G(z))", { "font-size": 12, "font-weight": 700, fill: C.ink });
      TX(og, 376, 190, "the target moves every step:", { "font-size": 10.5, fill: C.sub });
      TX(og, 376, 206, "G over-trains the current D,", { "font-size": 10.5, fill: C.sub });
      TX(og, 376, 222, "D improves, target jumps, orbit", { "font-size": 10.5, fill: C.sub });
      TX(og, 376, 246, "adversarial directions = exploits", { "font-size": 10.5, fill: C.red });
      S("rect", { x: 360, y: 280, width: 250, height: 130, fill: "#12241f", rx: 4, stroke: C.teal, "stroke-opacity": 0.5 }, og);
      TX(og, 376, 306, "new: match E[f(x)]", { "font-size": 12, "font-weight": 700, fill: C.teal });
      TX(og, 376, 328, "minimize || E f(x) - E f(G(z)) ||", { "font-size": 11, fill: C.ink });
      TX(og, 376, 346, "features = rich statistics that", { "font-size": 10.5, fill: C.sub });
      TX(og, 376, 362, "already separate real from fake", { "font-size": 10.5, fill: C.sub });
      TX(og, 376, 386, "same fixed point, smoother path", { "font-size": 10.5, fill: C.teal });
      /* right: two histograms converging */
      var hg = S("g", {}, g);
      S("rect", { x: 640, y: 140, width: 280, height: 270, fill: "#12161d", rx: 6, stroke: C.line }, hg);
      TX(hg, 656, 166, "feature space", { "font-size": 12, "font-weight": 700, fill: C.ink });
      TX(hg, 656, 184, "activations of f, 4 dimensions", { "font-size": 10, fill: C.dim });
      S("line", { x1: 660, y1: 380, x2: 900, y2: 380, stroke: C.dim, "stroke-width": 1 }, hg);
      var dims = ["edges", "texture", "shapes", "objects"];
      var realH = [96, 72, 110, 58];
      var genH = [30, 108, 44, 90];
      var rbars = [], gb = [];
      for (var j = 0; j < 4; j++) {
        var bx = 678 + j * 58;
        rbars.push(S("rect", { x: bx, y: 378 - realH[j], width: 20, height: realH[j], fill: C.blue, opacity: 0.85 }, hg));
        gb.push(S("rect", { x: bx + 22, y: 378 - genH[j], width: 20, height: genH[j], fill: C.red, opacity: 0.85 }, hg));
        TX(hg, bx + 21, 396, dims[j], { "font-size": 9, fill: C.dim, "text-anchor": "middle" });
      }
      TX(hg, 668, 218, "real data", { "font-size": 10.5, fill: C.blue });
      TX(hg, 730, 218, "generated", { "font-size": 10.5, fill: C.red });
      TX(hg, 800, 218, "→ one distribution", { "font-size": 10.5, fill: C.teal });
      /* bottom note */
      var bn = S("g", {}, g);
      S("rect", { x: 60, y: 440, width: 860, height: 40, fill: "#151c24", rx: 4, stroke: C.line }, bn);
      TX(bn, 490, 465, "G stops playing the game and starts matching the referee's observations", { "font-size": 12, "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
      function up(t) {
        var e = ease(t);
        for (var j = 0; j < 4; j++) {
          var h = genH[j] + (realH[j] - genH[j]) * e;
          gb[j].setAttribute("y", 378 - h);
          gb[j].setAttribute("height", Math.max(h, 2));
          gb[j].setAttribute("fill", e > 0.92 ? C.teal : C.red);
        }
      }
      up(0);
      return { update: up };
    });
  /* ================= Scene 3 — minibatch discrimination ================= */
  step("Step 3: Fix #2 - minibatch discrimination, the largest drop in the Table 3 ablation. The discriminator finally sees samples in combination: features are projected by a tensor T into matrices, each sample compares itself against every other sample of its minibatch through exponential L1 distances, and the sum o(x) is concatenated onto the features before the final layer. When outputs start duplicating, the duplicate's similarity sum spikes, D learns 'clustered = fake', and the gradient pushes samples apart before collapse completes.",
    "D now compares each sample to its minibatch neighbors - duplicates light up as fake",
    function (g) {
      TX(g, 60, 132, "THE CIRCUIT (FIG. 1 OF THE PAPER)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      /* top: sample cards, two duplicated */
      var sg = S("g", {}, g);
      var cards = [];
      var dup = [false, false, true, true, false];
      for (var i = 0; i < 5; i++) {
        var cx = 60 + i * 96;
        var card = S("rect", { x: cx, y: 152, width: 76, height: 52, rx: 4, fill: "#1a222c", stroke: dup[i] ? C.red : C.line, "stroke-width": dup[i] ? 2 : 1 }, sg);
        /* tiny 'digit' squiggle */
        S("path", { d: "M " + (cx + 18) + " 190 q 8 -24 16 0 q 8 20 22 -8", stroke: dup[i] ? C.red : C.sub, "stroke-width": 1.6, fill: "none" }, sg);
        if (dup[i]) TX(sg, cx + 38, 146, "same!", { "font-size": 9, fill: C.red, "text-anchor": "middle" });
        cards.push(card);
      }
      TX(sg, 60, 224, "one minibatch of generated samples", { "font-size": 10.5, fill: C.dim });
      /* pipeline: f -> T -> M -> c_b -> o -> D */
      var pg = S("g", {}, g);
      var boxes = [
        [60, 250, 120, "features f(x)"],
        [220, 250, 110, "x T tensor"],
        [370, 250, 120, "matrices M"],
        [530, 250, 150, "pairs: exp(-L1)"],
        [720, 250, 90, "sum j"],
        [840, 250, 80, "concat"],
      ];
      for (var b = 0; b < boxes.length; b++) {
        var B = boxes[b];
        S("rect", { x: B[0], y: B[1], width: B[2], height: 40, rx: 4, fill: "#151c24", stroke: C.line }, pg);
        TX(pg, B[0] + B[2] / 2, B[1] + 25, B[3], { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
        if (b < boxes.length - 1) {
          var x1 = B[0] + B[2] + 4, x2 = boxes[b + 1][0] - 4;
          S("line", { x1: x1, y1: B[1] + 20, x2: x2, y2: B[1] + 20, stroke: C.dim, "stroke-width": 1.3 }, pg);
          arrowHead(x2, B[1] + 20, "r", C.dim, pg);
        }
      }
      TX(pg, 60, 316, "c_b(x_i, x_j) = exp(-|| M_i,b - M_j,b ||_L1)   computed within the batch, separately real vs generated", { "font-size": 10.5, fill: C.dim });
      /* bottom-left: similarity sums per sample */
      var bg = S("g", {}, g);
      S("rect", { x: 60, y: 340, width: 380, height: 132, fill: "#12161d", rx: 6, stroke: C.line }, bg);
      TX(bg, 76, 364, "similarity sums o(x), per sample", { "font-size": 11, "font-weight": 700, fill: C.ink });
      var names = ["s1", "s2", "s3", "s4", "s5"];
      var vals = [0.18, 0.22, 0.95, 0.95, 0.15];
      var bars = [];
      for (var k = 0; k < 5; k++) {
        var bx = 80 + k * 70;
        bars.push(S("rect", { x: bx, y: 440 - vals[k] * 60, width: 34, height: vals[k] * 60, fill: dup[k] ? C.red : C.teal, opacity: 0.9 }, bg));
        TX(bg, bx + 17, 458, names[k], { "font-size": 9.5, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 76, y1: 442, x2: 428, y2: 442, stroke: C.dim, "stroke-width": 1 }, bg);
      TX(bg, 334, 384, "twins see each", { "font-size": 9.5, fill: C.red });
      TX(bg, 334, 398, "other → fake", { "font-size": 9.5, fill: C.red });
      /* bottom-right: D verdict */
      var vg = S("g", {}, g);
      S("rect", { x: 470, y: 340, width: 450, height: 132, fill: "#12161d", rx: 6, stroke: C.line }, vg);
      TX(vg, 486, 364, "what D learns to output", { "font-size": 11, "font-weight": 700, fill: C.ink });
      TX(vg, 486, 392, "high o(x)  →  fake  →  gradient pushes twins apart", { "font-size": 11, fill: C.sub });
      TX(vg, 486, 414, "low o(x)  →  plausible diversity  →  keep training", { "font-size": 11, fill: C.sub });
      var ok = S("rect", { x: 486, y: 430, width: 418, height: 26, fill: "#12241f", rx: 4, stroke: C.teal, "stroke-opacity": 0.4, opacity: 0 }, vg);
      var okt = TX(vg, 695, 448, "collapse caught before it completes", { "font-size": 10.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      function up(t) {
        var e = ease(t);
        ok.setAttribute("opacity", clamp(e * 1.8 - 0.9, 0, 1));
        okt.setAttribute("opacity", clamp(e * 1.8 - 0.9, 0, 1));
        for (var k = 0; k < 5; k++) {
          bars[k].setAttribute("y", 440 - vals[k] * 60 * (0.35 + 0.65 * e));
          bars[k].setAttribute("height", vals[k] * 60 * (0.35 + 0.65 * e));
        }
      }
      up(0);
      return { update: up };
    });

  /* ================= Scene 4 — three more fixes ================= */
  step("Step 4: The other three fixes. One-sided label smoothing smooths only real labels (alpha, e.g. 0.9) and keeps fake labels at 0 - smoothing both would let the optimal discriminator absorb the model's density and abandon data-free regions. Historical averaging penalizes distance to the running parameter average, damping the orbits gradient descent follows forever. Virtual batch normalization normalizes against a reference batch frozen at training start plus the example itself, removing batch coupling in the generator at the cost of two forward passes.",
    "Smooth positives only - average the parameters - freeze the reference batch",
    function (g) {
      var cards = [
        {
          x: 60, title: "ONE-SIDED LABEL SMOOTHING", color: C.blue,
          lines: [
            "targets: alpha for real, beta for fake",
            "optimal D = (a p_data + b p_model)",
            "            / (p_data + p_model)",
            "b > 0: in data-free regions D trusts",
            "p_model - wrong samples have no pull",
            "fix: alpha = 0.9 (say), beta = 0",
          ],
        },
        {
          x: 350, title: "HISTORICAL AVERAGING", color: C.purple,
          lines: [
            "add penalty on distance between",
            "theta and its running average",
            "|| theta - (1/t) sum theta[i] ||^2",
            "gradient descent alone orbits the",
            "equilibrium forever (toy game);",
            "averaging finds it",
          ],
        },
        {
          x: 640, title: "VIRTUAL BATCH NORM (VBN)", color: C.orange,
          lines: [
            "batch norm couples a sample to its",
            "minibatch neighbors - batch size",
            "and composition change the output",
            "VBN: normalize by a REFERENCE batch",
            "frozen at training start + x itself",
            "cost: 2 forward passes, G only",
          ],
        },
      ];
      for (var i = 0; i < 3; i++) {
        var cd = cards[i];
        var cg = S("g", {}, g);
        S("rect", { x: cd.x, y: 150, width: 260, height: 250, fill: "#12161d", rx: 6, stroke: C.line }, cg);
        S("rect", { x: cd.x, y: 150, width: 260, height: 34, rx: 6, fill: "#1a222c" }, cg);
        TX(cg, cd.x + 130, 172, cd.title, { "font-size": 11.5, "font-weight": 800, fill: cd.color, "text-anchor": "middle" });
        for (var j = 0; j < cd.lines.length; j++) {
          TX(cg, cd.x + 16, 212 + j * 28, cd.lines[j], { "font-size": 10.5, fill: C.sub });
        }
      }
      /* mini diagram under card 2: orbit damping */
      var og = S("g", {}, g);
      S("rect", { x: 60, y: 416, width: 840, height: 64, fill: "#151c24", rx: 4, stroke: C.line }, og);
      S("circle", { cx: 140, cy: 448, r: 22, fill: "none", stroke: C.dim, "stroke-dasharray": "3 3" }, og);
      var orbit = S("circle", { cx: 162, cy: 448, r: 4, fill: C.purple }, og);
      S("circle", { cx: 330, cy: 448, r: 3, fill: C.teal }, og);
      TX(og, 178, 452, "raw parameters orbit", { "font-size": 10.5, fill: C.sub });
      TX(og, 348, 452, "their average converges", { "font-size": 10.5, fill: C.teal });
      var bn = TX(og, 884, 452, "each technique: cheap, composable, no guarantees", { "font-size": 10.5, fill: C.dim, "text-anchor": "end" });
      function up(t) {
        var e = ease(t);
        var ang = e * Math.PI * 4;
        orbit.setAttribute("cx", 140 + 22 * Math.cos(ang));
        orbit.setAttribute("cy", 448 + 22 * Math.sin(ang));
      }
      up(0);
      return { update: up };
    });

  /* ================= Scene 5 — headline: Inception ablation ================= */
  step("Step 5: The headline - Table 3. The Inception score, exp(E_x KL(p(y|x) || p(y))) over 50,000 samples, rewards confident and diverse images. Removing minibatch features drops the score from 8.09 to 3.87 - a bigger hit than removing the labels entirely (4.36). The techniques also made samples visually Turing-testable: 21.3% human error on CIFAR-10, 52.4% on MNIST with chance at 50%, and the first GAN at 128x128 ImageNet scale.",
    "Minibatch features mattered more than the labels in Table 3",
    function (g) {
      TX(g, 60, 128, "CIFAR-10 INCEPTION SCORE (50,000 SAMPLES, TABLE 3)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var rows = [
        ["Real data", 11.24, C.teal],
        ["Our methods", 8.09, C.teal],
        ["-VBN+BN", 7.54, C.sub],
        ["-L+HA", 6.86, C.sub],
        ["-LS", 6.83, C.sub],
        ["-L (no labels)", 4.36, C.orange],
        ["-MBF (no minibatch)", 3.87, C.red],
      ];
      var maxV = 11.24;
      for (var i = 0; i < rows.length; i++) {
        var y = 150 + i * 42;
        var w = (rows[i][1] / maxV) * 420;
        TX(g, 60, y + 18, rows[i][0], { "font-size": 11.5, fill: C.ink, "text-anchor": "start" });
        S("rect", { x: 230, y: y, width: w, height: 24, rx: 3, fill: rows[i][2], opacity: 0.85 }, g);
        TX(g, 238 + w, y + 17, rows[i][1].toFixed(2), { "font-size": 11, "font-weight": 700, fill: rows[i][2] });
      }
      /* right: stat cards */
      var sg = S("g", {}, g);
      var cards = [
        ["21.3%", "MTurk error on CIFAR-10 samples (authors: > 95%)"],
        ["52.4%", "MNIST real-vs-fake accuracy, chance = 50%"],
        ["128 x 128", "first GAN at ImageNet 1000-class scale"],
      ];
      for (var k = 0; k < 3; k++) {
        var cy = 150 + k * 96;
        S("rect", { x: 690, y: cy, width: 230, height: 82, fill: "#151c24", rx: 4, stroke: C.line }, sg);
        TX(sg, 706, cy + 30, cards[k][0], { "font-size": 19, "font-weight": 800, fill: C.teal });
        var words = cards[k][1].split(" ");
        TX(sg, 706, cy + 50, words.slice(0, 4).join(" "), { "font-size": 9.5, fill: C.sub });
        TX(sg, 706, cy + 64, words.slice(4, 8).join(" "), { "font-size": 9.5, fill: C.sub });
        TX(sg, 706, cy + 78, words.slice(8).join(" "), { "font-size": 9.5, fill: C.sub });
      }
      /* bottom strip */
      var bg = S("g", {}, g);
      S("rect", { x: 60, y: 448, width: 860, height: 40, fill: "#12241f", rx: 4, stroke: C.teal, "stroke-opacity": 0.4 }, bg);
      TX(bg, 490, 473, "five fixes + one metric: this is how GANs became practical image generators", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      function up(t) {
        var e = ease(t);
        bg.setAttribute("opacity", clamp(e * 1.6 - 0.8, 0, 1));
      }
      up(0);
      return { update: up };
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
    TX(svg, 40, 54, "GAN Training Without Collapse", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Salimans et al. — NIPS 2016 — five fixes for an unstable game", { "font-size": 17, fill: C.sub });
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