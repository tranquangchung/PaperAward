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
cap: "The gap: change the pose and you lose the identity",
foot: "Prompt-edit the pose of a frozen diffusion model: fixed seed draws a different dog, SDEdit and P2P cling to the source layout, and only fine-tuning approaches - MasaCtrl's target - re-poses while keeping fur, face and background.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 80, 250, 130, "SOURCE: \"a sitting dog\"", C.line));
  els.push(S("ellipse", {cx: 130, cy: 160, rx: 46, ry: 22, fill: C.teal, opacity: 0.85}, g));
  els.push(S("circle", {cx: 182, cy: 138, r: 16, fill: C.teal}, g));
  els.push(S("path", {d: "M 84 160 L 70 178", stroke: C.teal, "stroke-width": 5, fill: "none"}, g));
  els.push(S("rect", {x: 218, y: 172, width: 52, height: 10, fill: C.dim}, g));
  els.push(TX(g, 40, 200, "same dog, sitting on a bench", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 300, 140, 345, 140, C.orange, "arrO"));
  els.push(TX(g, 296, 120, "edit:", {fill: C.sub, fs: 11}));
  els.push(TX(g, 296, 165, "\"... running\"", {fill: C.orange, fs: 12}));
  var rows = [
    ["Fixed seed", "new pose, DIFFERENT dog", C.red],
    ["SDEdit / P2P / PnP", "old layout kept, pose frozen", C.red],
    ["MasaCtrl", "new pose, SAME dog - no tuning", C.teal]
  ];
  for (var i = 0; i < 3; i++) {
    var y = 85 + i * 78;
    els.push(panel(g, 350, y, 470, 66, rows[i][0], rows[i][2]));
    els.push(S("ellipse", {cx: 395, cy: y + 42, rx: 34, ry: 16, fill: rows[i][2], opacity: 0.9}, g));
    els.push(S("circle", {cx: 437, cy: y + 26, r: 12, fill: rows[i][2]}, g));
    if (i === 2) {
      els.push(S("path", {d: "M 365 " + (y + 44) + " L 350 " + (y + 26), stroke: rows[i][2], "stroke-width": 4, fill: "none"}, g));
      els.push(S("path", {d: "M 420 " + (y + 52) + " L 428 " + (y + 60), stroke: rows[i][2], "stroke-width": 4, fill: "none"}, g));
    }
    els.push(TX(g, 470, y + 40, rows[i][1], {fill: C.ink, fs: 12}));
  }
  els.push(TX(g, 40, 360, "Why? Layout comes from the text cross-attention; identity lives in the run's own", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 382, "self-attention. Editing the prompt re-draws both - unless you split them.", {fill: C.teal, fs: 12}));
  fade(els, a);
}},
{
cap: "MasaCtrl: two denoising runs, one feature splice",
foot: "The source run reconstructs Is and caches its self-attention Ks, Vs at every step and layer. The target run starts free - its early steps form the new layout from the prompt - then, inside the window t > S and l > L, its queries read the source's keys and values.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 75, 780, 100, "SOURCE RUN (prompt Ps)", C.purple));
  els.push(panel(g, 40, 200, 780, 100, "TARGET RUN (edited prompt P)", C.blue));
  var n = 8;
  for (var i = 0; i < n; i++) {
    var x = 70 + i * 92;
    els.push(S("rect", {x: x, y: 110, width: 70, height: 34, rx: 4, fill: C.panel, stroke: i > 3 ? C.purple : C.dim, "stroke-width": i > 3 ? 2 : 1}, g));
    els.push(TX(g, x + 8, 132, "t=" + (50 - i * 7), {fill: C.sub, fs: 10}));
    els.push(S("rect", {x: x, y: 235, width: 70, height: 34, rx: 4, fill: C.panel, stroke: i > 3 ? C.blue : C.dim, "stroke-width": i > 3 ? 2 : 1}, g));
    els.push(TX(g, x + 8, 257, "t=" + (50 - i * 7), {fill: C.sub, fs: 10}));
  }
  for (var k = 4; k < 7; k += 2) {
    els.push(arrow(g, 105 + k * 92, 148, 105 + k * 92, 232, C.orange, "arrO"));
  }
  els.push(TX(g, 400, 185, "cache Ks, Vs  ->  splice into target queries (t > S=4, decoder layers l > L=10)", {fill: C.orange, fs: 12}));
  els.push(S("rect", {x: 62, y: 228, width: 372, height: 48, rx: 6, fill: "none", stroke: C.teal, "stroke-dasharray": "6 4", opacity: a}, g));
  els.push(TX(g, 70, 295, "free steps: target prompt alone shapes the running-pose layout", {fill: C.blue, fs: 11}));
  els.push(TX(g, 430, 295, "control window: queries stay, keys+values come from the source", {fill: C.orange, fs: 11}));
  els.push(TX(g, 40, 355, "Two observations make it work: layout is already formed in early steps, and query", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 377, "features of similar objects align across runs - the queries know what to ask for.", {fill: C.teal, fs: 12}));
  fade(els, a);
}},
{
cap: "Mask-guided queries: the model already knows where the object is",
foot: "Cross-attention maps of the object token, averaged over heads and layers, threshold into foreground masks. Object cells query only source-object content; background cells only source-background - so similar textures cannot cross-contaminate.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 80, 240, 210, "CROSS-ATTENTION MAP (object token)", C.line));
  for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
    var inside = (r > 1 && r < 6 && c > 2 && c < 6);
    els.push(S("rect", {x: 60 + c * 25, y: 105 + r * 21, width: 23, height: 19, fill: inside ? C.teal : C.panel, opacity: inside ? 0.5 + 0.5 * a : 0.25}, g));
  }
  els.push(TX(g, 60, 300, "average heads/layers -> threshold", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 295, 185, 340, 185, C.orange, "arrO"));
  els.push(panel(g, 345, 80, 200, 210, "MASK Ms", C.line));
  for (var r2 = 0; r2 < 8; r2++) for (var c2 = 0; c2 < 8; c2++) {
    var on = (r2 > 1 && r2 < 6 && c2 > 2 && c2 < 6);
    els.push(S("rect", {x: 365 + c2 * 20, y: 105 + r2 * 21, width: 18, height: 19, fill: on ? "#ffffff" : "#111111", stroke: C.dim, "stroke-width": 0.5}, g));
  }
  els.push(TX(g, 365, 300, "binary foreground mask", {fill: C.sub, fs: 11}));
  els.push(arrow(g, 560, 150, 605, 150, C.teal, "arrT"));
  els.push(TX(g, 566, 138, "object", {fill: C.teal, fs: 11}));
  els.push(TX(g, 610, 120, "f_o = Attn(Q, Ks, Vs; Ms)", {fill: C.teal, fs: 11}));
  els.push(arrow(g, 560, 220, 605, 220, C.blue, "arrB"));
  els.push(TX(g, 566, 208, "background", {fill: C.blue, fs: 11}));
  els.push(TX(g, 610, 190, "f_b = Attn(Q, Ks, Vs; 1-Ms)", {fill: C.blue, fs: 11}));
  els.push(TX(g, 610, 240, "blend:  f = f_o*M + f_b*(1-M)", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 360, "No segmenter is trained - the mask falls out of the attention maps the model", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 382, "already computes to bind words to pixels.", {fill: C.teal, fs: 12}));
  fade(els, a);
}},
{
cap: "Where you splice matters: the control window ablation",
foot: "Control from step 0 just copies the source image - there is no target layout yet. Control in the decoder's high-res layers (10-15) after step ~5 keeps the target layout AND the source content. Start too late (step 45) and the edit drifts back to an ordinary generation.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  els.push(panel(g, 40, 80, 780, 130, "STARTING DENOISING STEP (of 50)", C.line));
  var steps = [["0", "copies source", C.red], ["5", "target layout + source content", C.teal], ["15", "good", C.teal], ["30", "good", C.teal], ["45", "forgets source", C.red]];
  for (var i = 0; i < 5; i++) {
    var x = 70 + i * 150;
    els.push(S("rect", {x: x, y: 110, width: 130, height: 52, rx: 5, fill: C.panel, stroke: steps[i][2], "stroke-width": 2}, g));
    els.push(TX(g, x + 10, 132, "step " + steps[i][0], {fill: C.ink, fs: 12}));
    els.push(TX(g, x + 10, 150, steps[i][1], {fill: steps[i][2], fs: 10}));
  }
  els.push(S("rect", {x: 215, y: 104, width: 445, height: 64, rx: 8, fill: "none", stroke: C.teal, "stroke-dasharray": "6 4", opacity: a}, g));
  els.push(panel(g, 40, 235, 780, 90, "U-NET LAYERS (encoder 0-9 | decoder 10-15)", C.line));
  els.push(S("rect", {x: 70, y: 262, width: 340, height: 30, fill: C.dim, opacity: 0.5}, g));
  els.push(TX(g, 80, 282, "encoder / low-res: queries too vague, contents lost", {fill: C.ink, fs: 11}));
  els.push(S("rect", {x: 420, y: 262, width: 370, height: 30, fill: C.teal, opacity: 0.35 + 0.3 * a}, g));
  els.push(TX(g, 430, 282, "decoder: semantic, high-res - splice here", {fill: C.teal, fs: 11}));
  els.push(TX(g, 40, 360, "Default window S=4, L=10. With T2I-Adapter or ControlNet pinning the layout,", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 382, "content can be queried earlier: S=2, L=8.", {fill: C.teal, fs: 12}));
  fade(els, a);
}},
{
cap: "What it buys: consistent edits, zero training",
foot: "One frozen Stable Diffusion v1.4 (DDIM, 50 steps, CFG 7.5) edits pose, expression and view while identity survives - on real photos via DDIM inversion, on the anime checkpoint Anything-V4, and per-frame for video with dense guidance. Only foregrounds animate; unseen content still fails.",
build: function (g, t) {
  var a = ease(t * 1.6), els = [];
  var edits = [["running corgi", "pose"], ["raising hand", "action"], ["side view", "camera"], ["thumbs up", "gesture"]];
  for (var i = 0; i < 4; i++) {
    var x = 50 + (i % 2) * 400, y = 85 + Math.floor(i / 2) * 115;
    els.push(panel(g, x, y, 380, 100, "SOURCE", C.dim));
    els.push(S("ellipse", {cx: x + 60, cy: y + 62, rx: 30, ry: 15, fill: C.teal}, g));
    els.push(S("circle", {cx: x + 95, cy: y + 46, r: 11, fill: C.teal}, g));
    els.push(arrow(g, x + 135, y + 52, x + 185, y + 52, C.orange, "arrO"));
    els.push(panel(g, x + 190, y, 190, 100, edits[i][0], C.teal));
    els.push(S("ellipse", {cx: x + 235, cy: y + 62, rx: 30, ry: 15, fill: C.teal}, g));
    els.push(S("circle", {cx: x + 270, cy: y + 46, r: 11, fill: C.teal}, g));
    els.push(S("path", {d: "M " + (x + 210) + " " + (y + 64) + " L " + (x + 195) + " " + (y + 44), stroke: C.teal, "stroke-width": 4, fill: "none"}, g));
    els.push(TX(g, x + 300, y + 55, edits[i][1], {fill: C.sub, fs: 11}));
  }
  els.push(TX(g, 40, 350, "Same trick generalizes: anime checkpoint Anything-V4 keeps character sheets consistent;", {fill: C.ink, fs: 12}));
  els.push(TX(g, 40, 372, "dense per-frame guidance animates video foregrounds. No gradients anywhere.", {fill: C.teal, fs: 12}));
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
  subTx = TX(svg, 16, 24, "Cao, Wang et al., ICCV 2023 - MasaCtrl", {fill: C.dim, fs: 15});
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