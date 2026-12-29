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
{
cap: "Exponential gates: sigmoid vs exp",
foot: "sLSTM replaces sigmoid input/forget gates with exp activations; a running-max stabilizer m keeps the products bounded (Sec 2.2).",
build: function (g, t) {
  var e = ease(t), x0 = 100, y0 = 340, w = 380, h = 210;
  panel(g, 70, 92, 460, 300, "", C.line);
  S("line", {x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: C.line, "stroke-width": 1.4}, g);
  S("line", {x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: C.line, "stroke-width": 1.4}, g);
  TX(g, x0 + w - 4, y0 - 8, "gate input x", {fill: C.dim, fs: 11, anchor: "end"});
  TX(g, x0 + 8, y0 - h + 16, "gate value", {fill: C.dim, fs: 11});
  var npts = Math.max(2, Math.round(44 * e));
  var sig = "", ex = "";
  for (var i = 0; i <= npts; i++) {
    var x = -4 + 8 * i / 44;
    var sx = x0 + (i / 44) * w;
    var sy = y0 - (1 / (1 + Math.exp(-x))) * h * 0.9;
    sig += sx + "," + sy + " ";
    var ev = (Math.exp(x) - 0.1) / (Math.exp(4) - 0.1);
    var ey = y0 - Math.max(0, Math.min(1, ev)) * h * 0.92;
    ex += sx + "," + ey + " ";
  }
  S("polyline", {points: sig, fill: "none", stroke: C.blue, "stroke-width": 2.2}, g);
  S("polyline", {points: ex, fill: "none", stroke: C.teal, "stroke-width": 2.2}, g);
  if (e > 0.6) {
    TX(g, x0 + 250, y0 - 185, "sigmoid: saturates at 1", {fill: C.blue, fs: 12});
    TX(g, x0 + 210, y0 - 40, "exp: keeps growing", {fill: C.teal, fs: 12});
  }
  var side = S("g", {opacity: ease((t - 0.45) * 2.2)}, g);
  panel(side, 560, 110, 330, 110, "WHY IT MATTERS", C.orange);
  TX(side, 578, 148, "sigmoid forget gates cap retention:", {fill: C.sub, fs: 12});
  TX(side, 578, 170, "gate product decays too fast for long", {fill: C.sub, fs: 12});
  TX(side, 578, 192, "hori-  exp gates keep memory alive.", {fill: C.sub, fs: 12});
  panel(side, 560, 250, 330, 100, "STABILIZER", C.purple);
  TX(side, 578, 288, "m tracks running max of log-gates;", {fill: C.sub, fs: 12});
  TX(side, 578, 310, "divide by exp(m) before exponentiating", {fill: C.sub, fs: 12});
  TX(side, 578, 332, "so no overflow, no underflow.", {fill: C.sub, fs: 12});
}}
,
{
cap: "sLSTM: the normalizer bounds the readout",
foot: "TOY steps: with f = 0.5, i = 0.8 the raw cell c grows past 1, but h = o * (c / max(n, 1)) stays bounded.",
build: function (g, t) {
  var e = ease(t);
  TX(g, 70, 108, "TOY values - not from the paper.  n_t = f*n + i ,  c_t = f*c + i ,  f = 0.5, i = 0.8", {fill: C.orange, fs: 13});
  var steps = [
    {s: "t=1", c: 0.8, n: 0.8, h: 0.8},
    {s: "t=2", c: 1.2, n: 1.2, h: 1.0},
    {s: "t=3", c: 1.4, n: 1.4, h: 1.0},
    {s: "t=4", c: 1.5, n: 1.5, h: 1.0}
  ];
  for (var i = 0; i < steps.length; i++) {
    var st = steps[i], a = ease((t - i * 0.18) * 3);
    if (a <= 0) continue;
    var x = 90 + i * 215, g2 = S("g", {opacity: a}, g);
    panel(g2, x, 140, 175, 230, st.s, C.blue);
    var hc = st.c / 2 * 150 * a, hn = st.n / 2 * 150 * a, hh = st.h / 2 * 150 * a;
    bar(g2, x + 22, 350 - hc, 34, 350, C.red, st.c.toFixed(1), "c (raw)");
    bar(g2, x + 68, 350 - hn, 34, 350, C.blue, st.n.toFixed(1), "n");
    bar(g2, x + 114, 350 - hh, 34, 350, C.teal, st.h.toFixed(2), "h = c/n");
  }
  var note = S("g", {opacity: ease((t - 0.7) * 3)}, g);
  TX(g, 70, 420, "Raw memory drifts past the LSTM range; dividing by the accumulated gate sum n keeps the", {fill: C.sub, fs: 13});
  TX(g, 70, 440, "hidden state in a sane range, which is what lets exponential gates run for thousands of steps.", {fill: C.sub, fs: 13});
}}
,
{
cap: "mLSTM: a 2x2 covariance memory, write then read",
foot: "TOY numbers: C <- f*C + i*v*k^T  (outer product); readout h = o * (C q / max(|n^T q|, 1)).",
build: function (g, t) {
  var e = ease(t);
  TX(g, 70, 104, "TOY matrix - not from the paper.  Real mLSTM uses d x d memory per head.", {fill: C.orange, fs: 13});
  var writes = [
    {s: "write 1", k: "k=[1,0]", v: "v=[1,2]", f: "f=1", cell: [["1", "0"], ["2", "0"]], col: C.teal},
    {s: "write 2", k: "k=[0,1]", v: "v=[3,0]", f: "f=0.5", cell: [["0.5", "3"], ["1", "0"]], col: C.blue}
  ];
  for (var i = 0; i < writes.length; i++) {
    var w = writes[i], a = ease((t - i * 0.22) * 3);
    if (a <= 0) continue;
    var g2 = S("g", {opacity: a}, g);
    var x = 70 + i * 260;
    panel(g2, x, 130, 230, 150, w.s, w.col);
    TX(g2, x + 16, 170, w.k + "  " + w.v, {fill: C.sub, fs: 12});
    TX(g2, x + 16, 192, "C <- " + w.f + " * C + i * v k^T", {fill: C.sub, fs: 12});
    for (var r = 0; r < 2; r++) for (var c2 = 0; c2 < 2; c2++) {
      S("rect", {x: x + 60 + c2 * 56, y: 208 + r * 34, width: 50, height: 28, rx: 4, fill: w.col, opacity: 0.22 * a}, g2);
      TX(g2, x + 85 + c2 * 56, 228 + r * 34, w.cell[r][c2], {fill: C.ink, fs: 13, anchor: "middle", w: 700});
    }
    if (i === 0) arrow(g2, x + 234, 205, x + 258, 205, C.sub, "arrS");
  }
  var rd = S("g", {opacity: ease((t - 0.55) * 2.6)}, g);
  panel(rd, 610, 130, 280, 150, "READOUT", C.purple);
  TX(rd, 628, 170, "q = [1, 0]", {fill: C.sub, fs: 12});
  TX(rd, 628, 192, "C q = [0.5, 1]", {fill: C.ink, fs: 12});
  TX(rd, 628, 214, "n^T q = 0.5 < 1  ->  divide by 1", {fill: C.sub, fs: 12});
  TX(rd, 628, 240, "h = [0.5, 1]", {fill: C.teal, fs: 14, w: 700});
  var note = S("g", {opacity: ease((t - 0.75) * 3)}, g);
  TX(g, 70, 330, "Keys address memory like attention's K-V store, but compressed into one d x d matrix:", {fill: C.sub, fs: 13});
  TX(g, 70, 352, "no key-value cache grows with length, so mLSTM keeps constant memory at any context.", {fill: C.sub, fs: 13});
  chip(g, 70, 380, "covariance update = sum of outer products", C.orange, 12);
}},
{
cap: "Why one variant trains fast and the other does not",
foot: "sLSTM memory mixing couples cells sequentially (kernel under 2x slower); mLSTM rewrites as an associative scan over matrix states.",
build: function (g, t) {
  var e = ease(t);
  TX(g, 70, 104, "sLSTM: memory mixing h_t depends on h_{t-1} - one kernel walks the sequence", {fill: C.blue, fs: 14});
  var n = 8;
  for (var i = 0; i < n; i++) {
    var a = ease((t - i * 0.07) * 3);
    if (a <= 0) continue;
    var x = 80 + i * 100, g2 = S("g", {opacity: a}, g);
    S("rect", {x: x, y: 124, width: 64, height: 40, rx: 6, fill: C.blue, opacity: 0.25 * a}, g2);
    TX(g2, x + 32, 149, "c" + (i + 1), {fill: C.ink, fs: 13, anchor: "middle"});
    if (i > 0) arrow(g2, x - 18, 144, x - 2, 144, C.blue, "arrB");
  }
  chip(g, 80, 182, "sequential kernel: <2x slower than mLSTM (Sec 4.3)", C.orange, 12);
  var rowB = S("g", {opacity: ease((t - 0.45) * 2.6)}, g);
  TX(rowB, 70, 250, "mLSTM: no hidden mixing - recurrence is a scan, all cells combine in parallel", {fill: C.teal, fs: 14});
  for (var j = 0; j < n; j++) {
    var b = ease((t - 0.5 - j * 0.045) * 3.2);
    if (b <= 0) continue;
    var x2 = 80 + j * 100, g3 = S("g", {opacity: b}, rowB);
    S("rect", {x: x2, y: 270, width: 64, height: 40, rx: 6, fill: C.teal, opacity: 0.25 * b}, g3);
    TX(g3, x2 + 32, 295, "M" + (j + 1), {fill: C.ink, fs: 13, anchor: "middle"});
    if (j < n - 1) {
      arrow(rowB, x2 + 66, 268, x2 + 66 + 50, 254, C.dim, null, "3 3");
      arrow(rowB, x2 + 66, 312, x2 + 66 + 50, 326, C.dim, null, "3 3");
    }
  }
  var comb = S("g", {opacity: ease((t - 0.85) * 4)}, rowB);
  TX(comb, 480, 356, "associative combine: M1 x M2 x ... x M8 in log-depth", {fill: C.teal, fs: 12, anchor: "middle"});
}}
,
{
cap: "Better offsets at scale, constant memory at inference",
foot: "125M ppl, 300B tokens (Table 3): xLSTM[7:1] 14.60, xLSTM[1:0] 14.63, Mamba 15.08, Llama 15.89, RWKV-4 16.66 - lower is better.",
build: function (g, t) {
  var e = ease(t);
  TX(g, 70, 104, "validation perplexity, 125M params / 300B tokens (Table 3)", {fill: C.sub, fs: 13});
  var data = [
    {lab: "RWKV-4", v: 16.66, col: C.dim},
    {lab: "Llama", v: 15.89, col: C.blue},
    {lab: "Mamba", v: 15.08, col: C.purple},
    {lab: "xLSTM[1:0]", v: 14.63, col: C.teal},
    {lab: "xLSTM[7:1]", v: 14.60, col: C.teal}
  ];
  var base = 380, scale = 260 / 18;
  for (var i = 0; i < data.length; i++) {
    var d = data[i], a = ease((t - i * 0.12) * 3);
    if (a <= 0) continue;
    var x = 90 + i * 118, g2 = S("g", {opacity: a}, g);
    var h = (18 - d.v) * 0 + (d.v - 13) * scale * a;
    bar(g2, x, base - h, 66, base, d.col, d.v.toFixed(2), "");
    TX(g2, x + 33, base + 18, d.lab, {fill: C.sub, fs: 12, anchor: "middle"});
  }
  var right = S("g", {opacity: ease((t - 0.6) * 2.5)}, g);
  panel(right, 640, 120, 250, 130, "GENERATION", C.orange);
  TX(right, 658, 158, "mLSTM state: d x d, fixed", {fill: C.sub, fs: 12});
  TX(right, 658, 180, "-> constant memory, linear time", {fill: C.sub, fs: 12});
  TX(right, 658, 206, "Llama: KV cache grows with length", {fill: C.sub, fs: 12});
  TX(right, 658, 228, "-> quadratic attention cost", {fill: C.sub, fs: 12});
  chip(right, 658, 268, "xLSTM[1:0]: highest throughput (Fig 9)", C.teal, 12);
  var note = S("g", {opacity: ease((t - 0.8) * 3)}, g);
  TX(g, 70, 440, "Same scaling slopes as Mamba but a better offset (Fig 8); at 16k context ppl drops to 8.92 (Fig 7).", {fill: C.sub, fs: 13});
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
  subTx = TX(svg, 16, 24, "Beck, Pöppel et al., NeurIPS 2024 - xLSTM", {fill: C.dim, fs: 15});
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