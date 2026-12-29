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
cap: "The one-shot idea: answer an open-world query by WRITING a program, not training a model",
foot: "ViperGPT: given image x and query q, a code model writes Python that composes frozen vision modules; the interpreter runs it. Zero training data per task.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 90, 360, 110, "CLASSIC END-TO-END", C.line));
  els.push(TX(g, 55, 140, "train on task data", {fill: C.sub, fs: 12}));
  els.push(S("rect", {x: 55, y: 150, width: 200, height: 10, fill: C.red, opacity: 0.8}, g));
  els.push(TX(g, 55, 185, "one model, opaque answer", {fill: C.ink, fs: 12}));
  els.push(panel(g, 40, 250, 360, 150, "VIPERGPT: PROGRAM SYNTHESIS", C.teal));
  els.push(TX(g, 55, 295, "x (image)", {fill: C.ink, fs: 12}));
  els.push(TX(g, 55, 315, "q: \"is the pizza", {fill: C.ink, fs: 12}));
  els.push(TX(g, 55, 333, "closer than the phone?\"", {fill: C.ink, fs: 12}));
  els.push(arrow(g, 150, 300, 205, 300, C.teal, "arrT"));
  els.push(panel(g, 210, 270, 175, 55, "CODE MODEL pi", C.purple));
  els.push(TX(g, 222, 300, "writes Python z", {fill: C.ink, fs: 12}));
  els.push(arrow(g, 297, 330, 297, 355, C.sub, "arrS"));
  els.push(panel(g, 210, 358, 175, 32, "INTERPRETER phi", C.blue));
  els.push(TX(g, 40, 295, "training needed:", {fill: C.sub, fs: 12}));
  els.push(S("rect", {x: 148, y: 283, width: 8, height: 16, fill: C.teal}, g));
  els.push(TX(g, 162, 296, "0 (zero-shot)", {fill: C.teal, fs: 12}));
  fade(els, a);
}},
{
cap: "The prompt: API signatures + docstrings + the query - never module code",
foot: "The code model (Codex) sees types, signatures, docstrings and example programs for ImagePatch / VideoSegment; implementations stay hidden, so generated code can only express allowed calls.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 80, 380, 210, "PROMPT", C.line));
  els.push(TX(g, 55, 112, "# API (signatures only)", {fill: C.dim, fs: 12}));
  els.push(TX(g, 55, 132, "find(image, text) -> [ImagePatch]", {fill: C.teal, fs: 12}));
  els.push(TX(g, 55, 152, "compute_depth(patch) -> float", {fill: C.teal, fs: 12}));
  els.push(TX(g, 55, 172, "llm_query(text) -> str", {fill: C.teal, fs: 12}));
  els.push(TX(g, 55, 200, "# query q", {fill: C.dim, fs: 12}));
  els.push(TX(g, 55, 220, "\"How do these bears stay", {fill: C.ink, fs: 12}));
  els.push(TX(g, 55, 238, "warm in the winter?\"", {fill: C.ink, fs: 12}));
  els.push(TX(g, 55, 266, "(no module implementations!)", {fill: C.red, fs: 11}));
  els.push(arrow(g, 425, 185, 470, 185, C.purple, "arrP"));
  els.push(panel(g, 475, 130, 140, 110, "CODE MODEL", C.purple));
  els.push(TX(g, 490, 180, "Codex", {fill: C.ink, fs: 13}));
  els.push(TX(g, 490, 200, "z = pi(q)", {fill: C.purple, fs: 13}));
  els.push(arrow(g, 620, 185, 665, 185, C.teal, "arrT"));
  els.push(panel(g, 670, 90, 175, 200, "GENERATED PROGRAM", C.teal));
  els.push(TX(g, 683, 120, "def solve(image):", {fill: C.ink, fs: 12}));
  els.push(TX(g, 683, 140, "  bears = find(image,", {fill: C.ink, fs: 12}));
  els.push(TX(g, 683, 158, "    'stuffed bear')", {fill: C.ink, fs: 12}));
  els.push(TX(g, 683, 178, "  info = llm_query(", {fill: C.ink, fs: 12}));
  els.push(TX(g, 683, 196, "    'how do bears", {fill: C.ink, fs: 12}));
  els.push(TX(g, 683, 214, "    stay warm')", {fill: C.ink, fs: 12}));
  els.push(TX(g, 683, 234, "  return info", {fill: C.teal, fs: 12}));
  els.push(TX(g, 683, 264, "# readable, verifiable", {fill: C.dim, fs: 11}));
  fade(els, a);
}},
{
cap: "Execution: the interpreter calls frozen modules, step by step",
foot: "Each call returns a typed intermediate (patches, depths, strings), so every value in the trace can be inspected - the explanation is the execution itself.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 90, 200, 70, "PYTHON phi", C.blue));
  els.push(TX(g, 55, 130, "runs z on x", {fill: C.ink, fs: 12}));
  var mods = [["find -> GLIP", C.teal], ["verify -> X-VLM", C.purple], ["depth -> MiDaS", C.orange], ["knowledge -> GPT-3", C.pink]];
  for (var m = 0; m < 4; m++) {
    var y = 80 + m * 62;
    els.push(arrow(g, 245, 125, 300, y + 22, C.sub, "arrS"));
    els.push(panel(g, 305, y, 220, 46, null, mods[m][1]));
    els.push(TX(g, 320, y + 28, mods[m][0], {fill: C.ink, fs: 13}));
    els.push(TX(g, 560, y + 28, "frozen", {fill: C.dim, fs: 11}));
  }
  els.push(arrow(g, 530, 340, 585, 340, C.teal, "arrT"));
  els.push(panel(g, 590, 240, 215, 200, "TRACE", C.teal));
  els.push(TX(g, 603, 272, "bears = [patch, ...]", {fill: C.ink, fs: 12}));
  els.push(TX(g, 603, 294, "d = compute_depth(...)", {fill: C.ink, fs: 12}));
  els.push(TX(g, 603, 316, "ans = llm_query(...)", {fill: C.ink, fs: 12}));
  els.push(S("rect", {x: 603, y: 330, width: 190, height: 26, fill: C.teal, opacity: 0.25}, g));
  els.push(TX(g, 610, 348, "\"they hibernate\"", {fill: C.teal, fs: 12}));
  els.push(TX(g, 603, 384, "answer + code + every", {fill: C.sub, fs: 11}));
  els.push(TX(g, 603, 402, "intermediate value", {fill: C.sub, fs: 11}));
  els.push(TX(g, 603, 420, "= faithful explanation", {fill: C.teal, fs: 11}));
  fade(els, a);
}},
{
cap: "Zero-shot results: best of ALL zero-shot methods on 4 benchmarks",
foot: "No training on any benchmark. Grounding still trails supervised specialists (OFA 94.0); orchestration-heavy tasks (OK-VQA, NExT-QA hard) beat supervised models.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  function grp(x, title, rows, best) {
    els.push(TX(g, x, 95, title, {fill: C.sub, fs: 12, w: 700}));
    for (var i = 0; i < rows.length; i++) {
      var y = 105 + i * 44;
      var v = rows[i][1], w = v * 1.5, col = rows[i][0] === "ViperGPT" ? C.teal : C.dim;
      els.push(S("rect", {x: x, y: y, width: w, height: 18, rx: 3, fill: col, opacity: 0.85}, g));
      els.push(TX(g, x + w + 6, y + 14, rows[i][0] + " " + v, {fill: rows[i][0] === "ViperGPT" ? C.teal : C.sub, fs: 11}));
    }
    els.push(TX(g, x, 105 + rows.length * 44 + 8, best, {fill: C.orange, fs: 11}));
  }
  grp(40, "RefCOCO IoU (ZS)", [["Owl-ViT", 30.3], ["GLIP", 55.0], ["ReCLIP", 58.6], ["ViperGPT", 72.0]], "supervised OFA: 94.0");
  grp(470, "GQA acc", [["BLIP-2", 44.7], ["ViperGPT", 48.1]], "supervised CRF: 72.1");
  grp(40, "", [], "");
  els.push(TX(g, 40, 320, "OK-VQA acc:  Flamingo 50.6  ->  ViperGPT 51.9   (beats ALL ZS)", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 344, "NExT-QA hard: T 49.8 / C 56.4  (supervised HiTeA: 48.6 / 47.8)", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 380, "video reasoning with NO video training: programs iterate frames", {fill: C.teal, fs: 12}));
  fade(els, a);
}},
{
cap: "Explainability for free: break a module, measure the damage",
foot: "Intervention analysis on RefCOCO: replace one module (or operator) with an uninformative default, rerun, and record the relative mIoU drop - perception and logic contribute comparably.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 90, 340, 150, "PIPELINE ON RefCOCO", C.line));
  var steps = ["find / exists", "verify_property", "compute_depth", "distance, sort, <, >"];
  for (var i = 0; i < 4; i++) {
    els.push(S("rect", {x: 58, y: 125 + i * 26, width: 300, height: 20, rx: 4, fill: C.panel, stroke: i === 0 ? C.red : C.line}, g));
    els.push(TX(g, 68, 140 + i * 26, steps[i], {fill: i === 0 ? C.red : C.ink, fs: 12}));
  }
  els.push(arrow(g, 385, 165, 430, 165, C.red, "arrR"));
  els.push(panel(g, 435, 110, 160, 110, "BREAK ONE", C.red));
  els.push(TX(g, 450, 155, "random patches", {fill: C.sub, fs: 12}));
  els.push(TX(g, 450, 175, "or constant", {fill: C.sub, fs: 12}));
  els.push(TX(g, 450, 195, "depth = 1.0", {fill: C.sub, fs: 12}));
  els.push(arrow(g, 600, 165, 645, 165, C.orange, "arrO"));
  els.push(panel(g, 650, 110, 170, 110, "MEASURE", C.orange));
  els.push(TX(g, 665, 155, "relative", {fill: C.sub, fs: 12}));
  els.push(TX(g, 665, 175, "mIoU drop", {fill: C.ink, fs: 13}));
  els.push(TX(g, 665, 200, "72.0 -> lower", {fill: C.orange, fs: 12}));
  els.push(TX(g, 40, 290, "reading the drops:", {fill: C.sub, fs: 12}));
  els.push(TX(g, 40, 312, "find/exists and compute_depth hurt a lot -", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 332, "sort, comparisons and arithmetic matter just as much.", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 362, "the logic in the program is doing real work,", {fill: C.teal, fs: 12}));
  els.push(TX(g, 40, 382, "not just calling perception modules.", {fill: C.teal, fs: 12}));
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
  subTx = TX(svg, 16, 24, "Suris, Menon et al., ICCV 2023 - ViperGPT", {fill: C.dim, fs: 15});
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