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
    cap: "One encoder, two decoders",
    foot: "Segmenter: a plain ViT encoder plus either a linear readout or a DETR-style mask transformer",
    build: function (g, t) {
      var els = [];
      var ig = S("g", {}, g);
      S("rect", {x: 46, y: 200, width: 70, height: 90, rx: 4, fill: C.blue, opacity: 0.35, stroke: C.blue}, ig);
      S("rect", {x: 56, y: 216, width: 22, height: 26, fill: C.teal, opacity: 0.7}, ig);
      S("rect", {x: 84, y: 240, width: 22, height: 34, fill: C.purple, opacity: 0.7}, ig);
      TX(ig, 81, 310, "image", {fill: C.sub, fs: 12, anchor: "middle"});
      for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
        S("line", {x1: 46 + (c + 1) * 17.5, y1: 200, x2: 46 + (c + 1) * 17.5, y2: 290, stroke: C.ink, "stroke-width": 0.5, opacity: 0.4}, ig);
        S("line", {x1: 46, y1: 200 + (r + 1) * 22.5, x2: 116, y2: 200 + (r + 1) * 22.5, stroke: C.ink, "stroke-width": 0.5, opacity: 0.4}, ig);
      }
      els.push(ig);
      var eg = S("g", {}, g);
      panel(eg, 150, 180, 250, 130, "ViT encoder (L layers)", C.purple);
      TX(eg, 275, 240, "MSA + MLP, pre-LN", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(eg, 275, 264, "no convolutions, no pyramid", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(eg, 275, 290, "z^L : 1024 tokens x D", {fill: C.purple, fs: 13, anchor: "middle", w: 700});
      els.push(eg);
      var lg = S("g", {}, g);
      panel(lg, 480, 130, 200, 90, "Linear decoder", C.teal);
      TX(lg, 580, 168, "one matrix D -> K", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(lg, 580, 192, "per patch", {fill: C.teal, fs: 13, anchor: "middle", w: 700});
      var mg = S("g", {}, g);
      panel(mg, 480, 270, 200, 110, "Mask transformer", C.orange);
      TX(mg, 580, 304, "K class embeddings", {fill: C.orange, fs: 12, anchor: "middle"});
      TX(mg, 580, 326, "cross-attend to patches", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(mg, 580, 352, "Masks = z' c^T", {fill: C.orange, fs: 13, anchor: "middle", w: 700});
      els.push(lg); els.push(mg);
      var og = S("g", {}, g);
      panel(og, 730, 190, 190, 110, "Upsample + softmax", C.blue);
      TX(og, 825, 236, "argmax ->", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(og, 825, 260, "pixel map", {fill: C.blue, fs: 13, anchor: "middle", w: 700});
      els.push(og);
      arrow(ig, 120, 245, 146, 245, C.blue, "arrB");
      arrow(eg, 404, 220, 476, 180, C.purple, "arrP");
      arrow(eg, 404, 270, 476, 320, C.purple, "arrP");
      arrow(lg, 684, 175, 726, 220, C.teal, "arrT");
      arrow(mg, 684, 325, 726, 270, C.orange, "arrO");
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "The encoder: global context from layer one",
    foot: "every patch token attends to every other token - the receptive field is the whole image",
    build: function (g, t) {
      var els = [];
      var tg = S("g", {}, g);
      panel(tg, 60, 140, 260, 260, "patch tokens", C.blue);
      var pts = [];
      for (var r = 0; r < 6; r++) for (var c = 0; c < 6; c++) {
        var px = 92 + c * 34, py = 172 + r * 34;
        S("rect", {x: px, y: py, width: 28, height: 28, rx: 3, fill: C.blue, opacity: 0.2 + 0.5 * (((r * 6 + c) * 7919) % 73) / 73}, tg);
        pts.push([px + 14, py + 14]);
      }
      S("circle", {cx: pts[14][0], cy: pts[14][1], r: 8, fill: "none", stroke: C.orange, "stroke-width": 2.5}, tg);
      TX(tg, 190, 388, "512x512, patch 16 -> 1024 tokens", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(tg);
      var ag = S("g", {}, g);
      for (var i = 0; i < pts.length; i++) {
        if (i % 7 !== 2) continue;
        S("line", {x1: pts[14][0], y1: pts[14][1], x2: pts[i][0], y2: pts[i][1], stroke: C.orange, "stroke-width": 0.8, opacity: 0.5, "stroke-dasharray": "3 3"}, ag);
      }
      TX(ag, pts[14][0] + 16, pts[14][1] - 12, "Q . K of all patches", {fill: C.orange, fs: 12});
      els.push(ag);
      var sg = S("g", {}, g);
      panel(sg, 380, 150, 530, 120, "softmax(QK^T / sqrt(d)) V", C.purple);
      TX(sg, 400, 190, "one row = one patch's 'who do I listen to' distribution", {fill: C.sub, fs: 13});
      TX(sg, 400, 216, "over all 1024 patches, in every layer", {fill: C.purple, fs: 13, w: 700});
      TX(sg, 400, 246, "convolutions need depth or dilation to grow context;", {fill: C.sub, fs: 12});
      TX(sg, 400, 266, "self-attention gets it free at layer 1", {fill: C.sub, fs: 12});
      els.push(sg);
      var pg = S("g", {}, g);
      panel(pg, 380, 290, 530, 110, "pretrained, not invented", C.teal);
      TX(pg, 400, 326, "ViT weights from ImageNet classification, fine-tuned end to end", {fill: C.teal, fs: 13, w: 700});
      TX(pg, 400, 352, "position table interpolated for 480-768px resolutions", {fill: C.sub, fs: 12});
      TX(pg, 400, 378, "from scratch: 45.69 mIoU; pretrained: 48.06 (Seg-B/16, ADE20K)", {fill: C.sub, fs: 12});
      els.push(pg);
      arrow(tg, 324, 250, 376, 210, C.blue, "arrB");
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "The mask transformer: job cards for classes",
    foot: "K learnable class embeddings cross-attend to patches, then one dot product scores every mask",
    build: function (g, t) {
      var els = [];
      var cg = S("g", {}, g);
      panel(cg, 60, 150, 200, 240, "K class embeddings", C.orange);
      var names = ["car", "road", "tree", "sky", "person"];
      for (var i = 0; i < 5; i++) {
        S("rect", {x: 84, y: 186 + i * 36, width: 150, height: 26, rx: 4, fill: C.orange, opacity: 0.25 + 0.12 * i, stroke: C.orange}, cg);
        TX(cg, 159, 203 + i * 36, names[i], {fill: C.orange, fs: 12, anchor: "middle", w: 700});
      }
      TX(cg, 160, 374, "... x K (150 on ADE20K)", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(cg);
      var dg = S("g", {}, g);
      panel(dg, 320, 180, 240, 180, "M = 2 layers", C.purple);
      TX(dg, 440, 240, "class tokens attend", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(dg, 440, 262, "to patch encodings", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(dg, 440, 292, "and to each other", {fill: C.purple, fs: 13, anchor: "middle", w: 700});
      TX(dg, 440, 326, "c : K x D, image-aware", {fill: C.purple, fs: 12, anchor: "middle"});
      els.push(dg);
      var zg = S("g", {}, g);
      panel(zg, 320, 110, 240, 56, "patch encodings z^L", C.blue);
      TX(zg, 440, 144, "1024 tokens, L2-normalized", {fill: C.blue, fs: 12, anchor: "middle"});
      els.push(zg);
      var mg = S("g", {}, g);
      panel(mg, 620, 150, 300, 240, "Masks = z' c^T", C.teal);
      var cols = [C.teal, C.blue, C.purple, C.orange];
      var cn = ["car", "road", "tree", "person"];
      for (var k = 0; k < 4; k++) {
        for (var r = 0; r < 6; r++) for (var c2 = 0; c2 < 6; c2++) {
          var v = (((r * 6 + c2 + k * 31) * 7919) % 53) / 53;
          S("rect", {x: 640 + c2 * 22 + k * 0, y: 182 + r * 20 + k * 46, width: 20, height: 16, rx: 1,
            fill: cols[k], opacity: 0.1 + 0.8 * v * v}, mg);
        }
        TX(mg, 790, 200 + k * 46, cn[k], {fill: cols[k], fs: 12, w: 700});
      }
      els.push(mg);
      var ng = S("g", {}, g);
      panel(ng, 60, 414, 860, 76, "soft exclusivity", C.pink);
      TX(ng, 80, 444, "softmax over the K classes at each pixel: masks sum to exactly 1 everywhere", {fill: C.pink, fs: 13, w: 700});
      TX(ng, 80, 470, "gains concentrate on big context-heavy objects: +1.6 mIoU (Seg-B/16), +6.39% on large instances", {fill: C.sub, fs: 12});
      els.push(ng);
      arrow(cg, 264, 270, 316, 270, C.orange, "arrO");
      arrow(zg, 440, 170, 440, 178, C.blue, "arrB");
      arrow(dg, 564, 270, 616, 270, C.purple, "arrP");
      fade(els, ease(t * 1.6));
    }
  },
{
    cap: "Linear vs mask: where each head wins",
    foot: "the mask transformer adds class templates; the gain grows with object size",
    build: function (g, t) {
      var els = [];
      var bg = S("g", {}, g);
      panel(bg, 60, 140, 840, 200, "ADE20K val, single-scale mIoU (Table 4)", C.panel);
      var rows = [
        ["DeepLab RNeSt-101", 37.85, 50.89, 50.67, C.dim],
        ["Seg-B/16 linear", 39.57, 51.32, 53.28, C.blue],
        ["Seg-B-Mask/16", 40.16, 52.61, 52.66, C.teal],
        ["Seg-L-Mask/16", 42.02, 54.83, 57.06, C.orange]
      ];
      TX(bg, 320, 172, "small", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(bg, 480, 172, "medium", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(bg, 640, 172, "large", {fill: C.sub, fs: 11, anchor: "middle"});
      for (var i = 0; i < rows.length; i++) {
        var ry = 190 + i * 36;
        TX(bg, 80, ry + 14, rows[i][0], {fill: C.ink, fs: 12});
        var vals = [rows[i][1], rows[i][2], rows[i][3]];
        for (var j = 0; j < 3; j++) {
          var bx = 260 + j * 160;
          var w = (vals[j] - 30) * 4.2;
          S("rect", {x: bx, y: ry, width: Math.max(3, w), height: 20, rx: 2, fill: rows[i][4], opacity: 0.5 + 0.5 * j / 3}, bg);
          TX(bg, bx + w + 6, ry + 14, vals[j].toFixed(2), {fill: rows[i][4], fs: 10, w: 700});
        }
      }
      els.push(bg);
      var dg = S("g", {}, g);
      panel(dg, 60, 364, 420, 126, "decoder delta", C.teal);
      TX(dg, 80, 396, "mask - linear mIoU:", {fill: C.sub, fs: 12});
      TX(dg, 80, 422, "Seg-B/16: +0.42   Seg-B32: +1.11", {fill: C.teal, fs: 13, w: 700});
      TX(dg, 80, 448, "Seg-B(dag)/16: +1.6   Seg-L/16: +0.59", {fill: C.teal, fs: 13, w: 700});
      TX(dg, 80, 474, "learned class vectors cluster semantically", {fill: C.sub, fs: 11});
      els.push(dg);
      var lg = S("g", {}, g);
      panel(lg, 500, 364, 400, 126, "why linear already works", C.purple);
      TX(lg, 520, 396, "the encoder's patch encodings are fully", {fill: C.sub, fs: 12});
      TX(lg, 520, 418, "contextualized - the readout just classifies", {fill: C.sub, fs: 12});
      TX(lg, 520, 446, "Seg-B/16 linear 48.06 > DeepLab R101 46.35 (MS)", {fill: C.purple, fs: 12, w: 700});
      TX(lg, 520, 472, "with zero decoder convolutions", {fill: C.sub, fs: 11});
      els.push(lg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "The accuracy-speed frontier",
    foot: "ADE20K val: patch size and model scale trade mIoU against images per second on a V100",
    build: function (g, t) {
      var els = [];
      var pts = [
        ["Seg-S-Mask", 400, 40.6, C.teal],
        ["Seg-B-Mask", 76, 48.7, C.teal],
        ["Seg-L-Mask", 31, 51.8, C.teal],
        ["Seg-S/16", 196, 45.4, C.blue],
        ["Seg-B/8", 7, 49.5, C.orange],
        ["Swin-L", 34, 52.1, C.purple],
        ["DeepLab R101", 76, 45.5, C.dim]
      ];
      var X = function (v) { return 120 + (v / 420) * 620; };
      var Y = function (v) { return 380 - ((v - 38) / 16) * 220; };
      var ax = S("g", {}, g);
      S("line", {x1: 100, y1: 380, x2: 780, y2: 380, stroke: C.dim, "stroke-width": 1}, ax);
      S("line", {x1: 100, y1: 380, x2: 100, y2: 140, stroke: C.dim, "stroke-width": 1}, ax);
      TX(ax, 440, 402, "images / sec (log-ish)", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(ax, 60, 260, "mIoU", {fill: C.sub, fs: 12});
      for (var tick = 40; tick <= 52; tick += 4) TX(ax, 92, Y(tick) + 4, String(tick), {fill: C.dim, fs: 10, anchor: "end"});
      els.push(ax);
      var pg = S("g", {}, g);
      for (var i = 0; i < pts.length; i++) {
        var px = X(pts[i][1]), py = Y(pts[i][2]);
        S("circle", {cx: px, cy: py, r: 5, fill: pts[i][3]}, pg);
        TX(pg, px + 9, py - 6, pts[i][0], {fill: pts[i][3], fs: 11, w: 700});
      }
      els.push(pg);
      var ng = S("g", {}, g);
      panel(ng, 60, 424, 860, 66, "the trade-off", C.orange);
      TX(ng, 80, 452, "patch 8 buys small-object accuracy at 7 img/s; patch 32 runs 1032 img/s but coarse", {fill: C.sub, fs: 12});
      TX(ng, 80, 476, "Seg-L-Mask matches Swin-L (51.8 vs 52.1 SS) with a classification-pretrained ViT", {fill: C.teal, fs: 12, w: 700});
      els.push(ng);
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
  subTx = TX(svg, 40, 84, "Strudel, Garcia et al., ICCV 2021 - Segmenter", {fill: C.dim, fs: 15});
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