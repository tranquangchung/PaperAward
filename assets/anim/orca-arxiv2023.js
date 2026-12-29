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
cap: "Answer-only vs explanation traces",
foot: "Orca's bet: imitate the full explanation trace, not just the answer - the student learns the thinking process, not the output alone (Sec 3.1).",
build: function (g, t) {
  var e = ease(t);
  panel(g, 60, 100, 400, 150, "USER QUERY", C.blue);
  TX(g, 80, 140, "\"A bat and ball cost $1.10 total. The bat", {fill: C.sub, fs: 13});
  TX(g, 80, 162, "costs $1 more than the ball. Ball price?", {fill: C.sub, fs: 13});
  TX(g, 80, 200, "5M pooled FLAN-v2 instructions", {fill: C.dim, fs: 12});
  var a = ease((t - 0.2) * 2);
  if (a > 0) {
    var g1 = S("g", {opacity: a}, g);
    panel(g1, 60, 290, 400, 90, "PLAIN ANSWER TUNING", C.dim);
    TX(g1, 80, 330, "\"$0.05\"  - one line, no reasoning", {fill: C.sub, fs: 13});
    TX(g1, 80, 356, "style transfer only; reasoning never seen", {fill: C.dim, fs: 12});
  }
  var b = ease((t - 0.45) * 2);
  if (b > 0) {
    var g2 = S("g", {opacity: b}, g);
    panel(g2, 520, 100, 400, 90, "TEACHER + SYSTEM MESSAGE", C.purple);
    TX(g2, 540, 136, "GPT-4 answers under a crafted system prompt", {fill: C.sub, fs: 12});
    TX(g2, 540, 160, "(e.g., think step by step, then answer)", {fill: C.dim, fs: 12});
    panel(g2, 520, 215, 400, 200, "EXPLANATION TRACE", C.teal);
    TX(g2, 540, 252, "\"Let x = ball. Bat = x + 1, so", {fill: C.sub, fs: 13});
    TX(g2, 540, 274, "2x + 1 = 1.10 -> x = 0.05. Ball = $0.05.\"", {fill: C.sub, fs: 13});
    TX(g2, 540, 310, "variables, equations, self-check...", {fill: C.dim, fs: 12});
    TX(g2, 540, 340, "loss covers ONLY these tokens", {fill: C.orange, fs: 12});
    arrow(g2, 720, 190, 720, 213, C.purple);
  }
  if (e > 0.75) {
    var g3 = S("g", {opacity: ease((t - 0.75) * 4)}, g);
    TX(g3, 300, 430, "answer pairs teach format", {fill: C.dim, fs: 14, anchor: "middle"});
    TX(g3, 720, 430, "traces teach reasoning", {fill: C.teal, fs: 14, anchor: "middle"});
  }
}}
,
{
cap: "16 system messages steer the traces",
foot: "Table 2 hand-crafts 16 system messages spanning terse to verbose; two are multiple-choice only. Sampling mixes response styles across the 5M pool.",
build: function (g, t) {
  var e = ease(t);
  panel(g, 60, 100, 280, 110, "INSTRUCTION POOL", C.blue);
  TX(g, 80, 136, "FLAN-v2 mixture ~85.7M", {fill: C.sub, fs: 13});
  TX(g, 80, 160, "-> 5M stratified sample", {fill: C.sub, fs: 13});
  TX(g, 80, 188, "Flan-CoT + NiV2 capped 1M/task", {fill: C.dim, fs: 12});
  var msgs = [
    ["1-2  direct answer", C.dim],
    ["4-6  detailed, helpful", C.blue],
    ["8,10 multiple-choice only", C.purple],
    ["11-13 chain-of-thought", C.teal],
    ["14-16 explain like I'm five", C.orange]
  ];
  for (var i = 0; i < msgs.length; i++) {
    var a = ease((t - 0.15 - i * 0.13) * 3);
    if (a <= 0) continue;
    var g2 = S("g", {opacity: a}, g);
    var y = 250 + i * 40;
    chip(g2, 400, y, msgs[i][0], msgs[i][1]);
    arrow(g2, 340, y + 12, 396, y + 12, C.dim);
  }
  var s = ease((t - 0.55) * 2.2);
  if (s > 0) {
    var g3 = S("g", {opacity: s}, g);
    TX(g3, 420, 470, "each query wrapped with a sampled system message -> diverse trace styles", {fill: C.sub, fs: 13});
  }
}}
,
{
cap: "Progressive learning: easy traces first",
foot: "Stage 1: LLaMA-13B on 5M ChatGPT traces (FLAN-5M, 160h). Stage 2: continue on 1M GPT-4 traces (FLAN-1M, 40h). GPT-4 replies run 1.5x longer.",
build: function (g, t) {
  var e = ease(t);
  TX(g, 480, 100, "20x NVIDIA A100 80GB - 4 epochs each stage - pack 2.7 examples per 2,048-token sequence", {fill: C.dim, fs: 12, anchor: "middle"});
  var s1 = ease(t * 2);
  var g1 = S("g", {opacity: s1}, g);
  panel(g1, 70, 130, 380, 130, "STAGE 1 - FLAN-5M", C.blue);
  TX(g1, 90, 168, "ChatGPT (GPT-3.5) answers all 5M", {fill: C.sub, fs: 13});
  TX(g1, 90, 194, "capacity closer to a 13B student", {fill: C.dim, fs: 12});
  TX(g1, 90, 226, "theta_1 = train(theta_0, D_5M)", {fill: C.blue, fs: 14});
  arrow(g1, 452, 195, 508, 195, C.teal);
  var s2 = ease((t - 0.3) * 2);
  var g2 = S("g", {opacity: s2}, g);
  panel(g2, 510, 130, 380, 130, "STAGE 2 - FLAN-1M", C.teal);
  TX(g2, 530, 168, "GPT-4 upgrades a 1M subset", {fill: C.sub, fs: 13});
  TX(g2, 530, 194, "harder, 1.5x longer traces", {fill: C.dim, fs: 12});
  TX(g2, 530, 226, "theta* = train(theta_1, D_1M)", {fill: C.teal, fs: 14});
  var w = ease((t - 0.55) * 2.2);
  if (w > 0) {
    var g3 = S("g", {opacity: w}, g);
    panel(g3, 70, 300, 820, 110, "WHY AN INTERMEDIATE TEACHER", C.orange);
    TX(g3, 90, 336, "GPT-4-only training is a capacity jump too large for 13B;", {fill: C.sub, fs: 13});
    TX(g3, 90, 360, "ChatGPT bridges the gap, then GPT-4 lifts quality.", {fill: C.sub, fs: 13});
    TX(g3, 90, 390, "Ablation (Table 10): skipping stage 1 costs 4.5 AGIEval points.", {fill: C.orange, fs: 13});
  }
}},
{
cap: "Results: exam gaps close on BBH, not on math",
foot: "BBH zero-shot averages (Table 11) and AGIEval zero-shot averages (Table 8, 7 of 23 tasks). GPT-4 still leads by 17.7 points on BBH.",
build: function (g, t) {
  var e = ease(t);
  var bbh = [
    ["Vicuna-13B", 23.3, C.dim],
    ["ChatGPT", 48.9, C.blue],
    ["Orca-13B", 49.7, C.teal],
    ["GPT-4", 67.4, C.purple]
  ];
  TX(g, 250, 108, "BBH average (zero-shot, no CoT)", {fill: C.ink, fs: 14, anchor: "middle", w: 700});
  var base = 300, maxH = 150;
  for (var i = 0; i < bbh.length; i++) {
    var a = ease((t - i * 0.12) * 2.5);
    if (a <= 0) continue;
    var x = 90 + i * 82;
    var h = bbh[i][1] / 70 * maxH * a;
    bar(g, x, base - h, 52, base, bbh[i][2], (bbh[i][1] * a).toFixed(1), bbh[i][0].split("-")[0]);
  }
  var ag = [
    ["Vicuna", 29.3, C.dim],
    ["Orca", 41.7, C.teal],
    ["TD-003", 41.9, C.orange],
    ["ChatGPT", 47.2, C.blue],
    ["GPT-4", 62, C.purple]
  ];
  TX(g, 700, 108, "AGIEval average (7 tasks)", {fill: C.ink, fs: 14, anchor: "middle", w: 700});
  for (var j = 0; j < ag.length; j++) {
    var b = ease((t - 0.35 - j * 0.1) * 2.5);
    if (b <= 0) continue;
    var x2 = 540 + j * 72;
    var h2 = ag[j][1] / 70 * maxH * b;
    bar(g, x2, base - h2, 44, base, ag[j][2], (ag[j][1] * b).toFixed(1), ag[j][0]);
  }
  var k = ease((t - 0.72) * 3);
  if (k > 0) {
    var g2 = S("g", {opacity: k}, g);
    panel(g2, 90, 360, 780, 96, "READ THIS WAY", C.orange);
    TX(g2, 110, 396, "Orca beats Vicuna by 113.7% on BBH and edges ChatGPT (49.7 vs 48.9),", {fill: C.sub, fs: 13});
    TX(g2, 110, 420, "but on math-heavy exams the gap to GPT-4 stays wide (e.g., SAT-Math 32.3 vs 64.6).", {fill: C.sub, fs: 13});
    TX(g2, 110, 444, "GPT-4-judged open quality: Orca keeps 95% of ChatGPT, 85% of GPT-4 (Table 7).", {fill: C.dim, fs: 12});
  }
}}
,
{
cap: "The ablation that proves the point",
foot: "Table 10: training on GPT-4 traces only drops AGIEval average 41.7 -> 37.18. The ChatGPT-assisted first stage is doing the work, not the better teacher alone.",
build: function (g, t) {
  var e = ease(t);
  TX(g, 480, 108, "AGIEval average: two-stage Orca vs GPT-4-only training", {fill: C.ink, fs: 15, anchor: "middle", w: 700});
  var rows = [
    ["Orca (FLAN-5M + FLAN-1M)", 41.7, C.teal],
    ["Orca-FLAN-1M (GPT-4 only)", 37.18, C.dim]
  ];
  for (var i = 0; i < rows.length; i++) {
    var a = ease((t - i * 0.15) * 2.5);
    if (a <= 0) continue;
    var y = 160 + i * 70;
    var wch = rows[i][1] / 45 * 560 * a;
    S("rect", {x: 140, y: y, width: Math.max(1, wch), height: 28, rx: 4, fill: rows[i][2], opacity: 0.85}, g);
    TX(g, 140, y - 8, rows[i][0], {fill: rows[i][2], fs: 13});
    TX(g, 140 + wch + 8, y + 20, (rows[i][1] * a).toFixed(2), {fill: rows[i][2], fs: 14, w: 700});
  }
  var d = ease((t - 0.4) * 2.2);
  if (d > 0) {
    var g2 = S("g", {opacity: d}, g);
    TX(g2, 780, 235, "-4.5 pts", {fill: C.red, fs: 20, w: 800, anchor: "end"});
    TX(g2, 780, 260, "skipping ChatGPT stage", {fill: C.dim, fs: 12, anchor: "end"});
  }
  var m = ease((t - 0.6) * 2.5);
  if (m > 0) {
    var g3 = S("g", {opacity: m}, g);
    panel(g3, 90, 330, 780, 120, "LESSON", C.blue);
    TX(g3, 110, 366, "Data quality alone is not enough: a capacity-matched intermediate teacher", {fill: C.sub, fs: 13});
    TX(g3, 110, 390, "makes GPT-4-grade traces learnable by a 13B model.", {fill: C.sub, fs: 13});
    TX(g3, 110, 422, "Caveat: GPT-4 judge shows first-position bias; per-task wins are uneven.", {fill: C.dim, fs: 12});
  }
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
  subTx = TX(svg, 16, 24, "Mukherjee, Mitra et al., arXiv 2023 - Orca", {fill: C.dim, fs: 15});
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