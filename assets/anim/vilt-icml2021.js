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
/* ViLT scenes 1-2 */
step("The bottleneck of VLP is the visual embedder, not the language model",
     "Region features cost ~900 ms per image; the BERT-like interaction transformer costs ~15 ms",
     function (g) {
  var g1 = S("g", {}, g), g2 = S("g", {}, g), g3 = S("g", {}, g);
  var x0 = 250, sc = 0.62;
  /* region models row */
  TX(g1, 60, 162, "Region models", { "font-size": 16, fill: C.ink });
  TX(g1, 60, 184, "ViLBERT, UNITER, OSCAR", { "font-size": 12, fill: C.dim });
  var wR = 75 * sc, wG = 810 * sc, wI = 15 * sc;
  S("rect", { x: x0, y: 140, width: wR, height: 46, fill: C.blue, "fill-opacity": 0.85 }, g1);
  S("rect", { x: x0 + wR, y: 140, width: wG, height: 46, fill: C.red, "fill-opacity": 0.75 }, g1);
  S("rect", { x: x0 + wR + wG + 6, y: 140, width: wI, height: 46, fill: C.violet, "fill-opacity": 0.9 }, g1);
  TX(g1, x0 + wR + 10, 132, "R101 ~75 ms", { "font-size": 13, fill: C.blue });
  TX(g1, x0 + wR + wG / 2 - 130, 132, "RPN + RoI align + NMS ~810 ms", { "font-size": 13, fill: C.red });
  TX(g1, x0 + wR + wG + 20, 132, "interaction", { "font-size": 13, fill: C.violet });
  TX(g1, x0 + wR + wG + wI + 16, 170, "~900 ms", { "font-size": 17, fill: C.ink, "font-weight": 700 });
  /* ViLT row */
  TX(g2, 60, 302, "ViLT", { "font-size": 16, fill: C.ink });
  TX(g2, 60, 324, "patch projection", { "font-size": 12, fill: C.dim });
  S("rect", { x: x0, y: 280, width: 4, height: 46, fill: C.teal }, g2);
  S("rect", { x: x0 + 10, y: 280, width: wI, height: 46, fill: C.violet, "fill-opacity": 0.9 }, g2);
  TX(g2, x0 - 8, 272, "linear ~0.4 ms", { "text-anchor": "end", "font-size": 13, fill: C.teal });
  TX(g2, x0 + wI + 34, 304, "interaction ~15 ms", { "font-size": 13, fill: C.violet });
  TX(g2, x0 + wI + 170, 304, "=> ~15 ms total", { "font-size": 16, fill: C.teal, "font-weight": 700 });
  /* takeaway */
  TX(g3, 60, 420, "94% of the latency sits in the visual embedder - and it upper-bounds what the model can express.", { "font-size": 17, fill: C.ink });
  TX(g3, 60, 448, "Per-class NMS over 1,600 object classes alone costs more than 500 ms.", { "font-size": 14, fill: C.dim });
  return {
    update: function (t) { fade([g1, g2, g3], clamp(t * 1.7, 0, 1)); }
  };
});

