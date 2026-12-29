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
/* sphereface-cvpr2017 scenes */
step("Faces are matched, not classified", "open-set recognition is a metric problem in disguise", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 120, width: 250, height: 130, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 2 }, g0);
  TX(g0, 185, 145, "training: softmax", { "font-size": 12, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  TX(g0, 185, 168, "pick 1 of 10,575 identities", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 185, 183, "score mixes norms, angles, biases", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 185, 214, "separates classes - nothing more", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 355, y: 120, width: 250, height: 130, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g0);
  TX(g0, 480, 145, "testing: matching", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 480, 168, "probe identity was never trained", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 480, 183, "faces compared by cosine similarity", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 480, 214, "angles decide everything", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  arrow(g0, 314, 185, 351, 185, C.sub);
  S("rect", { x: 650, y: 120, width: 250, height: 130, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 775, 145, "the mismatch", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 775, 168, "pair and triplet losses patch this", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 775, 183, "with mining machinery and weights", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 775, 214, "can one loss just do it?", { "font-size": 11, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  arrow(g0, 185, 270, 185, 308, C.sub);
  arrow(g0, 480, 270, 480, 308, C.sub);
  arrow(g0, 775, 270, 775, 308, C.sub);
  S("rect", { x: 60, y: 312, width: 840, height: 52, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g2);
  TX(g2, 480, 334, "can the classification loss itself enforce wide angular separation?", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g2, 480, 352, "no pairs · no triplets · no second loss", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 480, 430, "training and testing must share one geometry", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Two small fixes, angles only", "normalize the weights, zero the biases", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 130, width: 230, height: 150, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 2 }, g0);
  TX(g0, 175, 158, "plain softmax score", { "font-size": 12, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  TX(g0, 175, 190, "fj = ‖Wj‖ ‖x‖ cos θj + bj", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 175, 222, "norms, angles AND biases", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  arrow(g0, 294, 205, 336, 205, C.teal);
  TX(g0, 315, 192, "=", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  S("rect", { x: 340, y: 122, width: 250, height: 66, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g1);
  TX(g1, 465, 146, "fix 1: ‖Wj‖ = 1", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g1, 465, 168, "one class direction per identity, unit length", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  arrow(g1, 465, 192, 465, 218, C.sub);
  S("rect", { x: 340, y: 222, width: 250, height: 66, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g1);
  TX(g1, 465, 246, "fix 2: bj = 0", { "font-size": 12, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  TX(g1, 465, 268, "no bias left to lean on", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  S("rect", { x: 640, y: 130, width: 260, height: 150, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g2);
  TX(g2, 770, 158, "modified softmax", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 770, 182, "boundary: cos θ1 = cos θ2", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 770, 202, "the angular bisector decides", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 770, 232, "angular - but still no safety gap", { "font-size": 10, "font-style": "italic", fill: C.orange, "text-anchor": "middle" });
  TX(g2, 480, 430, "same loss, now a pure angle machine", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Make the true class work harder", "a multiplicative angular margin, m", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 120, width: 260, height: 130, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 2 }, g0);
  TX(g0, 190, 145, "the ask", { "font-size": 12, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  TX(g0, 190, 170, "true class must beat others by", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 190, 192, "a factor m in angle:  θ1 < θ2 / m", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 190, 222, "margin inside the task itself", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  arrow(g0, 324, 185, 362, 185, C.teal);
  S("rect", { x: 366, y: 120, width: 260, height: 130, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g1);
  TX(g1, 496, 145, "in the loss", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g1, 496, 172, "cos(m θtrue) vs cos(θothers)", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 496, 200, "boundaries shift far from the bisector", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 496, 222, "harder by design, m ≥ 1 integer", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  arrow(g1, 630, 185, 668, 185, C.orange);
  S("rect", { x: 672, y: 120, width: 228, height: 130, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g2);
  TX(g2, 786, 145, "ψ makes it trainable", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g2, 786, 168, "cos(mθ) only falls on [0, π/m]", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 786, 186, "ψ = (−1)ᵏ cos(mθ − 2kπ)", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 786, 214, "monotone everywhere, same near 0", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 60, y: 280, width: 840, height: 52, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g2);
  TX(g2, 480, 302, "m = 4 in every experiment  ·  m = 1 recovers the modified softmax loss", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 480, 320, "one hyperparameter, one integer", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 480, 430, "no pairs, no triplets, no second loss", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Same net, same data, one loss", "the ablation is the whole argument", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 120, width: 250, height: 110, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g0);
  TX(g0, 185, 144, "CASIA-WebFace", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 185, 166, "494,414 images · 10,575 people", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 185, 182, "public, noisy, small", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 185, 208, "test identities removed", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  arrow(g0, 314, 175, 352, 175, C.sub);
  S("rect", { x: 356, y: 120, width: 250, height: 110, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g0);
  TX(g0, 481, 144, "residual CNN", { "font-size": 12, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  TX(g0, 481, 166, "4 / 10 / 20 / 36 / 64 layers", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 481, 182, "identical for every loss", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 481, 208, "so gaps come from the loss", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  arrow(g0, 610, 175, 648, 175, C.sub);
  S("rect", { x: 652, y: 120, width: 248, height: 110, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 2 }, g0);
  TX(g0, 776, 144, "recipe", { "font-size": 12, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  TX(g0, 776, 166, "batch 128 · 4 GPUs", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 776, 182, "lr 0.1, ÷10 at 16K and 24K", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 776, 208, "done at 28K iterations", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 60, y: 260, width: 840, height: 96, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 480, 284, "the m sweep on a 64-layer net (Table 3)", { "font-size": 11, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 480, 308, "LFW:  97.88 (softmax)  →  97.90 · 98.40 · 99.25 · 99.42   (m = 1-4)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 480, 330, "YTF:  93.1  →  93.2 · 93.8 · 94.4 · 95.0", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 480, 378, "A-Softmax beats softmax at every depth, by 1.54% to 1.91%", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g1, 480, 430, "bigger margin, bigger gap", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1], clamp(t * 1.6, 0, 1)); } };
});

step("A tiny dataset, a big result", "0.49M public images is enough to top MegaFace", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg);
  S("rect", { x: 60, y: 120, width: 260, height: 160, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g0);
  TX(g0, 190, 148, "LFW", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 190, 190, "99.42%", { "font-size": 26, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 190, 216, "vs 97.88% plain softmax", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 190, 234, "same net, same data", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 350, y: 120, width: 260, height: 160, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g0);
  TX(g0, 480, 148, "YTF", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  TX(g0, 480, 190, "95.0%", { "font-size": 26, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 480, 216, "vs 93.1% plain softmax", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 480, 234, "beats center and triplet too", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 640, y: 120, width: 260, height: 160, rx: 8, fill: C.bg, stroke: C.red, "stroke-width": 2 }, g0);
  TX(g0, 770, 148, "MegaFace rank-1", { "font-size": 13, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  TX(g0, 770, 190, "75.77%", { "font-size": 26, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 770, 216, "small protocol, 3-patch ensemble", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 770, 234, "+4.8% over the runner-up", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 60, y: 304, width: 840, height: 52, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g1);
  TX(g1, 480, 326, "the win came from the loss, not the data", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g1, 480, 344, "single model: 72.73% rank-1 / 85.56% verification - still beats most entries", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 480, 430, "one integer m reshaped how embeddings get trained", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "SphereFace: A Deep Hypersphere Embedding", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Liu et al. - CVPR 2017: multiply the target angle by m inside softmax; 99.42% LFW, top MegaFace rank-1", { "font-size": 16, fill: C.sub });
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
