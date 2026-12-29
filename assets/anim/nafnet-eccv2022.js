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
    cap: "An arms race of complexity",
    foot: "2019-2022 restorers stacked stages, fused scales, and bolted attention into blocks - nobody knew which part earned its cost",
    build: function (g, t) {
      var els = [];
      var a = S("g", {}, g);
      panel(a, 50, 80, 260, 150, "multi-stage (HINet, MPRNet)", C.dim);
      for (var s = 0; s < 3; s++) S("rect", {x: 80 + s * 74, y: 130, width: 62, height: 44, rx: 6, fill: C.blue, opacity: 0.4}, a);
      for (var s2 = 0; s2 < 2; s2++) arrow(g, 142 + s2 * 74, 152, 154 + s2 * 74, 152, C.dim, "arrS");
      TX(a, 180, 205, "U-Nets in series", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(a);
      var b = S("g", {}, g);
      panel(b, 350, 80, 260, 150, "multi-scale (MAXIM, MPRNet-local)", C.dim);
      for (var lv = 0; lv < 3; lv++) S("line", {x1: 390, y1: 125 + lv * 26, x2: 570, y2: 125 + lv * 26, stroke: C.teal, "stroke-width": 6, opacity: 0.5}, b);
      S("line", {x1: 430, y1: 125, x2: 500, y2: 177, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "4 4"}, b);
      S("line", {x1: 540, y1: 125, x2: 470, y2: 177, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "4 4"}, b);
      TX(b, 480, 205, "cross-scale fusion everywhere", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(b);
      var c = S("g", {}, g);
      panel(c, 650, 80, 260, 150, "heavy blocks (Restormer)", C.dim);
      S("rect", {x: 700, y: 118, width: 160, height: 60, rx: 8, fill: "none", stroke: C.purple, "stroke-width": 2}, c);
      for (var k = 0; k < 4; k++) S("rect", {x: 714 + k * 36, y: 130, width: 26, height: 36, rx: 4, fill: C.purple, opacity: 0.45}, c);
      TX(c, 780, 205, "attention + gates inside every block", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(c);
      var q = S("g", {}, g);
      panel(q, 150, 280, 660, 90, null, C.orange);
      TX(q, 480, 314, "which ingredient actually matters?", {fill: C.ink, fs: 22, anchor: "middle", w: 700});
      TX(q, 480, 344, "every design choice hides in an ablation table - the field had no minimal reference point", {fill: C.sub, fs: 14, anchor: "middle"});
      els.push(q);
      var d = S("g", {}, g);
      panel(d, 150, 400, 310, 90, "inter-block complexity", C.teal);
      TX(d, 305, 455, "the shape: stages, scales, skips", {fill: C.sub, fs: 13, anchor: "middle"});
      panel(d, 500, 400, 310, 90, "intra-block complexity", C.purple);
      TX(d, 655, 455, "the contents: what sits in a block", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(d);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Build up from nothing",
    foot: "one ingredient at a time on the plainest block; PSNR on SIDD / GoPro at a fixed 16 GMACs",
    build: function (g, t) {
      var els = [];
      var blk = S("g", {}, g);
      panel(blk, 50, 80, 300, 160, "PlainNet block", C.dim);
      S("rect", {x: 80, y: 130, width: 60, height: 34, rx: 5, fill: C.blue, opacity: 0.5}, blk);
      TX(blk, 110, 152, "conv", {fill: C.ink, fs: 11, anchor: "middle"});
      S("rect", {x: 165, y: 130, width: 60, height: 34, rx: 5, fill: C.orange, opacity: 0.5}, blk);
      TX(blk, 195, 152, "ReLU", {fill: C.ink, fs: 11, anchor: "middle"});
      S("rect", {x: 250, y: 130, width: 60, height: 34, rx: 5, fill: C.blue, opacity: 0.5}, blk);
      TX(blk, 280, 152, "conv", {fill: C.ink, fs: 11, anchor: "middle"});
      arrow(g, 110, 175, 250, 200, C.dim, "arrS");
      TX(blk, 180, 218, "+ shortcut", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(blk);
      var steps = [
        {lab: "plain, lr 1e-4", p: "39.29 / 28.51", col: C.dim},
        {lab: "+ LayerNorm, lr 1e-3", p: "39.73 / 31.90", col: C.teal},
        {lab: "+ GELU", p: "39.71 / 32.11", col: C.blue},
        {lab: "+ channel attention = baseline", p: "39.85 / 32.35", col: C.purple}
      ];
      for (var i = 0; i < 4; i++) {
        var sg = S("g", {}, g);
        var y = 90 + i * 62;
        var bx = 420 + i * 46;
        S("rect", {x: bx, y: y, width: 120 + i * 46, height: 44, rx: 6, fill: steps[i].col, opacity: 0.45}, sg);
        TX(sg, bx + 12, y + 18, steps[i].lab, {fill: C.ink, fs: 12});
        TX(sg, bx + 12, y + 36, steps[i].p + " dB", {fill: C.sub, fs: 11});
        els.push(sg);
      }
      var note = S("g", {}, g);
      panel(note, 50, 300, 300, 100, null, C.orange);
      TX(note, 200, 334, "+3.39 dB GoPro", {fill: C.orange, fs: 18, anchor: "middle", w: 700});
      TX(note, 200, 360, "LayerNorm alone unlocks a 10x", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(note, 200, 378, "learning rate - the biggest gain", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(note);
      var bot = S("g", {}, g);
      panel(bot, 420, 350, 490, 130, null, C.dim);
      TX(bot, 665, 384, "the baseline already matches SOTA", {fill: C.ink, fs: 16, anchor: "middle", w: 700});
      TX(bot, 665, 412, "39.85 dB SIDD / 32.35 dB GoPro at 16 GMACs,", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(bot, 665, 432, "above HINet and Restormer at equal budget -", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(bot, 665, 452, "inter-block complexity was never the point", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(bot);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Every activation is a gate",
    foot: "read through one template - content times gated branch - GELU and channel attention look very breakable",
    build: function (g, t) {
      var els = [];
      var top = S("g", {}, g);
      panel(top, 130, 80, 700, 90, null, C.orange);
      TX(top, 480, 118, "Gate(X)  =  f(X)  x  sigma( g(X) )", {fill: C.ink, fs: 24, anchor: "middle", w: 700});
      TX(top, 480, 148, "one template: a content branch, element-wise multiplied by a gated branch", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(top);
      var cards = [
        {x: 80, t: "GELU", eq: "x . Phi(x)", d: "the value itself times the probability it is positive - a gate", col: C.blue},
        {x: 380, t: "channel attention", eq: "X * Psi(X)", d: "squeezed global vector through an MLP + sigmoid - also a gate", col: C.teal},
        {x: 680, t: "SimpleGate (new)", eq: "X1 x X2", d: "split channels in half, multiply - no sigma, no weights", col: C.purple}
      ];
      for (var i = 0; i < 3; i++) {
        var cg = S("g", {}, g);
        panel(cg, cards[i].x, 210, 240, 150, null, cards[i].col);
        TX(cg, cards[i].x + 120, 244, cards[i].t, {fill: C.ink, fs: 16, anchor: "middle", w: 700});
        TX(cg, cards[i].x + 120, 282, cards[i].eq, {fill: cards[i].col === C.blue ? C.ink : C.ink, fs: 20, anchor: "middle", w: 700});
        var words = cards[i].d.split(" ");
        var line = "", ln = 1;
        for (var w2 = 0; w2 < words.length; w2++) {
          if ((line + " " + words[w2]).length > 30) { TX(cg, cards[i].x + 120, 306 + ln * 14, line, {fill: C.sub, fs: 11, anchor: "middle"}); line = words[w2]; ln++; }
          else line = line ? line + " " + words[w2] : words[w2];
        }
        TX(cg, cards[i].x + 120, 306 + ln * 14, line, {fill: C.sub, fs: 11, anchor: "middle"});
        els.push(cg);
      }
      var arr = S("g", {}, g);
      arrow(g, 200, 172, 200, 208, C.orange, "arrO");
      arrow(g, 500, 172, 500, 208, C.orange, "arrO");
      arrow(g, 800, 172, 800, 208, C.orange, "arrO");
      els.push(arr);
      var bot = S("g", {}, g);
      panel(bot, 130, 395, 700, 90, null, C.dim);
      TX(bot, 480, 428, "if they are all gates, delete the gate parts and keep the multiplication", {fill: C.ink, fs: 15, anchor: "middle", w: 700});
      TX(bot, 480, 458, "a product of two learned features is already nonlinear - so ReLU, GELU and sigmoid become optional", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(bot);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Delete every activation",
    foot: "SimpleGate and Simplified Channel Attention: the last nonlinearities leave the network - and PSNR goes up",
    build: function (g, t) {
      var els = [];
      var sg = S("g", {}, g);
      panel(sg, 50, 80, 420, 210, "SimpleGate", C.purple);
      S("rect", {x: 80, y: 130, width: 150, height: 60, rx: 6, fill: C.blue, opacity: 0.4}, sg);
      for (var h = 0; h < 4; h++) S("line", {x1: 80, y1: 130 + (h + 1) * 12, x2: 230, y2: 130 + (h + 1) * 12, stroke: C.bg, "stroke-width": 2}, sg);
      TX(sg, 155, 210, "4 channels from one conv", {fill: C.sub, fs: 12, anchor: "middle"});
      S("line", {x1: 155, y1: 122, x2: 155, y2: 198, stroke: C.orange, "stroke-width": 3, "stroke-dasharray": "5 4"}, sg);
      arrow(g, 240, 150, 300, 132, C.purple, "arrP");
      arrow(g, 240, 170, 300, 188, C.purple, "arrP");
      S("rect", {x: 300, y: 112, width: 60, height: 34, rx: 5, fill: C.purple, opacity: 0.5}, sg);
      TX(sg, 330, 133, "X1", {fill: C.ink, fs: 12, anchor: "middle"});
      S("rect", {x: 300, y: 172, width: 60, height: 34, rx: 5, fill: C.teal, opacity: 0.5}, sg);
      TX(sg, 330, 193, "X2", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(sg, 380, 168, "x", {fill: C.orange, fs: 22, anchor: "middle", w: 700});
      arrow(g, 395, 160, 420, 160, C.purple, "arrP");
      S("rect", {x: 420, y: 140, width: 30, height: 40, rx: 5, fill: C.pink, opacity: 0.5}, sg);
      TX(sg, 260, 250, "split in half, multiply: no sigmoid, no extra weights", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(sg, 260, 272, "SIDD +0.08 dB, GoPro +0.41 dB over GELU", {fill: C.orange, fs: 13, anchor: "middle", w: 700});
      els.push(sg);
      var sca = S("g", {}, g);
      panel(sca, 510, 80, 400, 210, "CA  ->  SCA", C.teal);
      S("rect", {x: 540, y: 120, width: 60, height: 30, rx: 5, fill: C.dim, opacity: 0.5}, sca);
      TX(sca, 570, 140, "pool", {fill: C.ink, fs: 11, anchor: "middle"});
      S("rect", {x: 630, y: 112, width: 110, height: 46, rx: 5, fill: "none", stroke: C.red, "stroke-width": 2}, sca);
      TX(sca, 685, 130, "MLP + sigmoid", {fill: C.sub, fs: 11, anchor: "middle"});
      S("line", {x1: 630, y1: 112, x2: 740, y2: 158, stroke: C.red, "stroke-width": 3}, sca);
      S("line", {x1: 740, y1: 112, x2: 630, y2: 158, stroke: C.red, "stroke-width": 3}, sca);
      S("rect", {x: 630, y: 172, width: 110, height: 34, rx: 5, fill: C.teal, opacity: 0.5}, sca);
      TX(sca, 685, 193, "one linear W", {fill: C.ink, fs: 11, anchor: "middle"});
      arrow(g, 600, 135, 628, 130, C.dim, "arrS");
      arrow(g, 600, 145, 628, 186, C.teal, "arrT");
      TX(sca, 700, 250, "keep global info + channel mixing,", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(sca, 700, 272, "drop everything else (+0.03 / +0.09 dB)", {fill: C.orange, fs: 12, anchor: "middle", w: 700});
      els.push(sca);
      var out = S("g", {}, g);
      panel(out, 50, 320, 860, 100, null, C.purple);
      TX(out, 480, 354, "NAFNet = Nonlinear Activation Free Network", {fill: C.ink, fs: 20, anchor: "middle", w: 700});
      TX(out, 480, 384, "zero ReLU, zero GELU, zero sigmoid anywhere in the block - the only nonlinearity left is multiplication", {fill: C.sub, fs: 14, anchor: "middle"});
      TX(out, 480, 406, "putting a nonlinearity back in the gate costs up to -0.35 dB on GoPro (Table 5)", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(out);
      var tr = S("g", {}, g);
      panel(tr, 50, 440, 860, 60, null, C.dim);
      TX(tr, 480, 466, "training: Adam, cosine 1e-3 to 1e-6, 200K iters, 256x256 patches, skip-init", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(tr, 480, 488, "testing: TLC merges overlapping full-image predictions (+0.57 dB GoPro)", {fill: C.sub, fs: 13, anchor: "middle"});
      els.push(tr);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "The scoreboard",
    foot: "same 65 GMACs backbone wins four tasks - PSNR bars, with each rival's compute in grey",
    build: function (g, t) {
      var els = [];
      var sidd = S("g", {}, g);
      panel(sidd, 50, 80, 420, 260, "SIDD denoising (PSNR)", C.teal);
      var rows = [["MPRNet", 39.71, 588], ["HINet", 39.99, 170.7], ["Restormer", 40.02, 140], ["NAFNet", 40.30, 65]];
      for (var i = 0; i < 4; i++) {
        var y = 130 + i * 48;
        var mine = i === 3;
        S("rect", {x: 150, y: y, width: (rows[i][1] - 39.4) * 380, height: 30, rx: 4, fill: mine ? C.teal : C.dim, opacity: mine ? 0.75 : 0.4}, sidd);
        TX(sidd, 142, y + 20, rows[i][0], {fill: mine ? C.ink : C.sub, fs: 12, anchor: "end", w: mine ? 700 : 400});
        TX(sidd, 158 + (rows[i][1] - 39.4) * 380, y + 20, rows[i][1].toFixed(2), {fill: C.ink, fs: 12});
        TX(sidd, 150, y + 42, rows[i][2] + " GMACs", {fill: C.dim, fs: 10});
      }
      els.push(sidd);
      var gopro = S("g", {}, g);
      panel(gopro, 510, 80, 400, 260, "GoPro deblurring (PSNR)", C.purple);
      var rows2 = [["MIMO-UNet", 32.68, 1235], ["Restormer", 32.92, 140], ["MPRNet-local", 33.31, 778], ["NAFNet", 33.69, 65]];
      for (var j = 0; j < 4; j++) {
        var y2 = 130 + j * 48;
        var mine2 = j === 3;
        S("rect", {x: 640, y: y2, width: (rows2[j][1] - 32.4) * 185, height: 30, rx: 4, fill: mine2 ? C.purple : C.dim, opacity: mine2 ? 0.75 : 0.4}, gopro);
        TX(gopro, 632, y2 + 20, rows2[j][0], {fill: mine2 ? C.ink : C.sub, fs: 12, anchor: "end", w: mine2 ? 700 : 400});
        TX(gopro, 648 + (rows2[j][1] - 32.4) * 185, y2 + 20, rows2[j][1].toFixed(2), {fill: C.ink, fs: 12});
        TX(gopro, 640, y2 + 42, rows2[j][2] + " GMACs", {fill: C.dim, fs: 10});
      }
      els.push(gopro);
      var foot = S("g", {}, g);
      panel(foot, 50, 365, 860, 90, null, C.orange);
      TX(foot, 480, 396, "+0.28 dB over Restormer on SIDD, +0.38 dB over MPRNet-local on GoPro", {fill: C.ink, fs: 15, anchor: "middle", w: 700});
      TX(foot, 480, 422, "at 65 GMACs - 8.4% of MPRNet-local's compute - plus wins on raw 4Scenes and REDS JPEG deblurring", {fill: C.sub, fs: 13, anchor: "middle"});
      TX(foot, 480, 442, "the plain baseline stays the reference point the field still measures against", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(foot);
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
  subTx = TX(svg, 40, 84, "Chen, Chu et al., ECCV 2022 - NAFNet", {fill: C.dim, fs: 15});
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