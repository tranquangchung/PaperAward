(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
var C = {bg:"#0e1217", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d", teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0", purple:"#c084fc", pink:"#f9a8d4", panel:"#141b23"};

function S(tag, attrs, parent) {
  var e = document.createElementNS(NS, tag);
  for (var k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function TX(parent, x, y, str, opts) {
  opts = opts || {};
  var e = S("text", {x: x, y: y, fill: opts.fill || C.ink, "font-size": opts.fs || 15,
    "font-weight": opts.w || 400, "text-anchor": opts.anchor || "start",
    "font-family": "ui-monospace, Menlo, Consolas, monospace"}, parent);
  e.textContent = str;
  return e;
}
function clamp(t) { return t < 0 ? 0 : (t > 1 ? 1 : t); }
function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }
function fade(els, t) {
  for (var i = 0; i < els.length; i++) els[i].setAttribute("opacity", typeof t === "number" ? t : 1);
}
function panel(g, x, y, w, h, label, color) {
  var p = S("g", {}, g);
  S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: C.panel, stroke: color || C.line, "stroke-width": 1.2}, p);
  if (label) TX(p, x + 12, y + 20, label, {fill: color || C.sub, fs: 13, w: 700});
  return p;
}
function chip(g, x, y, str, color, fs) {
  fs = fs || 13;
  var wch = str.length * fs * 0.62 + 18;
  var p = S("g", {}, g);
  S("rect", {x: x, y: y, width: wch, height: fs + 14, rx: (fs + 14) / 2, fill: "none", stroke: color, "stroke-width": 1.2}, p);
  TX(p, x + wch / 2, y + fs + 4, str, {fill: color, fs: fs, anchor: "middle"});
  return p;
}
function arrow(g, x1, y1, x2, y2, color, markerId, dash) {
  var a = {x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.6, fill: "none"};
  if (dash) a["stroke-dasharray"] = dash;
  if (markerId) a["marker-end"] = "url(#" + markerId + ")";
  return S("line", a, g);
}
function bar(g, x, yTop, w, yBase, color, valTx, label) {
  var p = S("g", {}, g);
  var h = Math.max(0, yBase - yTop);
  S("rect", {x: x, y: yTop, width: w, height: h, rx: 3, fill: color, opacity: 0.85}, p);
  if (valTx) TX(p, x + w / 2, yTop - 6, valTx, {fill: color, fs: 13, anchor: "middle", w: 700});
  if (label) TX(p, x + w / 2, yBase + 16, label, {fill: C.sub, fs: 12, anchor: "middle"});
  return p;
}

