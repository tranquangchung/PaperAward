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
/* deformable-v2-cvpr2019 scenes */
step("A rigid grid blurs what matters", "DCNv1 deforms only a few layers, and background taps still count in full", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 120, width: 250, height: 170, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g0);
  TX(g0, 185, 144, "regular conv (aligned)", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  S("rect", { x: 105, y: 158, width: 160, height: 110, rx: 4, fill: "none", stroke: C.dim, "stroke-dasharray": "4 3" }, g0);
  S("rect", { x: 140, y: 190, width: 90, height: 50, rx: 4, fill: C.teal, opacity: 0.25 }, g0);
  TX(g0, 185, 219, "object", { "font-size": 10, fill: C.teal, "text-anchor": "middle" });
  var i, j;
  for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
    S("circle", { cx: 130 + i * 55, cy: 172 + j * 36, r: 4, fill: (i === 1 && j === 1) ? C.ink : C.red }, g0);
  }
  TX(g0, 185, 282, "8 of 9 taps sit on background", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 355, y: 120, width: 250, height: 170, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g1);
  TX(g1, 480, 144, "DCNv1: offsets learned", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  S("rect", { x: 400, y: 158, width: 160, height: 110, rx: 4, fill: "none", stroke: C.dim, "stroke-dasharray": "4 3" }, g1);
  S("rect", { x: 435, y: 185, width: 90, height: 55, rx: 4, fill: C.teal, opacity: 0.25 }, g1);
  TX(g1, 480, 234, "object", { "font-size": 10, fill: C.teal, "text-anchor": "middle" });
  for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) {
    S("circle", { cx: 428 + i * 52, cy: 170 + j * 38 + (i === 1 ? 6 : 0), r: 4, fill: C.teal }, g1);
  }
  TX(g1, 480, 282, "only 3 convs deform (c5 x2 + pooling)", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 650, y: 120, width: 250, height: 170, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g2);
  TX(g2, 775, 144, "what it buys", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g2, 775, 186, "34.7  →  38.0", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 775, 210, "AP box, Faster R-CNN, COCO val", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 775, 244, "but taps that leak still count", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  TX(g2, 775, 262, "with full weight 1", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  arrow(g0, 314, 205, 351, 205, C.sub);
  arrow(g1, 609, 205, 646, 205, C.sub);
  TX(g1, 480, 340, "two limits remain: too few deformable layers, and no way to dismiss a tap", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 430, "offsets move samples - but every sample still votes", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Deform everywhere in conv3-conv5", "12 deformable layers with offsets shared across stages, plus deformable pooling", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 120, width: 380, height: 190, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g0);
  TX(g0, 250, 144, "Faster R-CNN backbone", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  S("rect", { x: 90, y: 160, width: 130, height: 34, rx: 6, fill: C.slate, opacity: 0.35 }, g0);
  TX(g0, 155, 181, "conv2  (rigid)", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  S("rect", { x: 90, y: 202, width: 130, height: 34, rx: 6, fill: C.teal, opacity: 0.3 }, g0);
  TX(g0, 155, 223, "conv3  deformable", { "font-size": 10, fill: C.teal, "text-anchor": "middle" });
  S("rect", { x: 90, y: 244, width: 130, height: 34, rx: 6, fill: C.teal, opacity: 0.3 }, g0);
  TX(g0, 155, 265, "conv4  deformable", { "font-size": 10, fill: C.teal, "text-anchor": "middle" });
  S("rect", { x: 250, y: 202, width: 130, height: 76, rx: 6, fill: C.teal, opacity: 0.3 }, g0);
  TX(g0, 315, 232, "conv5", { "font-size": 10, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 315, 250, "deformable x3", { "font-size": 10, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 315, 296, "offsets shared", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  TX(g0, 250, 330, "4 layers deformable -> 12", { "font-size": 11, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  S("rect", { x: 490, y: 120, width: 410, height: 190, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 695, 144, "AP box, Faster R-CNN (val)", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 530, 176, "regular (aligned)", { "font-size": 10, fill: C.dim });
  TX(g1, 860, 176, "34.7", { "font-size": 11, "font-weight": 700, fill: C.dim, "text-anchor": "end" });
  TX(g1, 530, 204, "DCNv1 (c5 + dpool)", { "font-size": 10, fill: C.dim });
  TX(g1, 860, 204, "38.0", { "font-size": 11, "font-weight": 700, fill: C.dim, "text-anchor": "end" });
  TX(g1, 530, 232, "conv5-only deformable", { "font-size": 10, fill: C.orange });
  TX(g1, 860, 232, "37.4  ← hurts!", { "font-size": 11, "font-weight": 700, fill: C.orange, "text-anchor": "end" });
  TX(g1, 530, 260, "c3~c5, shared offsets", { "font-size": 10, fill: C.teal });
  TX(g1, 860, 260, "40.4", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
  TX(g1, 530, 288, "+ deformable pooling", { "font-size": 10, fill: C.teal });
  TX(g1, 860, 288, "41.0", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "end" });
  S("rect", { x: 60, y: 348, width: 840, height: 46, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g2);
  TX(g2, 480, 376, "replacing only conv5 breaks the stage balance - deformation must be spread, not patched", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g2, 480, 430, "where you deform matters as much as deforming", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("A gate can silence a tap", "modulation Δm in [0,1] from a sibling conv, zero-initialized at 0.5", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 118, width: 840, height: 56, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 2 }, g0);
  TX(g0, 480, 142, "y(p) = Σk wk · x(p + pk + Δpk) · Δmk      |      Δmk = sigmoid(sibling conv) ∈ [0,1]", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 480, 164, "same resolution, same dilation; 3K channels = 2K offsets + K gates; 0.1x lr; zero init", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  S("rect", { x: 60, y: 192, width: 400, height: 130, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 260, 216, "per-tap voting", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  S("circle", { cx: 130, cy: 258, r: 9, fill: C.teal }, g1);
  TX(g1, 152, 262, "tap on object:  Δm = 0.97  → counts", { "font-size": 10, fill: C.teal });
  S("circle", { cx: 130, cy: 292, r: 9, fill: C.red }, g1);
  TX(g1, 152, 296, "tap on background: Δm = 0.02 → muted", { "font-size": 10, fill: C.red });
  arrow(g1, 372, 258, 412, 258, C.sub);
  S("rect", { x: 500, y: 192, width: 400, height: 130, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g2);
  TX(g2, 700, 216, "in the 2fc detection node", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 700, 244, "modulated deformable RoI pooling", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 700, 264, "bins gather inside the object;", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 700, 280, "background blur multiplied toward 0", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 700, 306, "AP box  41.0 → 41.7", { "font-size": 12, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  TX(g1, 480, 356, "at init Δm = 0.5 and Δp = 0, so training starts exactly as the rigid baseline", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 430, "offsets move samples; gates decide whether they count at all", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("A teacher made of the detector's own crops", "R-CNN feature mimicking: cosine loss on 32 positive RoIs, weight 0.1x, teacher dropped at inference", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 120, width: 250, height: 120, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g0);
  TX(g0, 185, 144, "main detection branch", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 185, 168, "shared backbone + pooling + fc", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 185, 190, "features  f(det, b)", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 185, 218, "32 positive RoIs / image", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  arrow(g0, 314, 180, 356, 180, C.sub);
  S("rect", { x: 360, y: 120, width: 250, height: 120, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g1);
  TX(g1, 485, 144, "crop each RoI to 224x224", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g1, 485, 168, "same weights, object fills frame", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 485, 190, "features  f(det, crop(b))", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 485, 218, "a focused-image teacher", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  arrow(g1, 614, 180, 656, 180, C.violet);
  S("rect", { x: 660, y: 120, width: 240, height: 120, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 2 }, g2);
  TX(g2, 780, 144, "cosine mimic loss", { "font-size": 12, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  TX(g2, 780, 170, "L = Σ [1 − cos(f, f')]", { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 780, 196, "over Ω = positive RoIs", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 780, 218, "weighted 0.1x · train only", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  S("rect", { x: 60, y: 270, width: 840, height: 90, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g0);
  TX(g0, 480, 296, "AP box: 41.7 (gates)  →  43.1 (FG-only mimicking)      regular ConvNet + same loss: 34.7 → 35.0", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 480, 322, "background-only mimicry does nothing (41.7) - background wants broad context", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 480, 342, "on a rigid network the loss has no machinery to latch onto: focus must exist before it can be distilled", { "font-size": 10, fill: C.orange, "text-anchor": "middle" });
  TX(g0, 480, 430, "the detector teaches itself to look closer, using its own crops", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("More deformable, better results", "COCO 2017 test-dev · Faster + Mask R-CNN · ResNet-50 / ResNeXt-101", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 60, y: 130, width: 260, height: 170, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g0);
  TX(g0, 190, 156, "Faster R-CNN · ResNet-50", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 190, 206, "43.3", { "font-size": 34, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 190, 230, "AP box  (35.1 regular)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 190, 252, "38.4 with DCNv1", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 190, 278, "+8.2 AP over rigid", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  S("rect", { x: 350, y: 130, width: 260, height: 170, rx: 8, fill: C.bg, stroke: C.violet, "stroke-width": 2 }, g1);
  TX(g1, 480, 156, "Mask R-CNN · ResNet-50", { "font-size": 12, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  TX(g1, 480, 206, "38.4", { "font-size": 34, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 480, 230, "AP mask  (32.4 regular)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 480, 252, "44.5 AP box", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 480, 278, "instance masks sharpen too", { "font-size": 12, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  S("rect", { x: 640, y: 130, width: 260, height: 170, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g2);
  TX(g2, 770, 156, "ResNeXt-101-64x4d", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g2, 770, 206, "46.7", { "font-size": 34, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 770, 230, "AP box  (41.7 with DCNv1)", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 770, 252, "40.5 AP mask", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
  TX(g2, 770, 278, "gains hold on strong nets", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  S("rect", { x: 60, y: 326, width: 840, height: 48, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g0);
  TX(g0, 480, 346, "cost: 51.3M → 65.5M params · 326.7G → 346.2G FLOPs (Faster R-CNN)", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 300, 364, "gates + mimicry are what unlock the twelve deformable layers", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g0, 480, 430, "deformable everywhere, modulated, and taught to focus", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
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
    TX(svg, 40, 54, "Deformable ConvNets V2: More Deformable, Better Results", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Zhu et al. - CVPR 2019: deformable convs in conv3-5, sigmoid gates, R-CNN mimicry; +8.2 AP on COCO", { "font-size": 16, fill: C.sub });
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
