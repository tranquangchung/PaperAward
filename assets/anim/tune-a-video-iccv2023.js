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
cap: "One-shot tuning: an image model plus ONE video becomes a video editor",
foot: "CogVideo needed 5.4M captioned clips; Tune-A-Video adapts a pretrained T2I model (Stable Diffusion v1-4) with a single video - about 10 minutes on one A100.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 110, 200, 120, "PRETRAINED T2I", C.line));
  els.push(TX(g, 55, 175, "Stable Diffusion", {fill: C.ink, fs: 13}));
  els.push(TX(g, 55, 195, "v1-4, frozen prior", {fill: C.sub, fs: 12}));
  els.push(arrow(g, 245, 170, 300, 170, C.sub, "arrS"));
  els.push(panel(g, 305, 110, 200, 120, "+ 1 VIDEO", C.teal));
  for (var f = 0; f < 4; f++) {
    els.push(S("rect", {x: 320 + f * 44, y: 160, width: 38, height: 28, fill: C.blue, opacity: 0.5, stroke: C.line}, g));
  }
  els.push(TX(g, 320, 210, "\"a man is skiing\"", {fill: C.ink, fs: 12}));
  els.push(arrow(g, 510, 170, 565, 170, C.teal, "arrT"));
  els.push(panel(g, 570, 110, 190, 120, "VIDEO EDITOR", C.orange));
  els.push(TX(g, 585, 175, "re-render under", {fill: C.ink, fs: 12}));
  els.push(TX(g, 585, 195, "edited prompts", {fill: C.ink, fs: 12}));
  els.push(TX(g, 585, 215, "motion kept", {fill: C.teal, fs: 12}));
  els.push(TX(g, 40, 290, "training data, videos:", {fill: C.sub, fs: 13}));
  els.push(S("rect", {x: 200, y: 275, width: 480, height: 26, fill: C.red, opacity: 0.7}, g));
  els.push(TX(g, 210, 293, "CogVideo: 5,400,000", {fill: C.bg, fs: 13}));
  els.push(S("rect", {x: 200, y: 315, width: 6, height: 26, fill: C.teal}, g));
  els.push(TX(g, 216, 333, "Tune-A-Video: 1  (one-shot)", {fill: C.teal, fs: 13}));
  els.push(TX(g, 40, 395, "and the reverse trick: edit an existing clip", {fill: C.sub, fs: 13}));
  els.push(TX(g, 40, 415, "skier -> cartoon surfer, same jumps", {fill: C.sub, fs: 13}));
  fade(els, a);
}
},
{
cap: "Network inflation: pseudo-3D convs plus new temporal attention",
foot: "Every 3x3 conv becomes a 1x3x3 kernel initialized from the pretrained weights, and a temporal self-attention (T-Attn) layer is added to each transformer block.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 120, 230, 190, "2D U-NET (BEFORE)", C.line));
  for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
    els.push(S("rect", {x: 70 + c * 30, y: 165 + r * 30, width: 27, height: 27, fill: C.blue, opacity: 0.6, stroke: C.line}, g));
  }
  els.push(TX(g, 60, 275, "3x3 conv, one frame", {fill: C.sub, fs: 12}));
  els.push(arrow(g, 280, 210, 350, 210, C.teal, "arrT"));
  els.push(TX(g, 288, 195, "inflate", {fill: C.teal, fs: 12}));
  els.push(panel(g, 355, 120, 260, 190, "PSEUDO-3D (AFTER)", C.teal));
  els.push(S("rect", {x: 380, y: 160, width: 100, height: 95, fill: "rgba(45,180,160,0.12)", stroke: C.teal, "stroke-dasharray": "4 3"}, g));
  for (var r2 = 0; r2 < 3; r2++) for (var c2 = 0; c2 < 3; c2++) {
    els.push(S("rect", {x: 400 + c2 * 30, y: 180 + r2 * 30, width: 27, height: 27, fill: C.blue, opacity: 0.6, stroke: C.line}, g));
  }
  els.push(TX(g, 490, 180, "1 x 3 x 3:", {fill: C.ink, fs: 13}));
  els.push(TX(g, 490, 200, "temporal width 1,", {fill: C.sub, fs: 12}));
  els.push(TX(g, 490, 218, "spatial 3x3 copied", {fill: C.sub, fs: 12}));
  els.push(TX(g, 490, 236, "from weights", {fill: C.sub, fs: 12}));
  els.push(chip(g, 380, 330, "starts as the image model", C.teal, 12));
  els.push(TX(g, 40, 385, "U-Net block:", {fill: C.sub, fs: 13}));
  var blocks = ["Conv", "S-Attn", "FFN", "T-Attn (NEW)"];
  for (var b = 0; b < 4; b++) {
    var nw = b === 3;
    els.push(S("rect", {x: 150 + b * 150, y: 370, width: 130, height: 40, fill: nw ? "rgba(240,140,60,0.25)" : C.panel, stroke: nw ? C.orange : C.line, rx: 6}, g));
    els.push(TX(g, 215 + b * 150, 395, blocks[b], {fill: nw ? C.orange : C.ink, fs: 12, anchor: "middle"}));
    if (b < 3) els.push(arrow(g, 282 + b * 150, 390, 298 + b * 150, 390, C.sub, "arrS"));
  }
  els.push(TX(g, 150, 435, "T-Attn starts random, so it is trained fully; the rest keep their image-model weights.", {fill: C.sub, fs: 12}));
  fade(els, a);
}
},
{
cap: "ST-Attn: each frame queries only the first and previous frame",
foot: "Queries come from the current frame z_v_i; keys and values come from concat(z_v_1, z_v_{i-1}). Cost: O(2mN^2) - linear in video length.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  function frame(x, y, lab) {
    els.push(S("rect", {x: x, y: y, width: 70, height: 44, fill: C.blue, opacity: 0.55, stroke: C.line}, g));
    els.push(TX(g, x + 82, y + 26, lab, {fill: C.ink, fs: 13}));
  }
  frame(40, 120, "z_v1  (first)");
  frame(40, 200, "z_v(i-1)  (prev)");
  frame(40, 320, "z_v_i  (current)");
  els.push(TX(g, 190, 195, "concat", {fill: C.sub, fs: 12}));
  els.push(arrow(g, 115, 142, 185, 215, C.dim, "arrS"));
  els.push(arrow(g, 115, 222, 185, 225, C.dim, "arrS"));
  els.push(S("rect", {x: 190, y: 145, width: 60, height: 36, fill: C.panel, stroke: C.line, rx: 4}, g));
  els.push(TX(g, 200, 168, "W^K", {fill: C.ink, fs: 13}));
  els.push(S("rect", {x: 190, y: 215, width: 60, height: 36, fill: C.panel, stroke: C.line, rx: 4}, g));
  els.push(TX(g, 198, 238, "W^V", {fill: C.ink, fs: 13}));
  els.push(arrow(g, 255, 163, 320, 163, C.sub, "arrS"));
  els.push(arrow(g, 255, 233, 320, 233, C.sub, "arrS"));
  els.push(TX(g, 325, 168, "K", {fill: C.ink, fs: 15}));
  els.push(TX(g, 325, 238, "V", {fill: C.ink, fs: 15}));
  els.push(arrow(g, 115, 342, 185, 342, C.orange, "arrO"));
  els.push(S("rect", {x: 190, y: 324, width: 60, height: 36, fill: "rgba(240,140,60,0.3)", stroke: C.orange, rx: 4}, g));
  els.push(TX(g, 196, 347, "W^Q", {fill: C.orange, fs: 13}));
  els.push(arrow(g, 255, 342, 320, 342, C.orange, "arrO"));
  els.push(TX(g, 325, 347, "Q", {fill: C.orange, fs: 15}));
  els.push(S("rect", {x: 370, y: 150, width: 250, height: 220, fill: C.panel, stroke: C.line, rx: 8}, g));
  els.push(TX(g, 395, 200, "Softmax", {fill: C.ink, fs: 15}));
  els.push(TX(g, 410, 228, "( Q K^T / sqrt(d) )", {fill: C.ink, fs: 14}));
  els.push(TX(g, 430, 258, ". V", {fill: C.ink, fs: 14}));
  els.push(arrow(g, 350, 163, 385, 190, C.sub, "arrS"));
  els.push(arrow(g, 350, 233, 385, 225, C.sub, "arrS"));
  els.push(arrow(g, 350, 342, 385, 320, C.orange, "arrO"));
  els.push(TX(g, 395, 300, "output for frame i", {fill: C.teal, fs: 13}));
  els.push(chip(g, 640, 150, "W^K, W^V frozen", C.dim, 12));
  els.push(chip(g, 640, 185, "W^Q updated", C.orange, 12));
  els.push(TX(g, 640, 240, "O(2mN^2) not", {fill: C.teal, fs: 13}));
  els.push(TX(g, 640, 260, "O((mN)^2)", {fill: C.teal, fs: 13}));
  fade(els, a);
}
},
{
cap: "Surgical fine-tuning: only three small things change",
foot: "~500 steps, batch 1, lr 3e-5, ~10 min on one A100 - attention blocks only, so the T2I prior survives one-video training.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  var rows = [
    ["ST-Attn  W^Q", "UPDATED", C.orange, "where to look in reference frames"],
    ["ST-Attn  W^K, W^V", "FROZEN", C.dim, "how to aggregate stays pretrained"],
    ["T-Attn layers", "TRAIN FULLY", C.teal, "new layers start random"],
    ["Cross-Attn query proj.", "UPDATED", C.orange, "sharpens text-video alignment"],
    ["Conv / VAE / text encoder", "FROZEN", C.dim, "keeps the image prior intact"]
  ];
  for (var i = 0; i < rows.length; i++) {
    var y = 130 + i * 58;
    els.push(S("rect", {x: 50, y: y, width: 250, height: 42, fill: C.panel, stroke: C.line, rx: 6}, g));
    els.push(TX(g, 65, y + 26, rows[i][0], {fill: C.ink, fs: 13}));
    els.push(S("rect", {x: 320, y: y, width: 130, height: 42, fill: rows[i][2], opacity: 0.22, stroke: rows[i][2], rx: 6}, g));
    els.push(TX(g, 335, y + 26, rows[i][1], {fill: rows[i][2], fs: 13}));
    els.push(TX(g, 470, y + 26, rows[i][3], {fill: C.sub, fs: 12}));
  }
  els.push(TX(g, 50, 440, "loss = standard LDM noise prediction; the video capability comes from", {fill: C.sub, fs: 13}));
  els.push(TX(g, 50, 460, "the architecture changes, not a special objective.", {fill: C.sub, fs: 13}));
  fade(els, a);
}
},
{
cap: "Inference: invert the video to noise, re-sample under the new prompt",
foot: "DDIM inversion (no text) runs once per video; sampling from that noise with an edited prompt keeps composition and motion - ~1 min on an A100.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  function vid(x, y, col, lab) {
    for (var k = 0; k < 3; k++) els.push(S("rect", {x: x + k * 8, y: y - k * 5, width: 54, height: 40, fill: col, opacity: 0.55, stroke: C.line}, g));
    els.push(TX(g, x - 10, y + 62, lab, {fill: C.ink, fs: 12}));
  }
  vid(45, 140, C.blue, "source video");
  els.push(TX(g, 40, 110, "\"a man is skiing\"", {fill: C.sub, fs: 12}));
  els.push(arrow(g, 130, 160, 190, 160, C.teal, "arrT"));
  els.push(S("rect", {x: 195, y: 130, width: 130, height: 60, fill: C.panel, stroke: C.teal, rx: 6}, g));
  els.push(TX(g, 210, 155, "DDIM inv.", {fill: C.teal, fs: 13}));
  els.push(TX(g, 210, 175, "(no text)", {fill: C.sub, fs: 12}));
  els.push(arrow(g, 330, 160, 390, 160, C.sub, "arrS"));
  for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) {
    els.push(S("rect", {x: 395 + c * 16, y: 135 + r * 16, width: 14, height: 14, fill: C.dim, opacity: 0.4 + 0.5 * ((r + c) % 2)}, g));
  }
  els.push(TX(g, 395, 215, "noise x_T", {fill: C.ink, fs: 13}));
  els.push(TX(g, 395, 235, "motion + structure", {fill: C.teal, fs: 12}));
  els.push(arrow(g, 470, 160, 530, 160, C.orange, "arrO"));
  els.push(S("rect", {x: 535, y: 130, width: 140, height: 60, fill: C.panel, stroke: C.orange, rx: 6}, g));
  els.push(TX(g, 548, 155, "DDIM samp.", {fill: C.orange, fs: 13}));
  els.push(TX(g, 548, 175, "+ CFG", {fill: C.sub, fs: 12}));
  els.push(arrow(g, 605, 195, 605, 250, C.orange, "arrO"));
  vid(560, 270, "rgba(240,140,60,0.55)", "edited video V*");
  els.push(TX(g, 50, 285, "\"Spider Man is surfing", {fill: C.ink, fs: 13}));
  els.push(TX(g, 50, 305, "on the beach, cartoon\"", {fill: C.ink, fs: 13}));
  els.push(arrow(g, 200, 295, 545, 300, C.orange, "arrO", "4 4"));
  els.push(TX(g, 50, 350, "edited prompt T*", {fill: C.sub, fs: 12}));
  els.push(chip(g, 50, 390, "inversion: once per video", C.teal, 12));
  els.push(chip(g, 260, 390, "any number of edits after that", C.teal, 12));
  els.push(TX(g, 50, 440, "no inversion -> stagnant video; no fine-tuning -> flicker (ablation, Fig. 8).", {fill: C.sub, fs: 12}));
  fade(els, a);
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
  subTx = TX(svg, 16, 24, "Wu, Ge et al., ICCV 2023 - Tune-A-Video", {fill: C.dim, fs: 15});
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