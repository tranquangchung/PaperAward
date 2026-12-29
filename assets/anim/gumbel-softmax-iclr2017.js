/* Diffusion Models Beat GANs on Image Synthesis (Dhariwal & Nichol, NeurIPS 2021) - animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/guided-diffusion-neurips2021.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", violet: "#c084fc", slate: "#3a4654"
  };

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

  function arrow(g, x1, y1, x2, y2, col, dash) {
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1);
    S("polygon", { points: x2 + "," + y2 + " " + (x2 - 11 * Math.cos(ang - 0.4)) + "," + (y2 - 11 * Math.sin(ang - 0.4)) + " " + (x2 - 11 * Math.cos(ang + 0.4)) + "," + (y2 - 11 * Math.sin(ang + 0.4)), fill: col }, g);
  }
  /* ---------- shared drawing helpers ---------- */
  function fade(groups, t) {
    for (var i = 0; i < groups.length; i++) {
      var a = clamp((t - i * 0.16) / 0.22, 0, 1);
      groups[i].setAttribute("opacity", ease(a));
    }
  }
/* ---- shared fade helper ---- */
function fadeN(gs, t) {
  for (var i = 0; i < gs.length; i++) {
    gs[i].setAttribute("opacity", ease(clamp((t - 0.12 * i) / 0.3, 0, 1)));
  }
}