var STEPS = [
{
cap: "Retinex view: an image is reflectance times illumination",
foot: "Eq (1): I = R (x) L. A dark photo mixes scene material R with dim light L. Eq (2) adds perturbations - (R + R-hat) (x) (L + L-hat) - so noise and distortion get their own budget instead of hiding inside a perfect factorization.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 80, 240, 150, "INPUT I (dark)", C.dim));
  for (var i = 0; i < 60; i++) {
    els.push(S("rect", {x: 52 + (i * 37) % 216, y: 108 + (i * 53) % 110, width: 5, height: 5, fill: "#39424d", opacity: 0.9}, g));
  }
  els.push(S("circle", {cx: 120, cy: 150, r: 26, fill: "#2a323c"}, g));
  els.push(TX(g, 40, 252, "under-exposed, noisy", {fill: C.red, fs: 11}));
  els.push(arrow(g, 300, 155, 355, 155, C.teal, "arrT"));
  els.push(panel(g, 360, 80, 200, 62, "REFLECTANCE R", C.blue));
  els.push(TX(g, 375, 118, "material / texture", {fill: C.sub, fs: 11}));
  els.push(panel(g, 360, 165, 200, 62, "ILLUMINATION L", C.orange));
  els.push(TX(g, 375, 203, "smooth light field", {fill: C.sub, fs: 11}));
  els.push(TX(g, 585, 122, "I = R (x) L", {fill: C.ink, fs: 20, w: 700}));
  els.push(TX(g, 585, 150, "(x) = element-wise product", {fill: C.sub, fs: 11}));
  els.push(S("rect", {x: 580, y: 175, width: 300, height: 96, rx: 8, fill: "none", stroke: C.teal, "stroke-dasharray": "6 4", opacity: a}, g));
  els.push(TX(g, 592, 200, "RETINEXFORMER'S PERTURBED FORM", {fill: C.teal, fs: 11, w: 700}));
  els.push(TX(g, 592, 226, "I~ = (R + R-hat) (x) (L + L-hat)", {fill: C.ink, fs: 15}));
  els.push(TX(g, 592, 250, "corruption terms get explicit budget", {fill: C.sub, fs: 11}));
  els.push(TX(g, 40, 320, "Classic Retinex assumes the split is exact - a dark region stays dark because L is small there.", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 345, "The perturbation expansion admits that L and R are imperfect and lets the network repair the gap.", {fill: C.ink, fs: 12}));
  els.push(S("rect", {x: 40, y: 370, width: 780, height: 52, rx: 6, fill: "none", stroke: C.line}, g));
  els.push(TX(g, 52, 392, "One-stage twist (Eq 5):", {fill: C.orange, fs: 12, w: 700}));
  els.push(TX(g, 52, 412, "(I_lu, F_lu) = E(I, L_p)  then  I_en = R(I_lu, F_lu) - light-up first, restore second, no alternating rounds.", {fill: C.ink, fs: 11}));
  fade(els, a);
}},
{
cap: "Light-up: multiply by a learned mask instead of dividing",
foot: "Eq (3)-(4): instead of the classic I / L division, ORF estimates a 3-channel map L-bar from the prior L_p = mean_c(I) and computes I_lu = I (x) L-bar. Ablation (Table 4): skipping light-up costs 0.40 dB; adding F_lu guidance adds another 0.58 dB PSNR and 0.007 SSIM.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 85, 150, 70, "INPUT I", C.dim));
  for (var i = 0; i < 24; i++) {
    els.push(S("rect", {x: 48 + (i * 17) % 134, y: 108 + (i * 23) % 38, width: 4, height: 4, fill: "#39424d"}, g));
  }
  els.push(TX(g, 115, 175, "dark input", {fill: C.sub, fs: 11, anchor: "middle"}));
  els.push(panel(g, 40, 195, 150, 60, "PRIOR L_p", C.line));
  els.push(TX(g, 52, 222, "L_p = mean_c(I)", {fill: C.ink, fs: 11}));
  els.push(TX(g, 52, 242, "channel-wise mean", {fill: C.sub, fs: 10}));
  els.push(arrow(g, 200, 120, 250, 120, C.teal, "arrT"));
  els.push(arrow(g, 200, 225, 250, 190, C.blue, "arrB"));
  els.push(panel(g, 255, 95, 220, 130, "ILLUMINATION ESTIMATOR", C.teal));
  els.push(TX(g, 268, 130, "conv 1x1 fuse", {fill: C.ink, fs: 11}));
  els.push(TX(g, 268, 150, "depthwise sep conv 5x5", {fill: C.ink, fs: 11}));
  els.push(TX(g, 268, 170, "conv 1x1", {fill: C.ink, fs: 11}));
  els.push(TX(g, 268, 195, "-> 3-channel L-bar", {fill: C.orange, fs: 12, w: 700}));
  els.push(arrow(g, 480, 160, 535, 160, C.teal, "arrT"));
  els.push(panel(g, 540, 95, 180, 130, "LIGHT-UP", C.orange));
  els.push(TX(g, 552, 140, "I_lu = I (x) L-bar", {fill: C.ink, fs: 13, w: 700}));
  els.push(TX(g, 552, 168, "(Eq 4)", {fill: C.sub, fs: 10}));
  els.push(TX(g, 552, 195, "brighter, color intact", {fill: C.sub, fs: 10}));
  els.push(TX(g, 735, 140, "I_lu", {fill: C.ink, fs: 12}));
  for (var j = 0; j < 30; j++) {
    els.push(S("rect", {x: 770 + (j * 13) % 40, y: 108 + (j * 29) % 40, width: 4, height: 4, fill: C.teal, opacity: 0.7}, g));
  }
  els.push(S("rect", {x: 40, y: 285, width: 380, height: 80, rx: 6, fill: "none", stroke: C.red, "stroke-dasharray": "5 4"}, g));
  els.push(TX(g, 52, 308, "CLASSIC RETINEX:  I / L  (divide)", {fill: C.red, fs: 12, w: 700}));
  els.push(TX(g, 52, 330, "division amplifies noise where L is small -", {fill: C.ink, fs: 11}));
  els.push(TX(g, 52, 348, "exactly the regions that need help most", {fill: C.ink, fs: 11}));
  els.push(S("rect", {x: 440, y: 285, width: 380, height: 80, rx: 6, fill: "none", stroke: C.teal}, g));
  els.push(TX(g, 452, 308, "RETINEXFORMER:  I (x) L-bar  (multiply)", {fill: C.teal, fs: 12, w: 700}));
  els.push(TX(g, 452, 330, "L-bar is learned, 3-channel, smooth; the", {fill: C.ink, fs: 11}));
  els.push(TX(g, 452, 348, "corruption restorer then works on I_lu", {fill: C.ink, fs: 11}));
  els.push(TX(g, 40, 405, "F_lu (features of I_lu) ride along to guide the restorer (Eq 5) - +0.58 dB in the ablation.", {fill: C.sub, fs: 12}));
  fade(els, a);
}},
{
cap: "IG-MSA: channel-map tokens steered by illumination",
foot: "Eq (6)-(9): split C channels into k head groups; each group is one token, so attention is k x k instead of (HW) x (HW). Illumination features form Y, split the same way; values are gated by Y_i before softmax(K_i^T Q_i alpha_i). Cost drops from O((HW)^2 C) to O(HWC^2 / k) - linear in image size.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(TX(g, 40, 90, "tokens are CHANNEL GROUPS, not pixels:", {fill: C.sub, fs: 12, w: 700}));
  var cols = [C.teal, C.blue, C.purple, C.orange];
  for (var i = 0; i < 4; i++) {
    var x = 40 + i * 130;
    els.push(S("rect", {x: x, y: 105, width: 110, height: 74, rx: 5, fill: C.panel, stroke: cols[i], "stroke-width": 1.4}, g));
    for (var j = 0; j < 16; j++) {
      els.push(S("rect", {x: x + 6 + (j * 13) % 96, y: 118 + (j * 17) % 50, width: 4, height: 4, fill: cols[i], opacity: 0.55}, g));
    }
    els.push(TX(g, x + 55, 196, "X_" + (i + 1) + "  (C/k channels)", {fill: cols[i], fs: 10, anchor: "middle"}));
  }
  els.push(TX(g, 40, 230, "Y = illumination features, split the same way -> gate", {fill: C.pink, fs: 11}));
  els.push(panel(g, 40, 250, 400, 110, "IG-MSA HEAD", C.teal));
  els.push(TX(g, 55, 285, "Q_i , K_i , V_i  from projections (Eq 7)", {fill: C.ink, fs: 12}));
  els.push(TX(g, 55, 308, "(Y_i (x) V_i)  softmax(K_i^T Q_i alpha_i)", {fill: C.teal, fs: 14, w: 700}));
  els.push(TX(g, 55, 332, "attention matrix is k x k, independent of H, W", {fill: C.sub, fs: 11}));
  els.push(panel(g, 480, 250, 340, 110, "COST (Eq 10 vs 11)", C.orange));
  els.push(TX(g, 495, 285, "IG-MSA:   O(H W C^2 / k)", {fill: C.teal, fs: 13}));
  els.push(TX(g, 495, 310, "G-MSA:    O((H W)^2 C)", {fill: C.red, fs: 13}));
  els.push(TX(g, 495, 338, "linear in pixels vs quadratic", {fill: C.sub, fs: 11}));
  els.push(S("rect", {x: 40, y: 385, width: 780, height: 60, rx: 6, fill: "none", stroke: C.teal, "stroke-dasharray": "6 4", opacity: a}, g));
  els.push(TX(g, 52, 410, "Well-lit regions donate context to dark ones: Y says where the light is,", {fill: C.ink, fs: 12}));
  els.push(TX(g, 52, 432, "so attention can pull clean, bright evidence into shadowed areas.", {fill: C.ink, fs: 12}));
  fade(els, a);
}},{
cap: "IGT: a U-shaped restorer of illumination-guided blocks",
foot: "3-scale U-net: conv 3x3 + IGAB at full resolution, two strided conv 4x4 downs with 2 IGABs each, a 2-IGAB bottleneck (5 IGABs before the mirrored decoder), deconv 2x2 upsampling with skips. Final image: I_en = I_lu + I_re (Eq 5) - the restorer only predicts the correction.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(TX(g, 40, 88, "ENCODER", {fill: C.teal, fs: 12, w: 700}));
  els.push(TX(g, 620, 88, "DECODER", {fill: C.orange, fs: 12, w: 700}));
  var scales = [
    {x: 60, y: 250, w: 180, h: 110, lab: "scale 3 (full)", ig: 2},
    {x: 280, y: 210, w: 150, h: 150, lab: "scale 2", ig: 2},
    {x: 470, y: 170, w: 130, h: 190, lab: "bottleneck", ig: 2}
  ];
  for (var s = 0; s < 3; s++) {
    var sc = scales[s];
    els.push(panel(g, sc.x, sc.y, sc.w, sc.h, sc.lab.toUpperCase(), s === 2 ? C.purple : C.teal));
    for (var b = 0; b < sc.ig; b++) {
      els.push(S("rect", {x: sc.x + 12, y: sc.y + 32 + b * 34, width: sc.w - 24, height: 26, rx: 4, fill: C.bg, stroke: C.blue, "stroke-width": 1.2}, g));
      els.push(TX(g, sc.x + sc.w / 2, sc.y + 49 + b * 34, "IGAB", {fill: C.blue, fs: 11, anchor: "middle"}));
    }
  }
  els.push(arrow(g, 245, 300, 275, 285, C.sub, "arrS"));
  els.push(TX(g, 240, 330, "conv 4x4", {fill: C.sub, fs: 9}));
  els.push(arrow(g, 435, 285, 465, 270, C.sub, "arrS"));
  els.push(TX(g, 432, 315, "conv 4x4", {fill: C.sub, fs: 9}));
  els.push(panel(g, 660, 170, 130, 190, "UP x2", C.orange));
  els.push(TX(g, 672, 215, "deconv 2x2", {fill: C.ink, fs: 11}));
  els.push(TX(g, 672, 235, "+ skip", {fill: C.ink, fs: 11}));
  els.push(TX(g, 672, 255, "+ IGAB", {fill: C.blue, fs: 11}));
  els.push(arrow(g, 600, 265, 655, 265, C.orange, "arrO"));
  for (var k2 = 0; k2 < 2; k2++) {
    els.push(S("path", {d: "M " + (660 - k2 * 210) + " " + (160 - k2 * 8) + " L " + (700 + k2 * 60) + " " + (160 - k2 * 8), stroke: C.line, "stroke-width": 1.4, fill: "none", "stroke-dasharray": "4 3"}, g));
  }
  els.push(TX(g, 60, 120, "I_lu, F_lu  ->", {fill: C.ink, fs: 12}));
  els.push(TX(g, 60, 140, "each IGAB: LN -> IG-MSA -> LN -> FFN", {fill: C.sub, fs: 11}));
  els.push(S("rect", {x: 60, y: 385, width: 730, height: 62, rx: 6, fill: "none", stroke: C.teal}, g));
  els.push(TX(g, 72, 410, "I_en = I_lu + I_re", {fill: C.teal, fs: 16, w: 700}));
  els.push(TX(g, 72, 433, "correction-only output: the restorer adds what the light-up copy still lacks.", {fill: C.sub, fs: 11}));
  els.push(TX(g, 470, 410, "5 IGABs before decoder", {fill: C.ink, fs: 12}));
  els.push(TX(g, 470, 432, "whole model: 1.61M params, 15.57 GFLOPs", {fill: C.orange, fs: 11}));
  fade(els, a);
}},
{
cap: "Results: +3.27 to +8.54 dB over Retinex-based rivals",
foot: "Table 1 (PSNR, dB): Retinexformer beats DeepUPE, KinD, RUAS by 3.27-8.54 dB and transformer restorers by ~2-4 dB at a fraction of their size: 1.61M params (1.4% of IPT, 6.2% of Restormer), 15.57 GFLOPs. User study: 3.77/5 mean over 23 subjects. ExDark detection AP: 66.1, best of 9 preprocessors.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  var data = [
    {b: "LOL-v1", ours: 25.16, res: 22.43},
    {b: "LOL-v2-syn", ours: 25.67, res: 21.41},
    {b: "SID", ours: 24.44, res: 22.27},
    {b: "SDSD-out", ours: 29.84, res: 24.79}
  ];
  var base = 380, maxH = 210, scale = maxH / 32;
  els.push(TX(g, 40, 95, "PSNR (dB) on four of seven benchmarks (Table 1)", {fill: C.sub, fs: 12, w: 700}));
  for (var i = 0; i < 4; i++) {
    var x = 60 + i * 190;
    var hO = data[i].ours * scale, hR = data[i].res * scale;
    els.push(bar(g, x, base - hO * ease(t * 1.4), 52, base, C.teal, data[i].ours.toFixed(2), ""));
    els.push(bar(g, x + 62, base - hR * ease(t * 1.4), 52, base, C.blue, data[i].res.toFixed(2), ""));
    els.push(TX(g, x + 57, base + 20, data[i].b, {fill: C.sub, fs: 11, anchor: "middle"}));
  }
  els.push(S("rect", {x: 60, y: 408, width: 14, height: 10, fill: C.teal}, g));
  els.push(TX(g, 80, 418, "Retinexformer", {fill: C.ink, fs: 11}));
  els.push(S("rect", {x: 190, y: 408, width: 14, height: 10, fill: C.blue}, g));
  els.push(TX(g, 210, 418, "Restormer (26.13M params)", {fill: C.ink, fs: 11}));
  els.push(S("line", {x1: 40, y1: 440, x2: 920, y2: 440, stroke: C.line}, g));
  els.push(TX(g, 40, 462, "Ours: 1.61M params, 15.57 GFLOPs  |  user study 3.77/5 (top of 10)  |  ExDark mAP 66.1 (top of 9)", {fill: C.orange, fs: 12}));
  fade(els, a);
}}];
var DUR = 2600, HOLD = 500;
var root = null, svg = null, stage = null, titleTx = null, subTx = null, footerTx = null;
var idx = 0, t0 = 0, raf = 0, playing = true, btnG = null, btnTx = null;

