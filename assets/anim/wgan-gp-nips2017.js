/*
 * PaperAward animation - Improved Training of Wasserstein GANs
 * (Gulrajani, Ahmed, Arjovsky, Dumoulin, Courville, NIPS 2017)
 * Host contract: window.PaperAnim.mount(containerEl)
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

  function stagger(els, t) {
    var e = ease(t), kk, st = 1.15 / els.length;
    for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
  }

  /* horizontal bar row helper */
  function barRow(parent, x, y, row, scale, col) {
    TX(parent, x, y + 4, row.lab, { "font-size": 14, fill: row.lc || C.sub, "text-anchor": "end" });
    var bar = S("rect", { x: x + 12, y: y - 11, width: 0, height: 18, rx: 3, fill: col || C.blue, opacity: 0.9 }, parent);
    var val = TX(parent, x + 20, y + 4, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return {
      set: function (t) {
        var w = row.v * scale * ease(t);
        bar.setAttribute("width", w.toFixed(1));
        val.setAttribute("x", (x + 12 + w + 8).toFixed(1));
        val.textContent = row.dis || row.v;
      }
    };
  }

  /* ============ scene 1 - the problem: weight clipping breaks critics ============ */
  step("The original Wasserstein GAN enforced the 1-Lipschitz constraint by clipping critic weights to [-c, c]. On toy data this drives gradients to explode or vanish across layers, and pushes weights to the two extremes of the clip range - the critic learns simple staircase-like functions instead of a smooth surface.",
    "Sec 3.1: weight clipping underuses critic capacity - exploding/vanishing gradients, weights pinned at +/-c",
    function (g) {
      var els = [];
      els.push(TX(g, 24, 120, "Weight clipping", { "font-size": 16, "font-weight": 700, fill: C.red }));
      /* left plot: gradient norm vs layer, diverging lines */
      S("rect", { x: 24, y: 134, width: 250, height: 150, rx: 6, fill: "#10161d", stroke: C.line }, g);
      ARW(g, 44, 268, 254, 268, C.dim);
      ARW(g, 44, 268, 44, 148, C.dim);
      TX(g, 40, 146, "||grad||", { "font-size": 11, fill: C.dim });
      TX(g, 200, 282, "layer ->", { "font-size": 11, fill: C.dim });
      var curves = [
        [[44, 200], [110, 225], [180, 250], [250, 268]],
        [[44, 200], [110, 210], [180, 222], [250, 236]],
        [[44, 200], [110, 186], [180, 170], [250, 150]]
      ];
      var ccol = [C.red, C.orange, C.blue], ci;
      for (ci = 0; ci < 3; ci++) {
        var pts = [], k;
        for (k = 0; k < curves[ci].length; k++) pts.push(curves[ci][k].join(","));
        els.push(S("polyline", { points: pts.join(" "), fill: "none", stroke: ccol[ci], "stroke-width": 2 }, g));
      }
      els.push(TX(g, 288, 160, "gradient norms", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 288, 180, "explode or vanish", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 288, 200, "across 12+ layers", { "font-size": 13, fill: C.sub }));
      /* left plot 2: weights histogram with spikes at extremes */
      S("rect", { x: 24, y: 300, width: 250, height: 120, rx: 6, fill: "#10161d", stroke: C.line }, g);
      var hist = [[44, 316, 10], [64, 380, 6], [84, 400, 5], [104, 404, 5], [124, 402, 5], [144, 398, 5], [164, 396, 6], [184, 392, 7], [204, 386, 8], [224, 316, 10]];
      for (ci = 0; ci < hist.length; ci++) {
        els.push(S("rect", { x: hist[ci][0], y: 408 - (408 - hist[ci][1]), width: 14, height: 408 - hist[ci][1], rx: 2, fill: ci === 0 || ci === hist.length - 1 ? C.red : "#3a4a5a" }, g));
      }
      S("line", { x1: 36, y1: 408, x2: 262, y2: 408, stroke: C.dim }, g);
      els.push(TX(g, 300, 330, "weights pile up at", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 300, 350, "the clip extremes", { "font-size": 13, fill: C.red }));
      els.push(TX(g, 300, 370, "critic -> simple funcs", { "font-size": 13, fill: C.sub }));

      /* right panel: gradient penalty */
      els.push(TX(g, 540, 120, "Gradient penalty (this paper)", { "font-size": 16, "font-weight": 700, fill: C.teal }));
      S("rect", { x: 540, y: 134, width: 250, height: 150, rx: 6, fill: "#10161d", stroke: C.line }, g);
      ARW(g, 560, 268, 770, 268, C.dim);
      ARW(g, 560, 268, 560, 148, C.dim);
      els.push(S("polyline", { points: "560,200 626,204 692,202 766,206", fill: "none", stroke: C.teal, "stroke-width": 2 }, g));
      els.push(TX(g, 804, 160, "gradients stay", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 804, 180, "near 1 - flat,", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 804, 200, "healthy training", { "font-size": 13, fill: C.sub }));
      S("rect", { x: 540, y: 300, width: 250, height: 120, rx: 6, fill: "#10161d", stroke: C.line }, g);
      var bell = [18, 30, 48, 66, 78, 82, 78, 66, 48, 30, 18];
      for (ci = 0; ci < bell.length; ci++) {
        els.push(S("rect", { x: 562 + ci * 21, y: 408 - bell[ci] * 1.05, width: 15, height: bell[ci] * 1.05, rx: 2, fill: C.teal, opacity: 0.75 }, g));
      }
      S("line", { x1: 552, y1: 408, x2: 778, y2: 408, stroke: C.dim }, g);
      els.push(TX(g, 804, 330, "weights spread", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 804, 350, "smoothly - full", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 804, 370, "critic capacity", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 540, 456, "Figure 1: same toy critics - clipping (red, left) vs penalty (teal, right)", { "font-size": 13, fill: C.dim }));
      stagger(els, 1);
      return { update: function (t) { stagger(els, t); } };
    });

  /* ============ scene 2 - the fix: penalize the interpolant gradient ============ */
  step("The fix is a penalty, not a constraint on weights. For matched real x and fake x-tilde, sample a point on the straight line between them: x-hat = epsilon*x + (1-epsilon)*x-tilde. Penalize the critic's input-gradient at x-hat for having norm 1, with lambda = 10. Enforcing ||grad D|| = 1 along those lines makes D 1-Lipschitz where real and fake data actually meet.",
    "Sec 4 + Eq 3: penalize (||grad_x D(x-hat)|| - 1)^2 at interpolants; lambda = 10",
    function (g) {
      var els = [];
      /* real cluster */
      els.push(TX(g, 90, 130, "real data x", { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" }));
      var rp = [[60, 170], [100, 150], [120, 190], [80, 210], [50, 220], [110, 230]];
      var i;
      for (i = 0; i < rp.length; i++) els.push(S("circle", { cx: rp[i][0], cy: rp[i][1], r: 4, fill: C.blue, opacity: 0.85 }, g));
      /* fake cluster */
      els.push(TX(g, 330, 130, "fake data x-tilde = G(z)", { "font-size": 14, "font-weight": 700, fill: C.orange, "text-anchor": "middle" }));
      var fp = [[300, 170], [350, 155], [370, 200], [320, 220], [290, 235], [360, 240]];
      for (i = 0; i < fp.length; i++) els.push(S("circle", { cx: fp[i][0], cy: fp[i][1], r: 4, fill: C.orange, opacity: 0.85 }, g));
      /* line + interpolant */
      els.push(S("line", { x1: 100, y1: 150, x2: 350, y2: 155, stroke: C.dim, "stroke-dasharray": "4 4" }, g));
      var xhat = S("circle", { cx: 100, cy: 150, r: 6, fill: C.teal }, g);
      var xhLab = TX(g, 100, 134, "x-hat", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      els.push(TX(g, 24, 310, "x-hat = eps*x + (1-eps)*x-tilde", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, 24, 332, "eps ~ U[0,1] per real/fake pair", { "font-size": 13, fill: C.dim }));
      /* penalty formula */
      S("rect", { x: 470, y: 120, width: 466, height: 96, rx: 8, fill: "#10161d", stroke: C.teal }, g);
      els.push(TX(g, 490, 152, "L = E[ D(x-tilde) - D(x) ]", { "font-size": 15, fill: C.ink }));
      els.push(TX(g, 490, 180, "+  lambda * E[ ( ||grad_x D(x-hat)||_2 - 1 )^2 ]", { "font-size": 15, fill: C.teal }));
      els.push(TX(g, 490, 204, "lambda = 10 (Eq 3; gradient penalty term highlighted)", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 470, 252, "why lines between real and fake?", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 470, 276, "the 1-Lipschitz constraint only matters where", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 470, 296, "the two distributions actually meet -", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 470, 316, "penalizing only these segments is enough", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 470, 344, "(appendix: directional derivatives along the", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 470, 362, "matching line always exist)", { "font-size": 12.5, fill: C.dim }));
      /* no weight clipping note */
      els.push(TX(g, 24, 360, "no weight clipping needed -", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 24, 380, "weights are free, penalty does the work", { "font-size": 13.5, fill: C.sub }));
      stagger(els, 1);
      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(clamp(t * 1.4 - 0.2, 0, 1));
          var px = 100 + e * 250, py = 150 + e * 5;
          xhat.setAttribute("cx", px.toFixed(1));
          xhat.setAttribute("cy", py.toFixed(1));
          xhLab.setAttribute("x", px.toFixed(1));
          xhLab.setAttribute("y", (py + 26).toFixed(1));
        }
      };
    });

  /* ============ scene 3 - Algorithm 1: the full training loop ============ */
  step("Algorithm 1 puts it together. Per iteration: update the critic n_critic = 5 times on real samples, generated samples, and interpolant penalties; then update the generator once. Both use Adam with a tiny learning rate (1e-4, beta1 = 0, beta2 = 0.9), and the critic drops batch normalization - layer norm instead. Two-sided penalty beats one-sided (higher IS in 100 of 177 runs vs 77).",
    "Algorithm 1: 5 critic steps : 1 generator step, Adam lr 1e-4, no batchnorm in critic",
    function (g) {
      var els = [];
      /* z -> G -> x-tilde */
      els.push(S("rect", { x: 24, y: 130, width: 80, height: 44, rx: 8, fill: "#141b23", stroke: C.line }, g));
      els.push(TX(g, 64, 157, "z ~ noise", { "font-size": 13, "text-anchor": "middle", fill: C.sub }));
      ARW(g, 104, 152, 168, 152, C.sub);
      els.push(S("rect", { x: 168, y: 126, width: 130, height: 52, rx: 8, fill: "#12241f", stroke: C.teal }, g));
      els.push(TX(g, 233, 148, "Generator G", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 233, 166, "x-tilde = G(z)", { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
      ARW(g, 298, 152, 380, 152, C.sub);
      /* real branch */
      els.push(S("rect", { x: 24, y: 230, width: 80, height: 44, rx: 8, fill: "#141b23", stroke: C.line }, g));
      els.push(TX(g, 64, 257, "x real", { "font-size": 13, "text-anchor": "middle", fill: C.blue }));
      ARW(g, 104, 252, 176, 190, C.blue);
      ARW(g, 233, 178, 200, 230, C.teal);
      /* interpolant */
      els.push(S("rect", { x: 168, y: 230, width: 150, height: 44, rx: 8, fill: "#141b23", stroke: C.line }, g));
      els.push(TX(g, 243, 250, "x-hat interpolant", { "font-size": 12.5, "text-anchor": "middle", fill: C.ink }));
      els.push(TX(g, 243, 266, "eps*x + (1-eps)*x-tilde", { "font-size": 11, "text-anchor": "middle", fill: C.dim }));
      ARW(g, 318, 252, 388, 210, C.sub);
      /* critic */
      els.push(S("rect", { x: 388, y: 126, width: 200, height: 88, rx: 8, fill: "#241318", stroke: C.red }, g));
      els.push(TX(g, 488, 150, "Critic D", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.red }));
      els.push(TX(g, 488, 170, "max D(x) - D(x-tilde)", { "font-size": 12, "text-anchor": "middle", fill: C.sub }));
      els.push(TX(g, 488, 188, "- penalty, lambda = 10", { "font-size": 12, "text-anchor": "middle", fill: C.teal }));
      els.push(TX(g, 488, 206, "no batchnorm (layer norm)", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim }));
      /* loop arrow back to critic */
      els.push(S("path", { d: "M 588 140 C 640 120 640 250 588 226", fill: "none", stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0.8 }, g));
      els.push(TX(g, 648, 140, "repeat x5", { "font-size": 13, fill: C.orange }));
      els.push(TX(g, 648, 160, "(n_critic = 5)", { "font-size": 12, fill: C.dim }));
      /* generator step arrow (short, below critic box) */
      ARW(g, 470, 214, 470, 240, C.teal);
      els.push(TX(g, 482, 236, "then: 1 generator update", { "font-size": 12.5, fill: C.teal }));
      /* right column facts */
      els.push(TX(g, 388, 268, "Adam: lr 1e-4, beta1 = 0, beta2 = 0.9", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 388, 292, "two-sided penalty: better IS in", { "font-size": 13, fill: C.sub }));
      els.push(TX(g, 388, 312, "100 of 177 trials (vs 77 one-sided)", { "font-size": 13, fill: C.teal }));
      els.push(TX(g, 388, 336, "weight decay 1e-3 helps slightly", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 388, 360, "appendix: beta1 = 0.5 also works", { "font-size": 13, fill: C.dim }));
      stagger(els, 1);
      return { update: function (t) { stagger(els, t); } };
    });

  /* ============ scene 4 - robustness: 200 random architectures ============ */
  step("How robust is it? The authors sample 200 random CNN-GAN architectures - nonlinearities, depths 4 to 20, batch norm on/off, filter counts - and train each with the standard GAN objective and with WGAN-GP on 32x32 ImageNet. At an Inception-score threshold of 5, WGAN-GP alone succeeds on 147 architectures; the standard objective alone never reaches 5. A shared hyperparameter set even trains a 101-layer ResNet GAN - the first very deep residual GAN.",
    "Table 2: 200 random architectures, success = IS > 5; reference DCGAN scored 7.24",
    function (g) {
      var els = [];
      els.push(TX(g, 24, 122, "Outcomes over 200 random architectures (min score 5.0)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var rows = [
        { lab: "Only WGAN-GP", v: 147, lc: C.teal },
        { lab: "Both succeeded", v: 42 },
        { lab: "Both failed", v: 11, lc: C.red },
        { lab: "Only standard GAN", v: 0.5, lc: C.red, dis: "0" }
      ];
      var bars = [], i;
      for (i = 0; i < rows.length; i++) {
        bars.push(barRow(g, 150, 160 + i * 38, rows[i], 3.6, i === 0 ? C.teal : C.blue));
      }
      els.push(TX(g, 24, 340, "sweep thresholds 1-9: WGAN-GP keeps training architectures", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 24, 362, "the standard GAN objective trains at most 1 architecture past score 7", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, 24, 384, "101-layer ResNet G + D trains with the shared settings", { "font-size": 13.5, fill: C.teal }));
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "architectures @ IS>5" },
        { x: 480, c: C.blue, label: "reference DCGAN IS" },
        { x: 720, c: C.orange, label: "layer ResNet GAN" }
      ]);
      stagger(els, 1);
      return {
        update: function (t) {
          stagger(els, t);
          for (var i = 0; i < bars.length; i++) bars[i].set(t);
          ctr.set(["147", "7.24", "101"]);
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });

  /* ============ scene 5 - headline: CIFAR-10 state of the art ============ */
  step("Headline results (Table 3, Inception Score on CIFAR-10). Unsupervised, WGAN-GP with a ResNet reaches 7.86 - ahead of DCGAN (6.16), ALI, BEGAN, EGAN and DFM. With AC-GAN-style conditioning, WGAN-GP scores 8.42, the best conditional number on the table. Samples stay sharp at 128x128 on LSUN bedrooms with the same hyperparameters.",
    "Table 3: unsupervised IS 7.86 and conditional 8.42 - best on the table; Sec 5.2 LSUN bedrooms",
    function (g) {
      var els = [];
      els.push(TX(g, 24, 120, "CIFAR-10 Inception Score (Table 3)", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      var uns = [
        { lab: "ALI", v: 5.34 },
        { lab: "BEGAN", v: 5.62 },
        { lab: "DCGAN", v: 6.16 },
        { lab: "ImprovedGAN", v: 6.86 },
        { lab: "EGAN-Ent-VI", v: 7.07 },
        { lab: "DFM", v: 7.72 },
        { lab: "WGAN-GP ResNet", v: 7.86, lc: C.teal }
      ];
      els.push(TX(g, 150, 148, "unsupervised", { "font-size": 13, fill: C.dim }));
      var bars = [], i;
      for (i = 0; i < uns.length; i++) {
        bars.push(barRow(g, 150, 170 + i * 34, uns[i], 26, i === uns.length - 1 ? C.teal : C.blue));
      }
      var cond = [
        { lab: "DCGAN", v: 6.58 },
        { lab: "ImprovedGAN", v: 8.09 },
        { lab: "AC-GAN", v: 8.25 },
        { lab: "SGAN-no-joint", v: 8.37 },
        { lab: "WGAN-GP", v: 8.42, lc: C.teal }
      ];
      els.push(TX(g, 640, 148, "conditional", { "font-size": 13, fill: C.dim }));
      for (i = 0; i < cond.length; i++) {
        bars.push(barRow(g, 640, 170 + i * 34, cond[i], 26, i === cond.length - 1 ? C.teal : C.blue));
      }
      var ctr = makeCounters(g, [
        { x: 240, c: C.teal, label: "unsupervised IS" },
        { x: 480, c: C.teal, label: "conditional IS" },
        { x: 720, c: C.orange, label: "same defaults: LSUN 128x128" }
      ]);
      stagger(els, 1);
      return {
        update: function (t) {
          stagger(els, t);
          for (var i = 0; i < bars.length; i++) bars[i].set(t);
          ctr.set(["7.86", "8.42", "6 archs"]);
          ctr.hide(ease(clamp(t * 2 - 1, 0, 1)));
        }
      };
    });

  function mount(el) {
    if (!el) return;
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "12px";
    root.style.padding = "10px 10px 8px";
    root.style.boxShadow = "0 2px 18px rgba(0,0,0,0.45)";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block" }, root);
    TX(svg, 24, 54, "Improved Training of Wasserstein GANs", {
      "font-size": 26, "font-weight": 800, fill: C.ink
    });
    TX(svg, 24, 84, "Gulrajani et al. (NIPS 2017) - a gradient penalty replaces weight clipping: stable GAN training", {
      "font-size": 15, fill: C.sub
    });
    S("line", { x1: 24, y1: 496, x2: 936, y2: 496, stroke: C.line }, svg);
    var capTx = null, indTx = null, btnPrev, btnPause, btnNext;
    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      var ft = TX(g, 24, 522, st.footer, { "font-size": 14.5, fill: C.dim });
      var scene = st.build(g);
      return { g: g, scene: scene, st: st, ft: ft };
    });
    var DUR = 2600, HOLD = 500;
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:8px;";
    function mkBtn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
      return b;
    }
    btnPrev = mkBtn("Prev"); btnPause = mkBtn("Pause"); btnNext = mkBtn("Next");
    capTx = document.createElement("span");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:13.5px;line-height:1.4;";
    indTx = document.createElement("span");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    bar.appendChild(btnPrev); bar.appendChild(btnPause); bar.appendChild(btnNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);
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
      scenes[state.idx].scene.update(clamp(state.t, 0, 1));
      scenes[state.idx].ft.setAttribute("opacity", 1);
      capTx.textContent = scenes[state.idx].st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      btnPause.textContent = state.playing ? "Pause" : "Play";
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
    btnPrev.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnNext.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    btnPause.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };
    state.raf = requestAnimationFrame(tick);
    render();
    el._pwaDestroy = function () {
      if (state.raf) cancelAnimationFrame(state.raf);
      el.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();