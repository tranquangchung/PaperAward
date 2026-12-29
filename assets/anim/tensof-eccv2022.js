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
    cap: "A scene is a tensor",
    foot: "sample a radiance field on a regular grid and you get one 4D tensor - XYZ axes plus feature channels",
    build: function (g, t) {
      var els = [];
      var a = S("g", {}, g);
      panel(a, 50, 90, 250, 200, "dense grid", C.dim);
      for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++)
        S("rect", {x: 90 + i * 44, y: 130 + j * 32, width: 36, height: 24, rx: 3, fill: C.blue, opacity: 0.35}, a);
      TX(a, 175, 275, "N^3 voxels x channels", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(a);
      var b = S("g", {}, g);
      arrow(g, 310, 190, 370, 190, C.teal, "arrS");
      panel(b, 380, 90, 200, 200, "4D tensor", C.teal);
      for (var k = 0; k < 3; k++)
        S("rect", {x: 420 + k * 10, y: 130 + k * 10, width: 110, height: 110, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 1.6, opacity: 0.9 - k * 0.25}, b);
      TX(b, 480, 275, "modes: X, Y, Z, channels", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(b);
      var c = S("g", {}, g);
      arrow(g, 590, 150, 660, 130, C.teal, "arrS");
      arrow(g, 590, 230, 660, 250, C.blue, "arrS");
      panel(c, 670, 80, 240, 90, "geometry grid G_sigma", C.teal);
      TX(c, 790, 140, "1 channel = density, no decoder", {fill: C.sub, fs: 12, anchor: "middle"});
      panel(c, 670, 200, 240, 90, "appearance grid G_c", C.blue);
      TX(c, 790, 260, "P channels -> S (MLP / SH) -> color", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(c);
      var q = S("g", {}, g);
      panel(q, 150, 330, 660, 80, null, C.orange);
      TX(q, 480, 362, "the grid is huge - but tensors are exactly what linear algebra knows how to compress", {fill: C.ink, fs: 16, anchor: "middle", w: 700});
      TX(q, 480, 390, "TensoRF stores the field as factors and never materializes the grid", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(q);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "CP vs the new vector-matrix decomposition",
    foot: "CP outer-products three vectors per component; VM pairs one vector with one matrix - far more expressive per component",
    build: function (g, t) {
      var els = [];
      var a = S("g", {}, g);
      panel(a, 60, 80, 400, 180, "CP: T = sum_r v1 o v2 o v3", C.purple);
      for (var r = 0; r < 3; r++) {
        S("rect", {x: 100 + r * 60, y: 120, width: 10, height: 90, rx: 3, fill: C.purple, opacity: 0.8}, a);
        S("rect", {x: 130 + r * 60, y: 120, width: 10, height: 90, rx: 3, fill: C.pink, opacity: 0.8}, a);
        S("rect", {x: 160 + r * 60, y: 120, width: 10, height: 90, rx: 3, fill: C.orange, opacity: 0.8}, a);
        TX(a, 135 + r * 60, 232, "+", {fill: C.dim, fs: 14, anchor: "middle"});
      }
      TX(a, 380, 150, "rank-one", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(a, 380, 170, "per mode", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(a, 380, 195, "tiny but weak:", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(a, 380, 212, "needs huge R", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(a);
      var b = S("g", {}, g);
      panel(b, 500, 80, 400, 180, "VM: v o M  (per axis)", C.teal);
      S("rect", {x: 540, y: 120, width: 10, height: 90, rx: 3, fill: C.teal, opacity: 0.85}, b);
      S("rect", {x: 570, y: 120, width: 110, height: 90, rx: 6, fill: C.teal, opacity: 0.3}, b);
      TX(b, 625, 170, "M over", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(b, 625, 186, "Y-Z plane", {fill: C.ink, fs: 12, anchor: "middle"});
      S("rect", {x: 720, y: 120, width: 10, height: 90, rx: 3, fill: C.blue, opacity: 0.85}, b);
      S("rect", {x: 750, y: 120, width: 110, height: 90, rx: 6, fill: C.blue, opacity: 0.3}, b);
      TX(b, 700, 232, "x 3 component types (X, Y, Z)", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(b);
      var c = S("g", {}, g);
      panel(c, 60, 290, 840, 80, null, C.orange);
      TX(c, 480, 322, "each VM component relaxes TWO mode ranks - a structured block term decomposition", {fill: C.ink, fs: 16, anchor: "middle", w: 700});
      TX(c, 480, 350, "memory O(N^3) -> O(N^2); R_sigma and R_c far below the grid resolution", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(c);
      var d = S("g", {}, g);
      panel(d, 60, 400, 400, 90, "appearance grid twist", C.blue);
      TX(d, 260, 440, "channel vectors b_r stacked as columns", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(d, 260, 462, "= shared appearance dictionary B (P x 3Rc)", {fill: C.sub, fs: 12, anchor: "middle"});
      panel(d, 500, 400, 400, 90, "payoff", C.teal);
      TX(d, 700, 440, "VM-48 (8.6 MB) beats every CP model", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(d, 700, 462, "on PSNR while training faster", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(d);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Interpolate the factors, not the grid",
    foot: "linearity makes trilinear interpolation of a component equal linear x bilinear interpolation of its factors",
    build: function (g, t) {
      var els = [];
      var a = S("g", {}, g);
      panel(a, 60, 90, 380, 220, "naive trilinear: 8 reads", C.red);
      for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) for (var k = 0; k < 2; k++)
        S("circle", {cx: 150 + i * 120 + k * 26, cy: 160 + j * 90 - k * 26, r: 7, fill: C.red, opacity: 0.75}, a);
      S("rect", {x: 150, y: 160, width: 120, height: 90, fill: "none", stroke: C.dim, "stroke-width": 1.2}, a);
      S("rect", {x: 176, y: 134, width: 120, height: 90, fill: "none", stroke: C.dim, "stroke-width": 1.2}, a);
      arrow(g, 190, 200, 236, 190, C.red, "arrS");
      TX(a, 250, 250, "8 tensor elements + blend", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(a, 250, 270, "per sample point", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(a);
      var b = S("g", {}, g);
      panel(b, 500, 90, 400, 220, "factor interpolation: 2 reads", C.teal);
      S("line", {x1: 540, y1: 150, x2: 700, y2: 150, stroke: C.teal, "stroke-width": 5, opacity: 0.8}, b);
      S("circle", {cx: 620, cy: 150, r: 7, fill: C.orange}, b);
      TX(b, 620, 132, "v(x): linear", {fill: C.teal, fs: 12, anchor: "middle"});
      S("rect", {x: 540, y: 190, width: 160, height: 80, rx: 6, fill: C.blue, opacity: 0.3}, b);
      S("circle", {cx: 610, cy: 228, r: 7, fill: C.orange}, b);
      TX(b, 620, 288, "M(y,z): bilinear", {fill: C.blue, fs: 12, anchor: "middle"});
      TX(b, 800, 200, "Comp(x) =", {fill: C.ink, fs: 16, anchor: "middle", w: 700});
      TX(b, 800, 226, "v(x) M(y,z)", {fill: C.ink, fs: 16, anchor: "middle", w: 700});
      els.push(b);
      var c = S("g", {}, g);
      panel(c, 60, 340, 840, 70, null, C.orange);
      TX(c, 480, 370, "same values, 4x less work - and the dense grid never has to exist", {fill: C.ink, fs: 16, anchor: "middle", w: 700});
      TX(c, 480, 396, "density: sum of component scalars; appearance: one shared matrix product with B", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(c);
      var d = S("g", {}, g);
      panel(d, 60, 430, 840, 60, "Eqns. 9-15", C.teal);
      TX(d, 480, 466, "pure PyTorch, batched matrix-matrix products, no custom CUDA kernels", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(d);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Grow the factors, coarse to fine",
    foot: "all factors start at 128^3 and are upsampled linearly/bilinearly in log space at five scheduled steps",
    build: function (g, t) {
      var els = [];
      var a = S("g", {}, g);
      panel(a, 60, 90, 840, 130, "training timeline (steps)", C.dim);
      var steps = [2000, 3000, 4000, 5500, 7000];
      var sizes = ["128^3", "160^3", "192^3", "224^3", "256^3", "300^3"];
      S("line", {x1: 100, y1: 170, x2: 860, y2: 170, stroke: C.dim, "stroke-width": 2}, a);
      for (var i = 0; i < steps.length; i++) {
        var x = 140 + i * 145;
        S("circle", {cx: x, cy: 170, r: 6, fill: C.teal}, a);
        TX(a, x, 150, "@" + steps[i], {fill: C.teal, fs: 12, anchor: "middle"});
        TX(a, x, 196, "upsample", {fill: C.sub, fs: 11, anchor: "middle"});
      }
      TX(a, 100, 196, sizes[0], {fill: C.sub, fs: 11, anchor: "start"});
      TX(a, 860, 196, sizes[5], {fill: C.sub, fs: 11, anchor: "end"});
      els.push(a);
      var b = S("g", {}, g);
      panel(b, 60, 250, 400, 150, "what gets upsampled", C.teal);
      S("rect", {x: 100, y: 290, width: 12, height: 70, rx: 3, fill: C.teal, opacity: 0.85}, b);
      TX(b, 106, 380, "v: linear", {fill: C.sub, fs: 11, anchor: "middle"});
      S("rect", {x: 160, y: 290, width: 90, height: 70, rx: 6, fill: C.blue, opacity: 0.3}, b);
      TX(b, 205, 380, "M: bilinear", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(b, 360, 320, "interpolating factors", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(b, 360, 340, "= a valid factorization", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(b, 360, 360, "of the bigger grid", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(b);
      var c = S("g", {}, g);
      panel(c, 500, 250, 400, 150, "why it works", C.orange);
      TX(c, 700, 300, "layout learned cheaply first,", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(c, 700, 322, "detail added only when needed", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(c, 700, 352, "coarse-to-fine cuts total", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(c, 700, 372, "reconstruction time dramatically", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(c);
      var d = S("g", {}, g);
      panel(d, 60, 430, 840, 60, "knobs", C.purple);
      TX(d, 480, 466, "components R = 48...384 and resolution 200^3...500^3 trade quality vs size vs speed per scene", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(d);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "The scoreboard",
    foot: "minute-scale training and megabyte-scale models on a single V100 - equal or better PSNR than day-scale NeRF",
    build: function (g, t) {
      var els = [];
      var a = S("g", {}, g);
      panel(a, 50, 80, 420, 330, "training time (hours, Synthetic-NeRF)", C.dim);
      var yBase = 360;
      bar(a, 90, yBase - 260, 60, yBase, C.red, "~35 h", "NeRF");
      bar(a, 180, yBase - 178, 60, yBase, C.orange, "~24 h", "Plenoxels");
      bar(a, 270, yBase - 3, 60, yBase, C.teal, "17 m", "TensoRF");
      bar(a, 360, yBase - 2, 60, yBase, C.teal, "14 m", "VM-48");
      TX(a, 260, 110, "10-100x faster", {fill: C.ink, fs: 15, anchor: "middle", w: 700});
      els.push(a);
      var b = S("g", {}, g);
      panel(b, 500, 80, 410, 330, "PSNR (Synthetic-NeRF, 30k)", C.dim);
      var yb = 360;
      bar(b, 540, yb - (31.01 - 28) * 60, 60, yb, C.red, "31.01", "NeRF");
      bar(b, 630, yb - (31.95 - 28) * 60, 60, yb, C.orange, "31.95", "DVGO");
      bar(b, 720, yb - (33.14 - 28) * 60, 60, yb, C.teal, "33.14", "VM-192");
      bar(b, 810, yb - (32.39 - 28) * 60, 60, yb, C.blue, "32.39", "VM-48");
      TX(b, 705, 110, "best of both worlds", {fill: C.ink, fs: 15, anchor: "middle", w: 700});
      els.push(b);
      var c = S("g", {}, g);
      panel(c, 50, 430, 270, 70, "compactness", C.teal);
      TX(c, 185, 460, "CP models < 4 MB", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(c, 185, 480, "smaller than NeRF's MLP", {fill: C.sub, fs: 12, anchor: "middle"});
      panel(c, 345, 430, 270, 70, "all three benchmarks", C.blue);
      TX(c, 480, 460, "33.14 / 36.52 / 28.56", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(c, 480, 480, "Synth / T&T / LLFF", {fill: C.sub, fs: 12, anchor: "middle"});
      panel(c, 640, 430, 270, 70, "legacy", C.purple);
      TX(c, 775, 460, "EG3D tri-plane = VM case", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(c, 775, 480, "with constant vectors", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(c);
      fade(els, ease(t * 1.6));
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
  subTx = TX(svg, 40, 84, "Chen, Xu et al., ECCV 2022 - TensoRF", {fill: C.dim, fs: 15});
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