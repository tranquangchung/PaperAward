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
    cap: "The resize trap",
    foot: "CNN quality models force every photo into a fixed square - destroying the artifacts they measure",
    build: function (g, t) {
      var els = [];
      var cg = S("g", {}, g);
      panel(cg, 40, 90, 400, 240, "CNN IQA pipeline", C.pink);
      S("rect", {x: 70, y: 140, width: 90, height: 60, fill: C.teal, opacity: 0.35, stroke: C.teal}, cg);
      TX(cg, 115, 216, "3:2 photo", {fill: C.sub, fs: 12, anchor: "middle"});
      arrow(cg, 170, 170, 216, 170, C.pink, "arrS");
      TX(cg, 193, 158, "resize", {fill: C.pink, fs: 11, anchor: "middle"});
      S("rect", {x: 222, y: 134, width: 72, height: 72, fill: C.pink, opacity: 0.35, stroke: C.pink, "stroke-dasharray": "4 3"}, cg);
      TX(cg, 258, 224, "224x224 square", {fill: C.pink, fs: 12, anchor: "middle"});
      arrow(cg, 302, 170, 348, 170, C.pink, "arrS");
      S("rect", {x: 354, y: 148, width: 62, height: 44, fill: C.dim, opacity: 0.5}, cg);
      TX(cg, 385, 216, "CNN score", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(cg, 240, 262, "stretch + crop + resample:", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(cg, 240, 284, "blur, grain and compression", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(cg, 240, 306, "artifacts are gone", {fill: C.pink, fs: 13, anchor: "middle", w: 700});
      els.push(cg);
      var mg = S("g", {}, g);
      panel(mg, 500, 90, 420, 240, "MUSIQ: keep every view", C.blue);
      S("rect", {x: 530, y: 140, width: 108, height: 72, fill: C.teal, opacity: 0.4, stroke: C.teal}, mg);
      TX(mg, 584, 230, "native", {fill: C.sub, fs: 12, anchor: "middle"});
      S("rect", {x: 664, y: 148, width: 81, height: 54, fill: C.blue, opacity: 0.4, stroke: C.blue}, mg);
      TX(mg, 704, 220, "ARP 384", {fill: C.sub, fs: 12, anchor: "middle"});
      S("rect", {x: 772, y: 156, width: 63, height: 42, fill: C.purple, opacity: 0.4, stroke: C.purple}, mg);
      TX(mg, 803, 216, "ARP 224", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(mg, 710, 258, "aspect ratio preserved,", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(mg, 710, 280, "long side fixed at L", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(mg, 710, 306, "alpha = L / max(H, W)", {fill: C.blue, fs: 14, anchor: "middle", w: 700});
      els.push(mg);
      var fg = S("g", {}, g);
      panel(fg, 40, 380, 880, 90, null, C.dim);
      TX(fg, 480, 412, "BIQA needs 25 crops per image to approximate the full view.", {fill: C.sub, fs: 14, anchor: "middle"});
      TX(fg, 480, 440, "MUSIQ scores the untouched photo in ONE forward pass.", {fill: C.ink, fs: 15, anchor: "middle", w: 700});
      els.push(fg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Three views of one photo, one token stream",
    foot: "P = 32 patches per view - 300 + 108 + 42 tokens, each 384-d, joined into a single masked sequence",
    build: function (g, t) {
      var els = [];
      var views = [[50, 110, 192, 128, "native 640x480", C.teal, "300 tokens"],
                   [280, 110, 115, 77, "ARP 384x288", C.blue, "108 tokens"],
                   [440, 110, 67, 45, "ARP 224x168", C.purple, "42 tokens"]];
      for (var v = 0; v < views.length; v++) {
        var vg = S("g", {}, g);
        var W = views[v][0], Hh = views[v][1], w = views[v][2], h = views[v][3];
        S("rect", {x: W, y: Hh, width: w, height: h, fill: views[v][5], opacity: 0.3, stroke: views[v][5]}, vg);
        var nx = Math.min(8, Math.round(w / 24)), ny = Math.min(6, Math.round(h / 21));
        for (var r = 1; r < ny; r++) S("line", {x1: W, y1: Hh + r * h / ny, x2: W + w, y2: Hh + r * h / ny, stroke: views[v][5], "stroke-width": 0.6, opacity: 0.6}, vg);
        for (var c = 1; c < nx; c++) S("line", {x1: W + c * w / nx, y1: Hh, x2: W + c * w / nx, y2: Hh + h, stroke: views[v][5], "stroke-width": 0.6, opacity: 0.6}, vg);
        TX(vg, W + w / 2, Hh + h + 20, views[v][4], {fill: C.sub, fs: 12, anchor: "middle"});
        TX(vg, W + w / 2, Hh + h + 40, views[v][6], {fill: views[v][5], fs: 13, anchor: "middle", w: 700});
        els.push(vg);
      }
      var pg = S("g", {}, g);
      panel(pg, 560, 100, 360, 150, "shared patch encoder", C.orange);
      TX(pg, 740, 148, "5-layer ResNet + FC", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(pg, 740, 172, "conv beats linear projection", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(pg, 740, 198, "0.634 -> 0.646 SRCC", {fill: C.orange, fs: 14, anchor: "middle", w: 700});
      TX(pg, 740, 224, "Table 9, PaQ-2-PiQ test", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(pg);
      arrow(pg, 250, 174, 556, 174, C.orange, "arrO");
      var sg = S("g", {}, g);
      panel(sg, 50, 330, 870, 120, "one sequence", C.blue);
      var x0 = 80;
      S("rect", {x: x0, y: 380, width: 34, height: 34, rx: 4, fill: C.orange, opacity: 0.8}, sg);
      TX(sg, x0 + 17, 434, "CLS", {fill: C.orange, fs: 12, anchor: "middle", w: 700});
      var seq = [[300, C.teal, 560], [108, C.blue, 200], [42, C.purple, 80]];
      var cx = 130;
      for (var s = 0; s < seq.length; s++) {
        S("rect", {x: cx, y: 380, width: seq[s][2], height: 34, rx: 4, fill: seq[s][1], opacity: 0.55}, sg);
        TX(sg, cx + seq[s][2] / 2, 434, seq[s][0] + " tok", {fill: C.sub, fs: 12, anchor: "middle"});
        cx += seq[s][2] + 14;
      }
      S("rect", {x: cx, y: 380, width: 60, height: 34, rx: 4, fill: "none", stroke: C.dim, "stroke-dasharray": "4 3"}, sg);
      TX(sg, cx + 30, 434, "pad+mask", {fill: C.dim, fs: 11, anchor: "middle"});
      els.push(sg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "One address for every scale",
    foot: "hash-based 2D spatial embedding (HSE): coordinates divide into G = 10 bins, so any patch lands on a shared 10x10 grid",
    build: function (g, t) {
      var els = [];
      var lg = S("g", {}, g);
      panel(lg, 40, 100, 240, 250, "native 20x15 patches", C.teal);
      for (var r = 0; r < 10; r++) for (var c = 0; c < 8; c++) {
        S("rect", {x: 64 + c * 24, y: 140 + r * 19, width: 21, height: 16, fill: C.teal, opacity: 0.15 + 0.4 * ((r * 8 + c) % 5) / 5}, lg);
      }
      S("rect", {x: 64 + 4 * 24, y: 140 + 5 * 19, width: 21, height: 16, fill: "none", stroke: C.orange, "stroke-width": 2.5}, lg);
      TX(lg, 160, 336, "patch (i, j) = (10, 5)", {fill: C.ink, fs: 13, anchor: "middle", w: 700});
      els.push(lg);
      var rg = S("g", {}, g);
      panel(rg, 360, 100, 240, 250, "ARP 384: 12x9 patches", C.blue);
      for (var r2 = 0; r2 < 9; r2++) for (var c2 = 0; c2 < 6; c2++) {
        S("rect", {x: 384 + c2 * 32, y: 140 + r2 * 20, width: 29, height: 17, fill: C.blue, opacity: 0.15 + 0.4 * ((r2 * 6 + c2) % 5) / 5}, rg);
      }
      S("rect", {x: 384 + 2 * 32, y: 140 + 3 * 20, width: 29, height: 17, fill: "none", stroke: C.orange, "stroke-width": 2.5}, rg);
      TX(rg, 480, 336, "same region: (6, 3)", {fill: C.ink, fs: 13, anchor: "middle", w: 700});
      els.push(rg);
      var hg = S("g", {}, g);
      panel(hg, 680, 100, 240, 250, "shared grid G = 10", C.purple);
      for (var gr = 0; gr < 10; gr++) for (var gc = 0; gc < 10; gc++) {
        var hot = (gr === 5 && gc === 3);
        S("rect", {x: 700 + gc * 20, y: 140 + gr * 19, width: 17, height: 16, fill: hot ? C.orange : C.purple, opacity: hot ? 0.9 : 0.12 + 0.3 * ((gr * 10 + gc) % 7) / 7}, hg);
      }
      TX(hg, 800, 336, "cell (5, 3) at BOTH scales", {fill: C.orange, fs: 13, anchor: "middle", w: 700});
      els.push(hg);
      arrow(lg, 284, 240, 356, 240, C.orange, "arrO");
      arrow(rg, 604, 240, 676, 240, C.orange, "arrO");
      var tg = S("g", {}, g);
      panel(tg, 40, 390, 880, 90, null, C.dim);
      TX(tg, 480, 420, "t_i = round(i * 10 / (H/32)):  10*10/20 = 5,   5*10/15 = 3.33 -> 3    |    6*10/12 = 5,   3*10/9 = 3.33 -> 3", {fill: C.ink, fs: 14, anchor: "middle"});
      TX(tg, 480, 452, "resizing scales i and H together, so the hash is scale-invariant - scales align for free", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(tg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Tokens to one number",
    foot: "the encoder stays a vanilla transformer - all novelty is in what happens to the input before it",
    build: function (g, t) {
      var els = [];
      var tg = S("g", {}, g);
      panel(tg, 40, 120, 190, 150, "tokens", C.blue);
      var cols = [C.teal, C.teal, C.blue, C.purple];
      for (var i = 0; i < 4; i++) {
        S("rect", {x: 62 + (i % 2) * 76, y: 160 + Math.floor(i / 2) * 44, width: 64, height: 34, rx: 4, fill: cols[i], opacity: 0.5}, tg);
      }
      TX(tg, 135, 254, "+ T (HSE) + Q_k (SCE)", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(tg);
      var cg = S("g", {}, g);
      panel(cg, 280, 120, 150, 150, "+ CLS token", C.orange);
      S("rect", {x: 320, y: 168, width: 70, height: 40, rx: 4, fill: C.orange, opacity: 0.75}, cg);
      TX(cg, 355, 232, "prepended,", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(cg, 355, 250, "masks ignore padding", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(cg);
      var eg = S("g", {}, g);
      panel(eg, 480, 110, 200, 170, "transformer x14", C.purple);
      TX(eg, 580, 156, "384 hidden, 6 heads", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(eg, 580, 178, "MLP 1152", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(eg, 580, 204, "~27M params,", {fill: C.purple, fs: 13, anchor: "middle", w: 700});
      TX(eg, 580, 224, "ResNet-50 sized", {fill: C.purple, fs: 13, anchor: "middle", w: 700});
      TX(eg, 580, 252, "unmodified classic encoder", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(eg);
      var sg = S("g", {}, g);
      panel(sg, 730, 120, 190, 150, "readout", C.teal);
      S("rect", {x: 760, y: 156, width: 44, height: 34, rx: 4, fill: C.orange, opacity: 0.75}, sg);
      TX(sg, 782, 208, "CLS -> FC", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(sg, 855, 173, "->", {fill: C.ink, fs: 18, anchor: "middle"});
      TX(sg, 890, 176, "score", {fill: C.teal, fs: 15, anchor: "middle", w: 700});
      TX(sg, 825, 236, "one photo, one pass", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(sg);
      arrow(tg, 234, 195, 276, 195, C.blue, "arrB");
      arrow(cg, 434, 195, 476, 195, C.orange, "arrO");
      arrow(eg, 684, 195, 726, 195, C.purple, "arrP");
      var lg = S("g", {}, g);
      panel(lg, 40, 340, 880, 120, null, C.dim);
      TX(lg, 480, 372, "loss: L1 on a single MOS  (PaQ-2-PiQ, KonIQ-10k, SPAQ)", {fill: C.ink, fs: 14, anchor: "middle"});
      TX(lg, 480, 400, "loss: EMD, r = 2, between predicted and human 10-bin histograms  (AVA)", {fill: C.ink, fs: 14, anchor: "middle"});
      TX(lg, 480, 432, "fine-tuning uses only horizontal flips - never resize, never crop, never multi-crop", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(lg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "The scoreboard",
    foot: "SRCC vs human scores - MUSIQ leads on heterogeneous collections, and joint multi-scale attention beats per-scale ensembling",
    build: function (g, t) {
      var els = [];
      var bars = [
        [80, "NIMA", 0.583, C.dim], [200, "Ying", 0.601, C.dim],
        [320, "single", 0.640, C.blue], [440, "MUSIQ", 0.646, C.teal]
      ];
      var ag = S("g", {}, g);
      panel(ag, 50, 80, 450, 260, "PaQ-2-PiQ test SRCC", C.panel);
      for (var i = 0; i < bars.length; i++) {
        var bx = bars[i][0], v = bars[i][2];
        var h = (v - 0.5) / 0.16 * 180;
        S("rect", {x: bx, y: 290 - h, width: 60, height: h, fill: bars[i][3], opacity: 0.75}, ag);
        TX(ag, bx + 30, 284 - h, v.toFixed(3), {fill: C.ink, fs: 12, anchor: "middle", w: 700});
        TX(ag, bx + 30, 310, bars[i][1], {fill: C.sub, fs: 12, anchor: "middle"});
      }
      S("line", {x1: 70, y1: 290, x2: 520, y2: 290, stroke: C.ink, "stroke-width": 1}, ag);
      els.push(ag);
      var bg = S("g", {}, g);
      panel(bg, 540, 80, 380, 260, "KonIQ-10k SRCC", C.panel);
      var bars2 = [[580, "WaDIQaM", 0.797, C.dim], [680, "BIQA x25", 0.906, C.dim], [790, "MUSIQ", 0.916, C.teal]];
      for (var j = 0; j < bars2.length; j++) {
        var b2x = bars2[j][0], v2 = bars2[j][2];
        var h2 = (v2 - 0.75) / 0.2 * 180;
        S("rect", {x: b2x, y: 290 - h2, width: 60, height: h2, fill: bars2[j][3], opacity: 0.75}, bg);
        TX(bg, b2x + 30, 284 - h2, v2.toFixed(3), {fill: C.ink, fs: 12, anchor: "middle", w: 700});
        TX(bg, b2x + 30, 310, bars2[j][1], {fill: C.sub, fs: 12, anchor: "middle"});
      }
      S("line", {x1: 560, y1: 290, x2: 900, y2: 290, stroke: C.ink, "stroke-width": 1}, bg);
      els.push(bg);
      var fg = S("g", {}, g);
      panel(fg, 50, 370, 870, 100, null, C.dim);
      TX(fg, 480, 400, "AVA ablations:  HSE 0.726  >  fixed-length pos-emb 0.707  >  none 0.704   |   5-layer ResNet patch 0.646  >  linear 0.634 (PaQ test)", {fill: C.ink, fs: 14, anchor: "middle"});
      TX(fg, 480, 430, "ensemble of per-scale models: 0.640  =  native alone;   joint attention over scales: 0.646  (Table 6)", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(fg, 480, 456, "gains are largest where resolutions are most diverse", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(fg);
      fade(els, ease(t * 1.6));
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
  subTx = TX(svg, 40, 84, "Ke, Wang et al., ICCV 2021 - MUSIQ", {fill: C.dim, fs: 15});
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