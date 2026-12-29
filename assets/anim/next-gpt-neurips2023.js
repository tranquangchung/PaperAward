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
cap: "Any-to-any: the missing half",
foot: "Most multimodal LLMs only read - text in, text out. NExT-GPT also speaks images, video, and audio back, by routing LLM output through frozen diffusion decoders.",
build: function (g, t) {
  var gL = S("g", {opacity: ease(t * 2.2)}, g);
  panel(gL, 50, 95, 395, 310, "MM-LLMs TODAY", C.dim);
  var ins = ["TEXT", "IMAGE", "AUDIO", "VIDEO"];
  var i;
  for (i = 0; i < 4; i++) chip(gL, 72, 132 + i * 54, ins[i], C.sub, 13);
  S("rect", {x: 210, y: 175, width: 88, height: 96, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 1.2}, gL);
  TX(gL, 254, 228, "LLM", {anchor: "middle", fs: 15, w: 700});
  for (i = 0; i < 4; i++) arrow(gL, 138, 149 + i * 54, 206, 210 + i * 12, C.dim, "arrS");
  arrow(gL, 298, 223, 344, 223, C.dim, "arrS");
  chip(gL, 348, 208, "TEXT", C.sub, 13);
  var b = ease((t - 0.18) * 2.4);
  if (b > 0) {
    var gb = S("g", {opacity: b}, gL);
    TX(gb, 352, 292, "image / audio / video", {fill: C.red, fs: 12});
    TX(gb, 352, 308, "out: missing", {fill: C.red, fs: 12});
  }
  var gR = S("g", {opacity: ease((t - 0.4) * 2)}, g);
  panel(gR, 505, 95, 405, 310, "NExT-GPT (THIS PAPER)", C.teal);
  for (i = 0; i < 4; i++) chip(gR, 527, 132 + i * 54, ins[i], C.sub, 13);
  S("rect", {x: 662, y: 175, width: 88, height: 96, rx: 8, fill: "none", stroke: C.blue, "stroke-width": 1.2}, gR);
  TX(gR, 706, 220, "LLM", {anchor: "middle", fs: 15, w: 700});
  TX(gR, 706, 240, "frozen", {anchor: "middle", fs: 11, fill: C.dim});
  for (i = 0; i < 4; i++) arrow(gR, 593, 149 + i * 54, 658, 210 + i * 12, C.dim, "arrS");
  var outs = ["TEXT", "IMAGE", "VIDEO", "AUDIO"];
  for (i = 0; i < 4; i++) {
    var o = ease((t - 0.55 - i * 0.09) * 3);
    if (o <= 0) continue;
    var go = S("g", {opacity: o}, gR);
    arrow(go, 750, 200 + i * 26, 796, 200 + i * 26, C.teal, "arrT");
    chip(go, 800, 186 + i * 26, outs[i], C.teal, 12);
  }
  var c = ease((t - 0.9) * 4);
  if (c > 0) TX(S("g", {opacity: c}, g), 480, 448, "same frozen LLM - outputs now span every modality", {fill: C.dim, fs: 13, anchor: "middle"});
}},
{
cap: "One frozen LLM, tiny trainable joints",
foot: "Figure 1: ImageBind encodes every input; ~31M-param projections talk to the LLM; signal-token reps drive three frozen diffusion decoders. Only ~1% of parameters train.",
build: function (g, t) {
  var box = function (x, y, w, h, l1, l2, col, o) {
    var p = S("g", {opacity: o}, g);
    S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: C.panel, stroke: col, "stroke-width": 1.2}, p);
    TX(p, x + w / 2, y + 26, l1, {anchor: "middle", fs: 14, w: 700});
    TX(p, x + w / 2, y + 46, l2, {anchor: "middle", fs: 11, fill: C.dim});
    return p;
  };
  var o1 = ease(t * 2.2);
  box(55, 120, 150, 78, "ImageBind", "1.2B - frozen", C.dim, o1);
  var o2 = ease((t - 0.12) * 2.2);
  if (o2 > 0) {
    arrow(S("g", {opacity: o2}, g), 205, 159, 248, 159, C.orange, "arrO");
    box(250, 120, 150, 78, "IN PROJ", "~31M - TRAINABLE", C.orange, o2);
  }
  var o3 = ease((t - 0.26) * 2.2);
  if (o3 > 0) {
    arrow(S("g", {opacity: o3}, g), 400, 159, 443, 159, C.blue, "arrB");
    box(445, 108, 170, 100, "Vicuna-7B", "frozen (+LoRA, stage 3)", C.blue, o3);
  }
  var o4 = ease((t - 0.4) * 2.2);
  if (o4 > 0) {
    arrow(S("g", {opacity: o4}, g), 615, 159, 658, 159, C.orange, "arrO");
    box(660, 120, 150, 78, "OUT PROJ", "31-32M - TRAINABLE", C.orange, o4);
  }
  var decs = [["Stable Diffusion 1.5", "1.3B - image"], ["Zeroscope v2", "1.8B - video"], ["AudioLDM", "975M - audio"]];
  for (var i = 0; i < 3; i++) {
    var od = ease((t - 0.55 - i * 0.12) * 2.6);
    if (od <= 0) continue;
    var gd = S("g", {opacity: od}, g);
    arrow(gd, 735, 198, 300 + i * 250, 268, C.teal, "arrT");
    box(180 + i * 250, 272, 220, 74, decs[i][0], decs[i][1] + " - frozen", C.dim, 1);
  }
  var o5 = ease((t - 0.88) * 4);
  if (o5 > 0) {
    var g5 = S("g", {opacity: o5}, g);
    TX(g5, 480, 402, "frozen: encoder + LLM + 3 decoders (2.6B+2.6B+4B+7B)", {fill: C.dim, fs: 13, anchor: "middle"});
    TX(g5, 480, 424, "trainable: projections (+LoRA) - about 1% of all parameters", {fill: C.orange, fs: 13, anchor: "middle"});
  }
}},
{
cap: "Signal tokens flip the decoders on",
foot: "The LLM's vocabulary grows [IMG_i], [AUD_i], [VID_i] tokens. Emitting them steers which frozen decoder renders - no new generation model is trained.",
build: function (g, t) {
  var g0 = S("g", {opacity: ease(t * 2.2)}, g);
  TX(g0, 60, 118, "LLM output stream:", {fill: C.sub, fs: 14});
  var pre = ["\"describe", "it, then", "let me\""];
  for (var i = 0; i < 3; i++) chip(g0, 60 + i * 130, 132, pre[i], C.sub, 13);
  var toks = ["[AUD_0]", "[AUD_1]", "...", "[AUD_8]"];
  for (i = 0; i < 4; i++) {
    var o = ease((t - 0.15 - i * 0.1) * 3);
    if (o <= 0) continue;
    chip(S("g", {opacity: o}, g), 460 + i * 108, 132, toks[i], C.orange, 13);
  }
  var o2 = ease((t - 0.5) * 2.4);
  if (o2 > 0) {
    var g2 = S("g", {opacity: o2}, g);
    arrow(g2, 620, 172, 620, 218, C.orange, "arrO");
    S("rect", {x: 545, y: 222, width: 150, height: 52, rx: 8, fill: C.panel, stroke: C.orange, "stroke-width": 1.2}, g2);
    TX(g2, 620, 246, "output proj", {anchor: "middle", fs: 13, w: 700});
    TX(g2, 620, 262, "l2-aligned to text emb.", {anchor: "middle", fs: 10, fill: C.dim});
    arrow(g2, 620, 274, 620, 316, C.teal, "arrT");
    S("rect", {x: 525, y: 320, width: 190, height: 58, rx: 8, fill: C.panel, stroke: C.teal, "stroke-width": 1.2}, g2);
    TX(g2, 620, 346, "AudioLDM (frozen)", {anchor: "middle", fs: 13, w: 700});
    TX(g2, 620, 364, "denoises to speech audio", {anchor: "middle", fs: 10, fill: C.dim});
  }
  var g3 = S("g", {opacity: ease((t - 0.62) * 2.4)}, g);
  panel(g3, 60, 230, 380, 148, "INPUT SIDE (FIG 2)", C.blue);
  TX(g3, 78, 268, "patch grids -> concept tokens", {fill: C.sub, fs: 13});
  TX(g3, 78, 290, "grouping mechanism aggregates", {fill: C.sub, fs: 13});
  TX(g3, 78, 312, "them before the LLM sees them", {fill: C.sub, fs: 13});
  TX(g3, 78, 340, "few, semantically rich tokens", {fill: C.teal, fs: 13});
  TX(g3, 78, 358, "beat raw patch sequences", {fill: C.teal, fs: 13});
  var o4 = ease((t - 0.85) * 4);
  if (o4 > 0) {
    var g4 = S("g", {opacity: o4}, g);
    TX(g4, 480, 430, "how many signal tokens per output? image: 4 - audio: 8 - video: the most (Fig 6)", {fill: C.dim, fs: 13, anchor: "middle"});
  }
}},
{
cap: "Three stages, ~1% of parameters",
foot: "Stage 1 aligns encoders and decoders; stage 2 teaches text-to-X generation with two losses; stage 3 adds LoRA and modality-switching instruction data (MosIT, 5,000 samples).",
build: function (g, t) {
  var stages = [
    ["STAGE 1", "alignment", "CC3M / WebVid-2M / AudioCaps", "projections only - 1 epoch, LR 4e-4", C.blue],
    ["STAGE 2", "text -> X generation", "same data, text-conditioned", "l2 caption-align + denoising loss", C.purple],
    ["STAGE 3", "instruction tuning", "LLaVA-150K + Alpaca + VideoChat + MosIT", "adds LoRA to the frozen LLM", C.orange]
  ];
  for (var i = 0; i < 3; i++) {
    var o = ease((t - i * 0.22) * 2.4);
    if (o <= 0) continue;
    var g1 = S("g", {opacity: o}, g);
    var x = 55 + i * 295;
    panel(g1, x, 120, 270, 200, stages[i][0], stages[i][4]);
    TX(g1, x + 16, 158, stages[i][1], {fill: C.ink, fs: 15, w: 700});
    TX(g1, x + 16, 190, stages[i][2], {fill: C.sub, fs: 12});
    TX(g1, x + 16, 212, stages[i][3], {fill: C.sub, fs: 12});
    if (i === 2) TX(g1, x + 16, 244, "MosIT: 5,000 hand-curated", {fill: C.orange, fs: 12});
    if (i === 2) TX(g1, x + 16, 262, "modality-switching Q&A pairs", {fill: C.orange, fs: 12});
    if (i < 2) arrow(g1, x + 272, 220, x + 292, 220, C.dim, "arrS");
  }
  var o2 = ease((t - 0.72) * 3);
  if (o2 > 0) {
    var g2 = S("g", {opacity: o2}, g);
    TX(g2, 480, 372, "trainable set grows: projections -> + decoders' text path -> + LoRA", {fill: C.dim, fs: 13, anchor: "middle"});
    TX(g2, 480, 396, "all three decoders stay frozen end to end", {fill: C.teal, fs: 13, anchor: "middle"});
  }
}},
{
cap: "Beating the dedicated generators",
foot: "Table 4: NExT-GPT's text-conditioned generation tops purpose-built models - FID 10.07 vs SD-1.5 11.21 (COCO), FAD 1.68 vs AudioLDM-L 1.96 (AudioCaps), CLIPSIM 31.97 vs Codi 28.90 (MSRVTT).",
build: function (g, t) {
  var groups = [
    {x: 45, label: "FID (image) - lower better", unit: 12, from: 0, max: 12,
     rows: [["SD-1.5", 11.21, C.blue], ["Emu-13B", 11.66, C.blue], ["NExT-GPT", 10.07, C.teal]]},
    {x: 355, label: "FAD (audio) - lower better", unit: 100, from: 0, max: 2,
     rows: [["Codi", 1.80, C.blue], ["AudioLDM-L", 1.96, C.blue], ["NExT-GPT", 1.68, C.teal]]},
    {x: 665, label: "CLIPSIM (video) - higher", unit: 20, from: 20, max: 34,
     rows: [["Codi", 28.90, C.blue], ["NExT-GPT", 31.97, C.teal]]}
  ];
  for (var gi = 0; gi < groups.length; gi++) {
    var gr = groups[gi];
    var og = ease((t - gi * 0.18) * 2);
    if (og <= 0) continue;
    var g1 = S("g", {opacity: og}, g);
    panel(g1, gr.x, 105, 285, 285, gr.label, C.dim);
    if (gi === 2) TX(g1, gr.x + 12, 130, "(axis starts at 20)", {fill: C.dim, fs: 10});
    for (var i = 0; i < gr.rows.length; i++) {
      var row = gr.rows[i];
      var ob = ease((t - 0.2 - gi * 0.15 - i * 0.1) * 2.4);
      if (ob <= 0) continue;
      var y = 152 + i * 62;
      var wpx = (row[1] - gr.from) / gr.max * 165 * ob;
      var gb = S("g", {opacity: ob}, g1);
      TX(gb, gr.x + 14, y + 12, row[0], {fill: C.sub, fs: 11});
      S("rect", {x: gr.x + 14, y: y + 18, width: Math.max(2, wpx), height: 22, rx: 4, fill: row[2], opacity: 0.85}, gb);
      TX(gb, gr.x + 22 + Math.max(2, wpx), y + 34, String(row[1]), {fill: row[2], fs: 12, w: 700});
    }
  }
  var o2 = ease((t - 0.8) * 4);
  if (o2 > 0) {
    var g2 = S("g", {opacity: o2}, g);
    TX(g2, 480, 424, "one model, three modalities - and ~1% of its parameters trained", {fill: C.teal, fs: 14, anchor: "middle"});
    TX(g2, 480, 448, "zero-shot variant (NExT-GPT-dagger) also leads: FID 11.18, FAD 1.74, CLIPSIM 30.96", {fill: C.dim, fs: 12, anchor: "middle"});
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
  subTx = TX(svg, 16, 24, "Wu, Fei et al., NeurIPS 2023 - NExT-GPT", {fill: C.dim, fs: 15});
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