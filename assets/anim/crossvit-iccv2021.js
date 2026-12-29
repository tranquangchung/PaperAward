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
    cap: "One image, two token streams: patch 12 vs patch 16",
    foot: "the large branch cuts the image into 324 fine tokens; the small branch into 196 coarse ones",
    build: function (g, t) {
      var els = [];
      var fg = S("g", {}, g);
      TX(fg, 133, 138, "large branch: patch 12", {fill: C.teal, fs: 13, anchor: "middle", w: 700});
      for (var r = 0; r < 18; r++) for (var c = 0; c < 18; c++) {
        S("rect", {x: 70 + c * 7, y: 150 + r * 7, width: 6, height: 6, rx: 1,
          fill: C.teal, opacity: 0.25 + 0.5 * (((r * 18 + c) * 7919) % 97) / 97}, fg);
      }
      TX(fg, 133, 300, "18 x 18 = 324 tokens", {fill: C.dim, fs: 12, anchor: "middle"});
      els.push(fg);
      var cg = S("g", {}, g);
      TX(cg, 133, 322, "small branch: patch 16", {fill: C.orange, fs: 13, anchor: "middle", w: 700});
      for (var r2 = 0; r2 < 14; r2++) for (var c2 = 0; c2 < 14; c2++) {
        S("rect", {x: 70 + c2 * 9, y: 334 + r2 * 9, width: 8, height: 8, rx: 1,
          fill: C.orange, opacity: 0.25 + 0.5 * (((r2 * 14 + c2) * 7919) % 97) / 97}, cg);
      }
      TX(cg, 300, 396, "14 x 14 = 196 tokens", {fill: C.dim, fs: 12, anchor: "middle"});
      els.push(cg);
      var lg = S("g", {}, g);
      panel(lg, 480, 150, 430, 110, "large-branch tokens", C.teal);
      S("circle", {cx: 510, cy: 205, r: 11, fill: "none", stroke: C.teal, "stroke-width": 1.6}, lg);
      TX(lg, 510, 209, "C", {fill: C.teal, fs: 11, anchor: "middle"});
      for (var i = 0; i < 22; i++) S("rect", {x: 536 + i * 16, y: 194, width: 12, height: 22, rx: 3, fill: C.teal, opacity: 0.6}, lg);
      TX(lg, 536 + 22 * 16 + 8, 210, "...", {fill: C.sub, fs: 15});
      TX(lg, 510, 244, "CLS + 324 patch tokens = 325", {fill: C.sub, fs: 12});
      els.push(lg);
      var sg = S("g", {}, g);
      panel(sg, 480, 290, 430, 110, "small-branch tokens", C.orange);
      S("circle", {cx: 510, cy: 345, r: 11, fill: "none", stroke: C.orange, "stroke-width": 1.6}, sg);
      TX(sg, 510, 349, "C", {fill: C.orange, fs: 11, anchor: "middle"});
      for (var j = 0; j < 22; j++) S("rect", {x: 536 + j * 16, y: 334, width: 12, height: 22, rx: 3, fill: C.orange, opacity: 0.6}, sg);
      TX(sg, 536 + 22 * 16 + 8, 350, "...", {fill: C.sub, fs: 15});
      TX(sg, 510, 384, "CLS + 196 patch tokens = 197", {fill: C.sub, fs: 12});
      els.push(sg);
      chip(g, 480, 418, "520 patch tokens total", C.purple);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Four fusion schemes, one scoreboard (Table 6)",
    foot: "how much the two branches are allowed to talk decides what the pair is worth",
    build: function (g, t) {
      var els = [];
      var rows = [
        ["none", "no exchange", "L alone 80.2 / S alone 0.1", "80.2", C.dim, false],
        ["all-attention", "full 522x522 attention", "+2.3G FLOPs, still short", "80.0", C.dim, false],
        ["class token", "only the CLS pair talks", "cheap, but thin signal", "80.3", C.dim, false],
        ["pairwise", "token-by-token matching", "more FLOPs, no gain", "80.3", C.dim, false],
        ["cross-attention", "one CLS query over all 521", "specialization kicks in", "81.0", C.teal, true]
      ];
      for (var i = 0; i < rows.length; i++) {
        var y = 122 + i * 62;
        var win = rows[i][5];
        var rg = S("g", {}, g);
        panel(rg, 40, y - 14, 880, 54, null, win ? C.teal : C.line);
        TX(rg, 56, y + 8, rows[i][0], {fill: win ? C.teal : C.ink, fs: 14, w: 700});
        TX(rg, 56, y + 28, rows[i][1], {fill: C.sub, fs: 12});
        var cx = 400;
        for (var k = 0; k < 8; k++) S("rect", {x: cx + k * 13, y: y - 4, width: 10, height: 10, rx: 2, fill: C.teal, opacity: 0.6}, rg);
        for (var k2 = 0; k2 < 8; k2++) S("rect", {x: cx + k2 * 13, y: y + 12, width: 10, height: 10, rx: 2, fill: C.orange, opacity: 0.6}, rg);
        if (i === 0) {
          TX(rg, 520, y + 12, "silence", {fill: C.dim, fs: 12});
        } else if (i === 1) {
          arrow(rg, 500, y - 2, 560, y + 10, C.sub, "arrS");
          arrow(rg, 560, y + 18, 500, y + 6, C.sub, "arrS");
        } else if (i === 2) {
          arrow(rg, 505, y + 1, 560, y + 17, C.orange, "arrO");
          arrow(rg, 560, y + 17, 505, y + 1, C.orange, "arrO");
        } else if (i === 3) {
          for (var m = 0; m < 4; m++) arrow(rg, 500 + m * 14, y + 6, 545 + m * 14, y + 14, C.sub, "arrS");
        } else {
          S("rect", {x: 505, y: y - 2, width: 66, height: 26, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 1.4}, rg);
          TX(rg, 538, y + 15, "CA", {fill: C.teal, fs: 13, anchor: "middle", w: 700});
          arrow(rg, 498, y + 1, 503, y + 8, C.teal, "arrT");
          arrow(rg, 573, y + 11, 640, y + 11, C.teal, "arrT");
        }
        TX(rg, 660, y + 28, rows[i][2], {fill: C.dim, fs: 11});
        chip(rg, 790, y - 4, rows[i][3] + " ft", win ? C.teal : C.sub);
        els.push(rg);
      }
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Cross-attention: the CLS token is the only query",
    foot: "q from the small-branch CLS; k and v from the mixed 521-token sequence - one attention row, not a matrix",
    build: function (g, t) {
      var els = [];
      var sq = S("g", {}, g);
      TX(sq, 60, 140, "mixed sequence for the S-branch cross-attention", {fill: C.sub, fs: 13});
      S("rect", {x: 60, y: 156, width: 54, height: 40, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 1.8}, sq);
      TX(sq, 87, 181, "CLS_S", {fill: C.orange, fs: 12, anchor: "middle", w: 700});
      for (var i = 0; i < 20; i++) S("rect", {x: 126 + i * 13, y: 156, width: 11, height: 40, rx: 3, fill: C.teal, opacity: 0.55}, sq);
      TX(sq, 126 + 20 * 13 + 14, 181, "324 L tokens", {fill: C.teal, fs: 12});
      for (var j = 0; j < 12; j++) S("rect", {x: 420 + j * 13, y: 156, width: 11, height: 40, rx: 3, fill: C.orange, opacity: 0.55}, sq);
      TX(sq, 420 + 12 * 13 + 14, 181, "196 S tokens", {fill: C.orange, fs: 12});
      TX(sq, 60, 222, "1 query  x  521 keys + values", {fill: C.dim, fs: 12});
      els.push(sq);
      var ag = S("g", {}, g);
      arrow(ag, 87, 200, 87, 258, C.orange, "arrO");
      TX(ag, 100, 240, "q", {fill: C.orange, fs: 13, w: 700});
      panel(ag, 60, 262, 560, 84, "attention: one row of 521 scores", C.teal);
      for (var k = 0; k < 50; k++) {
        var v = ((k * 7919 + 31) % 97) / 97;
        S("rect", {x: 76 + k * 10.6, y: 292, width: 9, height: 34, rx: 2, fill: C.teal, opacity: 0.15 + 0.75 * v}, ag);
      }
      TX(ag, 616, 314, "softmax", {fill: C.dim, fs: 12});
      els.push(ag);
      var cg = S("g", {}, g);
      panel(cg, 660, 150, 260, 96, "cost per head", C.purple);
      TX(cg, 676, 192, "cross-attn: 521 scores", {fill: C.teal, fs: 13, w: 700});
      TX(cg, 676, 214, "self-attn: 522^2 =", {fill: C.red, fs: 13});
      TX(cg, 676, 234, "272,484 scores", {fill: C.red, fs: 13});
      els.push(cg);
      var og = S("g", {}, g);
      panel(og, 660, 270, 260, 110, "output", C.orange);
      TX(og, 676, 310, "y_S = [CLS_S, f(g(x))]", {fill: C.ink, fs: 13});
      TX(og, 676, 332, "f = S-branch layer, g = L-branch", {fill: C.sub, fs: 11});
      TX(og, 676, 352, "only CLS_S is replaced;", {fill: C.sub, fs: 11});
      TX(og, 676, 368, "patches pass through", {fill: C.sub, fs: 11});
      els.push(og);
      chip(g, 60, 380, "linear in sequence length, not quadratic", C.teal);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Residual merge, mirrored both ways, stacked K = 3",
    foot: "y = x + CA(x): fusion starts as a near no-op and the net learns how much to mix",
    build: function (g, t) {
      var els = [];
      var mg = S("g", {}, g);
      panel(mg, 60, 140, 380, 200, "one CrossViT stage (x3)", C.purple);
      S("circle", {cx: 120, cy: 210, r: 16, fill: "none", stroke: C.teal, "stroke-width": 1.8}, mg);
      TX(mg, 120, 215, "L", {fill: C.teal, fs: 13, anchor: "middle", w: 700});
      S("circle", {cx: 120, cy: 290, r: 16, fill: "none", stroke: C.orange, "stroke-width": 1.8}, mg);
      TX(mg, 120, 295, "S", {fill: C.orange, fs: 13, anchor: "middle", w: 700});
      TX(mg, 120, 252, "x_L, x_S", {fill: C.dim, fs: 11, anchor: "middle"});
      S("rect", {x: 210, y: 232, width: 90, height: 36, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 1.6}, mg);
      TX(mg, 255, 255, "CA", {fill: C.teal, fs: 14, anchor: "middle", w: 700});
      arrow(mg, 140, 216, 206, 244, C.teal, "arrT");
      arrow(mg, 140, 284, 206, 258, C.orange, "arrO");
      arrow(mg, 150, 226, 200, 280, C.dim, "arrS", "4 4");
      arrow(mg, 150, 274, 200, 240, C.dim, "arrS", "4 4");
      TX(mg, 178, 214, "mirror:", {fill: C.dim, fs: 10});
      TX(mg, 178, 300, "both CLS query", {fill: C.dim, fs: 10});
      TX(mg, 178, 312, "the other branch", {fill: C.dim, fs: 10});
      S("rect", {x: 340, y: 232, width: 70, height: 36, rx: 6, fill: "none", stroke: C.purple, "stroke-width": 1.6}, mg);
      TX(mg, 375, 255, "+ x", {fill: C.purple, fs: 14, anchor: "middle", w: 700});
      arrow(mg, 304, 250, 336, 250, C.teal, "arrT");
      arrow(mg, 255, 272, 255, 300, C.purple, "arrP");
      arrow(mg, 255, 300, 375, 300, C.purple, "arrP");
      arrow(mg, 375, 300, 375, 272, C.purple, "arrP");
      TX(mg, 268, 322, "residual: fusion can be 0", {fill: C.dim, fs: 11});
      els.push(mg);
      var sg = S("g", {}, g);
      TX(sg, 560, 150, "stacked", {fill: C.sub, fs: 13, anchor: "middle"});
      for (var i = 0; i < 3; i++) {
        var y = 170 + i * 76;
        S("rect", {x: 520, y: y, width: 80, height: 52, rx: 8, fill: C.panel, stroke: C.teal, "stroke-width": 1.4}, sg);
        TX(sg, 560, y + 24, "stage", {fill: C.teal, fs: 12, anchor: "middle"});
        TX(sg, 560, y + 42, "K = " + (i + 1), {fill: C.sub, fs: 11, anchor: "middle"});
        if (i < 2) arrow(sg, 560, y + 54, 560, y + 72, C.sub, "arrS");
      }
      TX(sg, 660, 240, "K = 3 stages", {fill: C.ink, fs: 14, w: 700});
      TX(sg, 660, 262, "for CrossViT-S;", {fill: C.sub, fs: 12});
      TX(sg, 660, 280, "larger K for bigger models", {fill: C.sub, fs: 12});
      TX(sg, 660, 306, "each stage: two branches", {fill: C.dim, fs: 11});
      TX(sg, 660, 322, "encode + one CA module", {fill: C.dim, fs: 11});
      els.push(sg);
      chip(g, 60, 380, "specialization needs depth: 1 stage is not enough", C.orange);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Scoreboard: cross-attention makes both branches earn their keep",
    foot: "without it the small branch collapses to 0.1 ft; with it, each branch alone is worse but the pair beats every DeiT at its size",
    build: function (g, t) {
      var els = [];
      var lg = S("g", {}, g);
      panel(lg, 40, 120, 430, 300, "ImageNet-1K top-1 (Table 2)", C.teal);
      var base = 380;
      function hb(v) { return (v - 74) * 14; }
      bar(lg, 80, base - hb(79.8), 52, base, C.blue, "79.8", "DeiT-S");
      bar(lg, 142, base - hb(81.0), 52, base, C.teal, "81.0", "CrossViT-S");
      bar(lg, 250, base - hb(81.8), 52, base, C.blue, "81.8", "DeiT-B");
      bar(lg, 312, base - hb(82.8), 52, base, C.teal, "82.8", "CrossViT-18+");
      TX(lg, 142, base + 34, "+1.2 ft", {fill: C.teal, fs: 12, anchor: "middle", w: 700});
      TX(lg, 312, base + 34, "+1.0 ft", {fill: C.teal, fs: 12, anchor: "middle", w: 700});
      TX(lg, 312, base + 52, "at 9.5G vs 17.6G FLOPs", {fill: C.dim, fs: 11, anchor: "middle"});
      els.push(lg);
      var rg = S("g", {}, g);
      panel(rg, 500, 120, 420, 300, "Table 6: branches alone vs fused", C.orange);
      var base2 = 380;
      function hb2(v) { return v * 2.7; }
      bar(rg, 540, base2 - hb2(80.2), 46, base2, C.teal, "80.2", "L, no fusion");
      bar(rg, 596, base2 - 2, 46, base2, C.red, "0.1", "S, no fusion");
      bar(rg, 690, base2 - hb2(68.1), 46, base2, C.teal, "68.1", "L, w/ CA");
      bar(rg, 746, base2 - hb2(47.2), 46, base2, C.orange, "47.2", "S, w/ CA");
      bar(rg, 840, base2 - hb2(81.0), 46, base2, C.purple, "81.0", "pair, w/ CA");
      TX(rg, 718, 160, "CA forces teamwork:", {fill: C.orange, fs: 12, w: 700});
      TX(rg, 718, 178, "each branch gives up its", {fill: C.sub, fs: 11});
      TX(rg, 718, 194, "solo strength to specialize,", {fill: C.sub, fs: 11});
      TX(rg, 718, 210, "the pair reaches 81.0", {fill: C.sub, fs: 11});
      els.push(rg);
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
  subTx = TX(svg, 40, 84, "Chen, Fan et al., ICCV 2021 - CrossViT", {fill: C.dim, fs: 15});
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