function draw() {
  while (stage.lastChild) stage.removeChild(stage.lastChild);
  var s = STEPS[idx];
  titleTx.textContent = s.cap;
  footerTx.textContent = s.foot;
  btnTx.textContent = playing ? "pause" : "play";
  var g = S("g", {}, stage);
  s.build(g, playing ? clamp((performance.now() - t0) / DUR) : 1);
}
function frame() {
  if (playing) {
    var el = performance.now() - t0;
    if (el > DUR + HOLD) { idx = (idx + 1) % STEPS.length; t0 = performance.now(); draw(); }
  }
  raf = requestAnimationFrame(frame);
}
function go(i) { idx = ((i % STEPS.length) + STEPS.length) % STEPS.length; t0 = performance.now(); draw(); }
function btn(parent, x, label, fn) {
  var g = S("g", {cursor: "pointer"}, parent);
  S("rect", {x: x, y: 452, width: 74, height: 26, rx: 13, fill: C.panel, stroke: C.line, "stroke-width": 1.2}, g);
  var tx = S("text", {x: x + 37, y: 470, fill: C.sub, "font-size": 13, "text-anchor": "middle", "font-family": "ui-monospace, Menlo, monospace"}, g);
  tx.textContent = label;
  g.onclick = fn;
  return tx;
}

