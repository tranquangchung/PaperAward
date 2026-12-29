var root = null, svg = null, stage = null, titleTx = null, subTx = null, footerTx = null;
var DUR = 2600, HOLD = 500;
var idx = 0, t0 = 0, raf = 0, playing = true, btnG = null, btnTx = null;(function () {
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
cap: "Frozen weights, more examples: accuracy climbs",
foot: "English to Bemba / Kurdish test chrF2++ (base vs 997-shot, Fig 13): gains of +15.3 and +4.5 over 1-shot prompts.",
build: function (g, t) {
  var e = ease(t), base = 400;
  var data = [
    {x: 140, b: 28.3, m: 47.2, lab: "English to Bemba", gain: "+15.3 vs 1-shot"},
    {x: 560, b: 39.5, m: 44.0, lab: "English to Kurdish", gain: "+4.5 vs 1-shot"}
  ];
  TX(g, 60, 96, "test chrF2++ (%) - Gemini 1.5 Pro, greedy decoding, KV cache", {fill: C.sub, fs: 14});
  for (var i = 0; i < data.length; i++) {
    var d = data[i];
    S("line", {x1: d.x - 30, y1: base, x2: d.x + 220, y2: base, stroke: C.line, "stroke-width": 1.5}, g);
    var hb = (d.b / 50) * 260 * e, hm = (d.m / 50) * 260 * e;
    bar(g, d.x, base - hb, 70, base, C.dim, d.b.toFixed(1), "base");
    bar(g, d.x + 100, base - hm, 70, base, C.teal, d.m.toFixed(1), "997-shot");
    chip(g, d.x + 30, base - hm - 40, d.gain, C.orange, 12);
    TX(g, d.x + 85, base + 44, d.lab, {fill: C.ink, fs: 13, anchor: "middle"});
  }
  chip(g, 60, 452, "weights never change", C.purple, 12);
}}
,
{
cap: "Nested prompts: every K contains all smaller K",
foot: "8192 shots is about 540K tokens, 997 dev shots about 85K. Nesting makes raising K only add information.",
build: function (g, t) {
  var rows = [
    {k: "K = 4", n: 4, tok: ""},
    {k: "K = 64", n: 6, tok: ""},
    {k: "K = 997", n: 9, tok: "~85K tokens"},
    {k: "K = 8192", n: 13, tok: "~540K tokens"}
  ];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i], y = 104 + i * 76, a = ease((t - i * 0.16) * 3.2);
    if (a <= 0) continue;
    var g2 = S("g", {opacity: a}, g);
    TX(g2, 60, y + 26, r.k, {fill: C.ink, fs: 15, w: 700});
    var nb = Math.max(3, Math.round(r.n * a));
    for (var j = 0; j < nb; j++) {
      var col = j < 3 ? C.teal : C.blue;
      S("rect", {x: 170 + j * 46, y: y, width: 40, height: 30, rx: 4, fill: col, opacity: 0.8}, g2);
    }
    if (r.tok && a > 0.9) TX(g2, 170 + r.n * 46 + 12, y + 22, r.tok, {fill: C.orange, fs: 12});
  }
  var lg = S("g", {opacity: ease(t * 2)}, g);
  S("rect", {x: 60, y: 428, width: 14, height: 10, fill: C.teal}, lg);
  TX(lg, 80, 438, "shared prefix (in every smaller K)", {fill: C.ink, fs: 11});
  S("rect", {x: 330, y: 428, width: 14, height: 10, fill: C.blue}, lg);
  TX(lg, 350, 438, "new demonstrations at this K", {fill: C.ink, fs: 11});
}}
,
{
cap: "Three sources of shots: human, reinforced, unsupervised",
foot: "Reinforced ICL keeps rationales only when their final answer is correct; unsupervised ICL shows bare unsolved inputs.",
build: function (g, t) {
  var e = ease(t), cols = [
    {x: 60, title: "human examples", body: "annotated (input, output) pairs", col: C.blue},
    {x: 360, title: "model + answer check", body: "10 CoT rationales, keep correct", col: C.teal},
    {x: 660, title: "no labels at all", body: "unsolved inputs only", col: C.purple}
  ];
  for (var i = 0; i < cols.length; i++) {
    var c = cols[i], a = ease((t - i * 0.14) * 3);
    if (a <= 0) continue;
    var g2 = S("g", {opacity: a}, g);
    panel(g2, c.x, 96, 240, 96, c.title, c.col);
    TX(g2, c.x + 16, 132, c.body, {fill: C.sub, fs: 12});
    arrow(g2, c.x + 120, 196, c.x + 120, 250, c.col, "arr" + ["B", "T", "P"][i]);
    if (i === 1) {
      for (var j = 0; j < 10; j++) {
        var keep = j < 3;
        S("circle", {cx: c.x + 30 + j * 20, cy: 162, r: 6, fill: keep ? C.teal : C.red, opacity: keep ? 0.9 : 0.55 * a}, g2);
      }
      TX(g2, c.x + 16, 210, "3 of 10 rationales survive the filter", {fill: C.orange, fs: 11});
    }
  }
  var pb = S("g", {opacity: ease((t - 0.5) * 2.5)}, g);
  panel(pb, 280, 254, 400, 64, "", C.line);
  TX(pb, 300, 282, "prompt = preamble + shots + format", {fill: C.ink, fs: 14, w: 700});
  TX(pb, 300, 304, "+ held-out test input", {fill: C.sub, fs: 12});
  arrow(pb, 480, 322, 480, 360, C.sub, "arrS");
  chip(pb, 380, 366, "frozen Gemini 1.5 Pro, greedy decode", C.sub, 12);
}},{
cap: "Sequential parity: accuracy climbs to 8192 shots",
foot: "20-digit inputs, running-XOR targets, 200 unseen inputs, 3 seeds; above a from-scratch GPT-2 Medium reference.",
build: function (g, t) {
  var e = ease(t), x0 = 100, y0 = 400, x1 = 860, y1 = 120;
  S("line", {x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 1.5}, g);
  S("line", {x1: x0, y1: y0, x2: x0, y2: 90, stroke: C.line, "stroke-width": 1.5}, g);
  TX(g, x0 - 12, 100, "100%", {fill: C.dim, fs: 11, anchor: "end"});
  TX(g, x0 - 12, y0 + 4, "0%", {fill: C.dim, fs: 11, anchor: "end"});
  var shots = ["1", "64", "256", "1024", "4096", "8192"];
  for (var i = 0; i < shots.length; i++) {
    TX(g, x0 + 20 + i * 150, y0 + 22, shots[i], {fill: C.sub, fs: 11, anchor: "middle"});
  }
  TX(g, 480, y0 + 46, "shots in prompt", {fill: C.sub, fs: 12, anchor: "middle"});
  var ref = 268;
  S("line", {x1: x0, y1: ref, x2: x1 - 40, y2: ref, stroke: C.red, "stroke-width": 1.4, "stroke-dasharray": "6 5", opacity: 0.8}, g);
  TX(g, x1 - 30, ref + 4, "GPT-2 Med", {fill: C.red, fs: 11, anchor: "end"});
  var P = [[x0 + 20, 392], [x0 + 170, 330], [x0 + 320, 286], [x0 + 470, 252], [x0 + 620, 226], [x0 + 750, 210]];
  var seg = e * (P.length - 1), k = Math.floor(seg), fr = seg - k;
  var pts = [P[0].join(",")];
  for (var j = 1; j <= k && j < P.length; j++) pts.push(P[j].join(","));
  if (k < P.length - 1) {
    var ax = P[k][0] + (P[k + 1][0] - P[k][0]) * fr, ay = P[k][1] + (P[k + 1][1] - P[k][1]) * fr;
    pts.push(ax.toFixed(1) + "," + ay.toFixed(1));
  }
  S("polyline", {points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 3}, g);
  for (var j2 = 0; j2 <= k && j2 < P.length; j2++) {
    S("circle", {cx: P[j2][0], cy: P[j2][1], r: 4, fill: C.teal}, g);
  }
  if (e > 0.85) chip(g, x0 + 430, 140, "almost monotone in shots", C.teal, 12);
}}
,
{
cap: "Controls: only new information helps",
foot: "Left: repeating 25 examples to 1000 stays flat. Right: runtime linear in shots; NLL can fall while accuracy falls.",
build: function (g, t) {
  var e = ease(t);
  panel(g, 50, 92, 400, 300, "", C.line);
  TX(g, 70, 122, "repetition control (MT)", {fill: C.ink, fs: 14, w: 700});
  var bx = 80, by = 350;
  S("line", {x1: bx, y1: by, x2: bx + 340, y2: by, stroke: C.line}, g);
  var dist = [[0, 330], [100, 280], [200, 240], [300, 210], [340, 200]];
  var rep = [[0, 330], [100, 322], [200, 320], [300, 318], [340, 318]];
  var segd = e * (dist.length - 1), kd = Math.floor(segd), fd = segd - kd;
  var pd = [dist[0].join(",")];
  for (var j = 1; j <= kd && j < dist.length; j++) pd.push((bx + dist[j][0]) + "," + (by - (by - dist[j][1]) * 1) + "");
  if (kd < dist.length - 1) {
    var qx = dist[kd][0] + (dist[kd + 1][0] - dist[kd][0]) * fd;
    var qy = dist[kd][1] + (dist[kd + 1][1] - dist[kd][1]) * fd;
    pd.push((bx + qx) + "," + qy);
  }
  S("polyline", {points: pd.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.6}, g);
  var pr = [rep[0].join(",")];
  for (var j2 = 1; j2 < rep.length; j2++) pr.push((bx + rep[j2][0]) + "," + rep[j2][1]);
  S("polyline", {points: pr.join(" "), fill: "none", stroke: C.red, "stroke-width": 2.2, "stroke-dasharray": "5 4", opacity: 0.85}, g);
  TX(g, bx + 150, 176, "distinct examples rise", {fill: C.teal, fs: 11});
  TX(g, bx + 150, 296, "25 examples repeated: flat", {fill: C.red, fs: 11});
  panel(g, 500, 92, 410, 300, "", C.line);
  TX(g, 520, 122, "runtime and diagnostics", {fill: C.ink, fs: 14, w: 700});
  var rb = 350, rx = 540;
  S("line", {x1: rx, y1: rb, x2: rx + 340, y2: rb, stroke: C.line}, g);
  var bars = [40, 80, 120, 160];
  for (var i = 0; i < bars.length; i++) {
    var h = bars[i] * e;
    bar(g, rx + i * 84, rb - h, 44, rb, C.blue, "", (i + 1) + "x shots");
  }
  TX(g, rx + 10, 176, "doubling shots ~ doubling runtime", {fill: C.sub, fs: 11});
  TX(g, rx + 10, 198, "(KV cache; near-constant for small K)", {fill: C.dim, fs: 11});
  chip(g, 520, 404, "NLL falls even when accuracy falls", C.orange, 12);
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
  subTx = TX(svg, 16, 24, "Agarwal, Singh et al., NeurIPS 2024 - Many-Shot ICL", {fill: C.dim, fs: 15});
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