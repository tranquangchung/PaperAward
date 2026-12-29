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
cap: "Sparse matching = partial assignment, not a permutation",
foot: "Every keypoint is a candidate; occluded or non-repeatable ones must stay unmatched.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 50, 110, 250, 280, "IMAGE A", C.blue));
  els.push(panel(g, 660, 110, 250, 280, "IMAGE B", C.red));
  var pa = [[100, 170], [160, 230], [220, 180], [130, 320], [230, 330], [180, 390]];
  var pb = [[710, 175], [770, 235], [830, 185], [740, 325], [840, 335], [790, 395]];
  var matched = [0, 1, 2, 4];
  for (var i = 0; i < pa.length; i++) {
    var col = matched.indexOf(i) >= 0 ? C.blue : C.dim;
    els.push(S("circle", {cx: pa[i][0], cy: pa[i][1], r: 5, fill: col}, g));
    els.push(S("circle", {cx: pb[i][0], cy: pb[i][1], r: 5, fill: matched.indexOf(i) >= 0 ? C.red : C.dim}, g));
    if (matched.indexOf(i) >= 0) els.push(arrow(g, pa[i][0] + 8, pa[i][1], pb[i][0] - 8, pb[i][1], C.teal, "arrT"));
    else {
      els.push(arrow(g, pa[i][0] - 7, pa[i][1] - 7, pa[i][0] + 7, pa[i][1] + 7, C.red, null));
      els.push(arrow(g, pa[i][0] - 7, pa[i][1] + 7, pa[i][0] + 7, pa[i][1] - 7, C.red, null));
      els.push(arrow(g, pb[i][0] - 7, pb[i][1] - 7, pb[i][0] + 7, pb[i][1] + 7, C.red, null));
      els.push(arrow(g, pb[i][0] - 7, pb[i][1] + 7, pb[i][0] + 7, pb[i][1] - 7, C.red, null));
    }
  }
  els.push(chip(g, 330, 150, "sigma -> 0", C.red, 13));
  els.push(TX(g, 330, 190, "unmatchable:", {fill: C.sub, fs: 13}));
  els.push(TX(g, 330, 210, "occluded / repetitive", {fill: C.sub, fs: 13}));
  els.push(TX(g, 330, 260, "P_ij in [0,1]^(MxN)", {fill: C.ink, fs: 14}));
  els.push(TX(g, 330, 285, "rows and columns may", {fill: C.sub, fs: 13}));
  els.push(TX(g, 330, 305, "stay unmatched", {fill: C.sub, fs: 13}));
  els.push(TX(g, 330, 350, "teal = correspondence", {fill: C.teal, fs: 13}));
  fade(els, a);
}
},
{
cap: "Backbone: relative rotary self-attention + symmetric cross-attention",
foot: "Relative positions are the translation-invariant geometric prior; one score matrix serves both directions.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 50, 110, 400, 300, "SELF-ATTENTION (per image)", C.orange));
  els.push(S("circle", {cx: 130, cy: 220, r: 6, fill: C.blue}, g));
  els.push(S("circle", {cx: 300, cy: 180, r: 6, fill: C.blue}, g));
  els.push(S("circle", {cx: 250, cy: 330, r: 6, fill: C.blue}, g));
  els.push(arrow(g, 136, 214, 292, 186, C.orange, "arrO"));
  els.push(TX(g, 180, 185, "p_j - p_i", {fill: C.orange, fs: 13}));
  els.push(TX(g, 80, 280, "R rotates q by", {fill: C.sub, fs: 13}));
  els.push(TX(g, 80, 300, "learned 2D bases", {fill: C.sub, fs: 13}));
  els.push(TX(g, 80, 350, "a_ij = q_i^T R(p_j-p_i) k_j", {fill: C.ink, fs: 14}));
  els.push(TX(g, 80, 380, "re-injected every layer", {fill: C.teal, fs: 13}));
  els.push(panel(g, 510, 110, 400, 300, "CROSS-ATTENTION (between images)", C.purple));
  els.push(S("rect", {x: 560, y: 160, width: 120, height: 90, fill: "none", stroke: C.purple, "stroke-width": 1.2}, g));
  els.push(S("rect", {x: 590, y: 180, width: 30, height: 22, fill: C.purple, opacity: 0.8}, g));
  els.push(S("rect", {x: 640, y: 215, width: 30, height: 22, fill: C.purple, opacity: 0.5}, g));
  els.push(arrow(g, 690, 200, 780, 170, C.teal, "arrT"));
  els.push(arrow(g, 780, 200, 690, 230, C.teal, "arrT"));
  els.push(TX(g, 700, 150, "C = key_A key_B^T", {fill: C.ink, fs: 14}));
  els.push(TX(g, 700, 260, "C_ij = C_ji:", {fill: C.sub, fs: 13}));
  els.push(TX(g, 700, 280, "computed once,", {fill: C.sub, fs: 13}));
  els.push(TX(g, 700, 300, "used both ways", {fill: C.sub, fs: 13}));
  els.push(TX(g, 700, 340, "saves 2x on O(NMd)", {fill: C.teal, fs: 14}));
  fade(els, a);
}
},
{
cap: "Head: similarity x matchability, two softmaxes, no Sinkhorn",
foot: "Mutual row/column maxima gated by matchability replace optimal transport and its dustbin.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 50, 110, 300, 300, "SCORE MATRIX S", C.line));
  var hot = [[1, 1], [3, 0], [2, 3], [0, 2]];
  for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
    var on = hot.some(function (h) { return h[0] === r && h[1] === c; });
    els.push(S("rect", {x: 80 + c * 60, y: 140 + r * 60, width: 56, height: 56,
      fill: on ? C.teal : C.panel, opacity: on ? 0.85 : 1, stroke: C.line, "stroke-width": 1}, g));
  }
  els.push(S("rect", {x: 78, y: 198, width: 60, height: 60, fill: "none", stroke: C.orange, "stroke-width": 2.5}, g));
  els.push(S("rect", {x: 198, y: 258, width: 60, height: 60, fill: "none", stroke: C.orange, "stroke-width": 2.5}, g));
  els.push(TX(g, 80, 410, "orange: row- and col-max", {fill: C.orange, fs: 13}));
  els.push(panel(g, 400, 110, 250, 300, "MATCHABILITY", C.line));
  var sig = [0.95, 0.1, 0.9, 0.8];
  for (var i2 = 0; i2 < 4; i2++) {
    els.push(S("rect", {x: 430 + i2 * 52, y: 360 - sig[i2] * 180, width: 34, height: sig[i2] * 180, fill: sig[i2] > 0.5 ? C.blue : C.red, opacity: 0.85}, g));
    els.push(TX(g, 447 + i2 * 52, 385, "k" + i2, {fill: C.sub, fs: 12, anchor: "middle"}));
  }
  els.push(TX(g, 420, 150, "sigma = sigmoid", {fill: C.sub, fs: 13}));
  els.push(TX(g, 420, 170, "(linear(x))", {fill: C.sub, fs: 13}));
  els.push(panel(g, 690, 110, 230, 300, "ASSIGNMENT", C.line));
  els.push(TX(g, 705, 160, "P_ij = sig_i sig_j", {fill: C.ink, fs: 13}));
  els.push(TX(g, 705, 182, "* softmax_rows(S)", {fill: C.ink, fs: 13}));
  els.push(TX(g, 705, 204, "* softmax_cols(S)", {fill: C.ink, fs: 13}));
  els.push(TX(g, 705, 250, "keep P > tau that are", {fill: C.sub, fs: 13}));
  els.push(TX(g, 705, 270, "mutual best in both", {fill: C.sub, fs: 13}));
  els.push(TX(g, 705, 290, "directions:", {fill: C.sub, fs: 13}));
  els.push(TX(g, 705, 320, "NN search + learned", {fill: C.teal, fs: 13}));
  els.push(TX(g, 705, 340, "inlier classifier", {fill: C.teal, fs: 13}));
  fade(els, a);
}
},
{
cap: "Adaptive depth: stop when enough keypoints are confident",
foot: "Exit once more than alpha of matches pass the inlier test; alpha decays across layers, so hard pairs run deeper.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 50, 110, 870, 300, "CONFIDENCE FRACTION vs LAYER", C.line));
  for (var l = 1; l <= 9; l++) els.push(TX(g, 90 + (l - 1) * 95, 430, "L" + l, {fill: C.sub, fs: 12, anchor: "middle"}));
  var easy = [0.25, 0.62, 0.91, 0.95, 0.97, 0.98, 0.99, 0.99, 0.99];
  var hard = [0.12, 0.3, 0.45, 0.58, 0.68, 0.77, 0.84, 0.92, 0.95];
  for (var i = 0; i < 9; i++) {
    els.push(S("circle", {cx: 90 + i * 95, cy: 400 - easy[i] * 220, r: 4, fill: C.teal}, g));
    els.push(S("circle", {cx: 90 + i * 95, cy: 400 - hard[i] * 220, r: 4, fill: C.orange}, g));
  }
  els.push(arrow(g, 90, 400 - easy[8] * 220, 850, 400 - easy[8] * 220, C.teal, "arrT", "5 4"));
  els.push(arrow(g, 90, 400 - hard[8] * 220, 850, 400 - hard[8] * 220, C.orange, "arrO", "5 4"));
  var ya = 400 - 0.8 * 220;
  els.push(S("line", {x1: 80, y1: ya, x2: 880, y2: ya, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "6 4"}, g));
  els.push(TX(g, 80, ya - 8, "threshold alpha", {fill: C.red, fs: 13}));
  els.push(S("circle", {cx: 280, cy: ya, r: 8, fill: "none", stroke: C.red, "stroke-width": 2}, g));
  els.push(TX(g, 280, 140, "easy pair exits at L3", {fill: C.red, fs: 13, anchor: "middle"}));
  els.push(S("circle", {cx: 755, cy: ya, r: 8, fill: "none", stroke: C.orange, "stroke-width": 2}, g));
  els.push(TX(g, 755, 160, "hard pair runs to L9", {fill: C.orange, fs: 13, anchor: "middle"}));
  fade(els, a);
}
},
{
cap: "Pruning + speed: shrink the search, match in ~31 ms",
foot: "Confidently-unmatchable points leave the search space; MegaDepth-1500 matching time per image pair (log of the paper's Table 5 speeds).",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 50, 110, 340, 300, "WIDTH PRUNING", C.line));
  var counts = [2048, 1100, 500];
  for (var i = 0; i < 3; i++) {
    var cx = 110 + i * 110, n = Math.round(counts[i] / 130);
    for (var k = 0; k < n; k++) {
      var ang = k * 2.4, rr = 12 + k * 3.2;
      els.push(S("circle", {cx: cx + rr * Math.cos(ang), cy: 220 + rr * Math.sin(ang), r: 3.5, fill: C.blue, opacity: 0.8}, g));
    }
    els.push(TX(g, cx, 320, "~" + counts[i], {fill: C.sub, fs: 13, anchor: "middle"}));
    if (i < 2) els.push(arrow(g, cx + 55, 220, cx + 75, 220, C.red, "arrR"));
  }
  els.push(TX(g, 70, 150, "drop points with low", {fill: C.sub, fs: 13}));
  els.push(TX(g, 70, 170, "matchability & low confidence", {fill: C.sub, fs: 13}));
  els.push(TX(g, 70, 380, "search shrinks layer by layer", {fill: C.teal, fs: 13}));
  els.push(panel(g, 430, 110, 490, 300, "MATCH TIME / PAIR (ms, MegaDepth)", C.line));
  var rows = [["LoFTR", 181.0, C.dim], ["SGMNet", 73.8, C.dim], ["SuperGlue", 70.0, C.dim], ["LightGlue", 44.2, C.blue], ["LG adaptive", 31.4, C.teal]];
  for (var r = 0; r < rows.length; r++) {
    var y = 160 + r * 46, w = rows[r][1] * 1.55;
    els.push(S("rect", {x: 560, y: y, width: w, height: 26, fill: rows[r][2], opacity: 0.85, rx: 3}, g));
    els.push(TX(g, 552, y + 18, rows[r][0], {fill: C.sub, fs: 12, anchor: "end"}));
    els.push(TX(g, 570 + w, y + 18, rows[r][1].toFixed(1), {fill: C.ink, fs: 12}));
  }
  fade(els, a);
}
}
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
  subTx = TX(svg, 16, 24, "Lindenberger, Sarlin et al., ICCV 2023 - LightGlue", {fill: C.dim, fs: 15});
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