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
cap: "MLA: one 512-dim latent replaces per-head keys and values",
foot: "Eq (1): c_KV = W_DKV h_t (512-dim). Per-head content keys and values are rebuilt by up-projection (Eqs 2, 5-7), so only this latent is cached. RoPE cannot survive compression, so Eqs (3)-(4) add one small positional key k_R = RoPE(W_KR h_t), 64 dims per head, shared by all heads.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 85, 150, 62, "h_t  (7168-dim)", C.dim));
  els.push(TX(g, 52, 132, "token input", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 200, 116, 258, 116, C.teal, "arrT"));
  els.push(panel(g, 262, 80, 190, 74, "DOWN-PROJ", C.blue));
  els.push(TX(g, 274, 112, "c_KV = W_DKV h_t", {fill: C.ink, fs: 12, w: 700}));
  els.push(TX(g, 274, 134, "Eq (1), d_c = 512", {fill: C.sub, fs: 10}));
  els.push(S("rect", {x: 470, y: 68, width: 210, height: 200, rx: 8, fill: "none", stroke: C.teal, "stroke-dasharray": "6 4", opacity: a}, g));
  els.push(TX(g, 482, 90, "KV CACHE = ONLY THIS", {fill: C.teal, fs: 11, w: 700}));
  for (var i = 0; i < 10; i++) {
    els.push(S("rect", {x: 484 + i * 19, y: 102, width: 14, height: 14, fill: C.teal, opacity: 0.35 + 0.06 * i}, g));
  }
  els.push(TX(g, 482, 140, "c_KV: 512 numbers", {fill: C.ink, fs: 12}));
  els.push(TX(g, 482, 160, "+ k_R: one 64-dim RoPE key", {fill: C.ink, fs: 12}));
  els.push(TX(g, 482, 188, "vs standard MHA:", {fill: C.sub, fs: 11}));
  els.push(TX(g, 482, 206, "2 x 128 heads x 128 dims", {fill: C.red, fs: 12}));
  els.push(TX(g, 482, 224, "= 32,768 numbers per token", {fill: C.red, fs: 12}));
  els.push(TX(g, 482, 248, "content keys k_C = W_UK c_KV", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 357, 160, 357, 210, C.blue, "arrB"));
  els.push(panel(g, 262, 215, 190, 90, "ATTENTION", C.orange));
  els.push(TX(g, 274, 244, "k_i = [k_C_i ; k_R]", {fill: C.ink, fs: 12}));
  els.push(TX(g, 274, 264, "softmax(q k / sqrt(192))", {fill: C.ink, fs: 11}));
  els.push(TX(g, 274, 284, "128 + 64 = 192 (Eq 10)", {fill: C.sub, fs: 10}));
  els.push(TX(g, 40, 350, "Queries get the same low-rank treatment (Eqs 8-9). YaRN context extension 4K -> 32K -> 128K", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 374, "touches only the decoupled key k_R, since it is the only piece carrying position.", {fill: C.ink, fs: 12}));
  fade(els, a);
}},
{
cap: "Routing: sigmoid affinities, top-8 of 256 experts",
foot: "Eq (15): s_i,t = Sigmoid(u_t^T e_i) - independent per expert, unlike V2's softmax. Eq (14): keep the top K_r = 8. Eq (13): renormalize the selected affinities into gating values. Eq (12): output = residual + shared expert + gated routed experts. One shared expert (hidden 2048) always runs.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 90, 120, 56, "u_t", C.dim));
  els.push(TX(g, 52, 132, "token", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 170, 118, 215, 118, C.teal, "arrT"));
  var sel = [0, 3, 5, 9, 14, 20, 23, 30];
  for (var i = 0; i < 32; i++) {
    var x = 220 + (i % 8) * 26, y = 80 + Math.floor(i / 8) * 26;
    var on = sel.indexOf(i) >= 0;
    els.push(S("rect", {x: x, y: y, width: 20, height: 20, rx: 3, fill: on ? C.teal : C.panel, stroke: on ? C.teal : C.line, opacity: on ? (0.35 + 0.08 * sel.indexOf(i)) : 1}, g));
  }
  els.push(TX(g, 220, 195, "256 routed experts (dots) - 8 lit = top-K", {fill: C.sub, fs: 11}));
  els.push(TX(g, 460, 95, "s = sigmoid(u^T e)", {fill: C.ink, fs: 13, w: 700}));
  els.push(TX(g, 460, 118, "0.6  0.55  0.2  0.1  ...", {fill: C.sub, fs: 12}));
  els.push(TX(g, 460, 145, "g = s[top-8] normalized:", {fill: C.ink, fs: 13}));
  els.push(TX(g, 460, 168, "g = (0.52, 0.48, ...) sum = 1", {fill: C.teal, fs: 12}));
  els.push(S("rect", {x: 450, y: 185, width: 330, height: 70, rx: 6, fill: "none", stroke: C.orange, "stroke-dasharray": "5 4"}, g));
  els.push(TX(g, 462, 208, "NODE-LIMITED: 8 experts on <= 4 nodes", {fill: C.orange, fs: 11, w: 700}));
  els.push(TX(g, 462, 230, "bounds all-to-all traffic across IB links", {fill: C.sub, fs: 11}));
  els.push(S("rect", {x: 40, y: 280, width: 780, height: 100, rx: 6, fill: "none", stroke: C.line}, g));
  els.push(TX(g, 52, 305, "h' = u  +  FFN_shared(u)  +  SUM g_i * FFN_expert_i(u)      (Eq 12)", {fill: C.ink, fs: 13, w: 700}));
  els.push(TX(g, 52, 330, "shared expert: every token, always - absorbs common knowledge", {fill: C.sub, fs: 11}));
  els.push(TX(g, 52, 350, "routed experts: 8 of 256 - specialize; 37B activated of 671B total", {fill: C.sub, fs: 11}));
  els.push(TX(g, 52, 370, "MoE replaces every FFN except the first 3 of 61 layers", {fill: C.sub, fs: 11}));
  fade(els, a);
}},
{
cap: "Aux-loss-free balancing: a bias that only picks, never weights",
foot: "Eq (16): top-K is chosen by s + b, but the gating value multiplies the output by raw s - the bias never distorts the math. After each step, monitor batch load: overloaded expert b_i -= gamma, underloaded b_i += gamma, gamma = 0.001 (0.0 for the last 500B tokens). A tiny sequence-wise loss alpha = 0.0001 (Eq 17) guards extremes only.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 85, 170, 64, "ROUTING", C.teal));
  els.push(TX(g, 52, 114, "top-K by (s + b)", {fill: C.ink, fs: 12}));
  els.push(TX(g, 52, 136, "Eq (16) - bias inside only", {fill: C.sub, fs: 10}));
  els.push(arrow(g, 215, 117, 265, 117, C.teal, "arrT"));
  els.push(panel(g, 270, 85, 180, 64, "GATING", C.blue));
  els.push(TX(g, 282, 114, "weight = raw s_i,t", {fill: C.ink, fs: 12}));
  els.push(TX(g, 282, 136, "unbiased - balance is free", {fill: C.sub, fs: 10}));
  els.push(arrow(g, 455, 117, 505, 117, C.blue, "arrT"));
  els.push(panel(g, 510, 85, 180, 64, "AUX LOSS = NONE", C.red));
  els.push(TX(g, 522, 114, "no balance gradient", {fill: C.ink, fs: 12}));
  els.push(TX(g, 522, 136, "vs V2's softmax aux loss", {fill: C.sub, fs: 10}));
  els.push(S("rect", {x: 40, y: 185, width: 650, height: 130, rx: 8, fill: "none", stroke: C.orange, "stroke-dasharray": "6 4"}, g));
  els.push(TX(g, 55, 210, "FEEDBACK LOOP (per training step)", {fill: C.orange, fs: 12, w: 700}));
  var loads = [0.9, 0.35, 0.75, 0.15, 0.5, 0.85];
  for (var i = 0; i < 6; i++) {
    var x = 60 + i * 100, hgt = loads[i] * 70;
    var hot = loads[i] > 0.7, cold = loads[i] < 0.3;
    els.push(S("rect", {x: x, y: 290 - hgt, width: 40, height: hgt, rx: 3, fill: hot ? C.red : (cold ? C.blue : C.teal), opacity: 0.85}, g));
    els.push(TX(g, x + 20, 302, hot ? "b -= g" : (cold ? "b += g" : "hold"), {fill: hot ? C.red : (cold ? C.blue : C.sub), fs: 11, anchor: "middle"}));
    els.push(TX(g, x + 20, 318, "E" + (i + 1), {fill: C.sub, fs: 10, anchor: "middle"}));
  }
  els.push(arrow(g, 690, 250, 740, 160, C.orange, "arrT"));
  els.push(TX(g, 700, 280, "b", {fill: C.orange, fs: 14, w: 700}));
  els.push(TX(g, 40, 350, "Table 5, large 228.7B MoE: aux-free wins 8 of 10 columns - GSM8K 74.5 vs 70.7, HumanEval 46.3 vs 40.2,", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 372, "MATH 39.6 vs 37.2; only MMLU loses (67.2 vs 68.3). Figure 9: expert loads sharpen to ~10x balanced share.", {fill: C.ink, fs: 12}));
  fade(els, a);
}},{
cap: "MTP: sequential modules that predict two tokens ahead",
foot: "Eq (21): h'_i = M_k [RMSNorm(h_i^{k-1}); RMSNorm(Emb(t_{i+k}))] - previous depth's state fused with the future token's embedding, one transformer block (Eq 22), shared output head (Eq 23). Eq (25): average cross-entropies x lambda; lambda = 0.3 for 10T tokens then 0.1. D = 1 here. Modules are DISCARDED at inference.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 100, 190, 200, "MAIN MODEL", C.blue));
  els.push(TX(g, 52, 128, "61 transformer blocks", {fill: C.ink, fs: 11}));
  els.push(TX(g, 52, 150, "-> h_i (depth 0)", {fill: C.sub, fs: 11}));
  els.push(TX(g, 52, 210, "predicts t_{i+1}", {fill: C.teal, fs: 12, w: 700}));
  els.push(TX(g, 52, 232, "L_main", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 235, 180, 290, 180, C.teal, "arrT"));
  els.push(panel(g, 295, 100, 230, 200, "MTP MODULE 1", C.orange));
  els.push(TX(g, 307, 128, "concat + project:", {fill: C.sub, fs: 11}));
  els.push(TX(g, 307, 148, "[RMS(h_i); RMS(Emb(t_{i+2}))]", {fill: C.ink, fs: 11}));
  els.push(TX(g, 307, 176, "M_1: 2d -> d (Eq 21)", {fill: C.ink, fs: 11}));
  els.push(TX(g, 307, 204, "TRM_1: one block (Eq 22)", {fill: C.ink, fs: 11}));
  els.push(TX(g, 307, 240, "-> predicts t_{i+2}", {fill: C.orange, fs: 12, w: 700}));
  els.push(TX(g, 307, 262, "L_MTP^1", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 530, 180, 585, 180, C.sub, "arrS", "4 3"));
  els.push(TX(g, 590, 150, "discarded at", {fill: C.red, fs: 12}));
  els.push(TX(g, 590, 170, "inference", {fill: C.red, fs: 12, w: 700}));
  els.push(TX(g, 590, 200, "(or reused for", {fill: C.sub, fs: 11}));
  els.push(TX(g, 590, 218, "speculative", {fill: C.sub, fs: 11}));
  els.push(TX(g, 590, 236, "decoding)", {fill: C.sub, fs: 11}));
  els.push(S("line", {x1: 135, y1: 300, x2: 410, y2: 300, stroke: C.teal, "stroke-width": 1, "stroke-dasharray": "3 3", opacity: 0.7}, g));
  els.push(TX(g, 150, 318, "embedding layer shared", {fill: C.teal, fs: 10}));
  els.push(TX(g, 300, 318, "output head shared", {fill: C.teal, fs: 10}));
  els.push(S("rect", {x: 40, y: 340, width: 780, height: 76, rx: 6, fill: "none", stroke: C.line}, g));
  els.push(TX(g, 52, 364, "Table 4, large 228.7B (MTP added, then removed at inference):", {fill: C.ink, fs: 12}));
  els.push(TX(g, 52, 386, "MATH 38.6 -> 39.8   HumanEval 44.5 -> 53.7   GSM8K 72.3 -> 74.0   BBH 70.0 -> 70.7", {fill: C.teal, fs: 12}));
  els.push(TX(g, 52, 406, "keeps the complete causal chain per depth - the paper's stated difference from parallel-head MTP", {fill: C.sub, fs: 11}));
  fade(els, a);
}},
{
cap: "The bill: 2.788M H800 GPU-hours, frontier-adjacent scores",
foot: "Cost accounting: 2.664M GPU-hours pre-training on 14.8T tokens + 119K context extension + 5K post-training, ~180K GPU-hours per trillion tokens, no irrecoverable loss spikes. FP8 mixed precision validated at this scale for the first time.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(TX(g, 40, 90, "MATH-500 (EM) - chat models, Table 3", {fill: C.sub, fs: 12, w: 700}));
  var groups = [
    {label: "V3", v3: 90.2, others: [["GPT-4o", 74.6], ["Claude-3.5", 78.3], ["Qwen2.5-72B", 80.0]]},
    {label: "LiveCodeBench", v3: 40.5, others: [["GPT-4o", 33.4], ["Claude-3.5", 36.3], ["LLaMA-3.1", 28.4]]}
  ];
  for (var gi = 0; gi < 2; gi++) {
    var bx = 60 + gi * 400, grp = groups[gi], scale = gi === 0 ? 1.9 : 4.0;
    els.push(bar(g, bx, 300 - grp.v3 * scale, 44, 300, C.teal, String(grp.v3), "V3"));
    for (var j = 0; j < grp.others.length; j++) {
      els.push(bar(g, bx + 55 + j * 55, 300 - grp.others[j][1] * scale, 44, 300, C.dim, String(grp.others[j][1]), grp.others[j][0]));
    }
  }
  els.push(S("rect", {x: 40, y: 350, width: 780, height: 92, rx: 6, fill: "none", stroke: C.line}, g));
  els.push(TX(g, 52, 374, "2.788M H800 GPU-hours total (2.664M pre-train + 119K extend + 5K post-train), 2048 GPUs", {fill: C.ink, fs: 12}));
  els.push(TX(g, 52, 396, "caveats in the same tables: Pile BPB 0.548 loses to LLaMA-3.1's 0.542; SimpleQA 24.9 trails GPT-4o's 38.2;", {fill: C.sub, fs: 11}));
  els.push(TX(g, 52, 414, "GPQA-Diamond 59.1 trails Claude-3.5-Sonnet's 65.0. Open quality, not a clean sweep.", {fill: C.sub, fs: 11}));
  els.push(TX(g, 52, 434, "Figure 1 shows the same picture across six benchmarks - V3 ahead on five, Claude ahead on SWE-bench (50.8 vs 42.0).", {fill: C.ink, fs: 11}));
  fade(els, a);
}}
];var root = null, svg = null, stage = null, titleTx = null, subTx = null, footerTx = null;
var DUR = 2600, HOLD = 500;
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
  subTx = TX(svg, 16, 24, "DeepSeek-AI, arXiv 2024 - DeepSeek-V3", {fill: C.dim, fs: 15});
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