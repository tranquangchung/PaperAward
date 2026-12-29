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
{cap: "1. A causal decoder cannot see the future", foot: "Editing needs the speech AFTER the gap; a left-to-right model never gets it",
build: function (g, t) {
  var e = ease(t);
  var cells = ["x1", "x2", "x3", "M", "M", "M", "x4", "x5"];
  var p = panel(g, 60, 110, 840, 130, "the utterance", C.panel);
  for (var i = 0; i < cells.length; i++) {
    var isM = cells[i] === "M";
    S("rect", {x: 95 + i * 98, y: 150, width: 82, height: 44, rx: 5, fill: isM ? C.red : C.blue, opacity: isM ? 0.25 : 0.8, stroke: isM ? C.red : "none", "stroke-width": 1.6, "stroke-dasharray": isM ? "5 4" : "none"}, p);
    TX(p, 136 + i * 98, 177, isM ? "edit?" : cells[i], {fill: "#fff", fs: 14, anchor: "middle", w: 700});
  }
  var vis = ease(clamp(t * 2));
  S("rect", {x: 95, y: 150, width: 288 * vis, height: 44, rx: 5, fill: C.teal, opacity: 0.22}, p);
  var ok = TX(p, 95, 225, "past: visible", {fill: C.teal, fs: 12, w: 700});
  var no = TX(p, 490, 225, "future: masked out by causality", {fill: C.red, fs: 12, w: 700});
  fade([ok], clamp((e - 0.3) * 3));
  fade([no], clamp((e - 0.55) * 3));
  var msg = TX(g, 480, 320, "VoiceCraft's fix: don't break causality, rearrange the sequence", {fill: C.ink, fs: 15, anchor: "middle", w: 700});
  fade([msg], clamp((e - 0.75) * 4));
}},
{cap: "2. Step 1: causal masking rearrangement", foot: "mask token stays in place; the real tokens move to the end (toy 6-token example from the paper)",
build: function (g, t) {
  var e = ease(t);
  var rowX = panel(g, 60, 100, 840, 90, "X: original codec sequence", C.panel);
  var rowY = panel(g, 60, 230, 840, 90, "Y: rearranged for a causal decoder", C.panel);
  var tok = ["x1", "x2", "x3", "x4", "x5", "x6"];
  var mov = ease(clamp((t - 0.1) * 2));
  for (var i = 0; i < 6; i++) {
    var masked = i >= 1 && i <= 3;
    S("rect", {x: 95 + i * 120, y: 140, width: 96, height: 40, rx: 5, fill: masked ? C.red : C.blue, opacity: 0.75}, rowX);
    TX(rowX, 143 + i * 120, 165, tok[i], {fill: "#fff", fs: 14, anchor: "middle", w: 700});
  }
  var layout = [
    {x: 95, s: "x1", c: C.blue}, {x: 215, s: "<M>", c: C.orange},
    {x: 335, s: "x5", c: C.blue}, {x: 455, s: "x6", c: C.blue},
    {x: 575, s: "<M>", c: C.orange}, {x: 695, s: "x2 x3 x4", c: C.red}
  ];
  for (var j = 0; j < layout.length; j++) {
    var L = layout[j];
    S("rect", {x: L.x, y: 270, width: j === 5 ? 220 : 96, height: 40, rx: 5, fill: L.c, opacity: 0.25 + 0.5 * mov, stroke: L.c, "stroke-width": 1.4}, rowY);
    TX(rowY, L.x + (j === 5 ? 110 : 48), 295, L.s, {fill: C.ink, fs: 13, anchor: "middle", w: 700});
  }
  arrow(g, 480, 196, 480, 226, C.teal, "arrT");
  var n1 = TX(g, 480, 360, "each moved span preceded by its mask token", {fill: C.sub, fs: 12, anchor: "middle"});
  var n2 = TX(g, 480, 384, "end-of-span closes each span, end-of-utterance closes the sequence", {fill: C.dim, fs: 11, anchor: "middle"});
  fade([n1], clamp((e - 0.5) * 3));
  fade([n2], clamp((e - 0.7) * 3));
}},
{cap: "3. Step 2: delayed stacking staggers the codebooks", foot: "codebook k trails k-1 by one step, so one forward pass predicts all four codes",
build: function (g, t) {
  var e = ease(t);
  var p = panel(g, 60, 100, 620, 320, "K = 4 codebooks, each shifted down one step", C.panel);
  var rows = ["CB1", "CB2", "CB3", "CB4"];
  for (var r = 0; r < 4; r++) {
    TX(p, 85, 155 + r * 52, rows[r], {fill: C.sub, fs: 12, w: 700});
    for (var c = 0; c < 8; c++) {
      var vis = ease(clamp((t - 0.1 * c - 0.08 * r) * 2.5));
      var idx = c - r;
      if (idx >= 0 && idx < 8) {
        S("rect", {x: 130 + c * 62, y: 138 + r * 52, width: 48, height: 36, rx: 4, fill: C.teal, opacity: 0.2 + 0.6 * vis}, p);
        TX(p, 154 + c * 62, 161 + r * 52, "z", {fill: "#fff", fs: 13, anchor: "middle", w: 700, opacity: vis});
      } else {
        S("rect", {x: 130 + c * 62, y: 138 + r * 52, width: 48, height: 36, rx: 4, fill: C.dim, opacity: 0.12}, p);
        if (idx < 0) TX(p, 154 + c * 62, 161 + r * 52, "[e]", {fill: C.dim, fs: 10, anchor: "middle"});
      }
    }
  }
  TX(p, 85, 360, "[e] = learnable empty token; out-of-range slots", {fill: C.dim, fs: 11});
  var q = panel(g, 700, 100, 200, 320, "output step t", C.panel);
  TX(q, 720, 150, "1 pass predicts", {fill: C.sub, fs: 12});
  TX(q, 720, 175, "4 tokens", {fill: C.teal, fs: 20, w: 800});
  TX(q, 720, 215, "CB1 first, then CB2...", {fill: C.dim, fs: 11});
  TX(q, 720, 235, "uses the previous", {fill: C.dim, fs: 11});
  TX(q, 720, 253, "step's residual", {fill: C.dim, fs: 11});
  arrow(g, 684, 250, 696, 250, C.purple, "arrP");
}},{cap: "4. The 830M recipe, end to end", foot: "Encodec tokens plus a phonemized transcript train a 16-layer decoder for two weeks",
build: function (g, t) {
  var e = ease(t);
  var a = panel(g, 60, 100, 400, 150, "tokenizer", C.panel);
  TX(a, 80, 140, "Encodec", {fill: C.ink, fs: 14, w: 700});
  TX(a, 80, 162, "4 RVQ codebooks x 2048 entries", {fill: C.sub, fs: 12});
  TX(a, 80, 182, "50 Hz on 16 kHz audio", {fill: C.sub, fs: 12});
  TX(a, 80, 204, "12 s max masked span (600 tokens)", {fill: C.dim, fs: 11});
  fade([a], clamp(t * 4));
  var b = panel(g, 500, 100, 400, 150, "model", C.panel);
  TX(b, 520, 140, "decoder-only transformer", {fill: C.ink, fs: 14, w: 700});
  TX(b, 520, 162, "16 layers, hidden 2048, FFN 8192", {fill: C.sub, fs: 12});
  TX(b, 520, 182, "12 heads, 4 MLP output heads", {fill: C.sub, fs: 12});
  TX(b, 520, 204, "830M parameters", {fill: C.teal, fs: 12, w: 700});
  fade([b], clamp((t - 0.15) * 4));
  arrow(g, 464, 175, 496, 175, C.blue, "arrB");
  var c = panel(g, 60, 280, 840, 120, "loss and training", C.panel);
  TX(c, 80, 320, "loss = 5*L1 + 1*L2 + 0.5*L3 + 0.1*L4   (weights alpha)", {fill: C.ink, fs: 14, w: 700});
  TX(c, 80, 346, "ScaledAdam + Eden scheduler, lr 0.05, batch 400k frames, 50k steps", {fill: C.sub, fs: 12});
  TX(c, 80, 370, "~2 weeks on 4x NVIDIA A40, trained on Gigaspeech (9k hours)", {fill: C.dim, fs: 11});
  fade([c], clamp((t - 0.35) * 4));
  var msg = TX(g, 480, 445, "inference: nucleus sampling p = 0.8, temp 1, over-sample and drop longest", {fill: C.ink, fs: 12, anchor: "middle"});
  fade([msg], clamp((e - 0.75) * 4));
}},
{cap: "5. Humans judge edits against the original recording", foot: "REALEDIT side-by-side naturalness: 56.4% say VoiceCraft is equal or more natural",
build: function (g, t) {
  var e = ease(t);
  var p = panel(g, 60, 100, 840, 300, "side-by-side naturalness (Table 5)", C.panel);
  TX(p, 90, 95, "vs FluentSpeech", {fill: C.ink, fs: 13, w: 700});
  var b1 = 460 * ease(clamp(t * 2));
  var b2 = 460 * ease(clamp((t - 0.1) * 2));
  var b3 = 460 * ease(clamp((t - 0.2) * 2));
  S("rect", {x: 90, y: 105, width: 460 * 0.561, height: 34, rx: 4, fill: C.teal, opacity: 0.8}, p);
  TX(p, 98, 127, "VoiceCraft better 56.1%", {fill: "#fff", fs: 12, w: 700});
  S("rect", {x: 90, y: 145, width: 460 * 0.197, height: 34, rx: 4, fill: C.dim, opacity: 0.5}, p);
  TX(p, 98, 167, "tie 19.7%", {fill: "#fff", fs: 12, w: 700});
  S("rect", {x: 90, y: 185, width: 460 * 0.241, height: 34, rx: 4, fill: C.red, opacity: 0.6}, p);
  TX(p, 98, 207, "FluentSpeech better 24.1%", {fill: "#fff", fs: 12, w: 700});
  TX(p, 90, 250, "vs Original recording", {fill: C.ink, fs: 13, w: 700});
  S("rect", {x: 90, y: 260, width: 460 * 0.403, height: 34, rx: 4, fill: C.teal, opacity: 0.8}, p);
  TX(p, 98, 282, "VoiceCraft better 40.3%", {fill: "#fff", fs: 12, w: 700});
  S("rect", {x: 90 + 460 * 0.403, y: 260, width: 460 * 0.162, height: 34, rx: 4, fill: C.dim, opacity: 0.5}, p);
  TX(p, 98 + 460 * 0.403, 282, "tie", {fill: "#fff", fs: 11, w: 700});
  S("rect", {x: 90 + 460 * 0.565, y: 260, width: 460 * 0.435, height: 34, rx: 4, fill: C.blue, opacity: 0.7}, p);
  TX(p, 98 + 460 * 0.565, 282, "original better 43.6%", {fill: "#fff", fs: 12, w: 700});
  var msg = TX(g, 480, 440, "editing a real recording is now nearly indistinguishable from not editing it", {fill: C.ink, fs: 14, anchor: "middle", w: 700});
  fade([msg], clamp((e - 0.7) * 3));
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
  subTx = TX(svg, 16, 24, "Peng, Huang et al., ACL 2024 - VoiceCraft", {fill: C.dim, fs: 15});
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