/* ---- Scene 1: the blocked gradient ---- */
step("Scene 1 - Deep nets train by backpropagation, but a categorical sampler has no derivative: the gradient dies at the sample node. Score-function estimators route around it, yet their variance grows with the number of classes.",
  "Jang, Gu & Poole (ICLR 2017, arXiv 1611.01144): differentiable categorical samples",
  function (g) {
    var g1 = S("g", {}, g);
    function node(x, y, w, label, sub, col) {
      S("rect", { x: x, y: y, width: w, height: 64, rx: 8, fill: "#1b2430", stroke: col || C.line, "stroke-width": col ? 2 : 1 }, g1);
      TX(g1, x + w / 2, y + 27, label, { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      if (sub) TX(g1, x + w / 2, y + 48, sub, { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    }
    function arrow(x1, y1, x2, y2, col, dash) {
      S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2.5, "stroke-dasharray": dash || "none" }, g1);
      var a = Math.atan2(y2 - y1, x2 - x1);
      S("polygon", { points: (x2) + "," + (y2) + " " + (x2 - 10 * Math.cos(a - 0.4)) + "," + (y2 - 10 * Math.sin(a - 0.4)) + " " + (x2 - 10 * Math.cos(a + 0.4)) + "," + (y2 - 10 * Math.sin(a + 0.4)), fill: col }, g1);
    }
    node(60, 150, 150, "params θ", null);
    node(270, 150, 170, "logits log π", "encoder output");
    node(500, 150, 190, "sample z", "one-hot, argmax", C.red);
    node(750, 150, 150, "loss f(z)", null);
    arrow(210, 182, 268, 182, C.teal);
    arrow(440, 182, 498, 182, C.teal);
    arrow(690, 182, 748, 182, C.teal);
    /* gradient path back, blocked at sampler */
    var g2 = S("g", {}, g);
    arrow(750, 240, 620, 300, C.teal, "6 4");
    TX(g2, 700, 288, "∂f/∂z", { "font-size": 13, fill: C.teal });
    S("line", { x1: 560, y1: 250, x2: 600, y2: 290, stroke: C.red, "stroke-width": 4 }, g2);
    S("line", { x1: 600, y1: 250, x2: 560, y2: 290, stroke: C.red, "stroke-width": 4 }, g2);
    TX(g2, 580, 318, "no derivative here", { "font-size": 13, "text-anchor": "middle", fill: C.red, "font-weight": 700 });
    var g3 = S("g", {}, g);
    arrow(500, 360, 300, 400, C.orange, "4 5");
    arrow(300, 400, 130, 360, C.orange, "4 5");
    TX(g3, 320, 428, "score-function detour: weight loss by ∇ log p(z)", { "font-size": 13, fill: C.orange });
    TX(g3, 320, 450, "unbiased - but variance grows linearly with #classes", { "font-size": 13, fill: C.sub });
    var g4 = S("g", {}, g);
    TX(g4, 480, 478, "marginalization sums over every class: exact, but O(D + k(I+G)) per step", { "font-size": 13.5, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        fadeN([g1, g2], t);
        g3.setAttribute("opacity", ease(clamp((t - 0.4) / 0.3, 0, 1)));
        g4.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      }
    };
  });

/* ---- Scene 2: the Gumbel-Max trick ---- */
step("Scene 2 - The fix starts with a classic identity: add i.i.d. Gumbel(0,1) noise to the logits and take the argmax. The winner is exactly a categorical sample - randomness becomes one discrete choice.",
  "Eq. 1:  z = one_hot(argmax_i [g_i + log π_i]),   g_i = -log(-log(u_i)),  u_i ~ Uniform(0,1)",
  function (g) {
    var g1 = S("g", {}, g);
    TX(g1, 60, 126, "logits  log π", { "font-size": 14, fill: C.sub });
    var lp = [0.2, 1.5, 0.1, 0.8], lab = ["c1", "c2", "c3", "c4"];
    var g2 = S("g", {}, g);
    TX(g2, 330, 126, "+ Gumbel noise g", { "font-size": 14, fill: C.sub });
    var gg = [0.4, 1.2, 2.1, 0.3];
    var g3 = S("g", {}, g);
    TX(g3, 600, 126, "noisy scores", { "font-size": 14, fill: C.sub });
    var sc = [0.6, 2.7, 2.2, 1.1];
    var i, bx, bh;
    for (i = 0; i < 4; i++) {
      bx = 70 + i * 220;
      bh = lp[i] * 42;
      S("rect", { x: bx, y: 270 - bh, width: 60, height: bh, fill: C.slate }, g1);
      TX(g1, bx + 30, 292, lab[i], { "font-size": 13, "text-anchor": "middle", fill: C.sub });
      TX(g1, bx + 30, 264 - bh, lp[i].toFixed(1), { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      bh = gg[i] * 42;
      S("rect", { x: bx + 60, y: 270 - bh, width: 60, height: bh, fill: C.blue, opacity: 0.55 }, g2);
      TX(g2, bx + 90, 264 - bh, "+" + gg[i].toFixed(1), { "font-size": 12, "text-anchor": "middle", fill: C.blue });
      bh = sc[i] * 42;
      var win = i === 1;
      S("rect", { x: bx + 120, y: 270 - bh, width: 60, height: bh, fill: win ? C.teal : C.slate }, g3);
      TX(g3, bx + 150, 264 - bh, sc[i].toFixed(1), { "font-size": 12, "text-anchor": "middle", fill: win ? C.teal : C.dim, "font-weight": win ? 700 : 400 });
      TX(g3, bx + 150, 292, lab[i], { "font-size": 13, "text-anchor": "middle", fill: win ? C.teal : C.sub, "font-weight": win ? 700 : 400 });
    }
    S("line", { x1: 60, y1: 270, x2: 900, y2: 270, stroke: C.line, "stroke-width": 1.5 }, g1);
    var g4 = S("g", {}, g);
    S("rect", { x: 300, y: 320, width: 360, height: 56, rx: 8, fill: "#12271f", stroke: C.teal, "stroke-width": 2 }, g4);
    TX(g4, 480, 344, "argmax picks class 2", { "font-size": 15, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    TX(g4, 480, 366, "z = [0, 1, 0, 0]  - an exact categorical sample", { "font-size": 13, "text-anchor": "middle", fill: C.ink });
    var g5 = S("g", {}, g);
    TX(g5, 480, 420, "identity:  P(argmax_i [g_i + log π_i] = i) = π_i", { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g5, 480, 448, "higher logit → higher chance of winning; the noise just randomizes the tie-breaks", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    TX(g5, 480, 472, "but argmax still has no gradient... next scene relaxes it", { "font-size": 13, "text-anchor": "middle", fill: C.orange });
    return {
      update: function (t) {
        fadeN([g1, g2, g3], t);
        g4.setAttribute("opacity", ease(clamp((t - 0.45) / 0.3, 0, 1)));
        g5.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      }
    };
  });/* ---- Scene 3: temperature relaxation on the simplex ---- */
step("Scene 3 - Replace argmax with a softmax at temperature τ over the same noisy logits. The sample y stays on the probability simplex, is fully differentiable, and slides between one-hot (τ→0) and uniform (τ→∞).",
  "Eq. 2:  y_i = exp((log π_i + g_i)/τ) / Σ_j exp((log π_j + g_j)/τ)   -  Gumbel-Softmax sample",
  function (g) {
    var g1 = S("g", {}, g);
    /* logits [0.2,1.5,0.1,0.8], noise [0.4,1.2,2.1,0.3] -> noisy [0.6,2.7,2.2,1.1] */
    var noisy = [0.6, 2.7, 2.2, 1.1];
    var taus = [0.1, 0.5, 1.0, 10.0];
    var lab = ["c1", "c2", "c3", "c4"];
    function softmax(v, tau) {
      var ex = [], s = 0, i;
      for (i = 0; i < v.length; i++) { ex[i] = Math.exp(v[i] / tau); s += ex[i]; }
      var out = [];
      for (i = 0; i < v.length; i++) out.push(ex[i] / s);
      return out;
    }
    var i, j;
    for (i = 0; i < 4; i++) {
      var cx = 150 + i * 220;
      var y = softmax(noisy, taus[i]);
      TX(g1, cx, 140, "τ = " + taus[i].toFixed(1), { "font-size": 15, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
      var maxy = 0;
      for (j = 0; j < 4; j++) if (y[j] > maxy) maxy = y[j];
      for (j = 0; j < 4; j++) {
        var bx = cx - 66 + j * 34;
        var h = (y[j] / maxy) * 120;
        var top = j === 1;
        S("rect", { x: bx, y: 300 - h, width: 26, height: Math.max(h, 1.5), fill: top ? C.teal : C.slate }, g1);
        TX(g1, bx + 13, 320, lab[j], { "font-size": 11.5, "text-anchor": "middle", fill: top ? C.teal : C.dim });
        TX(g1, bx + 13, 292 - h, y[j].toFixed(2), { "font-size": 10.5, "text-anchor": "middle", fill: top ? C.teal : C.dim });
      }
      S("line", { x1: cx - 76, y1: 300, x2: cx + 76, y2: 300, stroke: C.line, "stroke-width": 1.5 }, g1);
    }
    var g2 = S("g", {}, g);
    TX(g2, 480, 372, "τ → 0:  samples become one-hot, exactly like the categorical (Fig. 1b)", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g2, 480, 400, "τ → ∞:  samples flatten to uniform; expectations match the categorical at low τ (Fig. 1a)", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
    var g3 = S("g", {}, g);
    S("rect", { x: 180, y: 424, width: 600, height: 52, rx: 8, fill: "#1b2430", stroke: C.teal, "stroke-width": 1.5 }, g3);
    TX(g3, 480, 446, "one distribution, one knob: τ trades one-hotness against smoothness", { "font-size": 14, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    TX(g3, 480, 466, "Appendix B derives its density - a real distribution, not a heuristic", { "font-size": 12.5, "text-anchor": "middle", fill: C.dim });
    return {
      update: function (t) {
        fadeN([g1], t);
        g2.setAttribute("opacity", ease(clamp((t - 0.4) / 0.3, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.65) / 0.3, 0, 1)));
      }
    };
  });

/* ---- Scene 4: three routes for the gradient ---- */
step("Scene 4 - Three ways to train through the sampler. Score function: unbiased but noisy. Path derivative (this paper): reparameterize, backprop through y. Straight-through: keep z one-hot in front, reuse ∇y in back.",
  "Fig. 2, panels (3)-(5): surrogate loss vs reparameterization vs straight-through gradient flow",
  function (g) {
    var g1 = S("g", {}, g);
    var cols = [
      { x: 60, t: "(3) score function", c: C.orange,
        l1: "∇θ E[f(z)] = E[f(z) ∇θ log p(z)]",
        l2: "Eq. 5 - REINFORCE / NVIL / DARN /",
        l3: "MuProp / VIMCO: unbiased, no grad",
        l4: "through the sampler",
        w1: "variance grows linearly",
        w2: "with #classes -> noisy", g: null },
      { x: 360, t: "(4) path derivative", c: C.teal,
        l1: "∂/∂θ E[f(z)] = E[(∂f/∂g)(∂g/∂θ)]",
        l2: "Eq. 4 - write z = g(θ, ε) with",
        l3: "independent noise, differentiate",
        l4: "through g: the VAE trick",
        w1: "low variance, real gradients;",
        w2: "sample slightly soft (bias)", g: null },
      { x: 660, t: "(5) straight-through", c: C.violet,
        l1: "∇θ z ≈ ∇θ y",
        l2: "Section 2.2 - argmax in the",
        l3: "forward pass (one-hot z), reuse",
        l4: "the smooth ∇θ y in backward",
        w1: "samples stay discrete even at",
        w2: "high τ; biased but low-var", g: null }
    ];
    var i, j;
    for (i = 0; i < 3; i++) {
      var c = cols[i];
      S("rect", { x: c.x, y: 120, width: 260, height: 250, rx: 10, fill: "#1b2430", stroke: c.c, "stroke-width": 2 }, g1);
      TX(g1, c.x + 130, 150, c.t, { "font-size": 15.5, "text-anchor": "middle", fill: c.c, "font-weight": 700 });
      var lines = [c.l1, c.l2, c.l3, c.l4];
      for (j = 0; j < 4; j++) {
        TX(g1, c.x + 130, 186 + j * 26, lines[j], { "font-size": j === 0 ? 12.5 : 12, "text-anchor": "middle", fill: j === 0 ? C.ink : C.sub, "font-weight": j === 0 ? 700 : 400 });
      }
      TX(g1, c.x + 130, 306, c.w1, { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      TX(g1, c.x + 130, 324, c.w2, { "font-size": 12, "text-anchor": "middle", fill: C.dim });
      c.g = S("g", {}, g1);
      S("rect", { x: c.x + 20, y: 336, width: 220, height: 24, rx: 5, fill: "#12181f", stroke: C.line }, c.g);
    }
    var g2 = S("g", {}, g);
    /* mini graph inside each panel: θ -> π -> sampler -> loss with gradient color */
    function mini(x, gradCol, sampCol, dash) {
      var yy = 348, i2;
      var xs = [x + 32, x + 92, x + 152, x + 212];
      for (i2 = 0; i2 < 4; i2++) {
        S("circle", { cx: xs[i2], cy: yy, r: 7, fill: i2 === 2 ? sampCol : gradCol }, g2);
      }
      S("line", { x1: xs[0] + 7, y1: yy, x2: xs[3] - 7, y2: yy, stroke: gradCol, "stroke-width": 2, "stroke-dasharray": dash || "none" }, g2);
      S("line", { x1: xs[2] + 7, y1: yy, x2: xs[0] - 7, y2: yy - 14, stroke: gradCol, "stroke-width": 1.6, "stroke-dasharray": "4 4" }, g2);
    }
    mini(60, C.orange, C.slate, "5 4");
    mini(360, C.teal, C.teal);
    mini(660, C.violet, C.violet, "5 4");
    TX(g2, 190, 392, "θ  π  sampler  f", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
    TX(g2, 490, 392, "θ  π  y (smooth)  f", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
    TX(g2, 790, 392, "θ  π  y→z  f", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
    var g3 = S("g", {}, g);
    TX(g3, 480, 432, "the paper's choice: path derivative + annealing; straight-through when a true one-hot is required", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g3, 480, 460, "both flow gradients through the same Gumbel-Softmax sample y - the sampler node stops blocking", { "font-size": 13, "text-anchor": "middle", fill: C.sub });
    return {
      update: function (t) {
        fadeN([g1], t);
        g2.setAttribute("opacity", ease(clamp((t - 0.45) / 0.3, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      }
    };
  });/* ---- Scene 5: anneal tau, then discretize ---- */
step("Scene 5 - One temperature cannot be both sharp and calm, so anneal it: τ decays on the schedule τ = max(0.5, exp(-rt)), updated every N steps. Samples start soft (low-variance gradients) and end nearly one-hot.",
  "VAE & semi-supervised: r ∈ {1e-5, 1e-4}, N ∈ {500, 1000}; schedule updated every N steps",
  function (g) {
    var g1 = S("g", {}, g);
    /* left: schedule curve */
    var ax = { x0: 90, x1: 430, y0: 300, y1: 140 };
    S("line", { x1: ax.x0, y1: ax.y0, x2: ax.x1, y2: ax.y0, stroke: C.line, "stroke-width": 1.5 }, g1);
    S("line", { x1: ax.x0, y1: ax.y0, x2: ax.x0, y2: ax.y1 - 14, stroke: C.line, "stroke-width": 1.5 }, g1);
    TX(g1, ax.x0 - 12, ax.y0 + 4, "0", { "font-size": 12, "text-anchor": "end", fill: C.dim });
    TX(g1, ax.x1, ax.y0 + 22, "steps t", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    TX(g1, ax.x0 - 12, ax.y1 + 4, "τ", { "font-size": 12.5, "text-anchor": "end", fill: C.sub });
    var floorY = ax.y0 - (0.5 / 2.2) * (ax.y0 - ax.y1);
    S("line", { x1: ax.x0, y1: floorY, x2: ax.x1, y2: floorY, stroke: C.orange, "stroke-width": 1.2, "stroke-dasharray": "5 4" }, g1);
    TX(g1, ax.x1 + 6, floorY + 4, "floor 0.5", { "font-size": 12, fill: C.orange });
    var pts = [], i;
    for (i = 0; i <= 60; i++) {
      var u = i / 60;
      var tau = Math.max(0.5, 2.2 * Math.exp(-4.2 * u));
      pts.push((ax.x0 + u * (ax.x1 - ax.x0)).toFixed(1) + "," + (ax.y0 - (tau / 2.2) * (ax.y0 - ax.y1)).toFixed(1));
    }
    S("polyline", { points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g1);
    TX(g1, 260, 128, "τ = max(0.5, exp(-r t))", { "font-size": 14.5, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    /* right: sharpening sample bars, animated with t */
    var noisy = [0.6, 2.7, 2.2, 1.1];
    var lab = ["c1", "c2", "c3", "c4"];
    function softmax(v, tau) {
      var ex = [], s = 0, j;
      for (j = 0; j < v.length; j++) { ex[j] = Math.exp(v[j] / tau); s += ex[j]; }
      var out = [];
      for (j = 0; j < v.length; j++) out.push(ex[j] / s);
      return out;
    }
    var bars = [], bl = [];
    var cx = 700, oy = 300;
    TX(g1, cx, 128, "sample y sharpens as τ falls", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    for (i = 0; i < 4; i++) {
      var bx = cx - 84 + i * 44;
      bars.push(S("rect", { x: bx, y: oy - 10, width: 32, height: 10, fill: i === 1 ? C.teal : C.slate }, g1));
      TX(g1, bx + 16, oy + 20, lab[i], { "font-size": 12, "text-anchor": "middle", fill: i === 1 ? C.teal : C.dim });
      bl.push(TX(g1, bx + 16, oy - 18, "", { "font-size": 11, "text-anchor": "middle", fill: C.sub }));
    }
    S("line", { x1: cx - 96, y1: oy, x2: cx + 96, y2: oy, stroke: C.line, "stroke-width": 1.5 }, g1);
    var tauTx = TX(g1, cx, oy + 44, "", { "font-size": 13, "text-anchor": "middle", fill: C.orange });
    var g2 = S("g", {}, g);
    var g3 = S("g", {}, g);
    S("rect", { x: 120, y: 380, width: 720, height: 84, rx: 10, fill: "#1b2430", stroke: C.line }, g3);
    TX(g3, 480, 408, "small τ: near one-hot, but gradient variance explodes", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g3, 480, 432, "large τ: smooth low-variance gradients, but samples far from discrete", { "font-size": 13.5, "text-anchor": "middle", fill: C.sub });
    TX(g3, 480, 454, "annealing walks the tradeoff; at evaluation, just take argmax(y)", { "font-size": 13, "text-anchor": "middle", fill: C.teal });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
        var k = ease(clamp((t - 0.15) / 0.7, 0, 1));
        var tau = 2.2 - 1.7 * k; /* 2.2 -> 0.5 */
        var y = softmax(noisy, tau), j, h;
        for (j = 0; j < 4; j++) {
          h = Math.max(y[j] * 150, 2);
          bars[j].setAttribute("y", oy - h);
          bars[j].setAttribute("height", h);
          bl[j].setAttribute("y", oy - h - 8);
          bl[j].textContent = y[j].toFixed(2);
        }
        tauTx.textContent = "τ = " + tau.toFixed(2);
        g2.setAttribute("opacity", ease(clamp((t - 0.5) / 0.3, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.7) / 0.3, 0, 1)));
      }
    };
  });

/* ---- Scene 6: headline results ---- */
step("Scene 6 - The payoff on binarized MNIST: Gumbel-Softmax wins every categorical cell of Table 1, matches marginalization's accuracy with one sample (Table 2), and trains 2x-9.9x faster as classes grow (Fig. 5).",
  "Tables 1-2 + Figure 5: nats (lower better) for SBN/VAE; steps/sec on a GTX Titan X",
  function (g) {
    var g1 = S("g", {}, g);
    /* grouped bars: categorical cells of Table 1 */
    var oy = 380, maxv = 110, sc = 210 / maxv;
    var groups = [
      { x: 230, label: "SBN (Categorical)", vals: [63.0, 61.1, 59.0, 59.7], names: ["MuProp", "Ann. ST", "Gumbel-S", "ST G-S"] },
      { x: 560, label: "VAE (Categorical)", vals: [107.0, 107.8, 101.5, 107.8], names: ["MuProp", "Ann. ST", "Gumbel-S", "ST G-S"] }
    ];
    var cols = [C.slate, C.slate, C.teal, C.violet];
    var bars = [], i, j;
    TX(g1, 400, 128, "negative log-likelihood, nats (lower = better) - Table 1", { "font-size": 14.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    for (i = 0; i < groups.length; i++) {
      var gr = groups[i];
      for (j = 0; j < 4; j++) {
        var bx = gr.x - 96 + j * 50;
        var h = gr.vals[j] * sc;
        bars.push(S("rect", { x: bx, y: oy, width: 40, height: 0, fill: cols[j] }, g1));
        TX(g1, bx + 20, oy - h - 8, gr.vals[j].toFixed(1), { "font-size": 11.5, "text-anchor": "middle", fill: j === 2 ? C.teal : C.sub, "font-weight": j === 2 ? 700 : 400 });
        TX(g1, bx + 20, oy + 18, gr.names[j], { "font-size": 10.5, "text-anchor": "middle", fill: j === 2 ? C.teal : C.dim });
      }
      TX(g1, gr.x, oy + 40, gr.label, { "font-size": 13, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    }
    S("line", { x1: 100, y1: oy, x2: 700, y2: oy, stroke: C.line, "stroke-width": 1.5 }, g1);
    TX(g1, 400, oy + 64, "Gumbel-S: 59.0 vs 61.1 annealed ST (SBN) - 101.5 vs 107.0 MuProp (VAE)", { "font-size": 13, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    var g2 = S("g", {}, g);
    /* right column: speed + accuracy facts */
    S("rect", { x: 730, y: 140, width: 190, height: 300, rx: 10, fill: "#1b2430", stroke: C.line }, g2);
    TX(g2, 825, 168, "Fig. 5a: speedup", { "font-size": 14, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    TX(g2, 825, 200, "10 classes", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    TX(g2, 825, 226, "2x faster", { "font-size": 17, "text-anchor": "middle", fill: C.orange, "font-weight": 800 });
    TX(g2, 825, 258, "100 classes", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    TX(g2, 825, 284, "9.9x faster", { "font-size": 17, "text-anchor": "middle", fill: C.orange, "font-weight": 800 });
    S("line", { x1: 750, y1: 306, x2: 900, y2: 306, stroke: C.line }, g2);
    TX(g2, 825, 330, "Table 2 accuracy", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
    TX(g2, 825, 352, "marginalization 92.6%", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    TX(g2, 825, 372, "Gumbel 92.4%", { "font-size": 12, "text-anchor": "middle", fill: C.dim });
    TX(g2, 825, 392, "ST Gumbel 93.6%", { "font-size": 12, "text-anchor": "middle", fill: C.teal, "font-weight": 700 });
    TX(g2, 825, 422, "O(D+I+G) vs O(D+k(I+G))", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
    var g3 = S("g", {}, g);
    TX(g3, 400, 470, "one sample in training, 1000 for eval - discrete inference becomes affordable", { "font-size": 13.5, "text-anchor": "middle", fill: C.ink, "font-weight": 700 });
    return {
      update: function (t) {
        g1.setAttribute("opacity", ease(clamp(t / 0.25, 0, 1)));
        var k = ease(clamp((t - 0.1) / 0.5, 0, 1));
        for (i = 0; i < bars.length; i++) {
          var h = groups[Math.floor(i / 4)].vals[i % 4] * sc * k;
          bars[i].setAttribute("y", oy - h);
          bars[i].setAttribute("height", h);
        }
        g2.setAttribute("opacity", ease(clamp((t - 0.55) / 0.3, 0, 1)));
        g3.setAttribute("opacity", ease(clamp((t - 0.8) / 0.2, 0, 1)));
      }
    };
  });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Categorical Reparameterization with Gumbel-Softmax", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Jang, Gu & Poole (ICLR 2017): Gumbel noise + temperature softmax = a differentiable categorical sample", { "font-size": 16, fill: C.sub });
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
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tab-nums;white-space:nowrap;";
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