function mount(rootEl) {
  root = rootEl;
  root.innerHTML = "";
  var wrap = document.createElement("div");
  wrap.style.cssText = "background:" + C.bg + ";border-radius:10px;overflow:hidden;font-family:system-ui,sans-serif;";
  svg = S("svg", {viewBox: "0 0 960 540", width: "100%", style: "display:block"}, wrap);
  var defs = S("defs", {}, svg);
  var mk = function (id, color) {
    var m = S("marker", {id: id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M0,0 L10,5 L0,10 z", fill: color}, m);
  };
  mk("arrS", C.sub); mk("arrT", C.teal); mk("arrR", C.red); mk("arrP", C.purple); mk("arrB", C.blue); mk("arrO", C.orange);
  S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, svg);
  titleTx = TX(svg, 40, 54, "", {fs: 26, w: 800});
  subTx = TX(svg, 16, 24, "Cai, Bian et al., ICCV 2023 - Retinexformer", {fill: C.dim, fs: 15});
  S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, svg);
  footerTx = TX(svg, 40, 522, "", {fill: C.sub, fs: 14});
  stage = S("g", {}, svg);
  var loc = window.location || (typeof location !== "undefined" ? location : {search: ""});
  var qs = new URLSearchParams(loc.search);
  var st = parseInt(qs.get("step"), 10);
  idx = isNaN(st) ? 0 : Math.max(0, Math.min(STEPS.length - 1, st - 1));
  btn(svg, 740, "prev", function () { go(idx - 1); });
  btnTx = btn(svg, 824, "pause", function () { playing = !playing; if (playing) t0 = performance.now(); btnTx.textContent = playing ? "pause" : "play"; });
  btn(svg, 908, "next", function () { go(idx + 1); });
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) playing = false;
  t0 = performance.now();
  draw();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(frame);
  root._pwaDestroy = function () { cancelAnimationFrame(raf); };
  root.appendChild(wrap);
}
window.PaperAnim = {mount: mount};
})();