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
cap: "The naive path: independent noise per frame = strangers",
foot: "Denoise each frame from its own Gaussian draw and you get m images sharing only the prompt's semantics. The horse changes color, size, and street every frame - no training can fix inputs that never met.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 70, 300, 56, "PROMPT", C.line));
  els.push(TX(g, 55, 108, "\"a horse galloping on the street\"", {fill: C.ink, fs: 12}));
  var cols = [C.teal, C.orange, C.purple, C.pink];
  els.push(TX(g, 40, 165, "NAIVE:  x_T^1, ..., x_T^m  ~  N(0,I) sampled independently", {fill: C.red, fs: 12}));
  for (var i = 0; i < 4; i++) {
    var x = 40 + i * 105;
    els.push(S("rect", {x: x, y: 180, width: 92, height: 62, rx: 4, fill: C.panel, stroke: C.dim}, g));
    els.push(S("ellipse", {cx: x + 40, cy: 215, rx: 26 + i * 3, ry: 12, fill: cols[i], opacity: 0.9}, g));
    els.push(S("circle", {cx: x + 66, cy: 202, r: 9, fill: cols[i]}, g));
    els.push(S("rect", {x: x + 8, y: 232, width: 76, height: 5, fill: C.dim, opacity: 0.5}, g));
  }
  els.push(TX(g, 40, 268, "different horse, different light, every frame - nothing links k to k-1", {fill: C.red, fs: 11}));
  els.push(TX(g, 40, 315, "TEXT2VIDEO-ZERO:  one shared noise, warped + reprogrammed", {fill: C.teal, fs: 12}));
  for (var k = 0; k < 7; k++) {
    els.push(S("rect", {x: 40 + k * 105, y: 330, width: 92, height: 62, rx: 4, fill: C.panel, stroke: k === 0 ? C.teal : C.dim, "stroke-width": k === 0 ? 2 : 1}, g));
    els.push(S("ellipse", {cx: 74 + k * 4, cy: 368, rx: 26, ry: 12, fill: C.teal, opacity: 0.9}, g));
    els.push(S("circle", {cx: 100 + k * 4, cy: 355, r: 9, fill: C.teal}, g));
    els.push(S("rect", {x: 48 + k * 105, y: 382, width: 76, height: 5, fill: C.dim, opacity: 0.5}, g));
  }
  els.push(TX(g, 40, 420, "one scene drifts coherently: motion comes from the latents, identity from attention (next scenes)", {fill: C.teal, fs: 11}));
  fade(els, a);
}},
{
cap: "Motion dynamics: warp one noise, re-noise the rest",
foot: "Algorithm 1: partially denoise the first latent (DDIM backward, dt=60 steps), translate copies along a diagonal by delta_k = lambda*(k-1)*delta, then add noise back with DDPM forward steps. Motion at pure noise only shifts the scene; mid-trajectory warping moves objects.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(S("rect", {x: 40, y: 85, width: 54, height: 44, rx: 4, fill: C.panel, stroke: C.dim}, g));
  for (var i = 0; i < 24; i++) {
    els.push(S("rect", {x: 44 + (i * 13) % 48, y: 90 + (i * 29) % 34, width: 4, height: 4, fill: C.dim, opacity: 0.7}, g));
  }
  els.push(TX(g, 102, 100, "x_T^1 ~ N(0, I)", {fill: C.ink, fs: 12}));
  els.push(TX(g, 102, 118, "one shared noise", {fill: C.sub, fs: 10}));
  els.push(arrow(g, 190, 107, 235, 107, C.blue, "arrB"));
  els.push(panel(g, 240, 78, 180, 60, "DDIM BACKWARD", C.blue));
  els.push(TX(g, 252, 112, "dt = 60 steps ->  x_1^T'", {fill: C.ink, fs: 11}));
  els.push(arrow(g, 425, 107, 470, 107, C.orange, "arrO"));
  els.push(panel(g, 475, 78, 190, 60, "WARP  W_k", C.orange));
  els.push(TX(g, 487, 105, "delta_k = lambda*(k-1)*delta", {fill: C.ink, fs: 10}));
  els.push(TX(g, 487, 122, "diagonal translation", {fill: C.sub, fs: 10}));
  els.push(TX(g, 40, 165, "same latent, shifted for every frame:", {fill: C.sub, fs: 11}));
  for (var k = 0; k < 6; k++) {
    var x = 40 + k * 130, y = 185;
    els.push(S("rect", {x: x, y: y, width: 54, height: 44, rx: 4, fill: C.panel, stroke: k === 0 ? C.teal : C.dim}, g));
    for (var i2 = 0; i2 < 14; i2++) {
      els.push(S("rect", {x: x + 4 + (i2 * 13) % 44, y: y + 5 + (i2 * 29) % 32, width: 4, height: 4, fill: C.teal, opacity: 0.55}, g));
    }
    els.push(S("path", {d: "M " + (x + 58) + " " + (y + 44) + " L " + (x + 72) + " " + (y + 58), stroke: C.orange, "stroke-width": 2, fill: "none", opacity: a}, g));
    if (k < 5) els.push(arrow(g, x + 60, y + 22, x + 122, y + 22, C.orange, "arrO"));
    els.push(TX(g, x + 4, y + 60, "k=" + (k + 1), {fill: C.sub, fs: 10}));
  }
  els.push(TX(g, 40, 295, "+ DDPM FORWARD dt steps on frames 2..m  ->  starting codes x_T^{1:m}", {fill: C.purple, fs: 12}));
  els.push(TX(g, 40, 330, "Why mid-trajectory? At t = T the latents hold no structure, so a translation is a rigid", {fill: C.ink, fs: 11}));
  els.push(TX(g, 40, 350, "scene shift only. At T' = T - 60 the emerging content rides along and objects move.", {fill: C.ink, fs: 11}));
  els.push(S("rect", {x: 40, y: 368, width: 780, height: 46, rx: 6, fill: "none", stroke: C.teal, "stroke-dasharray": "6 4", opacity: a}, g));
  els.push(TX(g, 52, 396, "stochastic re-noising adds the freedom for individual object motion that a rigid warp lacks", {fill: C.teal, fs: 11}));
  fade(els, a);
}},
{
cap: "Cross-frame attention: every frame reads frame one",
foot: "No weights change. When a self-attention layer receives all m frames, frame k's queries are scored against frame 1's keys and its values are aggregated - so the first frame's appearance, shape, and identity are copied into every later frame.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 70, 150, 90, "FRAME 1 (master)", C.teal));
  els.push(S("ellipse", {cx: 95, cy: 118, rx: 34, ry: 15, fill: C.teal, opacity: 0.9}, g));
  els.push(S("circle", {cx: 128, cy: 103, r: 11, fill: C.teal}, g));
  els.push(S("rect", {x: 55, y: 132, width: 40, height: 14, rx: 3, fill: C.blue}, g));
  els.push(TX(g, 100, 143, "K_1, V_1", {fill: C.blue, fs: 11}));
  els.push(TX(g, 230, 92, "Cross-Frame-Attn(Q_k, K_1, V_1)  =", {fill: C.ink, fs: 13}));
  els.push(TX(g, 250, 116, "Softmax( Q_k K_1^T / sqrt(c) ) V_1", {fill: C.teal, fs: 13}));
  els.push(TX(g, 230, 145, "queries of frame k  x  keys+values of frame 1", {fill: C.sub, fs: 11}));
  var names = ["k=2", "k=3", "k=4", "k=5"];
  for (var i = 0; i < 4; i++) {
    var x = 480 + i * 88;
    els.push(panel(g, x, 65, 76, 60, names[i], C.line));
    els.push(S("ellipse", {cx: x + 34, cy: 100, rx: 20, ry: 9, fill: C.teal, opacity: 0.85}, g));
    els.push(S("circle", {cx: x + 52, cy: 92, r: 7, fill: C.teal}, g));
    els.push(arrow(g, 190, 115 + i * 4, x - 4, 95 + i * 3, C.blue, "arrB"));
  }
  els.push(TX(g, 230, 190, "K, V from frame 1", {fill: C.blue, fs: 11}));
  els.push(S("rect", {x: 40, y: 215, width: 780, height: 118, rx: 8, fill: C.panel, stroke: C.line}, g));
  els.push(TX(g, 60, 245, "Frozen SD UNet - every self-attention block reprogrammed:", {fill: C.ink, fs: 12}));
  var blocks = ["Conv", "Self-Attn -> Cross-Frame-Attn", "Conv", "Self-Attn -> Cross-Frame-Attn", "FFN"];
  var bcols = [C.dim, C.orange, C.dim, C.orange, C.dim];
  var bx = 60;
  for (var b = 0; b < 5; b++) {
    var w = blocks[b].length * 7 + 26;
    els.push(S("rect", {x: bx, y: 265, width: w, height: 40, rx: 5, fill: C.bg, stroke: bcols[b], "stroke-width": bcols[b] === C.orange ? 2 : 1}, g));
    els.push(TX(g, bx + 8, 289, blocks[b], {fill: bcols[b] === C.orange ? C.orange : C.sub, fs: 10}));
    if (b < 4) els.push(arrow(g, bx + w + 2, 285, bx + w + 16, 285, C.dim, "arrT"));
    bx += w + 20;
  }
  els.push(TX(g, 60, 322, "weights untouched - only the tensors that feed each attention layer change", {fill: C.teal, fs: 11}));
  els.push(TX(g, 40, 370, "Result: the panda's fur, the horse's coat, the dancer's face - copied forward from frame one.", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 392, "Cost: one image-model inference per frame. Zero training, zero optimization.", {fill: C.teal, fs: 12}));
  fade(els, a);
}},
{
cap: "Ablation: motion seeds the scene, attention keeps the face",
foot: "Figure 10's grid: base SD gives strangers; motion latents alone keep the global concept while identity drifts; cross-frame attention alone preserves identity while the scene wobbles; only both together yield temporal coherence.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  var cells = [
    ["no motion / no CFA", "scene + identity change every frame", C.red, 0],
    ["motion / no CFA", "scene coherent, face still drifts", C.orange, 1],
    ["no motion / CFA", "face kept, background wobbles", C.orange, 2],
    ["motion + CFA (full)", "best temporal coherence", C.teal, 3]
  ];
  for (var i = 0; i < 4; i++) {
    var cx = 60 + (i % 2) * 380, cy = 80 + Math.floor(i / 2) * 120;
    var col = cells[i][3] === 3 ? C.teal : cells[i][3] === 0 ? C.red : C.orange;
    els.push(panel(g, cx, cy, 350, 100, cells[i][0], col));
    for (var f = 0; f < 4; f++) {
      var fx = cx + 15 + f * 40, fy = cy + 34;
      els.push(S("rect", {x: fx, y: fy, width: 34, height: 26, rx: 3, fill: C.panel, stroke: C.dim}, g));
      var jx = cells[i][3] === 0 ? (f * 7) % 12 - 5 : 0;
      var jy = cells[i][3] === 2 ? (f * 5) % 10 - 4 : 0;
      els.push(S("ellipse", {cx: fx + 15 + jx, cy: fy + 15 + jy, rx: 10, ry: 5, fill: cells[i][3] === 0 ? [C.teal, C.pink, C.purple, C.blue][f] : C.teal, opacity: 0.9}, g));
    }
    els.push(TX(g, cx + 15, cy + 88, cells[i][1], {fill: C.ink, fs: 11}));
  }
  els.push(TX(g, 60, 345, "Also (Sec. 6.2): warp at dt = 0 shifts the scene rigidly - motion must hit T' < T (dt = 60).", {fill: C.ink, fs: 11}));
  els.push(S("rect", {x: 60, y: 362, width: 720, height: 52, rx: 6, fill: "none", stroke: C.blue, "stroke-dasharray": "6 4", opacity: a}, g));
  els.push(TX(g, 72, 384, "Optional background smoothing: mask the salient object, blend background toward the", {fill: C.blue, fs: 11}));
  els.push(TX(g, 72, 402, "warped frame-one latent with alpha = 0.6 - fixes flicker when no reference image exists.", {fill: C.blue, fs: 11}));
  fade(els, a);
}},
{
cap: "One trickset, many videos: editing, control, styles",
foot: "Swap Instruct-Pix2Pix's attention for cross-frame attention and it edits videos consistently; ControlNet's branch runs per-frame inside the reprogrammed UNet for pose and edge control; DreamBooth weights inject specialized styles - all without fine-tuning.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 70, 420, 130, "VIDEO INSTRUCT-PIX2PIX  \"color his dress white\"", C.teal));
  els.push(TX(g, 55, 105, "Ours:", {fill: C.teal, fs: 11}));
  for (var i = 0; i < 4; i++) {
    els.push(S("rect", {x: 95 + i * 85, y: 90, width: 74, height: 30, rx: 3, fill: C.panel, stroke: C.dim}, g));
    els.push(S("ellipse", {cx: 132 + i * 85, cy: 108, rx: 16, ry: 8, fill: "#e8e8e8"}, g));
  }
  els.push(TX(g, 55, 140, "Per-frame:", {fill: C.red, fs: 11}));
  for (var j = 0; j < 4; j++) {
    els.push(S("rect", {x: 115 + j * 85, y: 125, width: 74, height: 30, rx: 3, fill: C.panel, stroke: C.red, "stroke-dasharray": "4 3"}, g));
    els.push(S("ellipse", {cx: 152 + j * 85, cy: 143, rx: 16, ry: 8, fill: j % 2 ? "#cccccc" : "#999999"}, g));
  }
  els.push(TX(g, 55, 178, "wall kept, all input details kept - per-frame edits restyle sky and snow differently", {fill: C.sub, fs: 10}));
  var chips = [
    ["+ ControlNet (pose / edge)", "branch applied per-frame inside the reprogrammed UNet", C.blue],
    ["+ DreamBooth weights", "avatar / GTA-5 styles for specialized consistent videos", C.purple],
    ["autoregressive chaining", "last frame seeds the next batch -> longer clips", C.orange]
  ];
  for (var c = 0; c < 3; c++) {
    var y = 230 + c * 58;
    els.push(panel(g, 500, y, 320, 48, chips[c][0], chips[c][2]));
    els.push(TX(g, 512, y + 36, chips[c][1], {fill: C.sub, fs: 10}));
  }
  els.push(panel(g, 40, 230, 420, 164, "THE POINT", C.teal));
  els.push(TX(g, 55, 265, "A frozen image model becomes a video system:", {fill: C.ink, fs: 12}));
  els.push(TX(g, 55, 290, "motion-aware latents + cross-frame attention", {fill: C.teal, fs: 12}));
  els.push(TX(g, 55, 315, "+ every conditioner or editor ever built for SD images", {fill: C.ink, fs: 11}));
  els.push(TX(g, 55, 345, "CLIP 31.19 vs CogVideo's 29.63 (9.4B params, video training)", {fill: C.blue, fs: 11}));
  els.push(TX(g, 55, 370, "on 25 shared prompts - zero-shot, one GPU, no gradients.", {fill: C.blue, fs: 11}));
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
  subTx = TX(svg, 16, 24, "Khachatryan, Movsisyan et al., ICCV 2023 - Text2Video-Zero", {fill: C.dim, fs: 15});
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