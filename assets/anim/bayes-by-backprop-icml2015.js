/* bayes-by-backprop-icml2015.js — animation for "Weight Uncertainty in Neural Networks"
   — Blundell, Cornebise, Kavukcuoglu & Wierstra — ICML 2015 (arXiv 1505.05424).
   5 scenes: distributions on weights -> reparameterised sample -> one backprop, two
   updates -> scale-mixture prior + SNR pruning -> headline MNIST + pruning results.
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

  /* small gaussian bell path, cx baseline cy, width w, height h */
  function bellPath(cx, cy, w, h) {
    var x0 = cx - w / 2, x1 = cx + w / 2, mx = cx;
    return "M " + x0 + " " + cy +
      " C " + (x0 + w * 0.28) + " " + cy + " " + (mx - w * 0.16) + " " + (cy - h) + " " + mx + " " + (cy - h) +
      " C " + (mx + w * 0.16) + " " + (cy - h) + " " + (x1 - w * 0.28) + " " + cy + " " + x1 + " " + cy;
  }

  /* ================= Scene 1 — a distribution on every weight ================= */
  step("Step 1: Replace every point weight with a diagonal Gaussian q(w | mu, rho): the optimisable parameters become theta = (mu, rho), one mean and one log-sigma per weight — twice the parameters, same architecture. sigma = log(1+exp(rho)) keeps the spread positive. Training now minimises the variational free energy F = KL[q || P] - E[log P(D|w)]: a complexity cost pulling toward the prior and a likelihood cost rewarding weights that explain the data. The network becomes an infinite ensemble whose spread is LEARNED, not fixed.",
    "One (mu, rho) pair per weight — an infinite ensemble, trained by SGD",
    function (g) {
      /* left card: point net */
      S("rect", { x: 46, y: 128, width: 380, height: 210, rx: 10, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 62, 156, "POINT NET (SGD)", { "font-size": 12.5, "font-weight": 800, fill: C.sub });
      var ws = [["w1 = 2.0", C.ink], ["w2 = -1.3", C.ink], ["w3 = 0.7", C.ink]];
      for (var i = 0; i < 3; i++) {
        var y0 = 186 + i * 44;
        S("rect", { x: 70, y: y0, width: 130, height: 32, rx: 7, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g);
        TX(g, 135, y0 + 21, ws[i][0], { "font-size": 12.5, fill: ws[i][1], "text-anchor": "middle", "font-weight": 700 });
        S("line", { x1: 200, y1: y0 + 16, x2: 260, y2: y0 + 16, stroke: C.grey, "stroke-width": 2 }, g);
        arrowHead(264, y0 + 16, "r", C.grey, g);
        TX(g, 284, y0 + 21, "one number, no doubt", { "font-size": 11.5, fill: C.dim });
      }
      /* right card: gaussian weights */
      S("rect", { x: 446, y: 128, width: 468, height: 210, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 462, 156, "BAYESIAN NET  q(w | mu, rho)", { "font-size": 12.5, "font-weight": 800, fill: C.teal });
      var bells = [];
      for (var j = 0; j < 3; j++) {
        var bx0 = 486 + j * 140, byy = 300;
        var p = S("path", { d: bellPath(bx0 + 45, byy, 90, 66), fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
        S("line", { x1: bx0, y1: byy, x2: bx0 + 90, y2: byy, stroke: C.line, "stroke-width": 1.5 }, g);
        TX(g, bx0 + 45, byy + 20, j === 0 ? "mu1" : j === 1 ? "mu2" : "mu3", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
        bells.push(p);
      }
      TX(g, 462, 190, "F(D, theta)  =  KL[ q(w|theta) || P(w) ]  -  E[ log P(D|w) ]", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
      TX(g, 462, 336, "sigma = log(1 + exp(rho))  > 0 always", { "font-size": 12, fill: C.dim });
      /* bottom takeaway */
      TX(g, 62, 384, "Regularisation falls out of inference: big sigma where data are silent, small sigma where the network is sure.", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(g, 62, 410, "Two numbers per weight instead of an auxiliary-variable network — the whole posterior is two vectors, (mu, rho).", { "font-size": 12.5, fill: C.sub });
      return {
        update: function (t) {
          for (var k = 0; k < bells.length; k++) {
            var b = ease(clamp((t - 0.35 - k * 0.18) / 0.3, 0, 1));
            bells[k].setAttribute("opacity", (0.15 + 0.85 * b).toFixed(3));
          }
        }
      };
    });

  /* ================= Scene 2 — the reparameterised sample ================= */
  step("Step 2: To differentiate an expectation over weights, make the weight a deterministic, differentiable function of CONSTANT noise: sample eps ~ N(0, I) once and set w = mu + log(1+exp(rho)) * eps. Proposition 1 then says the gradient of the expectation equals the expectation of the gradient — ordinary backprop can see through the sample. One trick with three parts: fixed eps, pointwise sigma (softplus), shift by mu. Reusing the same eps in every term of the MC estimator (common random numbers) cancels much of the variance, so n = 1..10 samples suffice.",
    "w = mu + softplus(rho) * eps — noise becomes an input, so the chain rule flows",
    function (g) {
      /* pipeline: eps -> scale -> shift */
      var stages = [["eps ~ N(0, I)", C.purple], ["x sigma (softplus)", C.blue], ["+ mu", C.teal]];
      for (var i = 0; i < 3; i++) {
        var x0 = 60 + i * 190;
        S("rect", { x: x0, y: 150, width: 160, height: 46, rx: 9, fill: "none", stroke: stages[i][1], "stroke-width": 1.5 }, g);
        TX(g, x0 + 80, 178, stages[i][0], { "font-size": 12.5, fill: stages[i][1], "text-anchor": "middle", "font-weight": 700 });
        if (i < 2) { S("line", { x1: x0 + 160, y1: 173, x2: x0 + 186, y2: 173, stroke: C.sub, "stroke-width": 2 }, g); arrowHead(x0 + 190, 173, "r", C.sub, g); }
      }
      /* bell + sample dot */
      var cx = 300, base = 360, bw = 220, bh = 90;
      S("path", { d: bellPath(cx, base, bw, bh), fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      S("line", { x1: cx - bw / 2 - 14, y1: base, x2: cx + bw / 2 + 14, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, cx, base + 22, "q(w | mu, rho)", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle" });
      var dot = S("circle", { cx: cx, cy: base - bh, r: 6, fill: C.orange }, g);
      var epsTxt = TX(g, 120, 260, "eps = +1.2", { "font-size": 13, fill: C.purple, "font-weight": 700 });
      var wTxt = TX(g, 430, 260, "w = mu + 0.9 * eps", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      /* right column: the score */
      S("rect", { x: 624, y: 140, width: 290, height: 240, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 640, 168, "ONE SAMPLE SCORES IT ALL", { "font-size": 12.5, "font-weight": 800, fill: C.blue });
      TX(g, 640, 200, "f = log q(w|theta)", { "font-size": 13.5, fill: C.ink });
      TX(g, 640, 224, "      - log P(w)", { "font-size": 13.5, fill: C.orange });
      TX(g, 640, 248, "      - log P(D|w)", { "font-size": 13.5, fill: C.teal });
      TX(g, 640, 282, "posterior entropy, minus", { "font-size": 12, fill: C.dim });
      TX(g, 640, 300, "prior cost, minus likelihood", { "font-size": 12, fill: C.dim });
      TX(g, 640, 330, "E[f] = F(D, theta)  (eq. 2)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g, 640, 358, "same eps in every term →", { "font-size": 12, fill: C.dim });
      TX(g, 640, 374, "low-variance MC", { "font-size": 12, fill: C.dim });
      return {
        update: function (t) {
          var u = ease(clamp(t / 0.75, 0, 1));
          var e = -1.4 + 2.6 * u;
          dot.setAttribute("cy", (base - bh * Math.exp(-0.5 * e * e) - 4).toFixed(1));
          dot.setAttribute("cx", (cx + e * bw * 0.32).toFixed(1));
          epsTxt.textContent = "eps = " + (e >= 0 ? "+" : "") + e.toFixed(2);
          wTxt.textContent = "w = mu + 0.9 * " + e.toFixed(2);
        }
      };
    });

  /* ================= Scene 3 — one backward pass, two updates ================= */
  step("Step 3: One ordinary backward pass computes df/dw — exactly the gradient a point-estimate net would get — and BOTH updates reuse it. Mean: dmu = df/dw + df/dmu, then mu <- mu - alpha*dmu (eqs. 3, 5). Log-sigma: drho = (df/dw) * eps * 1/(1+exp(-rho)) + df/drho, then rho <- rho - alpha*drho (eqs. 4, 6). The softplus derivative 1/(1+exp(-rho)) is analytic, so routing the shared gradient into the spread needs no second backward pass. Weights that hurt the likelihood or the prior get their sigma shrunk: confidence is learned per weight.",
    "One backprop, two destinations — the same df/dw steers means AND sigmas",
    function (g) {
      /* score box */
      S("rect", { x: 60, y: 150, width: 210, height: 60, rx: 9, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 165, 175, "sample f(w, theta)", { "font-size": 13, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 165, 196, "= log q - log P - log P(D|w)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      /* backprop line down */
      var bp = S("line", { x1: 165, y1: 210, x2: 165, y2: 262, stroke: C.red, "stroke-width": 2.5 }, g);
      var bh2 = arrowHead(165, 266, "d", C.red, g);
      var bpTxt = TX(g, 180, 246, "df/dw", { "font-size": 13.5, fill: C.red, "font-weight": 800 });
      /* fork */
      var fl = S("line", { x1: 165, y1: 270, x2: 130, y2: 300, stroke: C.teal, "stroke-width": 2 }, g);
      var fr = S("line", { x1: 165, y1: 270, x2: 420, y2: 300, stroke: C.orange, "stroke-width": 2 }, g);
      /* mean update card */
      S("rect", { x: 46, y: 306, width: 250, height: 108, rx: 9, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 62, 332, "MEAN UPDATE  (teal)", { "font-size": 11.5, "font-weight": 800, fill: C.teal });
      TX(g, 62, 358, "dmu = df/dw + df/dmu", { "font-size": 13, fill: C.ink });
      TX(g, 62, 382, "mu <- mu - alpha * dmu   (5)", { "font-size": 12.5, fill: C.sub });
      /* rho update card */
      S("rect", { x: 330, y: 306, width: 380, height: 108, rx: 9, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 346, 332, "LOG-SIGMA UPDATE  (orange)", { "font-size": 11.5, "font-weight": 800, fill: C.orange });
      TX(g, 346, 358, "drho = (df/dw) * eps * 1/(1+exp(-rho)) + df/drho", { "font-size": 12.5, fill: C.ink });
      TX(g, 346, 382, "rho <- rho - alpha * drho   (6)", { "font-size": 12.5, fill: C.sub });
      /* right commentary */
      S("rect", { x: 726, y: 150, width: 188, height: 264, rx: 9, fill: "none", stroke: C.grey, "stroke-width": 1.5 }, g);
      TX(g, 742, 176, "WHY IT WORKS", { "font-size": 11.5, "font-weight": 800, fill: C.sub });
      TX(g, 742, 204, "bad weight →", { "font-size": 12, fill: C.dim });
      TX(g, 742, 222, "score down", { "font-size": 12, fill: C.dim });
      TX(g, 742, 248, "→ sigma down:", { "font-size": 12, fill: C.orange });
      TX(g, 742, 266, "learn to be", { "font-size": 12, fill: C.dim });
      TX(g, 742, 284, "precise where", { "font-size": 12, fill: C.dim });
      TX(g, 742, 302, "warranted", { "font-size": 12, fill: C.dim });
      TX(g, 742, 334, "good weight →", { "font-size": 12, fill: C.dim });
      TX(g, 742, 352, "sigma stays large,", { "font-size": 12, fill: C.dim });
      TX(g, 742, 370, "ensemble spread", { "font-size": 12, fill: C.dim });
      TX(g, 742, 388, "carries uncertainty", { "font-size": 12, fill: C.dim });
      return {
        update: function (t) {
          var d1 = ease(clamp(t / 0.3, 0, 1));
          bp.setAttribute("y2", (210 + 56 * d1).toFixed(1));
          bh2.setAttribute("transform", "translate(165," + (210 + 56 * d1) + ")");
          bpTxt.setAttribute("opacity", d1.toFixed(2));
          var d2 = ease(clamp((t - 0.3) / 0.3, 0, 1));
          fl.setAttribute("opacity", d2.toFixed(2));
          fr.setAttribute("opacity", d2.toFixed(2));
        }
      };
    });
  /* ================= Scene 4 — compression: scale mixture + SNR pruning ================= */
  step("Step 4: A Gaussian prior gives no compression, so the prior is a scale mixture (eq. 7): each weight is a priori either in a narrow spike N(0, sigma2^2) with sigma2 much less than 1, or in a wide slab N(0, sigma1^2) with sigma1 greater than sigma2, mixed by pi — hyper-parameters fixed by cross-validation, never learned (empirical Bayes failed). The learned spread doubles as a pruning score: rank weights by signal-to-noise |mu|/sigma and remove the smallest. 75% of the 2.4m weights can go with error unchanged at 1.24%; even 95% costs almost nothing (Table 2).",
    "Spike-and-slab prior + SNR ranking — 95% of the network is prunable for free",
    function (g) {
      /* left: prior */
      S("rect", { x: 46, y: 132, width: 380, height: 220, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 62, 160, "SCALE-MIXTURE PRIOR  P(w)   (eq. 7)", { "font-size": 12, "font-weight": 800, fill: C.orange });
      var pbase = 310;
      var wide = S("path", { d: bellPath(250, pbase, 290, 44), fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var spike = S("path", { d: bellPath(250, pbase, 32, 110), fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      S("line", { x1: 70, y1: pbase, x2: 400, y2: pbase, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 404, pbase - 4, "0", { "font-size": 11, fill: C.dim });
      TX(g, 66, 200, "wide slab  sigma1  (pi)", { "font-size": 12, fill: C.teal });
      TX(g, 66, 222, "narrow spike  sigma2", { "font-size": 12, fill: C.orange });
      TX(g, 66, 240, "(1 - pi),  sigma2 << 1", { "font-size": 11.5, fill: C.dim });
      TX(g, 62, 340, "most weights squeezed to ~0; a slab keeps a few large", { "font-size": 11.5, fill: C.dim });
      /* right: SNR bars */
      S("rect", { x: 446, y: 132, width: 468, height: 220, rx: 10, fill: "none", stroke: C.purple, "stroke-width": 1.5 }, g);
      TX(g, 462, 160, "PRUNE BY SNR = |mu| / sigma   (Table 2)", { "font-size": 12, "font-weight": 800, fill: C.purple });
      var snr = [9.2, 7.8, 6.1, 4.9, 3.4, 2.2, 1.4, 0.8, 0.4, 0.15];
      var bars = [], labels = [];
      for (var i = 0; i < snr.length; i++) {
        var by = 178 + i * 16;
        var wfull = snr[i] * 26;
        var b = S("rect", { x: 500, y: by, width: wfull, height: 10, rx: 2, fill: i < 5 ? C.purple : (i < 8 ? C.grey : C.red) }, g);
        bars.push({ el: b, full: wfull });
        labels.push(TX(g, 492, by + 9, i === 0 ? "hi SNR" : i === 9 ? "lo" : "", { "font-size": 10, fill: C.dim, "text-anchor": "end" }));
      }
      var cut = S("line", { x1: 500 + 1.4 * 26, y1: 172, x2: 500 + 1.4 * 26, y2: 336, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, g);
      TX(g, 500 + 1.4 * 26 + 6, 336, "cut: 75% gone", { "font-size": 11, fill: C.red });
      var err = TX(g, 764, 254, "", { "font-size": 12.5, fill: C.teal, "font-weight": 800 });
      /* bottom takeaway */
      TX(g, 62, 396, "Uncertainty is the product: the same sigma that regularises, calibrates, and explores also ranks weights for deletion.", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      TX(g, 62, 422, "2x1200-unit MNIST net: 1.24% error at 0/50/75% removal — 1.29% at 95%, 1.39% at 98%.", { "font-size": 12.5, fill: C.sub });
      return {
        update: function (t) {
          var pv = ease(clamp(t / 0.35, 0, 1));
          wide.setAttribute("opacity", (0.2 + 0.8 * pv).toFixed(2));
          spike.setAttribute("opacity", (0.2 + 0.8 * pv).toFixed(2));
          var pr = ease(clamp((t - 0.4) / 0.4, 0, 1));
          for (var k = 0; k < bars.length; k++) {
            var shrink = k >= 8 ? 1 : 1 - 0.85 * pr * (k >= 5 ? 1 : 0.1);
            bars[k].el.setAttribute("width", Math.max(1.5, bars[k].full * shrink).toFixed(1));
            bars[k].el.setAttribute("opacity", (k >= 8 ? 1 - 0.7 * pr : 1).toFixed(2));
          }
          err.textContent = pr > 0.85 ? "1.24% → 1.29%" : "";
        }
      };
    });

  /* ================= Scene 5 — headline results ================= */
  step("Step 5: The headline on MNIST (Table 1, Fig. 2): a scale-mixture Bayes-by-Backprop net reaches 1.32-1.36% test error across three widths — level with dropout (1.33-1.51%) and far better than plain SGD (1.83-1.88%), at about 2x the per-iteration cost. The Gaussian-prior variant alone is WORSE (1.82-2.04%): the prior, not the machinery, does the heavy lifting. And the learned uncertainty keeps paying after training: 95% of weights prunable at 1.29%, predictive bands that diverge honestly where data are absent, and the lowest cumulative regret on the mushroom bandit — Thompson sampling with neural posteriors.",
    "1.32% MNIST — dropout-class accuracy from a distribution over weights",
    function (g) {
      var base = 400, maxH = 190;
      var data = [
        ["SGD", 1.88, C.grey],
        ["SGD + dropout", 1.33, C.blue],
        ["BBB Gaussian", 2.04, C.orange],
        ["BBB scale-mix", 1.32, C.teal]
      ];
      var bars = [], vals = [];
      for (var i = 0; i < data.length; i++) {
        var x0 = 110 + i * 150, h = data[i][1] * 92;
        var b = S("rect", { x: x0, y: base, width: 88, height: 0, rx: 4, fill: data[i][2] }, g);
        bars.push({ el: b, h: h });
        var v = TX(g, x0 + 44, base - 8, "", { "font-size": 14, "font-weight": 800, fill: data[i][2], "text-anchor": "middle" });
        vals.push({ el: v, val: data[i][1], h: h });
        TX(g, x0 + 44, base + 22, data[i][0], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 80, y1: base, x2: 700, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 80, base + 44, "MNIST test error, % — lower is better (2x1200 units, 2.4m weights)", { "font-size": 12, fill: C.dim });
      /* right chips */
      S("rect", { x: 716, y: 150, width: 200, height: 66, rx: 9, fill: "none", stroke: C.purple, "stroke-width": 1.5 }, g);
      TX(g, 730, 176, "PRUNE 95% OF WEIGHTS", { "font-size": 11.5, "font-weight": 800, fill: C.purple });
      TX(g, 730, 200, "error 1.24% -> 1.29%", { "font-size": 12.5, fill: C.ink });
      S("rect", { x: 716, y: 230, width: 200, height: 66, rx: 9, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 730, 256, "PRIOR IS THE WORKER", { "font-size": 11.5, "font-weight": 800, fill: C.orange });
      TX(g, 730, 280, "Gaussian alone: 2.04%", { "font-size": 12.5, fill: C.ink });
      var head = TX(g, 400, 140, "", { "font-size": 17, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var k = 0; k < bars.length; k++) {
            var u = ease(clamp((t - 0.08 - k * 0.12) / 0.35, 0, 1));
            var h = bars[k].h * u;
            bars[k].el.setAttribute("y", (base - h).toFixed(1));
            bars[k].el.setAttribute("height", h.toFixed(1));
            var vv = vals[k];
            vv.el.setAttribute("y", (base - h - 8).toFixed(1));
            vv.el.setAttribute("opacity", (u > 0.8 ? 1 : 0).toFixed(1));
            vv.el.textContent = (vv.val * u).toFixed(2) + "%";
          }
          var hv = ease(clamp((t - 0.62) / 0.3, 0, 1));
          head.setAttribute("opacity", hv.toFixed(2));
          head.textContent = "A distribution on every weight = dropout-class accuracy + honest uncertainty";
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
    TX(svg, 40, 54, "Weight Uncertainty in Neural Networks", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Blundell, Cornebise, Kavukcuoglu & Wierstra — ICML 2015 — a distribution on every weight", { "font-size": 17, fill: C.sub });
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