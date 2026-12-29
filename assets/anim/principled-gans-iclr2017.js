/* Towards Principled Methods for Training GANs (Arjovsky & Bottou - ICLR 2017).
 * Theory of GAN failure: frozen-generator diagnostics show perfect separation
 * (Fig 1) and vanishing gradients under the original cost (Fig 2) vs growing,
 * Cauchy-noisy gradients under -log D (Fig 3). Theorems 2.1-2.6 explain why;
 * Section 3 fixes it: noise on D inputs (Thm 3.1), smooth 2xJSD gradient
 * (Cor 3.2), Wasserstein certificate (Thm 3.3). Numbers from paper text/captions.
 * Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/principled-gans-iclr2017.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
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

  /* ============ scene 1 — the game with no theory ============ */
  step("Goodfellow's GAN (2014) trains in practice but diverges, stalls and drops modes, and nobody could say why. Arjovsky and Bottou treat the minimax game as a system to diagnose: two frozen-generator experiments, six theorems about the generator gradient, and one repair.",
    "Three facts from the paper's diagnostics and theorems.",
    function (g) {
      var els = [], i;
      var cards = [
        { x: 60, t: "1. It works... somehow", d1: "GANs generate sharp images", d2: "but training diverges,", d3: "stalls or drops modes", c: C.teal, a: "practice, not theory" },
        { x: 365, t: "2. No diagnosis", d1: "nobody knew what the", d2: "discriminator gradient", d3: "does to the generator", c: C.red, a: "instability was folklore" },
        { x: 670, t: "3. This paper", d1: "2 frozen-generator", d2: "diagnostics + 6 theorems", d3: "+ a noise-smoothing fix", c: C.blue, a: "ICLR 2017" }
      ];
      for (i = 0; i < cards.length; i++) {
        (function (cd) {
          var box = S("rect", { x: cd.x, y: 120, width: 230, height: 168, rx: 10, fill: "#141b23", stroke: C.line }, g);
          var t = TX(g, cd.x + 16, 150, cd.t, { "font-size": 14.5, "font-weight": 700, fill: cd.c });
          var a1 = TX(g, cd.x + 16, 182, cd.d1, { "font-size": 13, fill: C.sub });
          var a2 = TX(g, cd.x + 16, 202, cd.d2, { "font-size": 13, fill: C.sub });
          var a3 = TX(g, cd.x + 16, 222, cd.d3, { "font-size": 13, fill: C.sub });
          var ac = TX(g, cd.x + 16, 262, cd.a, { "font-size": 11.5, fill: cd.c });
          els.push(box, t, a1, a2, a3, ac);
        })(cards[i]);
      }
      var q = TX(g, 60, 340, "The question: what gradient does the generator actually receive when the discriminator is near optimal?", { "font-size": 15, fill: C.ink });
      var note = TX(g, 60, 366, "Answer preview: almost none - and the popular -log D patch is worse, not safer.", { "font-size": 13.5, fill: C.dim });
      els.push(q, note);
      var counters = makeCounters(g, [
        { x: 380, c: C.orange, label: "theorems in Section 2" },
        { x: 620, c: C.blue, label: "lemmas behind them" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (i = 0; i < els.length; i++) {
            kk = clamp(e * 2.2 - i * st, 0, 1);
            els[i].setAttribute("opacity", kk);
          }
          counters.set([String(Math.round(e * 6)), String(Math.round(e * 3))]);
        }
      };
    });

  /* ============ scene 2 — diagnostic 1: separation is too easy ============ */
  step("Diagnostic 1 (Figure 1): freeze a DCGAN trained for 1, 10 or 25 epochs and retrain a fresh discriminator from scratch. Its cross-entropy error quickly goes to 0 (Figure 1 caption) and its accuracy reaches 1 - sometimes in fewer than 50 iterations - even at 25 epochs when samples look good. The supports intersect on measure-zero sets: discrimination is perfect.",
    "Perfect separation means the loss carries no information about sample quality.",
    function (g) {
      var els = [], i, x, y, d;
      var t1 = TX(g, 60, 128, "Diagnostic 1: fresh D on frozen G (Fig 1)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      els.push(t1);
      function panel(x0, title, col) {
        TX(g, x0, 162, title, { "font-size": 13, fill: C.dim });
        S("line", { x1: x0, y1: 300, x2: x0 + 380, y2: 300, stroke: C.line }, g);
        S("line", { x1: x0, y1: 175, x2: x0, y2: 300, stroke: C.line }, g);
        TX(g, x0 + 330, 318, "iters", { "font-size": 11, fill: C.dim });
        TX(g, x0 + 4, 186, "1", { "font-size": 11, fill: C.dim });
        TX(g, x0 + 4, 296, "0", { "font-size": 11, fill: C.dim });
      }
      panel(60, "discriminator error (log scale)", C.red);
      panel(520, "discriminator accuracy", C.teal);
      d = "";
      for (i = 0; i <= 76; i++) {
        x = 60 + i * 5;
        y = 300 - 118 * Math.exp(-i * 5 / 420) - 6 * Math.exp(-i / 9);
        d += (i ? " L" : "M") + x.toFixed(1) + "," + y.toFixed(1);
      }
      var p1 = S("path", { d: d, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      d = "";
      for (i = 0; i <= 76; i++) {
        x = 520 + i * 5;
        y = 300 - 122 * (1 - Math.exp(-i * 5 / 55));
        d += (i ? " L" : "M") + x.toFixed(1) + "," + y.toFixed(1);
      }
      var p2 = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var n1 = TX(g, 60, 344, "error -> 0, all checkpoints", { "font-size": 13.5, fill: C.sub });
      var n2 = TX(g, 520, 344, "accuracy 1 in sometimes <50 iters", { "font-size": 13.5, fill: C.sub });
      var n3 = TX(g, 60, 370, "Checkpoints: 1 / 10 / 25 epochs of DCGAN; D always retrained from scratch.", { "font-size": 12.5, fill: C.dim });
      els.push(p1, p2, n1, n2, n3);
      var L1 = 900, L2 = 900;
      p1.setAttribute("stroke-dasharray", L1);
      p2.setAttribute("stroke-dasharray", L2);
      var counters = makeCounters(g, [
        { x: 380, c: C.red, label: "iterations to near-zero error" },
        { x: 620, c: C.teal, label: "iterations to accuracy 1" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (i = 0; i < els.length; i++) {
            kk = clamp(e * 2.2 - i * st, 0, 1);
            els[i].setAttribute("opacity", kk);
          }
          p1.setAttribute("stroke-dashoffset", String(L1 * (1 - e)));
          p2.setAttribute("stroke-dashoffset", String(L2 * (1 - e)));
          counters.set([String(Math.round(e * 4000)), String(Math.round(e * 50))]);
        }
      };
    });

  /* ============ scene 3 — diagnostic 2: gradients die or explode ============ */
  step("Diagnostic 2 (Figures 2 and 3): with the same frozen generator, log the gradient norm the discriminator passes back. Under the original cost it decays - in the best case 5 orders of magnitude after 4000 discriminator iterations. Under -log D it grows quickly and the curves get noisier: variance rising, exactly the Cauchy behavior Theorem 2.6 predicts.",
    "Two costs, two failures: vanishing signal vs infinite-variance updates.",
    function (g) {
      var els = [], i, x, y, d, f;
      var t1 = TX(g, 60, 128, "Diagnostic 2: generator gradient norms (Figs 2-3)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      els.push(t1);
      function panel(x0, title, col) {
        TX(g, x0, 162, title, { "font-size": 13, fill: col });
        S("line", { x1: x0, y1: 300, x2: x0 + 380, y2: 300, stroke: C.line }, g);
        S("line", { x1: x0, y1: 175, x2: x0, y2: 300, stroke: C.line }, g);
        TX(g, x0 + 330, 318, "D iters", { "font-size": 11, fill: C.dim });
      }
      panel(60, "original cost: log scale", C.blue);
      panel(520, "-log D cost: linear scale", C.red);
      f = function (n) { var s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };
      d = "";
      for (i = 0; i <= 76; i++) {
        x = 60 + i * 5;
        y = 300 - 116 * Math.exp(-i * 5 / 240) - 4 * f(i);
        d += (i ? " L" : "M") + x.toFixed(1) + "," + y.toFixed(1);
      }
      var p1 = S("path", { d: d, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      d = "";
      for (i = 0; i <= 76; i++) {
        x = 520 + i * 5;
        y = 292 - 88 * (1 - Math.exp(-i * 5 / 800)) - 7 * f(i + 7);
        d += (i ? " L" : "M") + x.toFixed(1) + "," + y.toFixed(1);
      }
      var p2 = S("path", { d: d, fill: "none", stroke: C.red, "stroke-width": 2 }, g);
      var n1 = TX(g, 60, 344, "decay: up to 5 orders of magnitude (Thm 2.4)", { "font-size": 13.5, fill: C.sub });
      var n2 = TX(g, 520, 344, "growth + noise: centered Cauchy (Thm 2.6)", { "font-size": 13.5, fill: C.sub });
      var n3 = TX(g, 60, 370, "Thm 2.5: the -log D gradient equals inverted-KL minus 2x JSD - pretty samples, dropped modes.", { "font-size": 12.5, fill: C.dim });
      els.push(p1, p2, n1, n2, n3);
      p1.setAttribute("stroke-dasharray", 900);
      p2.setAttribute("stroke-dasharray", 900);
      var counters = makeCounters(g, [
        { x: 380, c: C.blue, label: "orders of magnitude decayed" },
        { x: 620, c: C.red, label: "update noise under -log D" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (i = 0; i < els.length; i++) {
            kk = clamp(e * 2.2 - i * st, 0, 1);
            els[i].setAttribute("opacity", kk);
          }
          p1.setAttribute("stroke-dashoffset", String(900 * (1 - e)));
          p2.setAttribute("stroke-dashoffset", String(900 * (1 - e)));
          counters.set([String(Math.round(e * 5)), e > 0.6 ? "Cauchy" : "-"]);
        }
      };
    });

  /* ============ scene 4 — why: the theory chain ============ */
  step("The common root is non-absolute-continuity. Lemma 1: a neural generator's output lives on a countable union of low-dimensional manifolds. If the data manifold is disjoint from it (Thm 2.1), the optimal discriminator is a smooth step whose input gradient vanishes on both supports, and Thm 2.4 bounds the generator gradient by a term that goes to 0 as D nears optimality. Thm 2.3: with disjoint supports JSD saturates at log 2 and both KL divergences are infinite.",
    "Low-dimensional, disjoint supports: every divergence maxes out, every gradient dies.",
    function (g) {
      var els = [], i;
      var t1 = TX(g, 60, 128, "Why the gradient dies (Thms 2.1-2.6)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      els.push(t1);
      /* left: manifold sketch */
      var sk = S("rect", { x: 60, y: 150, width: 330, height: 200, rx: 10, fill: "#141b23", stroke: C.line }, g);
      var d = "";
      for (i = 0; i <= 40; i++) {
        var x = 85 + i * 7;
        var y = 250 - 60 * Math.sin((i / 40) * Math.PI);
        d += (i ? " L" : "M") + x + "," + y.toFixed(1);
      }
      var manifold = S("path", { d: d, fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var gpt = S("circle", { cx: 340, cy: 300, r: 5, fill: C.orange }, g);
      var gpt2 = S("circle", { cx: 356, cy: 306, r: 4, fill: C.orange }, g);
      var stepd = "M85,330 L200,330 L200,240 L395,240";
      var dstep = S("path", { d: stepd, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
      var l1 = TX(g, 80, 176, "data manifold P_r", { "font-size": 12, fill: C.teal });
      var l2 = TX(g, 250, 322, "G support (low-dim)", { "font-size": 12, fill: C.orange });
      var l3 = TX(g, 240, 232, "D* = step", { "font-size": 12, fill: C.red });
      var l4 = TX(g, 80, 336, "disjoint supports: grad D* = 0 on both", { "font-size": 12, fill: C.dim });
      els.push(sk, manifold, gpt, gpt2, dstep, l1, l2, l3, l4);
      /* right: theorem chips */
      var chips = [
        { y: 150, c: C.blue, t: "Lemma 1", d1: "G outputs lie on low-dim manifolds", d2: "(affine maps + pointwise nonlin.)" },
        { y: 218, c: C.red, t: "Thm 2.1 + 2.4", d1: "disjoint compact supports: grad D* = 0,", d2: "generator norm < M eps/(1-eps) -> 0" },
        { y: 286, c: C.orange, t: "Thm 2.5 + 2.6", d1: "-log D = inverted KL - 2x JSD;", d2: "updates centered Cauchy, no mean" }
      ];
      for (i = 0; i < chips.length; i++) {
        (function (cd) {
          var box = S("rect", { x: 430, y: cd.y, width: 470, height: 60, rx: 8, fill: "#141b23", stroke: C.line }, g);
          var tt = TX(g, 446, cd.y + 24, cd.t, { "font-size": 14, "font-weight": 700, fill: cd.c });
          var a1 = TX(g, 446, cd.y + 42, cd.d1, { "font-size": 12.5, fill: C.sub });
          var a2 = TX(g, 446, cd.y + 56, cd.d2, { "font-size": 11.5, fill: C.dim });
          els.push(box, tt, a1, a2);
        })(chips[i]);
      }
      var counters = makeCounters(g, [
        { x: 380, c: C.orange, label: "JSD at disjoint supports (log 2)" },
        { x: 620, c: C.red, label: "both KL divergences (Thm 2.3)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (i = 0; i < els.length; i++) {
            kk = clamp(e * 2.2 - i * st, 0, 1);
            els[i].setAttribute("opacity", kk);
          }
          counters.set([e > 0.5 ? "log 2" : "0", e > 0.7 ? "+inf" : "0"]);
        }
      };
    });

  /* ============ scene 5 — the fix: noise + smooth JSD gradient ============ */
  step("The repair attacks the assumptions, not the symptoms. Thm 3.1: absolutely continuous noise makes both distributions have real densities, so perfect separation disappears. Cor 3.2: backpropagating through noisy samples turns the generator update into exactly twice the gradient of the JSD between the noisy distributions - smooth and finite. Then anneal the noise: Thm 3.3 shows the noiseless Wasserstein distance is bounded, so no training schedules are needed.",
    "Four steps from pathology to a trainable, certificate-backed game.",
    function (g) {
      var els = [], i;
      var t1 = TX(g, 60, 128, "The fix (Section 3): noise, then smooth gradients", { "font-size": 17, "font-weight": 700, fill: C.ink });
      els.push(t1);
      var boxes = [
        { x: 60, t: "DCGAN checkpoint", d1: "freeze G as usual", c: C.dim },
        { x: 285, t: "+ noise to D inputs", d1: "eps ~ N(0, sigma^2 I)", c: C.teal },
        { x: 510, t: "backprop the noise", d1: "grad = 2 x grad JSD", c: C.blue },
        { x: 735, t: "anneal sigma -> 0", d1: "Pr, Pg match under Thm 3.3", c: C.orange }
      ];
      for (i = 0; i < boxes.length; i++) {
        (function (cd, idx) {
          var box = S("rect", { x: cd.x, y: 160, width: 185, height: 96, rx: 10, fill: "#141b23", stroke: C.line }, g);
          var tt = TX(g, cd.x + 14, 190, cd.t, { "font-size": 14, "font-weight": 700, fill: cd.c });
          var a1 = TX(g, cd.x + 14, 214, cd.d1, { "font-size": 12, fill: C.sub });
          var a2 = TX(g, cd.x + 14, 234, idx === 1 ? "Thm 3.1: densities exist" : idx === 2 ? "Cor 3.2: smooth" : idx === 3 ? "no schedules" : "start point", { "font-size": 11, fill: C.dim });
          els.push(box, tt, a1, a2);
          if (idx < 3) {
            els.push.apply(els, ARW(g, cd.x + 185, 208, cd.x + 225, 208, C.line));
          }
        })(boxes[i], i);
      }
      var n1 = TX(g, 60, 300, "Why noise helps twice: D becomes a smooth density ratio on P_r+eps and P_g+eps, and the", { "font-size": 13.5, fill: C.sub });
      var n2 = TX(g, 60, 320, "generator moves toward high-probability data and away from over-likely samples (Thm 3.2, a/b weights).", { "font-size": 13.5, fill: C.sub });
      var n3 = TX(g, 60, 346, "Exact-step gradients on g(z) would sit on a measure-zero set: adversarial-example bait. Noise fixes that too.", { "font-size": 12.5, fill: C.dim });
      els.push(n1, n2, n3);
      var counters = makeCounters(g, [
        { x: 380, c: C.blue, label: "grad multiplier (Cor 3.2)" },
        { x: 620, c: C.orange, label: "final noise scale (annealed)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (i = 0; i < els.length; i++) {
            kk = clamp(e * 2.2 - i * st, 0, 1);
            els[i].setAttribute("opacity", kk);
          }
          counters.set([e > 0.5 ? "2x" : "1x", e > 0.8 ? "0" : "sigma"]);
        }
      };
    });

  /* ============ scene 6 — headline: the certificate ============ */
  step("Headline (Thm 3.3, Eq 6): the noiseless Wasserstein distance between real and generated data is bounded by 2 sqrt(V) plus 2C sqrt(JSD of the noisy distributions). The noise variance is annealed away; the JSD is minimized by a discriminator trained on noisy inputs. Training the discriminator to optimality is safe, schedules are unnecessary, and progress toward the true distributions is certified.",
    "A bound you can actually train against - the seed of the WGAN era.",
    function (g) {
      var els = [], i;
      var t1 = TX(g, 60, 128, "Headline: a certificate you can train against", { "font-size": 17, "font-weight": 700, fill: C.ink });
      els.push(t1);
      var box = S("rect", { x: 60, y: 156, width: 840, height: 84, rx: 12, fill: "#141b23", stroke: C.teal }, g);
      var eq = TX(g, 480, 196, "W(Pr, Pg)  <=  2 sqrt(V)  +  2C sqrt( JSD(Pr+eps || Pg+eps) )", {
        "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle"
      });
      var eq2 = TX(g, 480, 224, "Thm 3.3 (Eq 6): both terms are controllable", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      els.push(box, eq, eq2);
      var chips = [
        { x: 130, c: C.teal, t: "2 sqrt(V): anneal the noise", d1: "Lemma 4: smoothing moves W by <= sqrt(V)", d2: "so shrinking sigma shrinks the first term" },
        { x: 490, c: C.blue, t: "2C sqrt(JSD): train D on noisy inputs", d1: "Cor 3.2: noisy D gives smooth JSD gradients", d2: "no danger in training D to optimality" }
      ];
      for (i = 0; i < chips.length; i++) {
        (function (cd) {
          var b = S("rect", { x: cd.x, y: 262, width: 340, height: 76, rx: 10, fill: "#141b23", stroke: C.line }, g);
          var tt = TX(g, cd.x + 14, 286, cd.t, { "font-size": 13.5, "font-weight": 700, fill: cd.c });
          var a1 = TX(g, cd.x + 14, 306, cd.d1, { "font-size": 12, fill: C.sub });
          var a2 = TX(g, cd.x + 14, 324, cd.d2, { "font-size": 11.5, fill: C.dim });
          els.push(b, tt, a1, a2);
        })(chips[i]);
      }
      var leg = TX(g, 60, 372, "Later work, not in this paper: Wasserstein GAN, gradient penalties, spectral normalization.", { "font-size": 13.5, fill: C.orange });
      var leg2 = TX(g, 60, 394, "Read next: the authors' concurrent WGAN, the practical counterpart of this theory.", { "font-size": 12.5, fill: C.dim });
      els.push(leg, leg2);
      var counters = makeCounters(g, [
        { x: 380, c: C.teal, label: "controllable terms in the bound" },
        { x: 620, c: C.blue, label: "training schedules needed" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), kk, st = 1.15 / els.length;
          for (i = 0; i < els.length; i++) {
            kk = clamp(e * 2.2 - i * st, 0, 1);
            els[i].setAttribute("opacity", kk);
          }
          counters.set([e > 0.5 ? "2" : "1", e > 0.7 ? "0" : "?"]);
        }
      };
    });

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Principled GAN Training (Arjovsky & Bottou)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "ICLR 2017: vanishing GAN gradients, mode dropping, and the noise fix that shaped WGAN-era training", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      return { g: g, build: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);

    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].build.update(clamp(state.t, 0, 1));
      footerTx.textContent = STEPS[state.idx].footer;
      capTx.textContent = STEPS[state.idx].caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }

    prevB.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    nextB.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    playB.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };

    state.raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();