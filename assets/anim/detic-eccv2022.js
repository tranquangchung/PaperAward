var root = null, svg = null, stage = null, titleTx = null, subTx = null, footerTx = null;
var DUR = 2600, HOLD = 500;
var idx = 0, t0 = 0, raf = 0, playing = true, btnG = null, btnTx = null;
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
{cap: "1. Detection knows 1K classes, classification knows 21K", foot: "Box labels are expensive: detection datasets stay small while classification datasets balloon",
build: function (g, t) {
  var e = ease(t);
  var lv = panel(g, 60, 110, 380, 260, "LVIS (detection)", C.blue);
  var h1 = 170 * 0.05 * ease(clamp(t * 2));
  var h2 = 170 * ease(clamp((t - 0.15) * 2));
  bar(lv, 110, 300 - h1, 90, 300, C.dim, "~1K classes", "vocab");
  bar(lv, 260, 300 - h2, 90, 300, C.blue, "120K images", "images");
  fade([lv], clamp(t * 4));
  var im = panel(g, 520, 110, 380, 260, "ImageNet-21K (classification)", C.orange);
  var h3 = 170 * ease(clamp((t - 0.3) * 2));
  var h4 = 170 * ease(clamp((t - 0.45) * 2));
  bar(im, 570, 300 - h3, 90, 300, C.orange, "21K classes", "vocab");
  bar(im, 720, 300 - h4, 90, 300, C.purple, "14M images", "images");
  fade([im], clamp((t - 0.25) * 4));
  arrow(g, 445, 220, 515, 220, C.red, "arrR");
  var gap = TX(g, 480, 195, "20x", {fill: C.red, fs: 18, anchor: "middle", w: 800});
  var msg = TX(g, 480, 420, "a detector trained on boxes cannot name what it never saw boxed", {fill: C.ink, fs: 14, anchor: "middle", w: 700});
  fade([gap], clamp((e - 0.55) * 3));
  fade([msg], clamp((e - 0.7) * 3));
}},
{cap: "2. Two ways to use an image label", foot: "prediction-based assignment picks the box the model likes; Detic picks the biggest box",
build: function (g, t) {
  var e = ease(t);
  var p = panel(g, 50, 100, 420, 320, "prediction-based (YOLO9000, DLWL)", C.red);
  var boxes = [[70, 140, 60, 50], [160, 130, 110, 90], [310, 150, 70, 60], [120, 250, 80, 70]];
  for (var i = 0; i < boxes.length; i++) {
    var b = boxes[i];
    S("rect", {x: b[0], y: b[1], width: b[2], height: b[3], rx: 3, fill: "none", stroke: C.dim, "stroke-width": 1.4}, p);
  }
  var hop = Math.floor(clamp(e * 1.4) * 4) % 4;
  var sel = boxes[hop];
  S("rect", {x: sel[0] - 3, y: sel[1] - 3, width: sel[2] + 6, height: sel[3] + 6, rx: 4, fill: "none", stroke: C.red, "stroke-width": 2.4}, p);
  TX(p, 240, 245, "?", {fill: C.red, fs: 30, w: 800, anchor: "middle"});
  TX(p, 70, 300, "label -> best-scored box", {fill: C.sub, fs: 12});
  TX(p, 70, 322, "chicken and egg: novel classes never score high", {fill: C.sub, fs: 11});
  TX(p, 70, 344, "so the label never reaches them", {fill: C.dim, fs: 11});
  fade([p], clamp(t * 4));
  var q = panel(g, 500, 100, 410, 320, "Detic: fixed max-size target", C.teal);
  var big = [560, 135, 150, 110];
  S("rect", {x: big[0], y: big[1], width: big[2], height: big[3], rx: 3, fill: C.teal, opacity: 0.14, stroke: C.teal, "stroke-width": 2.4}, q);
  S("rect", {x: 750, y: 160, width: 70, height: 55, rx: 3, fill: "none", stroke: C.dim, "stroke-width": 1.4}, q);
  S("rect", {x: 600, y: 270, width: 90, height: 60, rx: 3, fill: "none", stroke: C.dim, "stroke-width": 1.4}, q);
  var lab = TX(q, 635, 128, "image label: 'lion'", {fill: C.ink, fs: 13, anchor: "middle", w: 700});
  arrow(q, 635, 134, 635, 132, C.teal, "arrT");
  TX(q, 520, 300, "label -> largest box, always", {fill: C.sub, fs: 12});
  TX(q, 520, 322, "consistent every iteration,", {fill: C.dim, fs: 11});
  TX(q, 520, 340, "covers 92.8% of targets (vs 69.0%)", {fill: C.teal, fs: 11, w: 700});
  fade([q], clamp((t - 0.25) * 4));
  fade([lab], clamp((e - 0.5) * 3));
}},
{cap: "3. One objective, two data streams", foot: "boxes train everything; image labels train only the classifier on one region",
build: function (g, t) {
  var e = ease(t);
  var det = panel(g, 50, 100, 300, 120, "LVIS images (boxes)", C.blue);
  TX(det, 70, 155, "L = Lrpn + Lreg + Lcls", {fill: C.ink, fs: 14, w: 700});
  fade([det], clamp(t * 4));
  var cls = panel(g, 50, 250, 300, 120, "IN-L / CC images (labels)", C.orange);
  TX(cls, 70, 305, "L = 0.1 * BCE(W f_j, c)", {fill: C.ink, fs: 14, w: 700});
  TX(cls, 70, 330, "j = argmax_j size(b_j)", {fill: C.sub, fs: 12});
  fade([cls], clamp((t - 0.15) * 4));
  arrow(g, 355, 160, 470, 230, C.blue, "arrB");
  arrow(g, 355, 310, 470, 250, C.orange, "arrO");
  var det2 = panel(g, 475, 180, 200, 120, "shared detector", C.purple);
  var w = TX(det2, 495, 235, "classifier W", {fill: C.purple, fs: 13, w: 700});
  TX(det2, 495, 258, "= CLIP text", {fill: C.sub, fs: 11});
  TX(det2, 495, 274, "embeddings", {fill: C.sub, fs: 11});
  fade([det2], clamp((t - 0.3) * 4));
  arrow(g, 680, 240, 760, 240, C.purple, "arrP");
  var out = panel(g, 765, 180, 150, 120, "output", C.teal);
  TX(out, 785, 235, "up to", {fill: C.sub, fs: 12});
  TX(out, 785, 258, "21K classes", {fill: C.teal, fs: 15, w: 800});
  fade([out], clamp((t - 0.45) * 4));
  fade([w], clamp((e - 0.5) * 3));
  var note = TX(g, 480, 430, "1:1 mini-batch sampling; same-dataset images grouped per GPU", {fill: C.dim, fs: 12, anchor: "middle"});
  fade(note, clamp((e - 0.7) * 3));
}},{cap: "4. Novel-class gain on LVIS (Table 1)", foot: "image labels lift mask mAP on novel classes far more than overall mAP",
build: function (g, t) {
  var e = ease(t);
  var names = ["baseline", "DLWL*", "YOLO9000", "Detic", "fully sup."];
  var nov = [16.3, 18.2, 20.4, 24.6, 25.5];
  var cols = [C.dim, C.dim, C.dim, C.teal, C.blue];
  var panel1 = panel(g, 60, 100, 840, 320, "mask AP on LVIS novel classes", C.panel);
  for (var i = 0; i < 5; i++) {
    var vis = ease(clamp((t - 0.12 * i) * 2.2));
    var h = 200 * (nov[i] / 30) * vis;
    bar(panel1, 120 + i * 150, 320 - h, 80, 320, cols[i], nov[i].toFixed(1), names[i]);
  }
  TX(panel1, 100, 90, "Detic max-size 24.6 vs baseline 16.3", {fill: C.teal, fs: 13, w: 700});
  var msg = TX(g, 480, 448, "novel = 337 rare LVIS classes; overall AP moves 30.0 -> 32.4", {fill: C.dim, fs: 12, anchor: "middle"});
  fade([msg], clamp((e - 0.8) * 5));
}},
{cap: "5. 21K labels transfer to other datasets (Table 4)", foot: "finetuning with IN-21K closes most of the gap to oracle classifiers",
build: function (g, t) {
  var e = ease(t);
  var p = panel(g, 60, 100, 840, 300, "mask AP transfer from LVIS-trained Swin-B", C.panel);
  TX(p, 90, 90, "Objects365", {fill: C.ink, fs: 13, w: 700});
  var o0 = 180 * (19.1 / 32), o1 = 180 * (21.5 / 32), oo = 180 * (31.2 / 32);
  var v0 = ease(clamp(t * 2)), v1 = ease(clamp((t - 0.2) * 2)), vo = ease(clamp((t - 0.35) * 2));
  bar(p, 100, 250 - o0 * v0, 52, 250, C.dim, "19.1", "BoxSup");
  bar(p, 170, 250 - o1 * v1, 52, 250, C.teal, "21.5", "Detic 21K");
  bar(p, 240, 250 - oo * vo, 52, 250, C.purple, "31.2", "oracle");
  TX(p, 420, 90, "OpenImages", {fill: C.ink, fs: 13, w: 700});
  var i0 = 180 * ((46.2 - 40) / 32), i1 = 180 * ((55.2 - 40) / 32), io = 180 * ((69.9 - 40) / 32);
  var w0 = ease(clamp((t - 0.15) * 2)), w1 = ease(clamp((t - 0.35) * 2)), wo = ease(clamp((t - 0.5) * 2));
  bar(p, 450, 250 - i0 * w0, 52, 250, C.dim, "46.2", "BoxSup");
  bar(p, 520, 250 - i1 * w1, 52, 250, C.teal, "55.2", "Detic 21K");
  bar(p, 590, 250 - io * wo, 52, 250, C.purple, "69.9", "oracle");
  TX(p, 450, 262, "OpenImages bars start at AP 40 for contrast", {fill: C.dim, fs: 10});
  var msg = TX(g, 480, 445, "Detic reaches 70-80% of oracle AP without any extra box labels", {fill: C.ink, fs: 14, anchor: "middle", w: 700});
  fade([msg], clamp((e - 0.6) * 3));
}}
];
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
  subTx = TX(svg, 16, 24, "Zhou, Girdhar et al., ECCV 2022 - Detic", {fill: C.dim, fs: 15});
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