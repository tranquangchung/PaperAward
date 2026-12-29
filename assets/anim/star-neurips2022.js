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
cap: "Where do the rationales come from?",
foot: "Chain-of-thought rationales were hand-written by annotators (Wei et al.). STaR's bet: let the model write its own and keep only what reaches the right answer.",
build: function (g, t) {
  var e = ease(t);
  var a = ease((t - 0.1) * 1.6);
  if (a > 0) {
    var g1 = S("g", {opacity: a}, g);
    panel(g1, 60, 105, 265, 230, "HUMAN-WRITTEN", C.blue);
    TX(g1, 78, 155, "Wei et al.: hand-crafted", {fill: C.sub, fs: 13});
    TX(g1, 78, 178, "CQA rationales, reused", {fill: C.sub, fs: 13});
    TX(g1, 78, 201, "as few-shot exemplars", {fill: C.sub, fs: 13});
    TX(g1, 78, 240, "experts required", {fill: C.dim, fs: 12});
    TX(g1, 78, 263, "fixed template for every", {fill: C.dim, fs: 12});
    TX(g1, 78, 286, "question, however hard", {fill: C.dim, fs: 12});
  }
  var b = ease((t - 0.35) * 1.6);
  if (b > 0) {
    var g2 = S("g", {opacity: b}, g);
    panel(g2, 348, 105, 265, 230, "FEW-SHOT CoT", C.orange);
    TX(g2, 366, 155, "prompted step-by-step", {fill: C.sub, fs: 13});
    TX(g2, 366, 178, "reasoning, no finetuning", {fill: C.sub, fs: 13});
    TX(g2, 366, 217, "CQA: 36.6% with GPT-J", {fill: C.dim, fs: 12});
    TX(g2, 366, 240, "55.6% needs 137B LaMDA", {fill: C.dim, fs: 12});
    TX(g2, 366, 279, "quality caps with scale,", {fill: C.dim, fs: 12});
    TX(g2, 366, 302, "not with reasoning data", {fill: C.dim, fs: 12});
  }
  var c = ease((t - 0.6) * 1.6);
  if (c > 0) {
    var g3 = S("g", {opacity: c}, g);
    panel(g3, 636, 105, 265, 230, "STaR", C.teal);
    TX(g3, 654, 155, "model generates its own", {fill: C.sub, fs: 13});
    TX(g3, 654, 178, "rationales; the correct", {fill: C.sub, fs: 13});
    TX(g3, 654, 201, "answer labels do the rest", {fill: C.sub, fs: 13});
    TX(g3, 654, 240, "keep rationale only if", {fill: C.teal, fs: 12});
    TX(g3, 654, 263, "it reaches the right", {fill: C.teal, fs: 12});
    TX(g3, 654, 286, "answer; hint + rationalize", {fill: C.teal, fs: 12});
  }
  var d = ease((t - 0.85) * 4);
  if (d > 0) {
    var g4 = S("g", {opacity: d}, g);
    TX(g4, 480, 385, "only the dataset answers stay human-supplied", {fill: C.dim, fs: 14, anchor: "middle"});
  }
}}
,
{
cap: "The STaR loop (Algorithm 1, Fig 1)",
foot: "Each round: few-shot prompt the model, keep correct rationales (D_n), rationalize failures with the answer hinted (D_rat), then finetune the ORIGINAL model on the union.",
build: function (g, t) {
  var a = ease((t - 0.05) * 1.8);
  if (a > 0) {
    var g1 = S("g", {opacity: a}, g);
    panel(g1, 60, 100, 230, 76, "DATASET", C.blue);
    TX(g1, 78, 140, "(x, y): question +", {fill: C.sub, fs: 13});
    TX(g1, 78, 160, "ground-truth answer", {fill: C.sub, fs: 13});
    arrow(g1, 290, 138, 355, 138, C.sub, "arrS");
    panel(g1, 358, 100, 230, 76, "M (few-shot)", C.purple);
    TX(g1, 376, 140, "generates rationale r-hat,", {fill: C.sub, fs: 13});
    TX(g1, 376, 160, "answer y-hat", {fill: C.sub, fs: 13});
    arrow(g1, 588, 138, 653, 138, C.sub, "arrS");
    panel(g1, 656, 100, 250, 76, "FILTER by answer", C.teal);
    TX(g1, 674, 140, "y-hat = y ?  keep rationale", {fill: C.teal, fs: 13});
    TX(g1, 674, 160, "-> D_n  (correct reasoning)", {fill: C.teal, fs: 13});
  }
  var b = ease((t - 0.3) * 1.8);
  if (b > 0) {
    var g2 = S("g", {opacity: b}, g);
    arrow(g2, 781, 176, 781, 218, C.orange, "arrO");
    panel(g2, 656, 220, 250, 110, "RATIONALIZE failures", C.orange);
    TX(g2, 674, 260, "y-hat != y: re-prompt with", {fill: C.sub, fs: 13});
    TX(g2, 674, 280, "the answer HINTED (Fig 2),", {fill: C.sub, fs: 13});
    TX(g2, 674, 300, "keep only if r-hat-rat -> y", {fill: C.sub, fs: 13});
    TX(g2, 674, 322, "-> D_rat, hint stripped", {fill: C.orange, fs: 12});
    arrow(g2, 656, 275, 590, 275, C.orange, "arrO");
    panel(g2, 358, 240, 230, 70, "D_n  +  D_rat", C.teal);
    TX(g2, 376, 282, "finetune the ORIGINAL", {fill: C.sub, fs: 13});
  }
  var c = ease((t - 0.55) * 1.8);
  if (c > 0) {
    var g3 = S("g", {opacity: c}, g);
    TX(g3, 376, 300, "model M - not the", {fill: C.sub, fs: 13});
    arrow(g3, 473, 240, 473, 176, C.teal, "arrT");
    TX(g3, 490, 210, "repeat until saturation", {fill: C.teal, fs: 12});
    arrow(g3, 473, 176, 473, 178, C.teal);
    panel(g3, 60, 220, 230, 110, "WHY HINTS?", C.dim);
    TX(g3, 78, 260, "rationalization turns", {fill: C.dim, fs: 12});
    TX(g3, 78, 280, "unsolvable questions", {fill: C.dim, fs: 12});
    TX(g3, 78, 300, "into training signal:", {fill: C.dim, fs: 12});
    TX(g3, 78, 320, "2-digit sums: <1% -> 32%", {fill: C.orange, fs: 12});
  }
  var d = ease((t - 0.8) * 4);
  if (d > 0) {
    var g4 = S("g", {opacity: d}, g);
    TX(g4, 480, 400, "restart from the original pretrained M every round - bad iterations cannot compound", {fill: C.dim, fs: 13, anchor: "middle"});
  }
}}
,
{
cap: "Arithmetic: rationalization unsticks the ladder",
foot: "Without rationalization, digit-n sums wait for digit-(n-1) mastery (stage-wise). With hints, all digit lengths train at once - 89.5% overall after 16 STaR iterations.",
build: function (g, t) {
  var ax = S("g", {}, g);
  arrow(ax, 90, 400, 90, 120, C.line);
  arrow(ax, 90, 400, 560, 400, C.line);
  TX(ax, 70, 130, "acc", {fill: C.dim, fs: 12, anchor: "end"});
  TX(ax, 325, 425, "STaR iteration", {fill: C.dim, fs: 12, anchor: "middle"});
  TX(ax, 545, 425, "16", {fill: C.dim, fs: 11, anchor: "middle"});
  var a = ease((t - 0.1) * 1.6);
  if (a > 0) {
    var g1 = S("g", {opacity: a}, g);
    var p1 = "90,392 150,385 220,378 300,368 400,352 545,330";
    S("polyline", {points: p1, fill: "none", stroke: C.red, "stroke-width": 2}, g1);
    TX(g1, 552, 334, "w/o rat", {fill: C.red, fs: 12});
  }
  var b = ease((t - 0.35) * 1.6);
  if (b > 0) {
    var g2 = S("g", {opacity: b}, g);
    var p2 = "90,398 130,300 180,240 260,200 380,170 545,152";
    S("polyline", {points: p2, fill: "none", stroke: C.teal, "stroke-width": 2}, g2);
    TX(g2, 552, 156, "+ rat", {fill: C.teal, fs: 12});
    var dot = S("circle", {cx: 130, cy: 300, r: 4, fill: C.teal}, g2);
    TX(g2, 140, 280, "2-digit: <1% -> 32% after", {fill: C.teal, fs: 12});
    TX(g2, 140, 297, "ONE rationalization iter", {fill: C.teal, fs: 12});
  }
  var c = ease((t - 0.6) * 1.6);
  if (c > 0) {
    var g3 = S("g", {opacity: c}, g);
    panel(g3, 600, 110, 300, 180, "READING THE CURVES", C.dim);
    TX(g3, 618, 150, "schematic of Fig 4 trends", {fill: C.dim, fs: 12});
    TX(g3, 618, 185, "answers are free in", {fill: C.sub, fs: 13});
    TX(g3, 618, 205, "arithmetic - generation", {fill: C.sub, fs: 13});
    TX(g3, 618, 225, "alone can filter (baseline", {fill: C.sub, fs: 13});
    TX(g3, 618, 245, "76.3% answer-only)", {fill: C.sub, fs: 13});
    TX(g3, 618, 275, "new digits after iter 20:", {fill: C.orange, fs: 12});
    TX(g3, 618, 295, "generalizes to 9-10 digit", {fill: C.orange, fs: 12});
  }
  var d = ease((t - 0.85) * 4);
  if (d > 0) {
    var g4 = S("g", {opacity: d}, g);
    TX(g4, 325, 448, "stage-wise (red) vs parallel (teal) digit-length training", {fill: C.dim, fs: 13, anchor: "middle"});
  }
}},
{
cap: "CommonsenseQA: 6B closes on 175B",
foot: "Dev accuracy, Table 1. A 6B GPT-J finetuned on STaR data reaches 72.5% - within 0.5 of finetuned 175B GPT-3 (73.0%), using a fraction of the labeled data (86.7%).",
build: function (g, t) {
  TX(g, 60, 95, "CQA dev accuracy (%)", {fill: C.sub, fs: 14});
  var rows = [
    ["few-shot direct - GPT-J 6B", 20.9, C.red],
    ["few-shot CoT - GPT-J 6B", 36.6, C.orange],
    ["few-shot CoT - LaMDA 137B", 55.6, C.purple],
    ["direct finetune - GPT-J 6B", 60.0, C.dim],
    ["STaR w/o rat - GPT-J 6B", 68.8, C.teal],
    ["STaR + rat - GPT-J 6B", 72.5, C.teal],
    ["direct finetune - GPT-3 175B", 73.0, C.blue]
  ];
  for (var i = 0; i < rows.length; i++) {
    var y = 112 + i * 42;
    var a = ease((t - 0.08 * i) * 2.2);
    if (a <= 0) continue;
    var rg = S("g", {opacity: a}, g);
    TX(rg, 280, y + 16, rows[i][0], {fill: C.sub, fs: 12, anchor: "end"});
    var w = rows[i][1] * 8.0 * a;
    S("rect", {x: 292, y: y, width: Math.max(1, w), height: 21, rx: 3, fill: rows[i][2], opacity: 0.85}, rg);
    TX(rg, 292 + w + 8, y + 16, rows[i][1].toFixed(1), {fill: rows[i][2], fs: 13, w: 700});
  }
  var d = ease((t - 0.75) * 4);
  if (d > 0) {
    var g4 = S("g", {opacity: d}, g);
    TX(g4, 280, 430, "random ~20%, heuristics ~30%; human-rated STaR rationales beat both human and few-shot ones", {fill: C.dim, fs: 12});
  }
}}
,
{
cap: "GSM8K: a first taste of math reasoning",
foot: "Table 2, test accuracy. STaR nearly doubles direct finetuning; rationalization barely helps here - the paper says so. GPT-J caps at 30 finetuning iterations (7,912 steps).",
build: function (g, t) {
  TX(g, 60, 95, "GSM8K test accuracy (%)", {fill: C.sub, fs: 14});
  var rows = [
    ["few-shot direct - GPT-J", 3.0, C.red],
    ["few-shot CoT - GPT-J", 3.1, C.red],
    ["direct finetune - GPT-J", 5.8, C.dim],
    ["STaR w/o rat - GPT-J", 10.1, C.teal],
    ["STaR + rat - GPT-J", 10.7, C.teal]
  ];
  for (var i = 0; i < rows.length; i++) {
    var y = 112 + i * 36;
    var a = ease((t - 0.1 * i) * 2.2);
    if (a <= 0) continue;
    var rg = S("g", {opacity: a}, g);
    TX(rg, 262, y + 15, rows[i][0], {fill: C.sub, fs: 12, anchor: "end"});
    var w = rows[i][1] * 22 * a;
    S("rect", {x: 274, y: y, width: Math.max(1, w), height: 20, rx: 3, fill: rows[i][2], opacity: 0.85}, rg);
    TX(rg, 274 + w + 8, y + 15, rows[i][1].toFixed(1), {fill: rows[i][2], fs: 13, w: 700});
  }
  var c = ease((t - 0.6) * 1.8);
  if (c > 0) {
    var g3 = S("g", {opacity: c}, g);
    panel(g3, 560, 100, 340, 250, "LIMITATIONS (Sec 5)", C.orange);
    TX(g3, 578, 140, "first round needs few-shot", {fill: C.sub, fs: 13});
    TX(g3, 578, 160, "above chance - GPT-2 never", {fill: C.sub, fs: 13});
    TX(g3, 578, 180, "bootstrapped, even arithmetic", {fill: C.sub, fs: 13});
    TX(g3, 578, 215, "chance-level tasks (e.g. 50/50)", {fill: C.sub, fs: 13});
    TX(g3, 578, 235, "answers filter in garbage", {fill: C.sub, fs: 13});
    TX(g3, 578, 255, "rationales; filtering bad", {fill: C.sub, fs: 13});
    TX(g3, 578, 275, "reasoning stays open", {fill: C.sub, fs: 13});
    TX(g3, 578, 310, "few-shot exemplars in the", {fill: C.dim, fs: 12});
    TX(g3, 578, 330, "finetuning set is a hyperparam", {fill: C.dim, fs: 12});
  }
  var d = ease((t - 0.85) * 4);
  if (d > 0) {
    var g4 = S("g", {opacity: d}, g);
    TX(g4, 280, 420, "10.7% vs 5.8% direct - still far from human performance", {fill: C.dim, fs: 13});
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
  subTx = TX(svg, 16, 24, "Zelikman, Wu et al., NeurIPS 2022 - STaR", {fill: C.dim, fs: 15});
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