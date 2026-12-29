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
cap: "A scene = one canonical template + one deformation per frame",
foot: "Every frame owns an 8-dim appearance code psi and an 8-dim deformation code omega.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 110, 400, 330, "OBSERVATION FRAME (frame i)", C.line));
  els.push(panel(g, 520, 110, 400, 330, "CANONICAL FRAME (shared)", C.line));
  els.push(TX(g, 70, 160, "phone camera", {fill: C.sub, fs: 13}));
  for (var k = 0; k < 3; k++) {
    els.push(arrow(g, 90, 170, 150 + k * 60, 300 + k * 20, C.sub, "arrS"));
    els.push(S("circle", {cx: 150 + k * 60, cy: 300 + k * 20, r: 4, fill: C.blue}, g));
  }
  els.push(TX(g, 70, 380, "ray samples x", {fill: C.blue, fs: 13}));
  els.push(chip(g, 442, 292, "T(x, ω)", C.teal, 14));
  els.push(arrow(g, 440, 262, 520, 262, C.teal, "arrT"));
  els.push(panel(g, 560, 150, 320, 80, "template NeRF", C.orange));
  els.push(TX(g, 575, 205, "F(x′, d, ψ) → color, σ", {fill: C.ink, fs: 14}));
  els.push(TX(g, 575, 262, "x′ = warped sample", {fill: C.sub, fs: 13}));
  els.push(TX(g, 575, 300, "one template, all frames", {fill: C.sub, fs: 13}));
  els.push(chip(g, 60, 455, "ω → deformation (8-dim)", C.teal, 13));
  els.push(chip(g, 300, 455, "ψ → appearance (8-dim)", C.orange, 13));
  fade(els, a);
}
},
{
cap: "One screw axis = one rigid warp",
foot: "Rotation about an axis plus a slide along it (Chasles): no stretching, ever.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  var th = 0.45, cx = 250, cy = 250, tx = 70, ty = 25;
  for (var i = 0; i < 5; i++) for (var j = 0; j < 4; j++) {
    var x0 = 110 + i * 45, y0 = 150 + j * 45;
    els.push(S("circle", {cx: x0, cy: y0, r: 3, fill: C.dim}, g));
    var dx = x0 - cx, dy = y0 - cy;
    var xr = cx + dx * Math.cos(th) - dy * Math.sin(th) + tx;
    var yr = cy + dx * Math.sin(th) + dy * Math.cos(th) + ty;
    els.push(S("circle", {cx: xr, cy: yr, r: 4, fill: C.teal}, g));
    if (i === 4 && j === 3) els.push(arrow(g, x0, y0, xr, yr, C.orange, "arrO"));
  }
  els.push(TX(g, 110, 420, "grey: observation points   teal: canonical points", {fill: C.sub, fs: 13}));
  els.push(chip(g, 560, 150, "S = (r; v)", C.teal, 15));
  els.push(TX(g, 560, 200, "x′ = e^S x", {fill: C.ink, fs: 16}));
  els.push(TX(g, 560, 225, "Rodrigues: e^[r]×", {fill: C.sub, fs: 13}));
  els.push(TX(g, 560, 262, "translation-only:", {fill: C.red, fs: 13}));
  els.push(TX(g, 560, 282, "T(x)=x+V cannot rotate", {fill: C.red, fs: 13}));
  fade(els, a);
}
},
{
cap: "Pinning the gauge: elastic + background regularizers",
foot: "Elastic punishes stretch; background pins static points; both kill gauge drift.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 110, 420, 300, "NO REGULARIZERS", C.red));
  var pts = [];
  for (var m = 0; m <= 8; m++) pts.push((60 + m * 45) + "," + (300 + 25 * Math.sin(m * 1.3)));
  els.push(S("polyline", {points: pts.join(" "), fill: "none", stroke: C.red, "stroke-width": 1.6, "stroke-dasharray": "5 4"}, g));
  els.push(TX(g, 60, 160, "subject moves; scenery warps", {fill: C.sub, fs: 13}));
  els.push(TX(g, 60, 360, "background drifts to explain motion", {fill: C.red, fs: 13}));
  els.push(panel(g, 500, 110, 420, 300, "ELASTIC + BACKGROUND REG", C.teal));
  els.push(S("line", {x1: 520, y1: 300, x2: 900, y2: 300, stroke: C.teal, "stroke-width": 1.6}, g));
  for (var n = 0; n < 5; n++) els.push(S("circle", {cx: 540 + n * 80, cy: 300, r: 4, fill: C.teal}, g));
  els.push(TX(g, 520, 160, "rigid warps cost zero", {fill: C.sub, fs: 13}));
  els.push(TX(g, 520, 340, "static COLMAP points held in place", {fill: C.teal, fs: 13}));
  els.push(chip(g, 520, 366, "L_el = ρ(‖log Σ‖F, c)", C.teal, 13));
  fade(els, a);
}
},
{
cap: "Coarse-to-fine: switch on low frequencies first",
foot: "Six positional-encoding bands, half-cosine windows, one annealing clock.",
build: function (g, t) {
  var sg = S("g", {}, g);
  var alpha = 6 * ease(t);
  for (var j = 0; j < 6; j++) {
    var w = (1 - Math.cos(Math.PI * clamp(alpha - j, 0, 1))) / 2;
    var y = 130 + j * 50;
    S("rect", {x: 120, y: y, width: 500, height: 26, rx: 4, fill: C.teal, opacity: 0.15 + 0.75 * w}, sg);
    TX(sg, 60, y + 18, "band " + j, {fill: C.sub, fs: 13});
    TX(sg, 640, y + 18, "w=" + w.toFixed(2), {fill: C.ink, fs: 12});
  }
  TX(sg, 120, 470, "α = m·t/N sweeps 0 → 6 over 80K iterations", {fill: C.sub, fs: 13});
  chip(sg, 120, 60, "half-cosine window w_j(α)", C.orange, 13);
  fade([sg], ease(t * 1.6));
}
},
{
cap: "The scoreboard: best LPIPS on all ten sequences",
foot: "Mean LPIPS over validation views; lower is better.",
build: function (g, t) {
  var sg = S("g", {}, g);
  var data = [["NeRF", 0.506, C.dim], ["NeRF+lat", 0.380, C.sub], ["NeuralVol", 0.454, C.dim], ["NSFF", 0.183, C.sub], ["g+Tr", 0.347, C.sub], ["Ours", 0.156, C.teal]];
  for (var i = 0; i < 6; i++) {
    bar(sg, 90 + i * 140, 460 - data[i][1] * 640, 60, 460, data[i][2], data[i][1].toFixed(3), data[i][0]);
  }
  TX(sg, 90, 90, "mean LPIPS (lower better)", {fill: C.sub, fs: 14});
  fade([sg], ease(t * 1.6));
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
  subTx = TX(svg, 40, 84, "Park, Sinha et al., ICCV 2021 - Nerfies", {fill: C.dim, fs: 15});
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