step("Four families of VLP models; only ViLT makes the embedder cheaper than the interaction",
     "Rectangle heights are relative compute: VE visual embedder, TE textual embedder, MI modality interaction",
     function (g) {
  var panels = [
    { cx: 130, te: 34, ve: 150, mi: 26, lab: "(a) VE > TE > MI", tag: "ViLBERT, UNITER...", vi: null },
    { cx: 370, te: 110, ve: 120, mi: 26, lab: "(b) VE = TE > MI", tag: "Pixel-BERT (grid)", vi: null },
    { cx: 610, te: 30, ve: 135, mi: 62, lab: "(c) VE > MI > TE", tag: "", vi: null },
    { cx: 850, te: 34, ve: 38, mi: 155, lab: "(d) MI > VE = TE", tag: "ViLT - ours", vi: true }
  ];
  var groups = [], i, p, base = 400;
  for (i = 0; i < panels.length; i++) {
    p = panels[i];
    var gg = S("g", {}, g); groups.push(gg);
    S("rect", { x: p.cx - 88, y: 118, width: 176, height: 300, fill: "none", stroke: p.vi ? C.teal : C.line, "stroke-width": p.vi ? 2 : 1, rx: 8 }, gg);
    S("rect", { x: p.cx - 62, y: base - p.te, width: 52, height: p.te, fill: C.blue, "fill-opacity": 0.55, rx: 4 }, gg);
    S("rect", { x: p.cx + 10, y: base - p.ve, width: 52, height: p.ve, fill: C.violet, "fill-opacity": 0.5, rx: 4 }, gg);
    S("rect", { x: p.cx - 70, y: base - p.ve - p.mi - 14, width: 140, height: p.mi, fill: C.orange, "fill-opacity": 0.55, rx: 4 }, gg);
    TX(gg, p.cx - 36, base - p.te - 10, "TE", { "text-anchor": "middle", "font-size": 13, fill: C.blue });
    TX(gg, p.cx + 36, base - p.ve - 10, "VE", { "text-anchor": "middle", "font-size": 13, fill: C.violet });
    TX(gg, p.cx, base - p.ve - p.mi / 2 - 8, "MI", { "text-anchor": "middle", "font-size": 14, fill: C.orange, "font-weight": 700 });
    TX(gg, p.cx, base + 30, "Text", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
    TX(gg, p.cx + 36 + 36, base + 30, "Image", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
    TX(gg, p.cx, 452, p.lab, { "text-anchor": "middle", "font-size": 14, fill: C.sub });
    if (p.vi) TX(gg, p.cx, 476, p.tag, { "text-anchor": "middle", "font-size": 14, fill: C.teal, "font-weight": 700 });
    else if (p.tag) TX(gg, p.cx, 476, p.tag, { "text-anchor": "middle", "font-size": 12, fill: C.dim });
  }
  return {
    update: function (t) { fade(groups, clamp(t * 1.7, 0, 1)); }
  };
});/* ViLT scenes 3-4 */
step("Delete the CNN: patches through ONE linear layer join the words in one transformer",
     "2.4M parameters replace 25M-60M backbone + region ops; initialized from ViT-B/32, not BERT",
     function (g) {
  var gImg = S("g", {}, g), gTxt = S("g", {}, g), gJoin = S("g", {}, g), gOut = S("g", {}, g);
  var i, j;
  /* image -> patch grid */
  TX(gImg, 60, 140, "Image  ->  32x32 patches", { "font-size": 15, fill: C.ink });
  for (i = 0; i < 5; i++) for (j = 0; j < 4; j++)
    S("rect", { x: 60 + i * 30, y: 158 + j * 30, width: 27, height: 27, fill: C.violet, "fill-opacity": 0.25 + 0.12 * ((i + j) % 3), stroke: C.line, "stroke-width": 0.8 }, gImg);
  arrow(gImg, 225, 215, 285, 215, C.teal);
  S("rect", { x: 290, y: 185, width: 130, height: 60, fill: C.teal, "fill-opacity": 0.15, stroke: C.teal, rx: 6 }, gImg);
  TX(gImg, 355, 210, "ONE linear", { "text-anchor": "middle", "font-size": 14, fill: C.teal, "font-weight": 700 });
  TX(gImg, 355, 230, "layer, 2.4M", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
  TX(gImg, 60, 300, "no CNN, no regions, no detection pre-training", { "font-size": 13, fill: C.dim });
  /* text */
  TX(gTxt, 60, 360, "Text  ->  wordpieces", { "font-size": 15, fill: C.ink });
  var words = ["a", "room", "with", "rug", "."];
  for (i = 0; i < words.length; i++) {
    S("rect", { x: 60 + i * 56, y: 375, width: 50, height: 30, fill: C.blue, "fill-opacity": 0.3, stroke: C.line, rx: 4 }, gTxt);
    TX(gTxt, 85 + i * 56, 395, words[i], { "text-anchor": "middle", "font-size": 13, fill: C.ink });
  }
  TX(gTxt, 60, 435, "bert-base-uncased tokenizer; embedding trained from scratch", { "font-size": 13, fill: C.dim });
  /* join */
  arrow(gImg, 425, 215, 520, 250, C.teal);
  arrow(gTxt, 350, 390, 520, 300, C.blue);
  TX(gJoin, 520, 200, "z0 = [t + t_type ; v + v_type]", { "font-size": 15, fill: C.ink });
  for (i = 0; i < 4; i++) S("rect", { x: 520 + i * 26, y: 220, width: 22, height: 26, fill: C.blue, "fill-opacity": 0.5, rx: 3 }, gJoin);
  for (i = 0; i < 7; i++) S("rect", { x: 628 + i * 26, y: 220, width: 22, height: 26, fill: C.violet, "fill-opacity": 0.5, rx: 3 }, gJoin);
  TX(gJoin, 546, 268, "text", { "text-anchor": "middle", "font-size": 12, fill: C.blue });
  TX(gJoin, 719, 268, "image patches", { "text-anchor": "middle", "font-size": 12, fill: C.violet });
  arrow(gJoin, 700, 233, 760, 233, C.orange);
  S("rect", { x: 765, y: 160, width: 140, height: 150, fill: C.orange, "fill-opacity": 0.12, stroke: C.orange, rx: 8 }, gJoin);
  TX(gJoin, 835, 200, "12-layer", { "text-anchor": "middle", "font-size": 15, fill: C.orange, "font-weight": 700 });
  TX(gJoin, 835, 222, "pre-norm", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
  TX(gJoin, 835, 242, "transformer", { "text-anchor": "middle", "font-size": 13, fill: C.sub });
  TX(gJoin, 835, 268, "ViT-B/32", { "text-anchor": "middle", "font-size": 14, fill: C.teal, "font-weight": 700 });
  TX(gJoin, 835, 288, "init", { "text-anchor": "middle", "font-size": 12, fill: C.dim });
  /* output */
  TX(gOut, 520, 360, "each word attends to every patch: grounding happens here", { "font-size": 14, fill: C.sub });
  TX(gOut, 520, 392, "p = tanh(z_cls^D W_pool)  scores the pair (ITM head)", { "font-size": 15, fill: C.ink });
  TX(gOut, 520, 424, "BERT-weight init did NOT work; ViT init does", { "font-size": 13, fill: C.dim });
  return {
    update: function (t) { fade([gImg, gTxt, gJoin, gOut], clamp(t * 1.5, 0, 1)); }
  };
});

step("Three objectives: match pairs, align words to patches, mask whole words",
     "WPA = optimal-transport plan (IPOT) x 0.1 added to the ITM loss; masking removes leftover subword hints",
     function (g) {
  var gI = S("g", {}, g), gW = S("g", {}, g), gM = S("g", {}, g);
  var i, j;
  /* ITM */
  TX(gI, 60, 140, "ITM", { "font-size": 16, fill: C.orange, "font-weight": 700 });
  S("rect", { x: 60, y: 158, width: 90, height: 64, fill: C.violet, "fill-opacity": 0.35, stroke: C.line, rx: 4 }, gI);
  TX(gI, 105, 195, "img A", { "text-anchor": "middle", "font-size": 12, fill: C.ink });
  S("rect", { x: 170, y: 158, width: 90, height: 64, fill: C.red, "fill-opacity": 0.3, stroke: C.line, rx: 4 }, gI);
  TX(gI, 215, 195, "img B?", { "text-anchor": "middle", "font-size": 12, fill: C.ink });
  TX(gI, 60, 250, "swap image w.p. 0.5", { "font-size": 13, fill: C.sub });
  TX(gI, 60, 272, "linear head on p -> match / not", { "font-size": 13, fill: C.sub });
  TX(gI, 60, 294, "negative log-likelihood loss", { "font-size": 13, fill: C.dim });
  /* WPA */
  TX(gW, 390, 140, "WPA (words -> patches)", { "font-size": 16, fill: C.teal, "font-weight": 700 });
  var wds = ["rug", "chair", "plant"];
  for (i = 0; i < wds.length; i++) {
    S("rect", { x: 390 + i * 70, y: 158, width: 60, height: 28, fill: C.blue, "fill-opacity": 0.4, rx: 4 }, gW);
    TX(gW, 420 + i * 70, 177, wds[i], { "text-anchor": "middle", "font-size": 13, fill: C.ink });
  }
  for (i = 0; i < 6; i++) for (j = 0; j < 3; j++)
    S("rect", { x: 396 + i * 34, y: 246 + j * 34, width: 30, height: 30, fill: C.violet, "fill-opacity": 0.2 + 0.15 * ((i * 2 + j) % 3), stroke: C.line, "stroke-width": 0.7 }, gW);
  S("line", { x1: 420, y1: 186, x2: 445, y2: 262, stroke: C.teal, "stroke-width": 2 }, gW);
  S("line", { x1: 490, y1: 186, x2: 513, y2: 262, stroke: C.teal, "stroke-width": 2 }, gW);
  S("line", { x1: 560, y1: 186, x2: 547, y2: 296, stroke: C.teal, "stroke-width": 2 }, gW);
  S("line", { x1: 560, y1: 186, x2: 581, y2: 262, stroke: C.teal, "stroke-width": 1, "stroke-dasharray": "3 3" }, gW);
  TX(gW, 390, 380, "IPOT transport plan (beta 0.5, 50 iters)", { "font-size": 13, fill: C.sub });
  TX(gW, 390, 402, "0.1 x Wasserstein distance added to ITM loss", { "font-size": 13, fill: C.sub });
  /* MLM */
  TX(gM, 648, 140, "Whole-word MLM", { "font-size": 16, fill: C.blue, "font-weight": 700 });
  var toks = ["gi", "##raf", "##fe"];
  for (i = 0; i < toks.length; i++) {
    S("rect", { x: 648 + i * 66, y: 158, width: 60, height: 28, fill: C.slate, rx: 4 }, gM);
    TX(gM, 678 + i * 66, 177, "[M]", { "text-anchor": "middle", "font-size": 13, fill: C.ink, "font-weight": 700 });
  }
  TX(gM, 648, 216, '"giraffe" = 3 wordpieces, masked TOGETHER', { "font-size": 13, fill: C.sub });
  TX(gM, 648, 244, "mask probability 0.15", { "font-size": 13, fill: C.sub });
  TX(gM, 648, 272, "leftover subwords would leak the answer;", { "font-size": 13, fill: C.dim });
  TX(gM, 648, 292, "the image must help recover the whole word", { "font-size": 13, fill: C.dim });
  TX(gM, 648, 330, "+0.87 NLVR2 dev vs subword masking", { "font-size": 14, fill: C.teal, "font-weight": 700 });
  return {
    update: function (t) { fade([gI, gW, gM], clamp(t * 1.7, 0, 1)); }
  };
});/* ViLT scenes 5-6 */
step("Ablations: longer training, whole words and augmentation help; MPP hurts",
     "NLVR2 dev accuracy across Table 5 rows; masked patch prediction costs 1.65 points and was dropped",
     function (g) {
  var gB = S("g", {}, g), gT = S("g", {}, g);
  var bars = [
    { lab: "25K", v: 70.83, col: C.slate },
    { lab: "50K", v: 71.93, col: C.slate },
    { lab: "100K", v: 73.54, col: C.slate },
    { lab: "+ww mask", v: 74.41, col: C.teal },
    { lab: "+MPP", v: 72.76, col: C.red },
    { lab: "+RandAug", v: 74.91, col: C.blue },
    { lab: "200K full", v: 75.70, col: C.teal }
  ];
  var x = 70, w = 92, gap = 26, base = 400, i, b;
  for (i = 0; i < bars.length; i++) {
    b = bars[i];
    var h = (b.v - 65) * 17;
    S("rect", { x: x, y: base - h, width: w, height: h, fill: b.col, "fill-opacity": 0.75, rx: 4 }, gB);
    TX(gB, x + w / 2, base - h - 10, b.v.toFixed(2), { "text-anchor": "middle", "font-size": 13, fill: C.ink });
    TX(gB, x + w / 2, base + 24, b.lab, { "text-anchor": "middle", "font-size": 12, fill: C.sub });
    x += w + gap;
  }
  S("line", { x1: 55, y1: base, x2: 905, y2: base, stroke: C.line, "stroke-width": 1.5 }, gB);
  TX(gT, 60, 140, "NLVR2 dev accuracy, Table 5 (ViLT-B/32, 32x32):", { "font-size": 15, fill: C.ink });
  TX(gT, 60, 168, "Rows 1-3: more steps keep helping. Whole-word masking: +0.87. MPP drops to 72.76 - the opposite of masked region modeling.", { "font-size": 14, fill: C.dim });
  return {
    update: function (t) { fade([gB, gT], clamp(t * 1.7, 0, 1)); }
  };
});

step("Headline: ~60x cheaper visual embedding at competitive accuracy",
     "Table 6 + Table 2: 55.9 vs 949.9 GFLOPs per image, ~15 ms vs ~900 ms, NLVR2 test-P 76.13 vs 75.80",
     function (g) {
  var gB = S("g", {}, g), gS = S("g", {}, g), gH = S("g", {}, g);
  var x0 = 250, sc = 0.56, i;
  /* GFLOPs bars */
  TX(gB, 60, 170, "UNITER-Base", { "font-size": 16, fill: C.ink });
  TX(gB, 60, 192, "154.7M params", { "font-size": 12, fill: C.dim });
  S("rect", { x: x0, y: 142, width: 949.9 * sc, height: 44, fill: C.red, "fill-opacity": 0.7, rx: 4 }, gB);
  TX(gB, x0 + 949.9 * sc / 2, 170, "949.9 GFLOPs  ~900 ms", { "text-anchor": "middle", "font-size": 15, fill: C.ink, "font-weight": 700 });
  TX(gB, 60, 260, "ViLT-B/32", { "font-size": 16, fill: C.teal });
  TX(gB, 60, 282, "87.4M params", { "font-size": 12, fill: C.dim });
  S("rect", { x: x0, y: 232, width: Math.max(55.9 * sc, 10), height: 44, fill: C.teal, "fill-opacity": 0.8, rx: 4 }, gB);
  TX(gB, x0 + 55.9 * sc + 16, 260, "55.9 GFLOPs  ~15 ms", { "font-size": 15, fill: C.teal, "font-weight": 700 });
  /* scores */
  TX(gS, 60, 350, "Accuracy is kept: NLVR2 test-P  76.13 (ViLT+a+)  vs  75.80 (UNITER-Base)", { "font-size": 16, fill: C.ink });
  TX(gS, 60, 380, "Flickr30K TR R@1  83.5 vs  75.7 for Pixel-BERT-R50, the second-fastest model", { "font-size": 15, fill: C.sub });
  TX(gS, 60, 410, "Honest gap: VQAv2 71.26 vs 75.95 for VinVL - fine-grained objects still favor regions", { "font-size": 14, fill: C.dim });
  TX(gH, 60, 460, "The convolution-free recipe every efficient VLP model builds on.", { "font-size": 17, fill: C.teal, "font-weight": 700 });
  return {
    update: function (t) { fade([gB, gS, gH], clamp(t * 1.7, 0, 1)); }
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
    TX(svg, 40, 54, "ViLT: Vision-and-Language Transformer Without Convolution or Region Supervision", { "font-size": 19, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Kim, Son & Kim - ICML 2021: 32x32 patches through one linear layer into a single transformer with text", { "font-size": 16, fill: C.sub });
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
