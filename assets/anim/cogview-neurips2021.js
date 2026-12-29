/* PaperAward animation — CogView: text to image with one 4B GPT.
   id: cogview-neurips2021 · vanilla JS + inline SVG, no libraries. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function hbar(parent, x, y, w, h, color) { return S("rect", { x: x, y: y, width: w, height: h, rx: 3, fill: color }, parent); }
  function arrow(parent, x1, y1, x2, y2) { var gA = S("g", {}, parent); var dir = y2 >= y1 ? 1 : -1; S("line", { x1: x1, y1: y1, x2: x2, y2: y2 - 6 * dir, stroke: C.sub, "stroke-width": 2 }, gA); S("path", { d: "M " + (x1 - 4) + " " + (y2 - 7 * dir) + " L " + x2 + " " + y2 + " L " + (x2 + 4) + " " + (y2 - 7 * dir) + " Z", fill: C.sub }, gA); return gA; }


step("Two stages: an image tokenizer, then one big GPT", "Stage 1 turns images into discrete tokens; stage 2 predicts text and image tokens in one stream (Sec. 3).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(S("rect", { x: 40, y: 110, width: 430, height: 210, rx: 12, fill: "#131b24", stroke: C.line }, g), 0);
  F(TX(g, 60, 142, "STAGE 1 · IMAGE TOKENIZER", { "font-size": 13, "font-weight": 700, fill: C.teal, "letter-spacing": 1 }), 0.05);
  F(TX(g, 60, 176, "VQ-VAE-style discrete autoencoder", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.1);
  var rows1 = [
    ["codebook", "8192 entries, each a 256-d vector"],
    ["encoder", "4-layer CNN, 512 hidden units"],
    ["resolution", "256 x 256 px becomes 32 x 32 tokens"]
  ];
  for (var i = 0; i < 3; i++) {
    F(TX(g, 60, 210 + i * 28, rows1[i][0], { "font-size": 13, "font-weight": 700, fill: C.sub }), 0.15 + i * 0.07);
    F(TX(g, 170, 210 + i * 28, rows1[i][1], { "font-size": 13, fill: C.sub }), 0.17 + i * 0.07);
  }
  F(arrow(g, 480, 215, 520, 215), 0.3);
  F(S("rect", { x: 530, y: 110, width: 390, height: 210, rx: 12, fill: "#131b24", stroke: C.teal }, g), 0.35);
  F(TX(g, 550, 142, "STAGE 2 · GPT LANGUAGE MODEL", { "font-size": 13, "font-weight": 700, fill: C.teal, "letter-spacing": 1 }), 0.4);
  F(TX(g, 550, 176, "4B parameters, 48 layers, 40 heads", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.45);
  var rows2 = [
    ["hidden size", "2560, sequences clipped to 1088"],
    ["objective", "left-to-right over text + image tokens"],
    ["loss weights", "text and image equally weighted"]
  ];
  for (var j = 0; j < 3; j++) {
    F(TX(g, 550, 210 + j * 28, rows2[j][0], { "font-size": 13, "font-weight": 700, fill: C.sub }), 0.5 + j * 0.07);
    F(TX(g, 700, 210 + j * 28, rows2[j][1], { "font-size": 13, fill: C.sub }), 0.52 + j * 0.07);
  }
  F(S("rect", { x: 40, y: 345, width: 880, height: 70, rx: 10, fill: "#131b24", stroke: C.line }, g), 0.7);
  F(TX(g, 60, 373, "Training data: about 30M Chinese text-image pairs, 2.5 TB", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.75);
  F(TX(g, 60, 397, "about half the text is English: Conceptual Captions and machine translations (Sec. 3.1)", { "font-size": 12.5, fill: C.sub }), 0.78);
  F(TX(g, 40, 442, "Why both stages: a GPT can only model symbols, so images must first become predictable tokens.", { "font-size": 13, fill: C.dim }), 0.85);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});

step("Stage 1: every image becomes 32 x 32 codes from a codebook", "All four codebook update strategies converge similarly; moving average is used for pretraining (Fig. 2).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(S("rect", { x: 40, y: 120, width: 130, height: 130, rx: 8, fill: "#182029", stroke: C.line }, g), 0);
  var blobs = [[70, 155, 26], [110, 175, 20], [95, 140, 14], [135, 160, 12]];
  for (var b = 0; b < blobs.length; b++) {
    F(S("circle", { cx: blobs[b][0], cy: blobs[b][1], r: blobs[b][2], fill: C.dim, opacity: 0.5 }, g), 0.02 + b * 0.02);
  }
  F(TX(g, 105, 272, "256 x 256 image", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), 0.08);
  F(arrow(g, 182, 185, 222, 185), 0.12);
  F(S("rect", { x: 228, y: 145, width: 150, height: 80, rx: 12, fill: "#131b24", stroke: C.line }, g), 0.16);
  F(TX(g, 303, 175, "encoder", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.2);
  F(TX(g, 303, 197, "4-layer CNN, stride 2", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), 0.22);
  F(TX(g, 303, 215, "final 1 x 1 conv to 256", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), 0.24);
  F(arrow(g, 390, 185, 430, 185), 0.28);
  F(S("rect", { x: 436, y: 120, width: 190, height: 130, rx: 10, fill: "#131b24", stroke: C.teal }, g), 0.32);
  F(TX(g, 531, 148, "codebook lookup", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }), 0.36);
  for (var c = 0; c < 8; c++) for (var r = 0; r < 4; r++) {
    var pick = (c * 5 + r * 3) % 8192;
    F(S("rect", { x: 452 + c * 20, y: 165 + r * 18, width: 14, height: 12, rx: 2, fill: C.teal, opacity: 0.3 + ((c + r) % 4) * 0.18 }, g), 0.4 + (c * 4 + r) * 0.006);
  }
  F(TX(g, 531, 246, "8192 codes x 256 dims", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), 0.55);
  F(arrow(g, 638, 185, 678, 185), 0.58);
  F(S("rect", { x: 684, y: 145, width: 150, height: 80, rx: 12, fill: "#131b24", stroke: C.line }, g), 0.62);
  F(TX(g, 759, 175, "decoder", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.66);
  F(TX(g, 759, 197, "mirrors the encoder", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), 0.68);
  F(TX(g, 759, 215, "deconvolution layers", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), 0.7);
  F(arrow(g, 846, 185, 880, 185), 0.72);
  F(S("rect", { x: 884, y: 155, width: 40, height: 60, rx: 4, fill: "#182029", stroke: C.line }, g), 0.75);
  F(TX(g, 904, 236, "recon", { "font-size": 11, fill: C.dim, "text-anchor": "middle" }), 0.78);
  F(TX(g, 40, 300, "Each patch is snapped to its nearest code, so an image is now a grid of 1024 symbols.", { "font-size": 13.5, fill: C.sub }), 0.8);
  F(TX(g, 40, 324, "Straight-through, Gumbel sampling, moving average, fixed codebook: all converge to a similar loss (Fig. 2).", { "font-size": 13, fill: C.sub }), 0.84);
  F(TX(g, 40, 348, "Moving-average updates are used for pretraining; the tokenizer is never touched by stage-2 training.", { "font-size": 13, fill: C.dim }), 0.88);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});

step("Stage 2: one sequence holds caption and image tokens", "Separators [ROI1] [BASE] [BOI1] [EOI1] mark the boundaries; the GPT predicts left to right (Sec. 3.2).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 40, 128, "ONE SEQUENCE, LENGTH 1088", { "font-size": 13, "font-weight": 700, fill: C.dim, "letter-spacing": 1 }), 0);
  var toks = [
    ["A", "blue"], ["cat", "blue"], ["runs", "blue"], ["grass", "blue"], ["...", "blue"],
    ["[ROI1]", "orange"], ["[BASE]", "orange"], ["[BOI1]", "teal"],
    ["7", "teal"], ["3F", "teal"], ["A0", "teal"], ["C2", "teal"], ["91", "teal"], ["...", "teal"],
    ["[EOI1]", "orange"]
  ];
  var x = 40;
  for (var i = 0; i < toks.length; i++) {
    var w = toks[i][0].length * 9 + 18;
    var col = toks[i][1] === "blue" ? C.blue : (toks[i][1] === "orange" ? C.orange : C.teal);
    F(S("rect", { x: x, y: 145, width: w, height: 34, rx: 6, fill: "#131b24", stroke: col }, g), 0.05 + i * 0.05);
    F(TX(g, x + w / 2, 167, toks[i][0], { "font-size": 13, "font-weight": 700, fill: col, "text-anchor": "middle" }), 0.07 + i * 0.05);
    x += w + 6;
  }
  F(TX(g, 40, 208, "caption tokens", { "font-size": 12, fill: C.blue }), 0.85);
  F(TX(g, 170, 208, "separators", { "font-size": 12, fill: C.orange }), 0.86);
  F(TX(g, 280, 208, "32 x 32 image tokens (flattened)", { "font-size": 12, fill: C.teal }), 0.87);
  F(arrow(g, 480, 250, 480, 274), 0.9);
  F(S("rect", { x: 40, y: 280, width: 430, height: 130, rx: 12, fill: "#131b24", stroke: C.line }, g), 0.3);
  F(TX(g, 60, 310, "Training signal", { "font-size": 14, "font-weight": 700, fill: C.ink }), 0.35);
  F(TX(g, 60, 336, "predict the next token, text and image alike", { "font-size": 13, fill: C.sub }), 0.4);
  F(TX(g, 60, 360, "loss = text NLL + image NLL, weights equal", { "font-size": 13, fill: C.sub }), 0.45);
  F(TX(g, 60, 384, "zero weight on text -> model fails to link both", { "font-size": 13, fill: C.red }), 0.5);
  F(S("rect", { x: 490, y: 280, width: 430, height: 130, rx: 12, fill: "#131b24", stroke: C.line }, g), 0.55);
  F(TX(g, 510, 310, "Scale of the run", { "font-size": 14, "font-weight": 700, fill: C.ink }), 0.6);
  var facts = [
    "batch 6144 sequences = 6.7M tokens per batch",
    "144,000 steps on 512 V100 32GB GPUs",
    "Adam, max lr 3e-4, warmup 2%, cosine decay"
  ];
  for (var m = 0; m < 3; m++) {
    F(TX(g, 510, 336 + m * 24, facts[m], { "font-size": 12.5, fill: C.sub }), 0.65 + m * 0.05);
  }
  F(TX(g, 40, 442, "Sampling reuses the same model: feed the caption, then decode image tokens one by one.", { "font-size": 13, fill: C.dim }), 0.9);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});

step("FP16 breaks 4B transformers: two small fixes save the run", "Plain pre-LN hits NaN loss within 1,000 iterations; PB-relax plus Sandwich-LN keep training stable (Sec. 3.3).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  function curve(parent, pts, color, d) {
    var s = "";
    for (var i = 0; i < pts.length; i++) s += pts[i][0] + "," + pts[i][1] + " ";
    return F(S("polyline", { points: s, fill: "none", stroke: color, "stroke-width": 2.5, "stroke-linejoin": "round" }, parent), d);
  }
  F(S("rect", { x: 40, y: 110, width: 430, height: 180, rx: 10, fill: "#131b24", stroke: C.line }, g), 0);
  F(TX(g, 60, 138, "ordinary pre-LN, FP16", { "font-size": 13, "font-weight": 700, fill: C.red }), 0.05);
  var bad = [];
  for (var i = 0; i <= 40; i++) {
    var x = 70 + i * 9;
    var y = 200 - 40 * Math.exp(-i * 0.15) * (1 - i / 44);
    if (i >= 30) y = 270;
    bad.push([x, Math.min(y, 268)]);
  }
  curve(g, bad, C.red, 0.1);
  F(S("line", { x1: 340, y1: 150, x2: 340, y2: 268, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 5", opacity: 0.7 }, g), 0.3);
  F(TX(g, 350, 250, "NaN loss", { "font-size": 12, "font-weight": 700, fill: C.red }), 0.35);
  F(TX(g, 60, 282, "softmax over large scores overflows in half precision", { "font-size": 12, fill: C.dim }), 0.4);
  F(S("rect", { x: 490, y: 110, width: 430, height: 180, rx: 10, fill: "#131b24", stroke: C.line }, g), 0.45);
  F(TX(g, 510, 138, "PB-relax + Sandwich-LN, FP16", { "font-size": 13, "font-weight": 700, fill: C.teal }), 0.5);
  var good = [];
  for (var j = 0; j <= 40; j++) {
    var x2 = 520 + j * 9;
    var y2 = 200 - 40 * Math.exp(-j * 0.12);
    good.push([x2, y2]);
  }
  curve(g, good, C.teal, 0.55);
  F(TX(g, 510, 282, "only the pair together keeps training going (Fig. 4b toy run)", { "font-size": 12, fill: C.dim }), 0.65);
  F(S("rect", { x: 40, y: 310, width: 430, height: 100, rx: 10, fill: "#131b24", stroke: C.line }, g), 0.7);
  F(TX(g, 60, 338, "Fix 1 · PB-relax", { "font-size": 14, "font-weight": 700, fill: C.ink }), 0.75);
  F(TX(g, 60, 362, "scale Q by alpha = 32 inside softmax, subtract the score", { "font-size": 12.5, fill: C.sub }), 0.78);
  F(TX(g, 60, 384, "max, then multiply the softmax output by alpha (Eq. 4)", { "font-size": 12.5, fill: C.sub }), 0.8);
  F(S("rect", { x: 490, y: 310, width: 430, height: 100, rx: 10, fill: "#131b24", stroke: C.line }, g), 0.82);
  F(TX(g, 510, 338, "Fix 2 · Sandwich-LN", { "font-size": 14, "font-weight": 700, fill: C.ink }), 0.85);
  F(TX(g, 510, 362, "extra LayerNorm at the end of every residual branch", { "font-size": 12.5, fill: C.sub }), 0.88);
  F(TX(g, 510, 384, "sqrt(2560) is about 50; convergence barely changes (500M)", { "font-size": 12.5, fill: C.sub }), 0.9);
  F(TX(g, 40, 442, "Same tricks stabilized 8.3B CogView-large and the 10B GLM model.", { "font-size": 13, fill: C.dim }), 0.93);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});

step("On blurred COCO, CogView beats DALL-E and the GANs", "FID-1 19.4 vs 28.0 (DALL-E) and 39.0 (DM-GAN); CapLoss 2.43 is the best of all (Table 1).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  function bar(x, y, w, color, d) { return F(hbar(g, x, y, w, 20, color), d); }
  function val(x, y, s, color, d) { return F(TX(g, x, y, s, { "font-size": 12.5, "font-weight": 700, fill: color }), d); }
  F(TX(g, 40, 122, "FID-1 on blurred MS COCO (lower is better)", { "font-size": 14, "font-weight": 700, fill: C.ink }), 0);
  var rows = [
    ["DF-GAN", 33.8, C.dim],
    ["DALL-E", 28.0, C.dim],
    ["DM-GAN", 39.0, C.dim],
    ["CogView", 19.4, C.teal]
  ];
  for (var i = 0; i < 4; i++) {
    var y = 145 + i * 32;
    F(TX(g, 40, y + 15, rows[i][0], { "font-size": 13, fill: rows[i][2] }), 0.05 + i * 0.06);
    bar(150, y, rows[i][1] * 6, rows[i][2], 0.08 + i * 0.06);
    val(150 + rows[i][1] * 6 + 8, y + 15, String(rows[i][1].toFixed(1)), rows[i][2], 0.12 + i * 0.06);
  }
  F(TX(g, 40, 290, "FID-2 (Gaussian blur, radius 2)", { "font-size": 14, "font-weight": 700, fill: C.ink }), 0.35);
  var rows2 = [
    ["DF-GAN", 55.9, C.dim],
    ["DALL-E", 45.5, C.dim],
    ["CogView", 13.9, C.teal]
  ];
  for (var j = 0; j < 3; j++) {
    var y2 = 313 + j * 32;
    F(TX(g, 40, y2 + 15, rows2[j][0], { "font-size": 13, fill: rows2[j][2] }), 0.4 + j * 0.06);
    bar(150, y2, rows2[j][1] * 6, rows2[j][2], 0.43 + j * 0.06);
    val(150 + rows2[j][1] * 6 + 8, y2 + 15, String(rows2[j][1].toFixed(1)), rows2[j][2], 0.47 + j * 0.06);
  }
  var tiles = [["FID-2", "13.9 best"], ["FID-4", "19.4 best"], ["CapLoss", "2.43 best"]];
  for (var m = 0; m < 3; m++) {
    var tx = 560 + m * 130;
    F(S("rect", { x: tx, y: 145, width: 118, height: 74, rx: 10, fill: "#131b24", stroke: C.teal }, g), 0.55 + m * 0.06);
    F(TX(g, tx + 59, 170, tiles[m][0], { "font-size": 12, fill: C.dim, "text-anchor": "middle" }), 0.57 + m * 0.06);
    F(TX(g, tx + 59, 200, tiles[m][1], { "font-size": 15, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }), 0.59 + m * 0.06);
  }
  F(TX(g, 560, 260, "DALL-E sampled 512 candidates per prompt (via CLIP);", { "font-size": 12, fill: C.sub }), 0.7);
  F(TX(g, 560, 280, "CogView kept 60 (via CapLoss) and still won.", { "font-size": 12, fill: C.sub }), 0.72);
  F(TX(g, 560, 312, "Blurred-COCO protocol: 30,000-caption subset;", { "font-size": 12, fill: C.dim }), 0.75);
  F(TX(g, 560, 332, "GAN and DALL-E numbers from their own papers.", { "font-size": 12, fill: C.dim }), 0.77);
  F(TX(g, 40, 442, "Caption quality: CapLoss 2.43 vs 2.87 (DM-GAN), 3.01 (AttnGAN), 3.09 (DF-GAN).", { "font-size": 12.5, fill: C.dim }), 0.85);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});

step("Headline: people rate CogView near the real image", "2,950 comparison groups vs AttnGAN, DM-GAN, DF-GAN and the recovered ground truth (Fig. 10).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 480, 128, "Human evaluation · 2,950 groups, blurred-COCO prompts", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }), 0);
  F(S("rect", { x: 100, y: 160, width: 360, height: 160, rx: 12, fill: "#131b24", stroke: C.teal }, g), 0.08);
  F(TX(g, 280, 228, "37.02%", { "font-size": 42, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }), 0.12);
  F(TX(g, 280, 262, "probability a CogView image is rated best", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.16);
  F(TX(g, 280, 282, "of the group - ahead of every GAN baseline", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.18);
  F(hbar(g, 130, 296, 185, 12, C.teal), 0.2);
  F(S("rect", { x: 500, y: 160, width: 360, height: 160, rx: 12, fill: "#131b24", stroke: C.line }, g), 0.24);
  F(TX(g, 680, 228, "59.53%", { "font-size": 42, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }), 0.28);
  F(TX(g, 680, 262, "probability the recovered ground truth", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.32);
  F(TX(g, 680, 282, "(real image blurred by the tokenizer) wins", { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.34);
  F(hbar(g, 530, 296, 298, 12, C.blue), 0.36);
  F(TX(g, 480, 356, "CogView closes the gap to its own reconstructed target; the paper calls 37.02% competitive", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), 0.45);
  F(TX(g, 480, 378, "with 59.53% ground truth. Super-resolution samples even beat the recovered target on clarity.", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), 0.48);
  F(S("rect", { x: 100, y: 400, width: 760, height: 46, rx: 10, fill: "#131b24", stroke: C.line }, g), 0.6);
  F(TX(g, 480, 429, "One 4B GPT over 8192 image codes: billion-scale Chinese text-to-image, no diffusion, no GAN.", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.65);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  TX(svg, 40, 54, "CogView: text to image with one 4B GPT", { "font-size": 26, "font-weight": 800, fill: C.ink });
  TX(svg, 40, 84, "Tsinghua / Alibaba DAMO / BAAI (NeurIPS 2021, arXiv 2105.13290) · billion-scale Chinese text-to-image", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { st: st, g: grp, api: st.build(grp) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px}" +
      ".pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}" +
      ".pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;line-height:1.35";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(window.location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; };
    playB.onclick = function () { playing = !playing; last = null; };
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      if (style.parentNode) style.parentNode.removeChild(style);
    };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();
