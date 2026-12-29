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
/* align-latents-cvpr2023 scenes */
step("A frozen image model dreams in stills", "Run a pretrained image LDM per frame and frames never talk to each other", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg), i;
  S("rect", { x: 60, y: 120, width: 250, height: 170, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g0);
  TX(g0, 185, 144, "image LDM, frame by frame", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  for (i = 0; i < 4; i++) {
    S("rect", { x: 78 + i * 56, y: 162, width: 44, height: 62, rx: 4, fill: C.slate, opacity: 0.3 }, g0);
    S("rect", { x: 88 + i * 56 + (i % 2) * 8, y: 186, width: 22, height: 14, rx: 3, fill: C.blue, opacity: 0.7 }, g0);
  }
  TX(g0, 185, 252, "each frame: a great photograph", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
  TX(g0, 185, 272, "the car teleports between frames", { "font-size": 10, "font-style": "italic", fill: C.red, "text-anchor": "middle" });
  arrow(g0, 314, 205, 351, 205, C.sub);
  S("rect", { x: 355, y: 120, width: 250, height: 170, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 480, 144, "so naive fixes fail", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 480, 186, "pixel-space diffusion", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 210, "FVD 639.56", { "font-size": 15, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g1, 480, 238, "train an LDM end-to-end", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 262, "FVD 1155.10", { "font-size": 15, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  TX(g1, 480, 280, "image prior destroyed", { "font-size": 10, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  arrow(g1, 609, 205, 646, 205, C.sub);
  S("rect", { x: 650, y: 120, width: 250, height: 170, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g2);
  TX(g2, 775, 144, "the ask", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g2, 775, 182, "keep the image prior", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 775, 202, "add motion without it leaking", { "font-size": 12, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 775, 244, "video data is scarce;", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  TX(g2, 775, 262, "image pretraining is not", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 340, "video needs temporal alignment, but retraining the whole model wrecks image quality", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 430, "freeze the artist - teach the frames to talk", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Graft temporal layers onto the frozen U-Net", "Every spatial block stays fixed; small temporal blocks learn to mix across time", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg), i;
  var labels = ["in", "t", "sp", "t", "sp", "t", "sp", "out"];
  for (i = 0; i < labels.length; i++) {
    var temporal = labels[i] === "t", x = 64 + i * 44;
    S("rect", { x: x, y: 150, width: 36, height: 64, rx: 5, fill: temporal ? C.teal : C.slate, opacity: temporal ? 0.45 : 0.3 }, g0);
    TX(g0, x + 18, 188, temporal ? "phi" : "th", { "font-size": 10, fill: temporal ? C.teal : C.dim, "text-anchor": "middle" });
    if (i < labels.length - 1) arrow(g0, x + 37, 182, x + 42, 182, C.dim);
  }
  TX(g0, 216, 132, "th = frozen  |  phi = trainable", { "font-size": 11, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g0, 220, 240, "temporal attention or 3D-conv blocks,", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
  TX(g0, 220, 256, "sinusoidal time embeddings mark frame order", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
  arrow(g0, 404, 182, 426, 182, C.sub);
  S("rect", { x: 430, y: 120, width: 250, height: 170, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 555, 144, "rearrange: batch of images -> video", { "font-size": 11, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 555, 186, "(b t) c h w   ->   b c t h w", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  for (i = 0; i < 6; i++) S("circle", { cx: 470 + (i % 3) * 40, cy: 212 + Math.floor(i / 3) * 34, r: 5, fill: C.dim }, g1);
  TX(g1, 604, 224, "T frames share", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 604, 242, "one batch axis", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
  arrow(g1, 684, 205, 721, 205, C.sub);
  S("rect", { x: 724, y: 120, width: 180, height: 170, rx: 8, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g2);
  TX(g2, 814, 144, "learned merge", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g2, 814, 190, "z + alpha (z' - z)", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g2, 814, 216, "alpha in [0,1] per layer", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 814, 240, "alpha = 1 recovers", { "font-size": 10, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  TX(g2, 814, 256, "the plain image model", { "font-size": 10, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  TX(g1, 480, 340, "only phi gets gradients - the ablation shows end-to-end training hits FVD 1155.10 vs 534.17", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 430, "a small delta on a giant checkpoint", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Train phi alone, then de-flicker the decoder", "Masked frames are predicted; a temporal discriminator repairs frame-level flicker", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg), i;
  S("rect", { x: 60, y: 120, width: 260, height: 170, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g0);
  TX(g0, 190, 144, "one mask, context + prediction", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  for (i = 0; i < 6; i++) {
    var ctx = i < 2;
    S("rect", { x: 78 + i * 38, y: 168, width: 30, height: 40, rx: 3, fill: ctx ? C.teal : C.slate, opacity: ctx ? 0.5 : 0.25, stroke: ctx ? C.teal : C.red, "stroke-dasharray": ctx ? "none" : "3 3" }, g0);
    TX(g0, 93 + i * 38, 226, ctx ? "ctx" : "?", { "font-size": 9, fill: ctx ? C.teal : C.red, "text-anchor": "middle" });
  }
  TX(g0, 190, 256, "0 / 1 / 2 context frames;", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
  TX(g0, 190, 272, "the rest must be predicted", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
  arrow(g0, 324, 205, 357, 205, C.sub);
  S("rect", { x: 360, y: 120, width: 250, height: 170, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 485, 144, "context guidance", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  TX(g1, 485, 184, "f' = f(z) + s (f(z|ctx) - f(z))", { "font-size": 11, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  TX(g1, 485, 214, "amplify the motion direction", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 485, 232, "the context provides", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 485, 260, "FVD 534.17 -> 508.82", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  arrow(g1, 614, 205, 647, 205, C.sub);
  S("rect", { x: 650, y: 120, width: 250, height: 170, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g2);
  TX(g2, 775, 144, "decoder: patch-wise 3D discriminator", { "font-size": 10, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g2, 775, 190, "FVD 390.88", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  TX(g2, 775, 212, "->", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 775, 238, "FVD 32.94", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g2, 775, 266, "flicker gone, FID 7.61 -> 9.17", { "font-size": 10, "font-style": "italic", fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 340, "image decoder renders frames independently; a temporal discriminator scores patches over time, not images", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 430, "alignment is trained in, everywhere downstream", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("Iterate to minutes, interpolate to smooth", "The same masked model predicts new frames and multiplies frame rate", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg), i;
  S("rect", { x: 60, y: 120, width: 250, height: 170, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g0);
  TX(g0, 185, 144, "predict: roll the context", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  for (i = 0; i < 8; i++) {
    S("rect", { x: 76 + i * 27, y: 168, width: 22, height: 30, rx: 2, fill: i < 2 ? C.teal : C.slate, opacity: i < 2 ? 0.5 : 0.25 }, g0);
  }
  TX(g0, 185, 216, "predict -> append -> repeat", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
  TX(g0, 185, 244, "validated to 5 minutes", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 185, 270, "of driving video", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
  arrow(g0, 314, 205, 351, 205, C.sub);
  S("rect", { x: 355, y: 120, width: 250, height: 170, rx: 8, fill: C.bg, stroke: C.line, "stroke-width": 1.5 }, g1);
  TX(g1, 480, 144, "interpolate: mask the middle", { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  S("rect", { x: 375, y: 168, width: 26, height: 30, rx: 2, fill: C.teal, opacity: 0.5 }, g1);
  S("rect", { x: 407, y: 168, width: 90, height: 30, rx: 2, fill: C.slate, opacity: 0.25, stroke: C.red, "stroke-dasharray": "3 3" }, g1);
  S("rect", { x: 503, y: 168, width: 26, height: 30, rx: 2, fill: C.teal, opacity: 0.5 }, g1);
  TX(g1, 480, 218, "keyframes visible, interior predicted", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 244, "T -> 4T -> 16T", { "font-size": 13, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  TX(g1, 480, 268, "1.875 -> 7.5 -> 30 fps", { "font-size": 11, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  arrow(g1, 609, 205, 646, 205, C.sub);
  S("rect", { x: 650, y: 120, width: 250, height: 170, rx: 8, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g2);
  TX(g2, 775, 144, "video-aware upsampling", { "font-size": 12, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(g2, 775, 186, "image upsampler  FVD 165.98", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 775, 212, "video-tuned  FVD 45.39", { "font-size": 12, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(g2, 775, 240, "FID ~unchanged: the gain", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 775, 256, "is pure temporal alignment", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 340, "cascades reach 512x1024 (driving) and 1280x2048 (text-to-video); frames per second and pixels come from the same idea", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 430, "one mask to rule them all", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) { fade([g0, g1, g2], clamp(t * 1.6, 0, 1)); } };
});

step("The headline: image priors scale to video", "Better FVD than LVG on driving, best IS on UCF-101, up to 1280x2048", function (svg) {
  var g0 = S("g", {}, svg), g1 = S("g", {}, svg), g2 = S("g", {}, svg);
  S("rect", { x: 80, y: 130, width: 240, height: 150, rx: 10, fill: C.bg, stroke: C.teal, "stroke-width": 2 }, g0);
  TX(g0, 200, 166, "driving FVD (RDS, 128x256)", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g0, 200, 212, "478  ->  356", { "font-size": 26, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(g0, 200, 240, "LVG  ->  Ours + context guidance", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  S("rect", { x: 360, y: 130, width: 240, height: 150, rx: 10, fill: C.bg, stroke: C.blue, "stroke-width": 2 }, g1);
  TX(g1, 480, 166, "UCF-101 zero-shot IS", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 212, "33.45", { "font-size": 26, "font-weight": 800, fill: C.blue, "text-anchor": "middle" });
  TX(g1, 480, 240, "best; Make-A-Video 33.00", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  S("rect", { x: 640, y: 130, width: 240, height: 150, rx: 10, fill: C.bg, stroke: C.orange, "stroke-width": 2 }, g2);
  TX(g2, 760, 166, "text-to-video resolution", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  TX(g2, 760, 212, "1280 x 2048", { "font-size": 24, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
  TX(g2, 760, 240, "113 frames, 4.7s at 24 fps", { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
  TX(g1, 480, 336, "SD spatial layers briefly finetuned on WebVid-10M; temporal layers transplant onto DreamBooth models too", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
  TX(g1, 480, 430, "the frozen artist learned to dream in motion", { "font-size": 14, "font-style": "italic", fill: C.dim, "text-anchor": "middle" });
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
    TX(svg, 40, 54, "Align your Latents: High-Resolution Video Synthesis with Latent Diffusion Models", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Blattmann et al. - CVPR 2023: freeze the image LDM, train temporal layers; video up to 1280x2048", { "font-size": 16, fill: C.sub });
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
