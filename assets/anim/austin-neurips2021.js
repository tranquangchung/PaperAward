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
/* D3PM scenes 1-2 */
step("Continuous diffusion is great - until the data is discrete",
     "DDPM adds Gaussian noise to pixels; but text tokens and vocabularies are categorical, not real-valued",
     function (g) {
  var gL = S("g", {}, g), gR = S("g", {}, g);
  S("rect", { x: 60, y: 140, width: 390, height: 260, rx: 10, fill: C.slate, "fill-opacity": 0.35, stroke: C.teal }, gL);
  TX(gL, 78, 172, "continuous diffusion (DDPM)", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  TX(gL, 78, 200, "forward: add Gaussian noise to x0", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 218, "reverse: a neural net denoises step by step", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 246, "state-of-the-art on images and audio", { "font-size": 12, fill: C.sub });
  TX(gL, 78, 278, "but what is 'noise' for a token?", { "font-size": 13, fill: C.red, "font-weight": 700 });
  TX(gL, 78, 302, "words are categories: 'cat' + noise = ?", { "font-size": 12, fill: C.ink });
  TX(gL, 78, 320, "embedding + Gaussian loses the discreteness", { "font-size": 12, fill: C.sub });
  S("rect", { x: 520, y: 140, width: 380, height: 260, rx: 10, fill: C.slate, "fill-opacity": 0.35, stroke: C.blue }, gR);
  TX(gR, 538, 172, "the one discrete recipe: uniform", { "font-size": 15, fill: C.blue, "font-weight": 700 });
  TX(gR, 538, 200, "multinomial diffusion (Hoogeboom et al.)", { "font-size": 12, fill: C.ink });
  TX(gR, 538, 224, "every token becomes every other token", { "font-size": 12, fill: C.ink });
  TX(gR, 538, 242, "with the same probability beta_t / K", { "font-size": 12, fill: C.ink });
  TX(gR, 538, 274, "works, but ignores ALL structure:", { "font-size": 12, fill: C.sub });
  TX(gR, 538, 292, "vowels look as close to 'q' as to 'e'", { "font-size": 12, fill: C.sub });
  TX(gR, 538, 324, "this paper: the corruption matrix is a", { "font-size": 12, fill: C.blue, "font-weight": 700 });
  TX(gR, 538, 342, "design choice you can shape with domain knowledge", { "font-size": 12, fill: C.blue, "font-weight": 700 });
  return { update: function (t) { fade([gL, gR], clamp(t * 1.6, 0, 1)); } };
});

step("D3PM: diffusion = any transition matrix Q over categories",
     "forward: q(x_t | x_{t-1}) = Cat(x_t; x_{t-1} Q_t);  Q_t = Q_1 Q_2 ... Q_t, rows sum to 1",
     function (g) {
  var gF = S("g", {}, g), gM = S("g", {}, g);
  TX(gF, 60, 140, "the whole forward process", { "font-size": 15, fill: C.blue, "font-weight": 700 });
  S("rect", { x: 60, y: 156, width: 420, height: 40, rx: 8, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gF);
  TX(gF, 78, 182, "q(x_t | x_{t-1}) = Cat(x_t;  x_{t-1} Q_t)", { "font-size": 13, fill: C.ink });
  TX(gF, 60, 222, "x_t is one-hot over K categories (a token, a pixel value)", { "font-size": 12, fill: C.sub });
  TX(gF, 60, 246, "Q_t is K x K: row i = distribution over next states from i", { "font-size": 12, fill: C.sub });
  TX(gF, 60, 270, "apply Q_t independently to each pixel / token", { "font-size": 12, fill: C.sub });
  TX(gF, 60, 306, "posterior (Eq. 3):  q(x_{t-1} | x_t, x_0)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
  TX(gF, 60, 330, "= Cat( x_t Q_t^T (x_0 Q_t) / normalizer )", { "font-size": 13, fill: C.ink });
  TX(gF, 60, 362, "only need: Q doubly stochastic-ish and a known", { "font-size": 12, fill: C.dim });
  TX(gF, 60, 380, "stationary distribution as t -> infinity", { "font-size": 12, fill: C.dim });
  S("rect", { x: 530, y: 140, width: 370, height: 250, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gM);
  TX(gM, 548, 170, "reverse step, x0-parameterized", { "font-size": 14, fill: C.teal, "font-weight": 700 });
  TX(gM, 548, 198, "the net predicts p_e(x_0 | x_t):", { "font-size": 12, fill: C.ink });
  TX(gM, 548, 216, "the original data given the noisy one", { "font-size": 12, fill: C.ink });
  TX(gM, 548, 244, "then (Eq. 4):  p(x_{t-1} | x_t)", { "font-size": 12, fill: C.ink });
  TX(gM, 548, 262, "= sum over x_0 of q(x_{t-1}, x_t | x_0)", { "font-size": 12, fill: C.ink });
  TX(gM, 548, 280, "                  * p_e(x_0 | x_t)", { "font-size": 12, fill: C.ink });
  TX(gM, 548, 310, "inherits the sparsity pattern of Q:", { "font-size": 12, fill: C.sub });
  TX(gM, 548, 328, "Q forbids a transition -> model never", { "font-size": 12, fill: C.sub });
  TX(gM, 548, 346, "predicts it. Sampling can jump k steps.", { "font-size": 12, fill: C.sub });
  return { update: function (t) { fade([gF, gM], clamp(t * 1.6, 0, 1)); } };
});/* D3PM scenes 3-4 */
step("Four corruption matrices - structure where the data has it",
     "each Q_t is doubly stochastic (uniform stationary) or converges to a point mass (absorbing)",
     function (g) {
  var gA = S("g", {}, g), gB = S("g", {}, g);
  function card(par, x, y, col, head, f1, f2, note) {
    S("rect", { x: x, y: y, width: 420, height: 122, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: col }, par);
    TX(par, x + 16, y + 26, head, { "font-size": 13, fill: col, "font-weight": 700 });
    TX(par, x + 16, y + 52, f1, { "font-size": 12, fill: C.ink });
    TX(par, x + 16, y + 72, f2, { "font-size": 12, fill: C.ink });
    TX(par, x + 16, y + 100, note, { "font-size": 11, fill: C.dim });
  }
  card(gA, 60, 140, C.blue, "Uniform  (prior work, D3PM-uniform)",
       "Q_t = (1 - beta_t) I + (beta_t / K) 11^T",
       "each token -> any other, equally likely",
       "the multinomial-diffusion baseline");
  card(gA, 500, 140, C.violet, "Absorbing state  (new)",
       "Q_t = (1 - beta_t) I + beta_t 1 e_m^T",
       "token either stays, or becomes [MASK]",
       "text: m = [MASK]; images: grey pixel (128,128,128)");
  card(gB, 60, 282, C.teal, "Discretized Gaussian  (new)",
       "Q_t[i,j] ~ exp( -4 (i-j)^2 / ((K-1)^2 beta_t) )",
       "moves toward numerically nearby values",
       "for ordinal data: quantized pixels; mimics continuous DDPM");
  card(gB, 500, 282, C.orange, "Token-embedding NN  (new)",
       "Q_t = exp(alpha_t R),  R from kNN graph of embeddings",
       "corrupts toward similar tokens ('dog' -> 'cat', 'cow')",
       "for text: vowels drift to vowels, not consonants");
  return { update: function (t) { fade([gA, gB], clamp(t * 1.6, 0, 1)); } };
});

step("One loss, and two famous models fall out as special cases",
     "L_lambda = L_vlb + lambda * E[-log p_theta(x_0 | x_t)]   (Eq. 5, aux cross-entropy)",
     function (g) {
  var gL = S("g", {}, g), gC = S("g", {}, g);
  TX(gL, 60, 140, "the training loss (Eq. 5)", { "font-size": 15, fill: C.blue, "font-weight": 700 });
  S("rect", { x: 60, y: 156, width: 420, height: 40, rx: 8, fill: C.slate, "fill-opacity": 0.3, stroke: C.blue }, gL);
  TX(gL, 78, 182, "L = L_vlb  +  lambda E_q[ -log p_e(x_0 | x_t) ]", { "font-size": 13, fill: C.ink });
  TX(gL, 60, 222, "L_vlb: the usual diffusion ELBO (KL terms + KLD)", { "font-size": 12, fill: C.sub });
  TX(gL, 60, 244, "auxiliary term: predict the ORIGINAL x_0 from", { "font-size": 12, fill: C.ink });
  TX(gL, 60, 262, "x_t at every step - like denoising AE + MLM at once", { "font-size": 12, fill: C.ink });
  TX(gL, 60, 284, "at t = 1 it coincides with the cross-entropy L_0", { "font-size": 12, fill: C.sub });
  TX(gL, 60, 316, "lambda = 0.01 best for absorbing text models;", { "font-size": 12, fill: C.dim });
  TX(gL, 60, 334, "pure L_vlb best for uniform; 0.001 for CIFAR images", { "font-size": 12, fill: C.dim });
  S("rect", { x: 530, y: 140, width: 370, height: 120, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gC);
  TX(gC, 548, 168, "BERT = one-step diffusion", { "font-size": 13, fill: C.violet, "font-weight": 700 });
  TX(gC, 548, 192, "absorbing Q with 10% [MASK], 5% random,", { "font-size": 12, fill: C.ink });
  TX(gC, 548, 210, "T = 1  ->  exactly the BERT MLM loss", { "font-size": 12, fill: C.ink });
  TX(gC, 548, 236, "L_vlb - L_T = L_BERT  (Sec. 4)", { "font-size": 12, fill: C.dim });
  S("rect", { x: 530, y: 280, width: 370, height: 120, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.teal }, gC);
  TX(gC, 548, 308, "Autoregressive = deterministic diffusion", { "font-size": 13, fill: C.teal, "font-weight": 700 });
  TX(gC, 548, 332, "mask tokens left-to-right over N = T steps;", { "font-size": 12, fill: C.ink });
  TX(gC, 548, 350, "only one KL is non-zero per step -> the", { "font-size": 12, fill: C.ink });
  TX(gC, 548, 368, "standard AR cross-entropy loss", { "font-size": 12, fill: C.ink });
  return { update: function (t) { fade([gL, gC], clamp(t * 1.6, 0, 1)); } };
});/* D3PM scenes 5-6 */
step("Text results: absorbing state wins big",
     "NLL on text8 (bits/char, lower better) and test perplexity on LM1B; 12-layer transformers",
     function (g) {
  var gT = S("g", {}, g), gC = S("g", {}, g);
  TX(gT, 78, 156, "text8, 1000 steps", { "font-size": 12, fill: C.sub, "font-weight": 700 });
  var rows = [
    ["D3PM uniform", "1.61", C.blue],
    ["D3PM NN", "1.59", C.orange],
    ["D3PM absorbing", "1.45", C.violet],
    ["Transformer decoder", "1.23", C.sub],
    ["Transformer XL", "1.08", C.dim]
  ];
  for (var i = 0; i < 5; i++) {
    var y = 168 + i * 40;
    S("rect", { x: 60, y: y, width: 430, height: 34, rx: 7, fill: C.slate, "fill-opacity": i % 2 ? 0.2 : 0.32 }, gT);
    TX(gT, 78, y + 22, rows[i][0], { "font-size": 12, fill: rows[i][2], "font-weight": 700 });
    TX(gT, 460, y + 22, rows[i][1], { "font-size": 12, fill: C.ink, "text-anchor": "end" });
  }
  TX(gT, 78, 398, "NN barely beats uniform - a surprising negative result", { "font-size": 11, fill: C.dim });
  TX(gC, 560, 156, "LM1B, perplexity (lower better)", { "font-size": 12, fill: C.sub, "font-weight": 700 });
  var rows2 = [
    ["D3PM uniform", "137.9", C.blue],
    ["D3PM NN", "149.5", C.orange],
    ["D3PM absorbing", "76.9", C.violet],
    ["Transformer (ours)", "43.6", C.sub]
  ];
  for (var j = 0; j < 4; j++) {
    var y2 = 168 + j * 40;
    S("rect", { x: 540, y: y2, width: 360, height: 34, rx: 7, fill: C.slate, "fill-opacity": j % 2 ? 0.2 : 0.32 }, gC);
    TX(gC, 560, y2 + 22, rows2[j][0], { "font-size": 12, fill: rows2[j][2], "font-weight": 700 });
    TX(gC, 870, y2 + 22, rows2[j][1], { "font-size": 12, fill: C.ink, "text-anchor": "end" });
  }
  TX(gC, 560, 368, "mask diffusion best of all non-AR baselines;", { "font-size": 11, fill: C.dim });
  TX(gC, 560, 386, "128 sampling steps: 76.9 -> 80.1, 0.19 s / sentence", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gT, gC], clamp(t * 1.6, 0, 1)); } };
});

step("Headline: structured Q beats the continuous model on CIFAR-10",
     "IS up, FID down, and NLL (bits/dim) below continuous DDPM - with no embedding of pixels",
     function (g) {
  var gT = S("g", {}, g), gC = S("g", {}, g);
  TX(gT, 78, 156, "CIFAR-10:  IS / FID / NLL", { "font-size": 12, fill: C.sub, "font-weight": 700 });
  var rows = [
    ["D3PM uniform, L_vlb", "5.99 / 51.27 / 5.08", C.blue],
    ["D3PM absorbing, L_0.001", "6.78 / 30.97 / 4.40", C.violet],
    ["D3PM Gauss, L_0.001", "8.54 / 8.34 / 3.98", C.teal],
    ["D3PM Gauss + logistic", "8.56 / 7.34 / 3.44", C.teal],
    ["DDPM L_simple (cont.)", "9.46 / 3.17 / 3.75", C.dim],
    ["NCSN++ cont. (best FID)", "9.89 / 2.20 / -", C.dim]
  ];
  for (var i = 0; i < 6; i++) {
    var y = 168 + i * 42;
    S("rect", { x: 60, y: y, width: 540, height: 36, rx: 7, fill: C.slate, "fill-opacity": i % 2 ? 0.2 : 0.32 }, gT);
    TX(gT, 78, y + 23, rows[i][0], { "font-size": 12, fill: rows[i][2], "font-weight": 700 });
    TX(gT, 585, y + 23, rows[i][1], { "font-size": 11, fill: C.ink, "text-anchor": "end" });
  }
  S("rect", { x: 640, y: 150, width: 260, height: 250, rx: 10, fill: C.slate, "fill-opacity": 0.3, stroke: C.violet }, gC);
  TX(gC, 656, 178, "what the design buys", { "font-size": 13, fill: C.violet, "font-weight": 700 });
  TX(gC, 656, 204, "NLL 3.44 < 3.75: the discrete", { "font-size": 12, fill: C.ink });
  TX(gC, 656, 222, "model beats continuous DDPM's", { "font-size": 12, fill: C.ink });
  TX(gC, 656, 240, "log-likelihood on the same data", { "font-size": 12, fill: C.ink });
  TX(gC, 656, 268, "absorbing wins on text (LM1B", { "font-size": 12, fill: C.sub });
  TX(gC, 656, 286, "76.9 vs 137.9), discretized", { "font-size": 12, fill: C.sub });
  TX(gC, 656, 304, "Gaussian wins on images", { "font-size": 12, fill: C.sub });
  TX(gC, 656, 332, "BERT and AR models are", { "font-size": 12, fill: C.dim });
  TX(gC, 656, 350, "special cases of this one framework", { "font-size": 12, fill: C.dim });
  TX(gC, 656, 378, "T = 1000 steps, or sample in fewer", { "font-size": 11, fill: C.dim });
  return { update: function (t) { fade([gT, gC], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "Structured Denoising Diffusion Models in Discrete State-Spaces", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Austin et al. - NeurIPS 2021: D3PM designs the corruption matrix Q for discrete diffusion", { "font-size": 16, fill: C.sub });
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
