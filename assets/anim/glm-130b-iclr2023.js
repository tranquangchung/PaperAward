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
cap: "Blank infilling: [MASK] spans vs [gMASK] prefix",
foot: "30% of sequences mask short Poisson-length spans covering 15% of tokens as [MASK]; 70% prepend [gMASK]. Masked positions predict left-to-right under a 2D attention mask that also sees unmasked tokens bidirectionally. <sop>/<eop> delimit sentences, <eos> ends the sample; sequence length 2048 in [gMASK] mode.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(TX(g, 40, 70, "[MASK] mode - 30% of sequences: mask 15% of tokens as short spans", {fill: C.ink, fs: 13, w: 700}));
  for (var i = 0; i < 24; i++) {
    var m = i >= 8 && i <= 11;
    els.push(S("rect", {x: 40 + i * 32, y: 82, width: 26, height: 26, rx: 4, fill: m ? C.teal : C.panel, stroke: m ? C.teal : C.line, opacity: m ? 0.9 : 1}, g));
    els.push(TX(g, 46 + i * 32, 100, m ? "M" : "x", {fill: m ? "#04211d" : C.sub, fs: 11}));
  }
  els.push(TX(g, 300, 128, "span = Poisson length, 15% of input", {fill: C.sub, fs: 11}));
  els.push(TX(g, 40, 165, "[gMASK] mode - 70% of sequences: prefix token, no masked span", {fill: C.ink, fs: 13, w: 700}));
  for (var j = 0; j < 24; j++) {
    var p = j === 0;
    els.push(S("rect", {x: 40 + j * 32, y: 177, width: 26, height: 26, rx: 4, fill: p ? C.orange : C.panel, stroke: p ? C.orange : C.line}, g));
    els.push(TX(g, 44 + j * 32, 195, p ? "G" : "x", {fill: p ? "#2a1602" : C.sub, fs: 11}));
  }
  els.push(TX(g, 300, 223, "PrefixLM-style continuation after the prefix", {fill: C.sub, fs: 11}));
  els.push(S("rect", {x: 40, y: 250, width: 780, height: 88, rx: 6, fill: "none", stroke: C.line}, g));
  els.push(TX(g, 52, 275, "2D attention mask: [MASK] tokens attend bidirectionally to unmasked tokens,", {fill: C.ink, fs: 12}));
  els.push(TX(g, 52, 295, "then predict left-to-right - one objective covers BERT-style and T5-style pre-training.", {fill: C.ink, fs: 12}));
  els.push(TX(g, 52, 320, "95% of tokens: blank infilling. 5%: MIP over 74 prompted datasets (T5-style prompts).", {fill: C.teal, fs: 12}));
  fade(els, a);
}},
{
cap: "DeepNorm: the residual is scaled before LayerNorm",
foot: "DeepNorm(x) = LayerNorm(alpha*x + Network(x)) with alpha = (2N)^{1/2} = sqrt(140) for N = 70 layers. The alpha amplification is cancelled at init: ffn, v_proj, out_proj get Xavier normal init at (2N)^{-1/2} and all biases start at zero. Pre-LN, Post-LN and Sandwich-LN all diverged in the 130B FP16 trials.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 150, 90, 56, "x", C.dim));
  els.push(arrow(g, 140, 165, 200, 120, C.orange, "arrO"));
  els.push(arrow(g, 140, 190, 200, 235, C.teal, "arrT"));
  els.push(panel(g, 205, 92, 210, 56, "alpha * x", C.orange));
  els.push(TX(g, 217, 118, "alpha = (2N)^{1/2} = 11.83", {fill: C.ink, fs: 11}));
  els.push(TX(g, 217, 136, "N = 70 layers", {fill: C.sub, fs: 10}));
  els.push(panel(g, 205, 208, 210, 56, "Network(x)", C.teal));
  els.push(TX(g, 217, 232, "attention or GLU-FFN, RoPE inside", {fill: C.ink, fs: 11}));
  els.push(TX(g, 217, 250, "init scale (2N)^{-1/2}, biases 0", {fill: C.sub, fs: 10}));
  els.push(arrow(g, 420, 120, 480, 165, C.orange, "arrO"));
  els.push(arrow(g, 420, 235, 480, 190, C.teal, "arrT"));
  els.push(panel(g, 485, 148, 120, 60, "sum", C.blue));
  els.push(arrow(g, 610, 178, 660, 178, C.blue, "arrB"));
  els.push(panel(g, 665, 148, 120, 60, "LayerNorm", C.blue));
  els.push(TX(g, 40, 300, "DeepNorm(x) = LayerNorm(alpha * x + Network(x))", {fill: C.ink, fs: 14, w: 700}));
  els.push(TX(g, 40, 325, "Pre-LN, Post-LN, Sandwich-LN: all crashed in FP16 at 130B scale (Figure 3(a)).", {fill: C.red, fs: 12}));
  els.push(TX(g, 40, 347, "DeepNorm Post-LN was the only configuration of the three families that trained stably.", {fill: C.teal, fs: 12}));
  fade(els, a);
}},
{
cap: "EGS: shrink the embedding gradient that blows up",
foot: "The embedding layer's gradient norm runs several magnitudes above every other layer early on, and losses diverge a few steps after such spikes. EGS blends the gradient with a detached copy at alpha = 0.1, so effective embedding updates shrink to 10%. At 40B scale the unshrunk run diverges twice; the shrunk run stays smooth.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(S("rect", {x: 40, y: 80, width: 380, height: 190, rx: 6, fill: "none", stroke: C.line}, g));
  var pts1 = "", pts2 = "";
  for (var k = 0; k <= 40; k++) {
    var xx = 50 + k * 9;
    var sp = (k === 6 || k === 22) ? 150 : 20 + 60 * Math.exp(-k / 14) + 8 * Math.sin(k);
    var ca = 12 + 18 * Math.exp(-k / 16);
    if (k === 0) { pts1 += xx + "," + (250 - sp); pts2 += xx + "," + (250 - ca); }
    else { pts1 += " " + xx + "," + (250 - sp); pts2 += " " + xx + "," + (250 - ca); }
  }
  els.push(S("polyline", {points: pts1, fill: "none", stroke: C.red, "stroke-width": 2}, g));
  els.push(S("polyline", {points: pts2, fill: "none", stroke: C.teal, "stroke-width": 2}, g));
  els.push(TX(g, 52, 96, "gradient norm vs step (toy curves)", {fill: C.sub, fs: 11}));
  els.push(TX(g, 52, 262, "red: raw embedding grad (spikes at 2 collapses)", {fill: C.red, fs: 11}));
  els.push(TX(g, 250, 262, "teal: x 0.1 (EGS)", {fill: C.teal, fs: 11}));
  els.push(S("rect", {x: 450, y: 80, width: 370, height: 190, rx: 6, fill: "none", stroke: C.line}, g));
  els.push(TX(g, 462, 108, "word_embedding =", {fill: C.ink, fs: 13, w: 700}));
  els.push(TX(g, 474, 132, "word_embedding * alpha", {fill: C.teal, fs: 13}));
  els.push(TX(g, 474, 156, "+ word_embedding.detach()", {fill: C.sub, fs: 13}));
  els.push(TX(g, 474, 180, "* (1 - alpha),   alpha = 0.1", {fill: C.ink, fs: 13}));
  els.push(TX(g, 462, 210, "detached 0.9 term carries no gradient:", {fill: C.sub, fs: 11}));
  els.push(TX(g, 462, 230, "the table still learns, at 10% strength", {fill: C.teal, fs: 11}));
  els.push(TX(g, 40, 300, "40B-scale test: unshrunk run diverges twice, shrunk run survives (Figure 4(b)).", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 322, "Final 130B run: only 3 late-stage divergences, each fixed by shrinking further.", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 344, "Rejected: freezing (CogView-style), BF16 (+15% mem, no V100), embedding norm (hurts zero-shot).", {fill: C.red, fs: 12}));
  fade(els, a);
}},{
cap: "3D parallelism: TP=4 x PP=8 across 96 nodes",
foot: "Tensor parallel 4-way inside each DGX-A100 node, pipeline parallel 8 stages with PipeDream-Flush/DeepSpeed scheduling (m=176, p=8 gives a 3.8% bubble share), data parallel over the remainder. Global batch ramps 192 to 4,224 over the first 2.5% of steps; HFU 43.3%, MFU 32.5%.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  for (var s = 0; s < 8; s++) {
    for (var r = 0; r < 4; r++) {
      els.push(S("rect", {x: 60 + s * 92, y: 80 + r * 34, width: 80, height: 26, rx: 4, fill: C.panel, stroke: C.line}, g));
      els.push(TX(g, 70 + s * 92, 98 + r * 34, "TP" + r, {fill: C.sub, fs: 10}));
    }
    els.push(TX(g, 76 + s * 92, 236, "P" + s, {fill: C.orange, fs: 11, w: 700}));
    if (s < 7) els.push(arrow(g, 140 + s * 92, 148, 152 + s * 92, 148, C.orange, "arrO"));
  }
  els.push(TX(g, 60, 60, "8 pipeline stages (P0-P7), 4 tensor shards each - one model replica", {fill: C.ink, fs: 12}));
  els.push(TX(g, 60, 262, "PipeDream-Flush schedule keeps the 8 stages busy: bubble share 3.8%", {fill: C.teal, fs: 12}));
  els.push(S("rect", {x: 60, y: 280, width: 760, height: 76, rx: 6, fill: "none", stroke: C.line}, g));
  els.push(TX(g, 72, 304, "96 DGX-A100 nodes (8 x 40G A100), 60-day access, May 6 - Jul 3 2022", {fill: C.ink, fs: 12}));
  els.push(TX(g, 72, 326, "data parallelism replicates the 32-GPU model group across the cluster", {fill: C.sub, fs: 12}));
  els.push(TX(g, 72, 346, "global batch 192 -> 4,224 over first 2.5% of steps; HFU 43.3%, MFU 32.5%", {fill: C.teal, fs: 12}));
  fade(els, a);
}},
{
cap: "INT4 weight-only: 70GB onto four RTX 3090s",
foot: "Activations keep FP16 because about 30% of GLM-130B's activation entries are extreme outliers (vs 0.1% in OPT/BLOOM). Weights alone go to INT4: 70GB, half of INT8 memory. The narrow weight distributions of attn-dense and w2 (Figure 5 left) are why GLM survives INT4 where BLOOM-176B collapses.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(S("rect", {x: 40, y: 76, width: 360, height: 150, rx: 6, fill: "none", stroke: C.line}, g));
  els.push(TX(g, 52, 98, "weight width (Figure 5 left)", {fill: C.sub, fs: 11}));
  for (var i = 0; i < 30; i++) {
    var h1 = 60 * Math.exp(-Math.pow((i - 15) / 2.2, 2)) + 2;
    var h2 = 60 * Math.exp(-Math.pow((i - 15) / 7.5, 2)) + 2;
    els.push(S("rect", {x: 52 + i * 5, y: 210 - h1, width: 4, height: h1, fill: C.orange, opacity: 0.85}, g));
    els.push(S("rect", {x: 52 + i * 5, y: 210 - h2, width: 4, height: h2, fill: C.blue, opacity: 0.35}, g));
  }
  els.push(TX(g, 220, 120, "orange: GLM narrow", {fill: C.orange, fs: 11}));
  els.push(TX(g, 220, 140, "blue: BLOOM wide", {fill: C.blue, fs: 11}));
  els.push(TX(g, 52, 240, "narrow weights = small 4-bit rounding error", {fill: C.teal, fs: 11}));
  els.push(S("rect", {x: 430, y: 76, width: 390, height: 150, rx: 6, fill: "none", stroke: C.line}, g));
  els.push(TX(g, 442, 98, "INT4 weights = 70GB (half of INT8)", {fill: C.ink, fs: 12, w: 700}));
  for (var k = 0; k < 4; k++) {
    els.push(S("rect", {x: 442 + k * 92, y: 112, width: 82, height: 44, rx: 5, fill: C.panel, stroke: C.teal}, g));
    els.push(TX(g, 452 + k * 92, 132, "RTX 3090", {fill: C.ink, fs: 11}));
    els.push(TX(g, 452 + k * 92, 148, "24G", {fill: C.sub, fs: 10}));
  }
  els.push(TX(g, 442, 182, "or 8x RTX 2080 Ti (11G) for INT4 serving", {fill: C.sub, fs: 11}));
  els.push(TX(g, 442, 202, "activations stay FP16 (~30% outliers)", {fill: C.red, fs: 11}));
  els.push(TX(g, 40, 262, "Accuracy holds: MMLU 44.80 INT4 vs 44.75 FP16; LAMBADA 79.47 vs 80.21 (-0.74%).", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 284, "Decode via FasterTransformer C++: 7-8.4x faster than HF BLOOM-176B on one A100.", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 306, "Scaling law (Figure 5 right): GLM INT4 hugs GLM 16-bit; BLOOM INT4 collapses.", {fill: C.teal, fs: 12}));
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
  subTx = TX(svg, 16, 24, "Zeng et al., ICLR 2023 - GLM-130B", {fill: C.dim, fs: 15});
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