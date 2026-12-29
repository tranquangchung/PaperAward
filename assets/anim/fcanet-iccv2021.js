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
cap: "GAP keeps one frequency - the DC component - and discards the rest",
foot: "Theorem 1: setting both DCT frequencies to zero turns every cosine into 1, so f(0,0) = sum of pixels = GAP x H x W.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  var vals = [[2,0,1,0],[0,2,0,1],[1,0,2,0],[0,1,0,2]];
  els.push(panel(g, 50, 120, 190, 240, "CHANNEL", C.line));
  for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) {
    els.push(S("rect", {x: 80 + c * 34, y: 160 + r * 34, width: 32, height: 32, fill: C.blue, opacity: 0.25 + 0.25 * vals[r][c], stroke: C.line, "stroke-width": 0.8}, g));
    els.push(TX(g, 96 + c * 34, 182 + r * 34, String(vals[r][c]), {fill: C.ink, fs: 13, anchor: "middle"}));
  }
  els.push(TX(g, 80, 330, "mean = 1.0 (GAP)", {fill: C.sub, fs: 13}));
  els.push(TX(g, 80, 350, "sum = 8 = GAP x 16", {fill: C.teal, fs: 13}));
  var bases = [[C.teal, "DC basis: all 1s", 0], [C.orange, "freq (1,0): stripes", 1], [C.red, "high freq: checker", 2]];
  for (var b = 0; b < 3; b++) {
    var by = 120 + b * 105;
    els.push(panel(g, 330, by, 150, 90, "", bases[b][0]));
    for (var r2 = 0; r2 < 3; r2++) for (var c2 = 0; c2 < 3; c2++) {
      var on = b === 0 ? 1 : (b === 1 ? (r2 === 0 ? 1 : (r2 === 1 ? -0.6 : 0)) : ((r2 + c2) % 2 ? -1 : 1));
      els.push(S("rect", {x: 352 + c2 * 36, y: by + 14 + r2 * 22, width: 32, height: 18, fill: on >= 0 ? C.teal : C.red, opacity: 0.2 + 0.6 * Math.abs(on)}, g));
    }
    els.push(TX(g, 500, by + 30, bases[b][1], {fill: bases[b][0], fs: 13}));
    if (b === 0) {
      els.push(arrow(g, 245, 200, 325, 165, C.teal, "arrT"));
      els.push(TX(g, 500, by + 55, "kept: this IS GAP", {fill: C.teal, fs: 13}));
    } else {
      els.push(arrow(g, 245, 220, 325, by + 45, C.dim, "arrR", "4 4"));
      els.push(TX(g, 500, by + 55, "discarded by GAP", {fill: C.red, fs: 13}));
    }
  }
  els.push(TX(g, 680, 160, "f_{0,0} = 8", {fill: C.ink, fs: 15}));
  els.push(TX(g, 680, 190, "f_{1,0}, f_{checker} ~ patterns", {fill: C.sub, fs: 13}));
  els.push(TX(g, 680, 240, "SENet's scalar sees", {fill: C.sub, fs: 13}));
  els.push(TX(g, 680, 260, "only the first line.", {fill: C.sub, fs: 13}));
  fade(els, a);
}
},
{
cap: "SENet vs FcaNet: swap the compressor, keep everything else",
foot: "One function changes - compress: GAP becomes n fixed-DCT projections - so the module drops into any SENet implementation.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(TX(g, 50, 130, "SENet", {fill: C.sub, fs: 14}));
  var y1 = 165, boxes1 = ["X (C x H x W)", "GAP", "fc + sigmoid", "scale channels"];
  for (var i = 0; i < 4; i++) {
    els.push(S("rect", {x: 120 + i * 200, y: y1, width: 160, height: 44, fill: C.panel, stroke: C.line, rx: 6}, g));
    els.push(TX(g, 200 + i * 200, y1 + 27, boxes1[i], {fill: C.ink, fs: 13, anchor: "middle"}));
    if (i < 3) els.push(arrow(g, 284 + i * 200, y1 + 22, 314 + i * 200, y1 + 22, C.sub, "arrS"));
  }
  els.push(TX(g, 50, 270, "FcaNet", {fill: C.teal, fs: 14}));
  var y2 = 305, boxes2 = ["X", "split n groups", "x fixed DCT bases", "cat", "fc + sigmoid", "scale"];
  for (var j = 0; j < 6; j++) {
    var x = 60 + j * 145;
    els.push(S("rect", {x: x, y: y2, width: 118, height: 44, fill: j >= 1 && j <= 3 ? "rgba(45,180,160,0.15)" : C.panel, stroke: j >= 1 && j <= 3 ? C.teal : C.line, rx: 6}, g));
    els.push(TX(g, x + 59, y2 + 27, boxes2[j], {fill: C.ink, fs: 12, anchor: "middle"}));
    if (j < 5) els.push(arrow(g, x + 120, y2 + 22, x + 143, y2 + 22, C.sub, "arrS"));
  }
  els.push(TX(g, 145, 380, "each group compressed by its", {fill: C.sub, fs: 13}));
  els.push(TX(g, 145, 400, "own cosine template (LF / TS / NAS)", {fill: C.sub, fs: 13}));
  els.push(chip(g, 620, 380, "+0 parameters", C.teal, 13));
  els.push(chip(g, 620, 415, "+0.04-0.13% FLOPs", C.teal, 13));
  fade(els, a);
}
},
{
cap: "One component at a time: almost everything beats nothing",
foot: "49 probe runs on a 7x7 grid (ResNet-50, 20 epochs): only the highest frequency really hurts - all others within 0.5% of GAP.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 60, 110, 380, 320, "TOP-1 BY SINGLE COMPONENT", C.line));
  els.push(TX(g, 60, 452, "low freq ->", {fill: C.sub, fs: 12}));
  els.push(TX(g, 300, 128, "high freq v", {fill: C.sub, fs: 12}));
  var hot = 76.69, cold = 75.72;
  for (var r = 0; r < 7; r++) for (var c = 0; c < 7; c++) {
    var dist = r + c;
    var acc = dist === 0 ? hot : (dist === 12 ? cold : 76.2 + ((r * 7 + c * 3) % 5) * 0.06);
    var op = dist === 0 ? 1 : (dist === 12 ? 0.35 : 0.55 + 0.3 * (1 - dist / 12));
    els.push(S("rect", {x: 90 + c * 46, y: 150 + r * 38, width: 42, height: 34, fill: dist === 12 ? C.red : C.teal, opacity: op}, g));
    if (dist === 0 || dist === 12) els.push(TX(g, 111 + c * 46, 172 + r * 38, acc.toFixed(2), {fill: C.ink, fs: 11, anchor: "middle"}));
  }
  els.push(TX(g, 480, 160, "76.69 at DC (= GAP)", {fill: C.teal, fs: 14}));
  els.push(TX(g, 480, 200, "75.72 at highest freq", {fill: C.red, fs: 14}));
  els.push(TX(g, 480, 240, "the other 47 components:", {fill: C.sub, fs: 13}));
  els.push(TX(g, 480, 262, "within 0.5% of GAP", {fill: C.sub, fs: 13}));
  els.push(TX(g, 480, 310, "so usable compressors are", {fill: C.teal, fs: 13}));
  els.push(TX(g, 480, 332, "plentiful - combine them!", {fill: C.teal, fs: 13}));
  fade(els, a);
}
},
{
cap: "Fixed cosine prior beats learned compression tensors",
foot: "ResNet-50 Top-1: FD (fixed DCT, FcaNet) outperforms learned tensors whether initialized randomly (LR) or from DCT (LD).",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 60, 110, 560, 320, "TOP-1 ACCURACY (ResNet-50)", C.line));
  var rows = [["SENet (GAP)", 77.86, C.dim], ["FR fixed-random", 77.74, C.dim], ["LR learned-random", 77.91, C.dim], ["LD learned+DCT init", 78.35, C.sub], ["FD fixed DCT (ours)", 78.57, C.teal]];
  for (var i = 0; i < rows.length; i++) {
    var y = 160 + i * 50, w = (rows[i][1] - 77.5) * 320;
    els.push(TX(g, 300, y + 18, rows[i][0], {fill: rows[i][2], fs: 13, anchor: "end"}));
    els.push(S("rect", {x: 315, y: y, width: Math.max(w, 6), height: 26, fill: rows[i][2], opacity: 0.85, rx: 3}, g));
    els.push(TX(g, 325 + Math.max(w, 6), y + 18, rows[i][1].toFixed(2), {fill: C.ink, fs: 13}));
  }
  els.push(TX(g, 315, 420, "axis starts at 77.5", {fill: C.sub, fs: 12}));
  els.push(TX(g, 660, 170, "capacity is not", {fill: C.sub, fs: 14}));
  els.push(TX(g, 660, 192, "the story:", {fill: C.sub, fs: 14}));
  els.push(TX(g, 660, 240, "learning the template", {fill: C.sub, fs: 13}));
  els.push(TX(g, 660, 262, "(LD > LR) helps,", {fill: C.sub, fs: 13}));
  els.push(TX(g, 660, 284, "but freezing it at", {fill: C.sub, fs: 13}));
  els.push(TX(g, 660, 306, "DCT helps more (FD", {fill: C.teal, fs: 13}));
  els.push(TX(g, 660, 328, "> LD): the prior is", {fill: C.teal, fs: 13}));
  els.push(TX(g, 660, 350, "the useful part.", {fill: C.teal, fs: 13}));
  fade(els, a);
}
},
{
cap: "Consistent gains at SENet's exact cost",
foot: "Same parameters, same FLOPs - FcaNet wins on ImageNet classification (Top-1) and COCO detection (AP, Faster R-CNN R101).",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 50, 110, 420, 320, "IMAGENET TOP-1, ResNet-50", C.line));
  var imnet = [["ResNet-50", 77.27, C.dim], ["SENet", 77.86, C.sub], ["FcaNet-TS", 78.57, C.teal]];
  for (var i = 0; i < imnet.length; i++) {
    var y = 170 + i * 62, w = (imnet[i][1] - 77.0) * 260;
    els.push(TX(g, 250, y + 16, imnet[i][0], {fill: imnet[i][2], fs: 13, anchor: "end"}));
    els.push(S("rect", {x: 262, y: y, width: Math.max(w, 6), height: 24, fill: imnet[i][2], opacity: 0.85, rx: 3}, g));
    els.push(TX(g, 272 + Math.max(w, 6), y + 16, imnet[i][1].toFixed(2), {fill: C.ink, fs: 13}));
  }
  els.push(TX(g, 80, 380, "+0.71 Top-1 over SENet", {fill: C.teal, fs: 14}));
  els.push(TX(g, 80, 402, "at 28.07 M params, 4.13 G FLOPs", {fill: C.sub, fs: 13}));
  els.push(panel(g, 510, 110, 410, 320, "COCO AP, Faster R-CNN R101", C.line));
  var rows = [["ResNet-101", 38.7, C.dim], ["SENet", 39.6, C.sub], ["ECANet", 40.3, C.sub], ["FcaNet-LF", 41.3, C.teal]];
  for (var j = 0; j < rows.length; j++) {
    var y2 = 165 + j * 55, w2 = (rows[j][1] - 38.0) * 130;
    els.push(TX(g, 700, y2 + 16, rows[j][0], {fill: rows[j][2], fs: 13, anchor: "end"}));
    els.push(S("rect", {x: 712, y: y2, width: Math.max(w2, 6), height: 24, fill: rows[j][2], opacity: 0.85, rx: 3}, g));
    els.push(TX(g, 722 + Math.max(w2, 6), y2 + 16, rows[j][1].toFixed(1), {fill: C.ink, fs: 13}));
  }
  els.push(TX(g, 540, 400, "+1.7 AP over SENet", {fill: C.teal, fs: 14}));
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
  subTx = TX(svg, 16, 24, "Qin, Zhang et al., ICCV 2021 - FcaNet", {fill: C.dim, fs: 15});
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