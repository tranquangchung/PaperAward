/* assets/anim/nvil-icml2014.js - animated explainer for
   Neural Variational Inference and Learning in Belief Networks (ICML 2014, Mnih & Gregor)
   Shared engine lineage.
 * Usage: <script src="assets/anim/nvil-icml2014.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

/* scenes for assets/anim/nvil-icml2014.js - 6 scenes */

function nvCard(g, x, y, w, h, col) {
  return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "#141a21",
    stroke: col || C.line, "stroke-width": 1.5 }, g);
}
function nvChip(g, x, y, w, txt, col, size) {
  S("rect", { x: x, y: y, width: w, height: 26, rx: 13, fill: col, opacity: 0.16 }, g);
  return TX(g, x + w / 2, y + 18, txt, { "font-size": size || 13, "font-weight": 700,
    fill: col, "text-anchor": "middle" });
}

/* ============ scene 1 - setup: two networks, one model ============ */
step(
  "A sigmoid belief network defines a tractable joint P(x, h) but an intractable posterior: the number of binary latent configurations grows exponentially with layers. An inference network Q(h|x) amortizes that posterior - one forward pass per image. Wake-sleep trained the two networks in alternating phases, on two different objectives, and never raised the data log-likelihood directly.",
  "NVIL's fix: one objective - the variational bound - trained jointly on both networks",
  function (g) {
    nvCard(g, 40, 120, 420, 250);
    TX(g, 60, 150, "Model P_theta(x, h): SBN", { "font-size": 15, "font-weight": 800, fill: C.teal });
    /* tiny SBN: x at bottom, h1, h2 above */
    S("circle", { cx: 130, cy: 320, r: 26, fill: "#141a21", stroke: C.sub, "stroke-width": 1.5 }, g);
    TX(g, 130, 325, "x", { "font-size": 14, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    S("circle", { cx: 230, cy: 250, r: 26, fill: "#141a21", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 230, 248, "h1", { "font-size": 13, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 230, 264, "200", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    S("circle", { cx: 330, cy: 180, r: 26, fill: "#141a21", stroke: C.teal, "stroke-width": 1.5 }, g);
    TX(g, 330, 178, "h2", { "font-size": 13, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
    TX(g, 330, 194, "200", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    arrow(g, 148, 300, 212, 268, C.gray);
    arrow(g, 248, 230, 312, 198, C.gray);
    TX(g, 390, 250, "tractable", { "font-size": 12, fill: C.dim });
    TX(g, 390, 268, "joint,", { "font-size": 12, fill: C.dim });
    TX(g, 390, 286, "intractable", { "font-size": 12, fill: C.red });
    TX(g, 390, 304, "posterior", { "font-size": 12, fill: C.red });

    nvCard(g, 500, 120, 420, 250);
    TX(g, 520, 150, "Inference net Q_phi(h | x)", { "font-size": 15, "font-weight": 800, fill: C.orange });
    /* mini net: input -> hidden -> outputs */
    S("circle", { cx: 570, cy: 260, r: 20, fill: "#141a21", stroke: C.sub, "stroke-width": 1.5 }, g);
    TX(g, 570, 265, "x", { "font-size": 13, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    S("circle", { cx: 680, cy: 220, r: 20, fill: "#141a21", stroke: C.orange, "stroke-width": 1.5 }, g);
    S("circle", { cx: 680, cy: 300, r: 20, fill: "#141a21", stroke: C.orange, "stroke-width": 1.5 }, g);
    S("circle", { cx: 800, cy: 220, r: 20, fill: "#141a21", stroke: C.teal, "stroke-width": 1.5 }, g);
    S("circle", { cx: 800, cy: 300, r: 20, fill: "#141a21", stroke: C.teal, "stroke-width": 1.5 }, g);
    arrow(g, 588, 248, 662, 228, C.gray);
    arrow(g, 588, 272, 662, 292, C.gray);
    arrow(g, 698, 220, 782, 220, C.gray);
    arrow(g, 698, 300, 782, 300, C.gray);
    TX(g, 800, 176, "posterior", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
    TX(g, 800, 192, "params", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
    TX(g, 680, 350, "amortized: one pass per image", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });

    var note = TX(g, 480, 396, "wake-sleep: two phases, two objectives  |  NVIL: maximize the bound, both networks together", { "font-size": 14, "font-weight": 700, fill: C.purple, "text-anchor": "middle" });
    return {
      update: function (t) {
        note.setAttribute("opacity", clamp(ease(t) * 3 - 1.6, 0, 1));
      }
    };
  });

/* ============ scene 2 - the bound is a sampling average ============ */
step(
  "The bound: sample one binary configuration h from the inference net, score it with the model's log-joint, subtract the inference net's own log-density, and average. That average is a lower bound on log P(x); the gap is exactly a KL divergence. In practice: minibatches of 20 images, one sampled configuration per image per update.",
  "l = log P_theta(x,h) - log Q_phi(h|x): the bound gap doubles as the REINFORCE reward",
  function (g) {
    nvCard(g, 40, 120, 520, 150);
    TX(g, 60, 152, "L(x; theta, phi)  =  E_Q[ log P(x,h) - log Q(h|x) ]", { "font-size": 16, "font-weight": 700, fill: C.ink });
    TX(g, 60, 184, "            <=  log P_theta(x)", { "font-size": 16, "font-weight": 700, fill: C.teal });
    TX(g, 60, 224, "gap = KL( Q(h|x) || P(h|x) )  ->  tight when posterior is exact", { "font-size": 13, fill: C.dim });
    TX(g, 60, 248, "log P(x) is h-independent: it drops out, no intractable term needed", { "font-size": 13, fill: C.dim });

    /* right: one sample, two scores */
    nvCard(g, 590, 120, 330, 260);
    TX(g, 610, 150, "one sampled configuration", { "font-size": 14, "font-weight": 800, fill: C.orange });
    TX(g, 610, 178, "h =", { "font-size": 14, fill: C.sub });
    var bits = "";
    for (var i = 0; i < 24; i++) bits += ((i * 7 + 3) % 5 < 2) ? "1" : "0";
    TX(g, 638, 178, bits, { "font-size": 13, "font-family": "monospace", fill: C.ink });
    var s1 = TX(g, 610, 214, "log P_theta(x,h) = -180", { "font-size": 14, fill: C.teal });
    var s2 = TX(g, 610, 240, "log Q_phi(h|x)    = -195", { "font-size": 14, fill: C.blue });
    var s3 = TX(g, 610, 278, "signal  l  =  +15", { "font-size": 16, "font-weight": 800, fill: C.orange });
    TX(g, 610, 312, "model likes this config more", { "font-size": 12.5, fill: C.dim });
    TX(g, 610, 330, "than the posterior expected:", { "font-size": 12.5, fill: C.dim });
    TX(g, 610, 348, "push its probability up", { "font-size": 12.5, fill: C.sub });
    var note = TX(g, 40, 306, "the same l weights the inference gradient -", { "font-size": 14, "font-weight": 700, fill: C.purple });
    TX(g, 40, 328, "one noisy number per sample is all the signal", { "font-size": 14, fill: C.sub });
    TX(g, 40, 350, "that trains the whole network", { "font-size": 14, fill: C.sub });
    return {
      update: function (t) {
        var e = ease(t) * 3.4;
        s1.setAttribute("opacity", clamp(e - 0.8, 0, 1));
        s2.setAttribute("opacity", clamp(e - 1.4, 0, 1));
        s3.setAttribute("opacity", clamp(e - 2.0, 0, 1));
        note.setAttribute("opacity", clamp(e - 2.6, 0, 1));
      }
    };
  });

/* ============ scene 3 - two gradients, one noisy ============ */
step(
  "The bound splits into two clean gradients. The model gradient is an ordinary maximum-likelihood score averaged under the current posterior - low variance, nothing exotic. The inference gradient is REINFORCE: each sampled configuration is weighted by the learning signal l and its log-probability pushed up or down. Both networks train on this one objective.",
  "score-function estimator = unbiased but noisy: the entire paper is about taming that noise",
  function (g) {
    nvCard(g, 40, 120, 430, 210);
    TX(g, 60, 150, "Model gradient  (Eqs. 3, 5)", { "font-size": 14, "font-weight": 800, fill: C.teal });
    TX(g, 60, 184, "grad_theta L  =  E_Q[ grad_theta log P(x,h) ]", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 60, 220, "plain MLE score, samples drawn from Q", { "font-size": 13, fill: C.dim });
    TX(g, 60, 242, "no density ratios, no extra sampling noise", { "font-size": 13, fill: C.dim });
    TX(g, 60, 278, "same estimator wake-sleep's generative", { "font-size": 13, fill: C.dim });
    TX(g, 60, 298, "phase uses - but here Q is jointly trained", { "font-size": 13, fill: C.dim });

    nvCard(g, 500, 120, 420, 210);
    TX(g, 520, 150, "Inference gradient  (Eqs. 4, 6)", { "font-size": 14, "font-weight": 800, fill: C.orange });
    TX(g, 520, 184, "grad_phi L  =  E_Q[ l * grad_phi log Q(h|x) ]", { "font-size": 15, "font-weight": 700, fill: C.ink });
    TX(g, 520, 220, "REINFORCE: reward l = log P(x,h) - log Q(h|x)", { "font-size": 13, fill: C.dim });
    TX(g, 520, 242, "P(h|x) replaces P(x,h): log P(x) is h-free", { "font-size": 13, fill: C.dim });
    TX(g, 520, 278, "expected score of any distribution is 0:", { "font-size": 13, fill: C.dim });
    TX(g, 520, 298, "E_Q[ grad log Q ] = 0   (Eq. 8) - key to baselines", { "font-size": 13, fill: C.purple });

    var note = TX(g, 480, 366, "one sample per image per update -> every inference gradient is a single noisy draw", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
    return {
      update: function (t) {
        note.setAttribute("opacity", clamp(ease(t) * 3 - 1.6, 0, 1));
      }
    };
  });

/* ============ scene 4 - taming the noise: three techniques ============ */
step(
  "Technique 1: subtract baselines - a running scalar c and an input-dependent net C_psi(x) (one hidden layer, 100 tanh units, trained on the squared centered signal); unbiased because expected scores are zero. Technique 2: divide the centered signal by a running estimate of its standard deviation, only while that estimate exceeds 1. Technique 3: for SBNs, split the global reward into per-layer local signals with their own baselines.",
  "Fig. 1 ablation: the full trio is essential - with no baselines and no normalization the bound never moves",
  function (g) {
    function bars(gx, gy, vals, col, scale) {
      S("line", { x1: gx - 6, y1: gy, x2: gx + vals.length * 16 - 3, y2: gy, stroke: C.dim, "stroke-width": 1 }, g);
      var els = [];
      for (var i = 0; i < vals.length; i++) {
        var v = vals[i] * scale;
        els.push(S("rect", { x: gx + i * 16 + 2, y: Math.min(gy, gy - v), width: 11,
          height: Math.max(Math.abs(v), 1.5), fill: col, rx: 2 }, g));
      }
      return els;
    }
    nvCard(g, 40, 116, 280, 200);
    TX(g, 56, 142, "1. raw signal l", { "font-size": 14, "font-weight": 800, fill: C.red });
    bars(62, 238, [40, -25, 65, 12, -50, 30, -35, 55], C.red, 0.85);
    TX(g, 56, 292, "swings by orders of magnitude,", { "font-size": 12, fill: C.dim });
    TX(g, 56, 308, "not monotonically, as training goes", { "font-size": 12, fill: C.dim });

    nvCard(g, 340, 116, 280, 200);
    TX(g, 356, 142, "2. minus baselines c + C_psi(x)", { "font-size": 14, "font-weight": 800, fill: C.orange });
    bars(362, 238, [12, -8, 20, 3, -15, 9, -11, 16], C.orange, 0.85);
    TX(g, 356, 292, "C_psi: 100-unit tanh net, trained on", { "font-size": 12, fill: C.dim });
    TX(g, 356, 308, "E[(l - C - c)^2]; unbiased (Eq. 9)", { "font-size": 12, fill: C.dim });

    nvCard(g, 640, 116, 280, 200);
    TX(g, 656, 142, "3. / running std (if > 1)", { "font-size": 14, "font-weight": 800, fill: C.teal });
    bars(662, 238, [1.0, -0.7, 1.2, 0.5, -0.9, 0.8, -0.6, 1.1], C.teal, 20);
    TX(g, 656, 292, "approx unit variance: an adaptive", { "font-size": 12, fill: C.dim });
    TX(g, 656, 308, "learning rate; halts when signal stalls", { "font-size": 12, fill: C.dim });

    nvCard(g, 40, 326, 880, 66);
    TX(g, 56, 350, "SBN local signals (Eq. 12):  l^i = log P(h[i-1:n]) - log Q(h[i:n] | h[i-1]),  own baseline + variance per layer", { "font-size": 13.5, "font-weight": 700, fill: C.purple });
    TX(g, 56, 374, "worth ~0.4 nats on 2-3 layer SBNs; needs no within-layer structure", { "font-size": 12.5, fill: C.dim });
    return { update: function () { return {}; } };
  });

/* ============ scene 5 - Figure 1: the ablation ============ */
step(
  "The paper's own ablation on binarized MNIST (Figure 1, left panel): validation-set bound versus parameter updates for an SBN with one 200-unit layer. All three variance-reduction techniques together climb fastest. Baseline and input-dependent baseline are the heavy lifters; without any baselines and without normalization the bound is essentially flat near -220 nats - the model is infeasible to train.",
  "bound estimated from 10 samples on 100 held-out images; stdev of estimates < 0.1 nat",
  function (g) {
    nvCard(g, 40, 110, 880, 286);
    /* axes: x 100..640 = 0..2000 updates; y: bound -240 -> 360, -100 -> 150 */
    arrow(g, 100, 360, 660, 360, C.dim);
    arrow(g, 100, 360, 100, 140, C.dim);
    TX(g, 100, 378, "0", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 370, 378, "1000", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 640, 378, "2000 updates", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    TX(g, 92, 364, "-240", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
    TX(g, 92, 254, "-170", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
    TX(g, 92, 154, "-100", { "font-size": 11, fill: C.dim, "text-anchor": "end" });
    var p1 = S("path", { d: "M 100 356 C 240 352 330 300 430 232 C 510 186 580 170 640 164", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
    var p2 = S("path", { d: "M 100 356 C 240 354 340 320 440 268 C 520 230 590 212 640 206", fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
    var p3 = S("path", { d: "M 100 357 C 250 356 360 336 460 300 C 540 272 600 258 640 250", fill: "none", stroke: C.purple, "stroke-width": 2 }, g);
    var p4 = S("path", { d: "M 100 356 C 250 352 450 340 640 332", fill: "none", stroke: C.gray, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
    /* legend */
    S("line", { x1: 690, y1: 150, x2: 720, y2: 150, stroke: C.teal, "stroke-width": 3 }, g);
    TX(g, 728, 154, "baseline + IDB + VN (best)", { "font-size": 12.5, fill: C.teal });
    S("line", { x1: 690, y1: 178, x2: 720, y2: 178, stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 728, 182, "baseline & VN", { "font-size": 12.5, fill: C.blue });
    S("line", { x1: 690, y1: 206, x2: 720, y2: 206, stroke: C.purple, "stroke-width": 2 }, g);
    TX(g, 728, 210, "VN only", { "font-size": 12.5, fill: C.purple });
    S("line", { x1: 690, y1: 234, x2: 720, y2: 234, stroke: C.gray, "stroke-width": 2, "stroke-dasharray": "5 4" }, g);
    TX(g, 728, 238, "no baselines & no VN", { "font-size": 12.5, fill: C.sub });
    var note = TX(g, 700, 286, "input-dependent baseline", { "font-size": 12, fill: C.dim });
    TX(g, 700, 304, "matters least of the three -", { "font-size": 12, fill: C.dim });
    TX(g, 700, 322, "but baselines + VN are essential", { "font-size": 12, fill: C.dim });
    TX(g, 480, 132, "SBN 200: validation bound (nats) vs updates", { "font-size": 13, "font-weight": 700, fill: C.sub });
    return {
      update: function (t) {
        var e = ease(t) * 4.2;
        p4.setAttribute("opacity", clamp(e - 0.4, 0, 1));
        p3.setAttribute("opacity", clamp(e - 1.0, 0, 1));
        p2.setAttribute("opacity", clamp(e - 1.6, 0, 1));
        p1.setAttribute("opacity", clamp(e - 2.2, 0, 1));
        note.setAttribute("opacity", clamp(e - 3.2, 0, 1));
      }
    };
  });

/* ============ scene 6 - headline results ============ */
step(
  "The payoff. On binarized MNIST, NVIL beats wake-sleep on every SBN and fDARN configuration by 3.4 to 8.6 nats at equal architecture, with bound-estimate stdevs under 0.1 nat. On Reuters RCV1, an fDARN trained with NVIL sets a new record: 598 per-word perplexity, beating DocNADE's published 742 - and even the 50-latent fDARN wins at 724.",
  "Table 1 + Table 3: every MNIST configuration won; RCV1 record 598",
  function (g) {
    /* left: MNIST paired bars, baseline y=330, scale (nll-85)*3.6 */
    nvCard(g, 40, 120, 430, 262);
    TX(g, 56, 148, "MNIST test NLL  (Table 1)", { "font-size": 14, "font-weight": 800, fill: C.ink });
    function pair(x, label, nvil, ws) {
      var hn = (nvil - 85) * 3.6, hw = (ws - 85) * 3.6;
      S("rect", { x: x, y: 330 - hn, width: 26, height: hn, fill: C.teal, rx: 2 }, g);
      S("rect", { x: x + 30, y: 330 - hw, width: 26, height: hw, fill: C.gray, rx: 2 }, g);
      TX(g, x + 13, 322 - hn, String(nvil), { "font-size": 11.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(g, x + 43, 322 - hw, String(ws), { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
      TX(g, x + 28, 350, label, { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
    }
    pair(70, "SBN 200", 113.1, 120.8);
    pair(190, "SBN 200-200-200", 96.7, 102.2);
    pair(330, "fDARN 200", 92.5, 95.9);
    S("rect", { x: 60, y: 170, width: 14, height: 14, fill: C.teal, rx: 2 }, g);
    TX(g, 80, 182, "NVIL", { "font-size": 12, fill: C.teal });
    S("rect", { x: 130, y: 170, width: 14, height: 14, fill: C.gray, rx: 2 }, g);
    TX(g, 150, 182, "wake-sleep", { "font-size": 12, fill: C.sub });
    TX(g, 56, 372, "NVIL better on every config: gaps 3.4 - 8.6 nats", { "font-size": 12.5, "font-weight": 700, fill: C.purple });

    /* right: RCV1 horizontal bars */
    nvCard(g, 500, 120, 420, 262);
    TX(g, 516, 148, "RCV1 per-word perplexity  (Table 3)", { "font-size": 14, "font-weight": 800, fill: C.ink });
    function hbar(y, label, val, col, tag) {
      var w = val / 1437 * 210;
      TX(g, 516, y + 13, label, { "font-size": 12, fill: C.sub });
      S("rect", { x: 620, y: y, width: w, height: 18, fill: col, rx: 3 }, g);
      TX(g, 620 + w + 8, y + 14, tag ? val + "  " + tag : String(val), { "font-size": 12, "font-weight": 700, fill: col });
    }
    hbar(170, "fDARN-200", 598, C.teal, "new record");
    hbar(204, "fDARN-50", 724, C.blue, "");
    hbar(238, "DocNADE-50", 742, C.gray, "best published");
    hbar(272, "LDA-50", 1437, C.gray, "");
    TX(g, 516, 330, "even the small fDARN beats the previous record", { "font-size": 12.5, fill: C.dim });
    TX(g, 516, 350, "with 50 latent variables", { "font-size": 12.5, fill: C.dim });
    return { update: function () { return {}; } };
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
    TX(svg, 40, 54, "NVIL: ONE BOUND FOR MODEL AND INFERENCE NET", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Neural Variational Inference and Learning in Belief Networks (ICML 2014, Mnih & Gregor)", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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