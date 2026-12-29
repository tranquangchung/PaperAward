/* Xception: Deep Learning with Depthwise Separable Convolutions (Chollet, CVPR 2017) - animated explainer.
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
/* xception-cvpr2017 scenes */
step("One convolution, two jobs", "the Inception hypothesis: space and channels need different scales", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 120, width: 250, height: 120, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 2 }, g0);
  TX(g0, 185, 145, "regular 3D convolution", { "font-size": 12, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  TX(g0, 185, 168, "each output value looks at a", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 185, 183, "k-by-k patch across ALL channels", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 185, 208, "space + channels mixed in one op", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  arrow(g0, 314, 180, 358, 180, C.sub);
  S("rect", { x: 362, y: 120, width: 250, height: 120, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g0);
  TX(g0, 487, 145, "Inception module", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 487, 168, "1x1 conv reduces channels first,", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 487, 183, "then branches of 1x1 / 3x3 / 5x5", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 487, 208, "outputs concatenated", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 640, y: 120, width: 260, height: 120, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 770, 145, "but it is fiddly", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 770, 168, "hand-picked branch sizes per module", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 770, 183, "V3 alternates 7x1 and 1x7 to save cost", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 770, 214, "Chollet's question:", { "font-size": 11, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  arrow(g0, 185, 260, 185, 300, C.sub);
  arrow(g0, 487, 260, 487, 300, C.sub);
  arrow(g0, 770, 260, 770, 300, C.sub);
  S("rect", { x: 60, y: 304, width: 840, height: 52, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g2);
  TX(g2, 480, 326, "can the two kinds of correlation be separated even more aggressively?", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g2, 480, 344, "spatial correlations change fast · cross-channel correlations change slow", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 480, 430, "a factoring of the convolution - how far does it go?", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("The exact rewrite", "algebraically identical - just reordered", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 130, width: 220, height: 150, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 2 }, g0);
  TX(g0, 170, 158, "regular 3x3 conv", { "font-size": 13, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  TX(g0, 170, 186, "one 3D kernel:", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 170, 202, "neighborhood x channels", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 170, 218, "filtered together", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 170, 252, "space + channels entangled", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  arrow(g0, 284, 205, 330, 205, C.teal);
  TX(g0, 307, 192, "=", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  S("rect", { x: 334, y: 118, width: 250, height: 78, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g1);
  TX(g1, 459, 142, "depthwise 3x3", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g1, 459, 162, "one filter per input channel", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 459, 178, "pure spatial job - no mixing", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  arrow(g1, 459, 200, 459, 228, C.sub);
  S("rect", { x: 334, y: 232, width: 250, height: 78, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g1);
  TX(g1, 459, 256, "pointwise 1x1", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  TX(g1, 459, 276, "linear mix of channels", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 459, 292, "pure channel job - 1 pixel", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 630, y: 150, width: 270, height: 130, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g2);
  TX(g2, 765, 178, "Figure 3, made explicit", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 765, 202, "write the conv as a sum over", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 765, 217, "input channels: per-channel 3x3,", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 765, 232, "then 1x1 mixes the outputs", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 765, 258, "a strictly equivalent reformulation", { "font-size": 10, "font-style": "italic", fill: C.teal, "text-anchor": "middle" });
  TX(g2, 480, 430, "same math, two separate operations", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Push it to the extreme", "one spatial filter per output channel = Xception", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 120, width: 420, height: 170, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g0);
  TX(g0, 270, 146, "the extreme Inception module", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  var xs = [100, 150, 200, 250, 300, 350, 400];
  for (var i = 0; i < xs.length; i++) {
    S("rect", { x: xs[i], y: 165, width: 36, height: 30, rx: 4, fill: C.bg, stroke: C.teal, "stroke-width": 1.5 }, g0);
    TX(g0, xs[i] + 18, 184, "3x3", { "font-size": 9, fill: C.teal, "text-anchor": "middle" });
  }
  TX(g0, 270, 224, "...one 3x3 per output channel - not per branch", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  S("rect", { x: 170, y: 240, width: 200, height: 34, rx: 6, fill: C.bg, stroke: C.blue, "stroke-width": 1.5 }, g0);
  TX(g0, 270, 261, "1x1 pointwise mixer", { "font-size": 10, fill: C.blue, "text-anchor": "middle" });
  arrow(g0, 270, 234, 270, 238, C.sub);
  TX(g0, 270, 320, "depthwise separable convolution", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  arrow(g1, 494, 205, 540, 205, C.orange);
  S("rect", { x: 544, y: 120, width: 356, height: 170, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g1);
  TX(g1, 722, 150, "Xception", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g1, 722, 172, "= Extreme Inception", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 722, 200, "hypothesis, stronger than Inception's:", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 722, 216, "cross-channel and spatial correlations", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 722, 232, "can be ENTIRELY decoupled", { "font-size": 10, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g1, 722, 262, "no ReLU in between (Figure 10)", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 60, y: 330, width: 840, height: 48, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g2);
  TX(g2, 480, 350, "and the missing non-linearity is a feature: 1-channel feature maps", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 480, 368, "cannot afford the information loss - opposite of deep Inception branches", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 480, 430, "the block that replaces every Inception module", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("36 layers, three flows", "a linear stack writable in 30 to 40 lines", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 50, y: 120, width: 270, height: 220, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g0);
  TX(g0, 185, 144, "ENTRY FLOW", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 185, 166, "299x299x3 images in", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 185, 190, "Conv 32 (stride 2) + Conv 64", { "font-size": 10, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 185, 214, "SeparableConv 128 / 256 / 728", { "font-size": 10, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 185, 232, "each + max pool, residual", { "font-size": 9, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 185, 262, "out: 19x19x728", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 185, 300, "depth multiplier 1", { "font-size": 9, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  arrow(g0, 324, 230, 348, 230, C.sub);
  S("rect", { x: 352, y: 120, width: 250, height: 220, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g0);
  TX(g0, 477, 144, "MIDDLE FLOW", { "font-size": 12, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  TX(g0, 477, 172, "3x SeparableConv 728", { "font-size": 11, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 477, 190, "+ linear residual", { "font-size": 9, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 477, 226, "repeated 8 times", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  TX(g0, 477, 256, "stays at 19x19x728", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  arrow(g0, 606, 230, 630, 230, C.sub);
  S("rect", { x: 634, y: 120, width: 276, height: 220, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 2 }, g1);
  TX(g1, 772, 144, "EXIT FLOW", { "font-size": 12, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  TX(g1, 772, 168, "SeparableConv 1536, then 2048", { "font-size": 10, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 772, 192, "global average pooling", { "font-size": 10, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 772, 216, "2048-d vector", { "font-size": 10, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 772, 240, "optional FC 4096 x2", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 772, 264, "logistic regression", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 772, 300, "batch norm after every conv", { "font-size": 9, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 50, y: 360, width: 860, height: 44, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g2);
  TX(g2, 480, 378, "36 convolutional layers in 14 modules - residuals around all but the first and last", { "font-size": 11, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 480, 396, "residuals are essential: without them, convergence and final accuracy drop (Figure 9)", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 480, 430, "VGG-like simplicity, Inception-like scale", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Equal size, better result", "the gain is efficiency, not capacity", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 50, y: 120, width: 270, height: 180, rx: 8, fill: C.bg, stroke: C.red, "stroke-width": 2 }, g0);
  TX(g0, 185, 152, "ImageNet top-1", { "font-size": 12, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  TX(g0, 185, 196, "0.790", { "font-size": 28, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 185, 224, "vs Inception V3: 0.782", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 185, 244, "single crop, single model", { "font-size": 9, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  TX(g0, 185, 272, "marginal - tuned for V3", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  S("rect", { x: 345, y: 120, width: 270, height: 180, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g1);
  TX(g1, 480, 152, "JFT MAP@100", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g1, 480, 196, "6.70", { "font-size": 28, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 480, 224, "vs Inception V3: 6.36", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 480, 250, "+4.3% relative", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g1, 480, 272, "350M images, 17k classes", { "font-size": 9, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 640, y: 120, width: 270, height: 180, rx: 8, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g2);
  TX(g2, 775, 152, "parameters", { "font-size": 12, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  TX(g2, 775, 196, "22.9M", { "font-size": 28, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 775, 224, "vs Inception V3: 23.6M", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 775, 250, "within 3.5%", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  TX(g2, 775, 272, "60 K80 GPUs, same recipe", { "font-size": 9, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 50, y: 330, width: 860, height: 50, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g1);
  TX(g1, 480, 352, "same capacity, so the win comes from using parameters more efficiently", { "font-size": 13, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g1, 480, 370, "depthwise separable convolutions became a cornerstone of efficient CNN design", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 480, 430, "one equation-free page, one idea that reshaped mobile vision", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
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
    TX(svg, 40, 54, "Xception: Extreme Inception", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Chollet - CVPR 2017: replace every Inception module with depthwise separable convolutions; equal size, better results", { "font-size": 16, fill: C.sub });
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
