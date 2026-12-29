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
cap: "The core idea: see the scene as VECTORS, not as dense raster grids",
foot: "Rasterized planners predict semantic/occupancy/flow maps (every cell); VAD predicts instance-level vectors - lane dividers, boundaries, agent motions - which are sparse, structured, and cheap.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 90, 330, 220, "RASTERIZED (UniAD-style)", C.line));
  for (var r = 0; r < 6; r++) for (var c = 0; c < 9; c++) {
    var col = (r === 1 || r === 4) ? C.dim : ((c > 2 && c < 6 && r > 1 && r < 4) ? C.sub : C.panel);
    els.push(S("rect", {x: 60 + c * 33, y: 125 + r * 27, width: 30, height: 24, fill: col, stroke: C.bg, "stroke-width": 1}, g));
  }
  els.push(TX(g, 60, 330, "every cell a class - instance identity lost", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 375, 200, 420, 200, C.teal, "arrT"));
  els.push(panel(g, 425, 90, 390, 220, "VECTORIZED (VAD)", C.teal));
  els.push(S("path", {d: "M 450 280 C 520 250, 560 180, 640 140", fill: "none", stroke: C.teal, "stroke-width": 3}, g));
  els.push(S("path", {d: "M 560 290 C 620 260, 660 200, 740 160", fill: "none", stroke: C.teal, "stroke-width": 3}, g));
  els.push(S("path", {d: "M 470 150 L 560 130", fill: "none", stroke: C.orange, "stroke-width": 3, "stroke-dasharray": "6 4"}, g));
  els.push(S("rect", {x: 600, y: 235, width: 46, height: 22, rx: 5, fill: C.blue, opacity: 0.8}, g));
  els.push(TX(g, 610, 250, "van", {fill: C.bg, fs: 11}));
  els.push(S("path", {d: "M 623 235 C 640 210, 660 200, 690 195", fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "4 3"}, g));
  els.push(TX(g, 450, 330, "lane vectors + agent motion vectors", {fill: C.teal, fs: 12}));
  els.push(TX(g, 40, 370, "sparse: hundreds of points", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 392, "instance-level: one vector = one object", {fill: C.ink, fs: 12}));
  els.push(TX(g, 425, 370, "constraints can name objects:", {fill: C.sub, fs: 12}));
  els.push(TX(g, 425, 392, "\"stay 3 m behind THAT van\"", {fill: C.teal, fs: 12}));
  fade(els, a);
}},
{
cap: "Phase 1-2: BEV features, then queries decode vectors",
foot: "Six cameras -> ResNet50 -> BEV encoder (60m x 30m). Map queries emit lane/boundary polylines; agent queries emit multimodal trajectories. No raster outputs anywhere.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 100, 150, 130, "6 CAMERAS", C.line));
  for (var i = 0; i < 6; i++) els.push(S("rect", {x: 55 + (i % 3) * 42, y: 135 + Math.floor(i / 3) * 40, width: 36, height: 30, fill: C.blue, opacity: 0.5, stroke: C.line}, g));
  els.push(arrow(g, 195, 165, 235, 165, C.sub, "arrS"));
  els.push(panel(g, 240, 120, 120, 90, "BACKBONE", C.purple));
  els.push(TX(g, 252, 170, "ResNet50", {fill: C.ink, fs: 12}));
  els.push(arrow(g, 365, 165, 405, 165, C.sub, "arrS"));
  els.push(panel(g, 410, 100, 150, 130, "BEV ENCODER", C.orange));
  for (var r2 = 0; r2 < 4; r2++) for (var c2 = 0; c2 < 5; c2++) els.push(S("rect", {x: 425 + c2 * 25, y: 130 + r2 * 22, width: 22, height: 19, fill: C.dim, opacity: 0.4}, g));
  els.push(TX(g, 425, 250, "60m x 30m grid", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 565, 130, 615, 100, C.teal, "arrT"));
  els.push(arrow(g, 565, 200, 615, 230, C.blue, "arrB"));
  els.push(panel(g, 620, 60, 200, 80, "MAP QUERIES (x100)", C.teal));
  els.push(S("path", {d: "M 635 115 C 680 100, 730 95, 800 85", fill: "none", stroke: C.teal, "stroke-width": 2.5}, g));
  els.push(TX(g, 635, 132, "lane / boundary vectors", {fill: C.sub, fs: 11}));
  els.push(panel(g, 620, 195, 200, 90, "AGENT QUERIES (x300)", C.blue));
  els.push(S("rect", {x: 635, y: 240, width: 34, height: 18, rx: 4, fill: C.blue}, g));
  els.push(S("path", {d: "M 672 249 C 700 240, 730 235, 760 240", fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "4 3"}, g));
  els.push(S("path", {d: "M 672 253 C 700 258, 730 262, 760 258", fill: "none", stroke: C.pink, "stroke-width": 2, "stroke-dasharray": "4 3"}, g));
  els.push(TX(g, 635, 275, "K modes per agent", {fill: C.sub, fs: 11}));
  els.push(TX(g, 40, 330, "the BEV grid stays INTERNAL - it is working memory for the queries,", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 352, "not an output. Everything the planner consumes is vectors + queries.", {fill: C.teal, fs: 12}));
  fade(els, a);
}},
{
cap: "Phase 3: the ego query gathers context, then plans",
foot: "Ego query attends to agent queries (who matters?), then to map queries (what bounds me?), and an MLP head decodes the 3-second trajectory from the command + ego state.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 60, 80, 160, 60, "AGENT QUERIES", C.blue));
  els.push(TX(g, 75, 125, "motion vectors", {fill: C.sub, fs: 11}));
  els.push(panel(g, 60, 170, 160, 60, "MAP QUERIES", C.teal));
  els.push(TX(g, 75, 215, "map vectors", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 225, 110, 290, 150, C.blue, "arrB"));
  els.push(arrow(g, 225, 200, 290, 170, C.teal, "arrT"));
  els.push(panel(g, 295, 120, 170, 80, "EGO QUERY", C.purple));
  els.push(TX(g, 310, 155, "Q_ego attends", {fill: C.ink, fs: 12}));
  els.push(TX(g, 310, 175, "PE: relative pos", {fill: C.sub, fs: 11}));
  els.push(TX(g, 310, 192, "agents, then map", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 470, 160, 515, 160, C.purple, "arrP"));
  els.push(panel(g, 520, 120, 140, 80, "PLAN HEAD", C.orange));
  els.push(TX(g, 532, 152, "tiny MLP", {fill: C.ink, fs: 12}));
  els.push(TX(g, 532, 172, "+ cmd, ego", {fill: C.sub, fs: 11}));
  els.push(TX(g, 532, 189, "status (opt.)", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 665, 160, 710, 160, C.red, "arrR"));
  els.push(panel(g, 715, 110, 110, 100, "3 s PLAN", C.red));
  els.push(S("path", {d: "M 730 190 C 750 170, 770 160, 810 135", fill: "none", stroke: C.red, "stroke-width": 3}, g));
  els.push(TX(g, 727, 228, "ego vector", {fill: C.sub, fs: 11}));
  els.push(TX(g, 60, 290, "cmd = \"Turn Left\" | \"Turn Right\" | \"Go Straight\"", {fill: C.ink, fs: 12}));
  els.push(TX(g, 60, 312, "(HD-map-free navigation - the command replaces the route)", {fill: C.sub, fs: 12}));
  els.push(TX(g, 60, 350, "planning module runtime: 3.4 ms", {fill: C.teal, fs: 13}));
  fade(els, a);
}},
{
cap: "Phase 4 (training only): three vectorized constraints on the plan",
foot: "Hinge losses over vectors teach the planner where safety lives; at inference none of this runs - the lesson is baked into the weights.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  function mini(x, title, color, draw) {
    els.push(panel(g, x, 90, 250, 200, title, color));
    draw(x);
  }
  mini(40, "COLLISION (hinge)", C.red, function (x) {
    els.push(S("rect", {x: x + 30, y: 140, width: 40, height: 20, rx: 4, fill: C.blue}, g));
    els.push(S("rect", {x: x + 150, y: 140, width: 40, height: 20, rx: 4, fill: C.sub}, g));
    els.push(arrow(g, x + 75, 150, x + 145, 150, C.red, "arrR"));
    els.push(TX(g, x + 82, 142, "d < 3.0m?", {fill: C.red, fs: 11}));
    els.push(TX(g, x + 30, 200, "loss = 3.0 - d", {fill: C.ink, fs: 12}));
    els.push(TX(g, x + 30, 220, "longitudinal > lateral", {fill: C.sub, fs: 11}));
  });
  mini(320, "BOUNDARY (hinge)", C.orange, function (x) {
    els.push(S("path", {d: "M " + (x + 30) + " 250 C " + (x + 90) + " 220, " + (x + 140) + " 160, " + (x + 210) + " 130", fill: "none", stroke: C.teal, "stroke-width": 3}, g));
    els.push(S("path", {d: "M " + (x + 20) + " 160 C " + (x + 60) + " 150, " + (x + 90) + " 145, " + (x + 110) + " 150", fill: "none", stroke: C.red, "stroke-width": 2}, g));
    els.push(TX(g, x + 30, 200, "push plan away from", {fill: C.ink, fs: 11}));
    els.push(TX(g, x + 30, 220, "boundary < 1.0m", {fill: C.ink, fs: 11}));
  });
  mini(600, "LANE DIRECTION (angle)", C.purple, function (x) {
    els.push(S("path", {d: "M " + (x + 40) + " 250 L " + (x + 200) + " 240", fill: "none", stroke: C.teal, "stroke-width": 3}, g));
    els.push(S("path", {d: "M " + (x + 40) + " 250 L " + (x + 190) + " 180", fill: "none", stroke: C.purple, "stroke-width": 3}, g));
    els.push(S("path", {d: "M " + (x + 110) + " 245 A 70 70 0 0 0 " + (x + 100) + " 215", fill: "none", stroke: C.red, "stroke-width": 2}, g));
    els.push(TX(g, x + 118, 228, "ang", {fill: C.red, fs: 11}));
    els.push(TX(g, x + 30, 275, "", {fill: C.sub, fs: 11}));
  });
  els.push(TX(g, 40, 330, "L = w1*L_map + w2*L_mot + w3*L_col + w4*L_bd + w5*L_dir + w6*L_imi", {fill: C.ink, fs: 13}));
  els.push(TX(g, 40, 358, "all differentiable -> one end-to-end training run, no post-processing", {fill: C.teal, fs: 12}));
  fade(els, a);
}},
{
cap: "Result: safer AND faster than raster-based SOTA",
foot: "nuScenes open-loop: VAD-Base beats UniAD on ADE and collision while running 2.5x faster; VAD-Tiny reaches 16.8 FPS. Best vision-only closed-loop score on CARLA Town05 Short.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(TX(g, 40, 95, "avg displacement error (m, lower better)", {fill: C.sub, fs: 12}));
  var ade = [["ST-P3", 2.11], ["UniAD", 1.03], ["VAD-Tiny", 0.78], ["VAD-Base", 0.72]];
  for (var i = 0; i < 4; i++) {
    var y = 105 + i * 40, w = ade[i][1] * 130, col = ade[i][0].indexOf("VAD") === 0 ? C.teal : C.dim;
    els.push(S("rect", {x: 40, y: y, width: w, height: 18, rx: 3, fill: col, opacity: 0.85}, g));
    els.push(TX(g, 40 + w + 8, y + 14, ade[i][0] + " " + ade[i][1], {fill: col === C.teal ? C.teal : C.sub, fs: 11}));
  }
  els.push(TX(g, 40, 285, "collision rate (%)", {fill: C.sub, fs: 12}));
  var cr = [["UniAD", 0.31], ["VAD-Base", 0.22]];
  for (var j = 0; j < 2; j++) {
    var y2 = 295 + j * 40, w2 = cr[j][1] * 500, col2 = j === 1 ? C.teal : C.dim;
    els.push(S("rect", {x: 40, y: y2, width: w2, height: 18, rx: 3, fill: col2, opacity: 0.85}, g));
    els.push(TX(g, 40 + w2 + 8, y2 + 14, cr[j][0] + " " + cr[j][1], {fill: col2 === C.teal ? C.teal : C.sub, fs: 11}));
  }
  els.push(panel(g, 430, 95, 400, 240, "SPEED + CLOSED LOOP", C.orange));
  els.push(TX(g, 450, 135, "FPS (RTX 3090 / A100):", {fill: C.ink, fs: 12}));
  els.push(bar(g, 460, 252, 70, 260, C.dim, "1.6", "ST-P3"));
  els.push(bar(g, 560, 251, 70, 260, C.dim, "1.8", "UniAD"));
  els.push(bar(g, 660, 238, 70, 260, C.teal, "4.5", "VAD-Base"));
  els.push(bar(g, 760, 176, 60, 260, C.teal, "16.8", "VAD-Tiny"));
  els.push(TX(g, 450, 300, "", {fill: C.sub, fs: 11}));
  els.push(TX(g, 40, 385, "CARLA Town05 Short: DS 64.29 - best vision-only end-to-end planner", {fill: C.ink, fs: 12}));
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
  subTx = TX(svg, 16, 24, "Jiang, Chen et al., ICCV 2023 - VAD", {fill: C.dim, fs: 15});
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