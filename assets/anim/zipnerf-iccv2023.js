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
cap: "Two NeRF families, one gap: grids query POINTS, mip-NeRF 360 integrates VOLUMES",
foot: "mip-NeRF 360 featurizes each ray interval as a Gaussian (scale-aware, anti-aliased, slow). Instant NGP interpolates grids at exact points (fast, but jaggies and missing content). Naive combination keeps the speed and loses the quality.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 90, 370, 210, "mip-NeRF 360 (SLOW, 21.7 h)", C.purple));
  els.push(S("path", {d: "M 70 270 L 200 150", fill: "none", stroke: C.sub, "stroke-width": 2}));
  els.push(S("path", {d: "M 70 270 L 260 130", fill: "none", stroke: C.sub, "stroke-width": 2}));
  els.push(S("path", {d: "M 200 150 L 260 130 L 250 210 Z", fill: C.teal, opacity: 0.35 * a, stroke: C.teal}, g));
  els.push(S("ellipse", {cx: 243, cy: 180, rx: 34, ry: 26, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "5 4"}, g));
  els.push(TX(g, 70, 300, "frustum = Gaussian sub-volume", {fill: C.teal, fs: 12}));
  els.push(TX(g, 70, 320, "integrated positional encoding: exact integral", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 415, 195, 465, 195, C.orange, "arrO"));
  els.push(panel(g, 470, 90, 350, 210, "Instant NGP (FAST, 0.15 h)", C.blue));
  for (var r = 0; r < 5; r++) for (var c = 0; c < 7; c++) els.push(S("rect", {x: 490 + c * 44, y: 120 + r * 30, width: 40, height: 26, fill: c % 2 ? C.dim : C.panel, stroke: C.bg, "stroke-width": 1}, g));
  var px = 490 + 3 * 44 + 20, py = 120 + 2 * 30 + 13;
  els.push(S("circle", {cx: px, cy: py, r: 5, fill: C.red}, g));
  els.push(TX(g, 490, 300, "trilerp at ONE point per sample", {fill: C.red, fs: 12}));
  els.push(TX(g, 490, 320, "no scale awareness -> jaggies, thin structures break", {fill: C.sub, fs: 11}));
  els.push(TX(g, 40, 360, "the integral mip-NeRF computes has no closed form over a learned grid -", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 382, "Zip-NeRF approximates it with six matched samples instead.", {fill: C.teal, fs: 12}));
  fade(els, a);
}},
{
cap: "Fix 1 (spatial): six hexagonal multisamples + erf downweighting",
foot: "Each frustum becomes six isotropic sub-Gaussians on a hexagon matching its moments. Every grid level is queried at all six and scaled by omega = erf(1/(sqrt(8) sigma n)): big Gaussians in fine cells trust the interpolation less.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 80, 300, 230, "HEXAGONAL PATTERN", C.line));
  var cx = 190, cy = 190;
  els.push(S("circle", {cx: cx, cy: cy, r: 70, fill: "none", stroke: C.dim, "stroke-width": 1, "stroke-dasharray": "4 4"}, g));
  var angs = [0, 2 * Math.PI / 3, 4 * Math.PI / 3, Math.PI, 5 * Math.PI / 3, Math.PI / 3];
  for (var j = 0; j < 6; j++) {
    var x = cx + 70 * Math.cos(angs[j]), y = cy + 70 * Math.sin(angs[j]);
    var sc = (j * a) % 1;
    els.push(S("circle", {cx: x, cy: y, r: 10 + 8 * (1 - sc), fill: "none", stroke: C.teal, "stroke-width": 1.5, opacity: 0.5}, g));
    els.push(S("circle", {cx: x, cy: y, r: 4, fill: C.teal}, g));
  }
  els.push(S("circle", {cx: cx, cy: cy, r: 4, fill: C.orange}, g));
  els.push(TX(g, 40, 325, "means + variances match the frustum", {fill: C.sub, fs: 11}));
  els.push(TX(g, 40, 345, "random rotate/flip in training,", {fill: C.sub, fs: 11}));
  els.push(TX(g, 40, 363, "deterministic 30-deg flips at test", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 345, 195, 395, 195, C.sub, "arrS"));
  els.push(panel(g, 400, 80, 200, 230, "GRID PYRAMID", C.blue));
  var lv = [["L0 coarse", 120, 0.25], ["L1", 160, 0.45], ["L2", 200, 0.7], ["L3 fine", 240, 1.0]];
  for (var l = 0; l < 4; l++) {
    var n = 2 + l * 3;
    els.push(TX(g, 415, lv[l][1] + 12, lv[l][0], {fill: C.sub, fs: 10}));
    for (var c = 0; c < n; c++) els.push(S("rect", {x: 495 + c * (100 / n), y: lv[l][1], width: 98 / n - 2, height: 16, fill: C.blue, opacity: lv[l][2] * 0.5}, g));
  }
  els.push(arrow(g, 605, 195, 655, 195, C.teal, "arrT"));
  els.push(panel(g, 660, 80, 160, 230, "PRE-FILTER", C.teal));
  els.push(TX(g, 672, 115, "omega_l = erf(", {fill: C.ink, fs: 12}));
  els.push(TX(g, 672, 133, "1/(sqrt(8) sigma n_l))", {fill: C.ink, fs: 12}));
  els.push(S("path", {d: "M 675 250 C 700 180, 720 180, 745 160", fill: "none", stroke: C.red, "stroke-width": 2}, g));
  els.push(S("path", {d: "M 675 250 C 705 245, 730 235, 750 220", fill: "none", stroke: C.teal, "stroke-width": 2}, g));
  els.push(TX(g, 672, 265, "fine cell + small sigma:", {fill: C.sub, fs: 10}));
  els.push(TX(g, 672, 280, "omega ~ 1 (trust it)", {fill: C.teal, fs: 10}));
  els.push(TX(g, 40, 395, "f_l = mean_j( omega * trilerp(n_l x_j) )  ->  tiny MLP   (zero-mean grids via normalized weight decay)", {fill: C.ink, fs: 12}));
  fade(els, a);
}},
{
cap: "Fix 2 (along the ray): z-aliasing and the prefiltered proposal loss",
foot: "mip-NeRF 360's interlevel loss is piecewise constant in distance, so the proposal net learns jagged density bounds and scene content pops in/out. Zip-NeRF blurs the NeRF histogram with a rect pulse, resamples onto proposal bins, then compares.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 80, 370, 150, "BASELINE: piecewise-constant loss", C.red));
  for (var i = 0; i < 8; i++) {
    var h = (i % 3 === 1) ? 90 : (i % 3 === 2) ? 20 : 50;
    els.push(S("rect", {x: 60 + i * 42, y: 200 - h, width: 36, height: h, fill: C.red, opacity: 0.45}, g));
  }
  els.push(TX(g, 60, 215, "bins punished only on FULL overlap ->", {fill: C.sub, fs: 11}));
  els.push(TX(g, 60, 255, "non-smooth bounds: rays skip content (tearing)", {fill: C.red, fs: 11}));
  els.push(arrow(g, 415, 155, 465, 155, C.teal, "arrT"));
  els.push(panel(g, 470, 80, 350, 150, "ZIP: blur, resample, compare", C.teal));
  els.push(S("path", {d: "M 490 190 L 530 190 L 545 150 L 585 150 L 600 190 L 640 190", fill: "none", stroke: C.blue, "stroke-width": 2.5}, g));
  els.push(S("path", {d: "M 490 190 C 520 190, 530 130, 565 130 C 600 130, 610 190, 640 190", fill: C.teal, opacity: 0.35 * a, stroke: C.teal, "stroke-width": 2}, g));
  for (var b = 0; b < 5; b++) els.push(S("rect", {x: 655 + b * 32, y: 190 - (30 + 20 * ((b + 1) % 3)), width: 26, height: 30 + 20 * ((b + 1) % 3), fill: C.orange, opacity: 0.5}, g));
  els.push(TX(g, 490, 215, "rect pulse r: sorted deltas, integrated twice", {fill: C.sub, fs: 11}));
  els.push(TX(g, 490, 255, "smooth loss -> smooth bounds, stable video", {fill: C.teal, fs: 11}));
  els.push(TX(g, 40, 300, "L_prop = sum_i (1/w_hat_i) max(0, stopgrad(w_i) - w_hat_i)^2      r = 0.03 then 0.003, multiplier 0.01", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 340, "Prefiltering breaks distance-reparameterization invariance,", {fill: C.sub, fs: 12}));
  els.push(TX(g, 40, 360, "so normalization becomes g(x) = P(2x, -1.5): linear near camera, inverse far away.", {fill: C.sub, fs: 12}));
  fade(els, a);
}},
{
cap: "Result: mip-NeRF 360 quality, trained 24x faster",
foot: "360 benchmark (Table 2): 28.54 dB in 0.89 h vs mip-NeRF 360's 27.57 dB in 21.69 h. On the new multiscale benchmark the naive grid baseline collapses at coarse scales while Zip-NeRF keeps improving as images shrink.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 80, 380, 240, "360 DATASET: PSNR (Table 2)", C.line));
  var methods = [["NeRF", 23.85, C.dim], ["iNGP", 25.68, C.blue], ["mip-NeRF 360", 27.57, C.purple], ["Zip-NeRF", 28.54, C.teal]];
  var yBase = 290, maxH = 150;
  for (var i = 0; i < 4; i++) {
    var h = (methods[i][1] - 22) / (29 - 22) * maxH;
    els.push(bar(g, 70 + i * 88, yBase - h, 60, yBase, methods[i][2], methods[i][1].toFixed(2), methods[i][0]));
  }
  els.push(TX(g, 70, 315, "0.15 h ... 21.7 h ... 0.89 h training each", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 425, 200, 470, 200, C.orange, "arrO"));
  els.push(panel(g, 475, 80, 345, 240, "MULTISCALE: PSNR by scale (Table 1)", C.line));
  var scales = [["1x", 28.25, 32.52, 0], ["8x", 25.58, 32.52, 1]];
  var pairs = [[24.36, 27.51, 28.25], [28.42, 30.86, 32.52]];
  var labs = [["1x scale", pairs[0]], ["8x scale", pairs[1]]];
  for (var s2 = 0; s2 < 2; s2++) {
    var xs = 500 + s2 * 165;
    for (var m = 0; m < 3; m++) {
      var hh = (labs[s2][1][m] - 23) / (33.5 - 23) * 140;
      var col = [C.blue, C.purple, C.teal][m];
      els.push(bar(g, xs + m * 48, 290 - hh, 38, 290, col, labs[s2][1][m].toFixed(1), ""));
    }
    els.push(TX(g, xs, 312, labs[s2][0] + ": iNGP / mip360 / Zip", {fill: C.sub, fs: 10}));
  }
  els.push(TX(g, 40, 360, "8% lower RMSE at the finest scale, 17% at the coarsest - vs mip-NeRF 360 at 24x less training time.", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 382, "vs the naive grid baseline at 8x: DSSIM and LPIPS errors 77% lower.", {fill: C.teal, fs: 12}));
  fade(els, a);
}},
{
cap: "Sample efficiency: the hidden win of prefiltered supervision",
foot: "Halve the samples per ray (doubling r and iterations): Zip-NeRF degrades gracefully from 32 to 2 samples, while mip-NeRF 360's piecewise-constant loss fails catastrophically below 16.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 60, 80, 700, 260, "TEST PSNR vs SAMPLES PER RAY (Figure 9)", C.line));
  els.push(S("path", {d: "M 100 310 L 720 310", fill: "none", stroke: C.dim, "stroke-width": 1.5}, g));
  els.push(S("path", {d: "M 100 310 L 100 100", fill: "none", stroke: C.dim, "stroke-width": 1.5}, g));
  var xs = [140, 250, 360, 470, 580, 680];
  var lab = ["32", "16", "8", "4", "2", ""];
  var zipY = [150, 165, 185, 210, 240];
  var mipY = [155, 175, 260, 295, 300];
  for (var i = 0; i < 5; i++) {
    els.push(TX(g, xs[i] - 8, 328, lab[i], {fill: C.sub, fs: 11}));
    if (i < 4) {
      els.push(S("path", {d: "M " + xs[i] + " " + zipY[i] + " L " + xs[i + 1] + " " + zipY[i + 1], fill: "none", stroke: C.teal, "stroke-width": 3}, g));
      els.push(S("path", {d: "M " + xs[i] + " " + mipY[i] + " L " + xs[i + 1] + " " + mipY[i + 1], fill: "none", stroke: C.purple, "stroke-width": 3, "stroke-dasharray": i > 1 ? "7 5" : ""}, g));
    }
  }
  els.push(S("circle", {cx: 140, cy: 150, r: 4, fill: C.teal}, g));
  els.push(S("circle", {cx: 140, cy: 155, r: 4, fill: C.purple}, g));
  els.push(TX(g, 560, 130, "Zip-NeRF loss (red in paper)", {fill: C.teal, fs: 12}));
  els.push(TX(g, 560, 150, "mip-NeRF 360 loss", {fill: C.purple, fs: 12}));
  els.push(TX(g, 430, 285, "baseline collapses < 16 samples:", {fill: C.purple, fs: 11}));
  els.push(TX(g, 430, 303, "z-aliasing tears appear", {fill: C.purple, fs: 11}));
  els.push(TX(g, 100, 90, "PSNR (higher up = better)", {fill: C.sub, fs: 10}));
  els.push(TX(g, 60, 370, "Still-image metrics barely notice z-aliasing - it needs video. That is why the loss had to be", {fill: C.ink, fs: 12}));
  els.push(TX(g, 60, 392, "designed analytically (smooth in distance), not tuned on benchmarks.", {fill: C.teal, fs: 12}));
  fade(els, a);
}}
];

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
  subTx = TX(svg, 16, 24, "Barron, Mildenhall et al., ICCV 2023 - Zip-NeRF", {fill: C.dim, fs: 15});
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