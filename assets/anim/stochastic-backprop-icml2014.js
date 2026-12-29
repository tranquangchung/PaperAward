/* stochastic-backprop-icml2014.js — animation for "Stochastic Backpropagation and
   Approximate Inference in Deep Generative Models" — Rezende, Mohamed & Wierstra —
   ICML 2014 (arXiv 1401.4082, PMLR v32). 5 scenes: gradient problem -> reparameterise
   one unit -> deep hierarchy one pass -> cheap rotated covariance -> headline Table 1.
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

  /* ================= Scene 1 — the gradient problem ================= */
  step("Step 1: Training a deep latent-variable model needs the gradient of an expectation  grad of E under q(xi) — but q itself depends on the parameters theta, and the latent xi is a discrete sample. A sampled node has no gradient path: nothing flows through it. The classic workaround is the score-function (REINFORCE) estimator, which is unbiased but has variance that grows with the number of stochastic units K — hopeless for deep stacks. Wake-sleep alternated recognition and generation phases and still underperformed.",
    "Two dead ends: no gradient path through a sample; score-function noise grows with K",
    function (g) {
      /* left card: dead-end chain */
      S("rect", { x: 46, y: 128, width: 400, height: 240, rx: 10, fill: "none", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 62, 156, "DEAD END 1: SAMPLE A DISCRETE xi", { "font-size": 12.5, "font-weight": 800, fill: C.red });
      var bx = 62, by = 190, bw = 82, bh = 40;
      var boxes = [["theta", C.blue], ["mu, C", C.blue], ["xi ~ q", C.red], ["f(xi)", C.ink]];
      for (var i = 0; i < 4; i++) {
        var x0 = bx + i * (bw + 15);
        S("rect", { x: x0, y: by, width: bw, height: bh, rx: 8, fill: "none", stroke: boxes[i][1], "stroke-width": 1.5 }, g);
        TX(g, x0 + bw / 2, by + 25, boxes[i][0], { "font-size": 11.5, fill: boxes[i][1], "font-weight": 700, "text-anchor": "middle" });
        if (i < 3) { S("line", { x1: x0 + bw, y1: by + bh / 2, x2: x0 + bw + 9, y2: by + bh / 2, stroke: C.sub, "stroke-width": 2 }, g); arrowHead(x0 + bw + 13, by + bh / 2, "r", C.sub, g); }
      }
      S("text", { x: bx + 2 * (bw + 15) + bw / 2, y: by - 8, "font-size": 16, fill: C.red, "font-weight": 800, "text-anchor": "middle" }).textContent = "✗";
      TX(g, 62, 268, "a sampled node is a wall: no path from theta to f", { "font-size": 12.5, fill: C.ink });
      TX(g, 62, 292, "the expectation is also unknown — only Monte Carlo helps", { "font-size": 12.5, fill: C.sub });
      TX(g, 62, 322, "wake-sleep alternates two phases; biased, and still 91.3 on MNIST", { "font-size": 12, fill: C.dim });
      /* right card: REINFORCE */
      S("rect", { x: 466, y: 128, width: 448, height: 240, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.5 }, g);
      TX(g, 482, 156, "DEAD END 2: SCORE FUNCTION (REINFORCE)", { "font-size": 12.5, "font-weight": 800, fill: C.orange });
      TX(g, 482, 188, "grad E[f]  =  E[ f(xi) · grad log p(xi) ]", { "font-size": 13, fill: C.ink });
      /* noisy arrows of growing spread */
      for (var j = 0; j < 7; j++) {
        var ax = 500 + j * 54, ay0 = 254, len = 18 + (j % 3) * 8 + j * 2;
        S("line", { x1: ax, y1: ay0, x2: ax, y2: ay0 - len, stroke: C.orange, "stroke-width": 2, opacity: 0.85 }, g);
        arrowHead(ax, ay0 - len, "u", C.orange, g);
      }
      S("line", { x1: 490, y1: 254, x2: 890, y2: 254, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 482, 282, "unbiased — but variance GROWS with units K", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      TX(g, 482, 300, "each sampled decision adds multiplicative noise", { "font-size": 12.5, fill: C.sub });
      TX(g, 482, 330, "K = 200 latents → estimator is a lottery ticket", { "font-size": 12, fill: C.dim });
      TX(g, 62, 404, "The fix: don't sample FROM the distribution — evaluate a smooth map OF fixed noise.", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
      TX(g, 62, 428, "xi = mu + R·epsilon  with  epsilon ~ N(0, I) held constant: now theta reaches xi through a differentiable path.", { "font-size": 12.5, fill: C.teal });
      return { update: function (t) { void t; } };
    });

  /* ================= Scene 2 — reparameterise one unit ================= */
  step("Step 2: With the coordinate transformation  xi = mu + R·epsilon,  every parameter dependence moves into a smooth function of a constant input. Bonnet's theorem then says: differentiating by the mean equals the sample gradient; the gradient by the factor R becomes an expectation over standard noise of epsilon times the pathwise derivative g (eq. 10). No score terms, no Hessian, unbiased from a single sample — and it works for any distribution that is a smooth invertible map of a standard base: Student-t, stable, extreme-value.",
    "Reparameterisation: noise becomes an input, so the chain rule reaches through the sample",
    function (g) {
      /* left: the transformation */
      S("rect", { x: 46, y: 128, width: 400, height: 250, rx: 10, fill: "none", stroke: C.blue, "stroke-width": 1.5 }, g);
      TX(g, 62, 156, "THE TRICK: FIXED-NOISE INPUT", { "font-size": 12.5, "font-weight": 800, fill: C.blue });
      TX(g, 62, 192, "xi = mu + R · epsilon", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, 62, 216, "epsilon ~ N(0, I) is CONSTANT — a knob, not a draw", { "font-size": 12, fill: C.sub });
      /* path plot */
      var px = 90, py = 340, pw = 320, ph = 96;
      S("line", { x1: px, y1: py, x2: px + pw, y2: py, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: px, y1: py, x2: px, y2: py - ph, stroke: C.line, "stroke-width": 2 }, g);
      S("line", { x1: px, y1: py - ph * 0.35, x2: px + pw, y2: py - ph * 0.35 - ph * 0.5, stroke: C.teal, "stroke-width": 3 }, g);
      TX(g, px + pw - 96, py - ph * 0.35 - ph * 0.5 - 8, "xi(epsilon) line", { "font-size": 11.5, fill: C.teal });
      TX(g, px + pw - 30, py + 16, "epsilon", { "font-size": 11.5, fill: C.sub });
      TX(g, px - 26, py - ph - 6, "xi", { "font-size": 11.5, fill: C.sub });
      var dot = S("circle", { cx: px + 40, cy: py - ph * 0.35 - 40 * 0.5 * ph / pw, r: 5, fill: C.orange }, g);
      TX(g, 62, 366, "smooth epsilon → smooth xi → smooth f — one path", { "font-size": 12, fill: C.dim });
      /* right: the gradient rule */
      S("rect", { x: 466, y: 128, width: 448, height: 250, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 482, 156, "EQ. (10): PATHWISE GRADIENT RULE", { "font-size": 12.5, "font-weight": 800, fill: C.teal });
      TX(g, 482, 192, "grad_R E[f]  =  E_epsilon[ epsilon · g^T ]", { "font-size": 15, fill: C.ink, "font-weight": 700 });
      TX(g, 482, 216, "g = grad of f evaluated at mu + R·epsilon", { "font-size": 12.5, fill: C.sub });
      TX(g, 482, 248, "· unbiased from ONE sample", { "font-size": 12.5, fill: C.ink });
      TX(g, 482, 272, "· no Hessian (eq. 9 would need O(K^3))", { "font-size": 12.5, fill: C.ink });
      TX(g, 482, 296, "· no score term → variance does not grow with K", { "font-size": 12.5, fill: C.ink });
      TX(g, 482, 328, "same derivation covers Student-t, stable, GEV —", { "font-size": 12, fill: C.dim });
      TX(g, 482, 348, "any smooth invertible map of a standard base", { "font-size": 12, fill: C.dim });
      TX(g, 62, 412, "Chain rule through this unit = stochastic backpropagation. Stack enough of them and you have the whole model.", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      return {
        update: function (t) {
          var u = (t * 0.25) % 1;
          var ex = px + 20 + u * (pw - 60);
          dot.setAttribute("cx", ex);
          dot.setAttribute("cy", py - ph * 0.35 - (ex - px) * 0.5 * ph / pw);
        }
      };
    });

  /* ================= Scene 3 — deep hierarchy, one pass ================= */
  step("Step 3: The paper wires this into a full deep architecture (Fig. 1b). The recognition network runs bottom-up over the data, emitting a Gaussian mean and covariance for every stochastic layer; reparameterised samples then drive the generative network top-down to the likelihood. The backward pass has two flavours, both drawn in red: solid arrows are ordinary backpropagation along deterministic links, dashed arrows are stochastic backpropagation through sampled links — the downstream derivative reweighted by the fixed noise epsilon (eqs. 15-16), then chained into the recognition weights (eq. 17). One pass gives every gradient; one RMSprop step updates both nets (eq. 18).",
    "One bottom-up sample pass + one top-down pass ⇒ every gradient, both networks trained together",
    function (g) {
      /* generative column (left) and recognition column (right), 4 layers */
      var gy = [150, 208, 266, 324];   /* layer tops */
      var lw = 118, lh = 34;
      TX(g, 300, 140, "generative  h(xi)  — top-down", { "font-size": 12.5, "font-weight": 800, fill: C.blue });
      TX(g, 620, 140, "recognition  q(xi|v)  — bottom-up", { "font-size": 12.5, "font-weight": 800, fill: C.teal });
      var names = [["h_L  (prior)", "mu_L, C_L"], ["h_3", "mu_3, C_3"], ["h_2", "mu_2, C_2"], ["v obs", "v obs"]];
      for (var i = 0; i < 4; i++) {
        var y = gy[i];
        S("rect", { x: 240, y: y, width: lw, height: lh, rx: 17, fill: "none", stroke: i === 3 ? C.grey : C.blue, "stroke-width": 1.5 }, g);
        TX(g, 258, y + 22, names[i][0], { "font-size": 12, fill: i === 3 ? C.sub : C.ink });
        S("rect", { x: 600, y: y, width: 150, height: lh, rx: 17, fill: "none", stroke: i === 3 ? C.grey : C.teal, "stroke-width": 1.5 }, g);
        TX(g, 616, y + 22, names[i][1], { "font-size": 12, fill: i === 3 ? C.sub : C.ink });
        if (i < 3) {
          /* forward: black arrows */
          S("line", { x1: 299, y1: y + lh, x2: 299, y2: gy[i + 1] - 3, stroke: C.ink, "stroke-width": 1.5 }, g);
          arrowHead(299, gy[i + 1] - 2, "d", C.ink, g);
          S("line", { x1: 675, y1: gy[i + 1], x2: 675, y2: y + lh + 3, stroke: C.ink, "stroke-width": 1.5 }, g);
          arrowHead(675, y + lh + 2, "u", C.ink, g);
          /* sampling: dotted horizontal */
          S("line", { x1: 600, y1: y + lh / 2, x2: 364, y2: y + lh / 2, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "2,3" }, g);
          arrowHead(360, y + lh / 2, "l", C.dim, g);
          /* backward: red dashed stochastic (through the sample links) */
          S("line", { x1: 372, y1: y + lh / 2 + 9, x2: 594, y2: y + lh / 2 + 9, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5,4" }, g);
          arrowHead(598, y + lh / 2 + 9, "r", C.red, g);
        }
      }
      /* red solid backprop along generative column */
      S("line", { x1: 226, y1: 330, x2: 226, y2: 165, stroke: C.red, "stroke-width": 1.5 }, g);
      arrowHead(226, 160, "u", C.red, g);
      /* epsilon injectors */
      for (var e = 0; e < 3; e++) {
        TX(g, 470, gy[e] + 6, "eps_e", { "font-size": 11.5, fill: C.orange, "font-weight": 700 });
        S("line", { x1: 486, y1: gy[e] + 17, x2: 545, y2: gy[e] + lh / 2 + 2, stroke: C.orange, "stroke-width": 1.5 }, g);
        arrowHead(548, gy[e] + lh / 2 + 2, "r", C.orange, g);
      }
      /* legend / notes */
      TX(g, 46, 392, "black = forward pass   ·   red solid = deterministic backprop   ·   red dashed = stochastic backprop (eqs 14-16)", { "font-size": 12, fill: C.sub });
      TX(g, 46, 414, "orange = fixed noise eps ~ N(0, I) injected per stochastic layer;  eq (17) chains grad_mu, grad_R into theta_r", { "font-size": 12, fill: C.sub });
      TX(g, 46, 436, "one RMSprop step, eq (18):  both nets descend the free energy together — no wake/sleep phases.", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
      return { update: function (t) { void t; } };
    });
  /* ================= Scene 4 — cheap rotated covariance ================= */
  step("Step 4: The covariance needs care. A full C costs O(K^3) per layer for training and sampling; a diagonal C is linear but can only give axis-aligned posteriors — Fig. 2(a) shows exactly that failure on MNIST. The paper parameterises the PRECISION as C^-1 = D + u·u^T: one rank-one direction on top of a diagonal. Woodbury's identity then delivers C, its trace, log-det, gradients and the sampling factor R — all in O(K) per layer — so the posterior can tilt (Fig. 2b) and the rank-one model beats the diagonal one: 86.60 vs 87.30.",
    "Rank-one-plus-diagonal precision: tilted posteriors at O(K) cost via Woodbury",
    function (g) {
      /* three ellipse cards */
      var cards = [
        { x: 46, t: "FULL C:  O(K^3)", s: C.red, e: "rotate(-28)" },
        { x: 356, t: "DIAGONAL:  O(K)", s: C.orange, e: "rotate(0)" },
        { x: 666, t: "RANK-1 + DIAG:  O(K)", s: C.teal, e: "rotate(-28)" }
      ];
      for (var i = 0; i < 3; i++) {
        var c = cards[i];
        S("rect", { x: c.x, y: 128, width: 250, height: 190, rx: 10, fill: "none", stroke: c.s, "stroke-width": 1.5 }, g);
        TX(g, c.x + 14, 154, c.t, { "font-size": 12, "font-weight": 800, fill: c.s });
        var cx = c.x + 125, cy = 240;
        var rx = i === 1 ? 34 : 86, ry = i === 2 ? 30 : 30;
        S("ellipse", { cx: cx, cy: cy, rx: rx, ry: ry, fill: "none", stroke: c.s, "stroke-width": 2, transform: "rotate(" + (i === 1 ? 0 : -28) + " " + cx + " " + cy + ")" }, g);
        if (i === 2) {
          /* second, tilted component direction u */
          S("line", { x1: cx - 60, y1: cy + 32, x2: cx + 60, y2: cy - 32, stroke: C.purple, "stroke-width": 1.5, "stroke-dasharray": "4,3" }, g);
          TX(g, cx + 64, cy - 30, "u", { "font-size": 12, fill: C.purple, "font-weight": 700 });
        }
        if (i === 1) TX(g, c.x + 14, 306, "axis-aligned: misses correlation (Fig 2a)", { "font-size": 11, fill: C.dim });
        if (i === 0) TX(g, c.x + 14, 306, "too expensive for K = 200 latents", { "font-size": 11, fill: C.dim });
        if (i === 2) TX(g, c.x + 14, 306, "one free rotation, cheap (Fig 2b)", { "font-size": 11, fill: C.dim });
      }
      /* woodbury formulas */
      TX(g, 62, 356, "Woodbury (eqs 19-20):   C^-1 = D + u·u^T   →   C = D^-1 − eta·D^-1 u u^T D^-1,   eta = 1/(u^T D^-1 u + 1)", { "font-size": 12.5, fill: C.ink });
      TX(g, 62, 380, "log|C| = log eta − log|D|  →  trace, log-det, gradients and sampling  xi = mu + R·epsilon  all in O(K)", { "font-size": 12.5, fill: C.ink });
      TX(g, 62, 412, "Result: MNIST test −ln p(v) drops from 87.30 (diagonal) to 86.60 (rank-one) — at the same O(K) cost.", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      return { update: function (t) { void t; } };
    });

  /* ================= Scene 5 — headline ================= */
  step("Step 5: The headline. On binarised MNIST density estimation, stochastic backpropagation reaches a test −ln p(v) of 87.30 with diagonal and 86.60 with rank-one covariance — beating wake-sleep (91.3) and factor analysis (106.00), and competitive with the strongest quoted baselines, the 2-hidden-layer DBN at 84.55 and RBM at 86.34. Same algorithm, same objective: samples on MNIST, NORB, CIFAR-10 and Frey faces; imputations of masked SVHN where identities flip instead of averaging; and a reparameterisation trick that every VAE, diffusion model and world model since has inherited.",
    "Table 1: 86.60 on binarised MNIST — deep stochastic nets trained in one pass",
    function (g) {
      var rows = [
        ["Factor Analysis", 106.00, C.grey],
        ["Wake-Sleep", 91.3, C.grey],
        ["DLGM diagonal cov.", 87.30, C.blue],
        ["DLGM rank-one cov.", 86.60, C.teal],
        ["DBN 2hl (best quoted)", 84.55, C.dim]
      ];
      var x0 = 300, y0 = 150, bh = 30, gap = 40;
      var minV = 82, maxV = 108;
      function w(v) { return (v - minV) / (maxV - minV) * 480; }
      S("line", { x1: x0, y1: y0 - 12, x2: x0, y2: y0 + rows.length * gap, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = y0 + i * gap;
        TX(g, x0 - 12, y + 20, rows[i][0], { "font-size": 12.5, fill: i < 2 ? C.sub : C.ink, "text-anchor": "end", "font-weight": i === 3 ? 800 : 400 });
        var bar = S("rect", { x: x0, y: y, width: 0, height: bh, rx: 4, fill: rows[i][2], opacity: i === 3 ? 1 : 0.75 }, g);
        var lab = TX(g, x0 + 10, y + 21, "", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
        bars.push([bar, lab, rows[i][1]]);
      }
      /* headline bar */
      var hb = S("rect", { x: 46, y: 372, width: 868, height: 52, rx: 10, fill: C.teal, opacity: 0.12 }, g);
      var ht = TX(g, 480, 396, "86.60  vs  Wake-Sleep 91.3", { "font-size": 19, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      var hs = TX(g, 480, 416, "gradients through 200 sampled latents in one pass — no score-function variance", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" });
      hb.setAttribute("opacity", 0); ht.setAttribute("opacity", 0); hs.setAttribute("opacity", 0);
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var bi = ease(clamp((t - i * 0.08) / 0.45, 0, 1));
            bars[i][0].setAttribute("width", Math.max(0, w(bars[i][2]) * bi));
            bars[i][1].textContent = bi > 0.55 ? bars[i][2].toFixed(2) : "";
            bars[i][1].setAttribute("x", x0 + Math.max(0, w(bars[i][2]) * bi) + 8);
          }
          var hv = ease(clamp((t - 0.55) / 0.35, 0, 1));
          hb.setAttribute("opacity", 0.12 * hv); ht.setAttribute("opacity", hv); hs.setAttribute("opacity", hv);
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
    TX(svg, 40, 54, "Stochastic Backpropagation", { "font-size": 25, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Rezende, Mohamed & Wierstra — ICML 2014 — backprop through sampled Gaussian latents", { "font-size": 17, fill: C.sub });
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