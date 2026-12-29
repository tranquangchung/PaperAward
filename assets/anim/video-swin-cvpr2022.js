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
  for (var i = 0; i < els.length; i++) {
    var o = typeof t === "number" ? t : 1;
    els[i].setAttribute("opacity", o);
  }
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
    cap: "One video pyramid: halve space, double channels",
    foot: "Swin-T stacks {2,2,6,2} blocks; patch merging keeps late stages cheap",
    build: function (g, t) {
      var st = [190, 385, 580, 775], ws = [160, 160, 160, 140];
      var cells = [[8, 8], [6, 6], [4, 4], [3, 3]];
      var lab = ["16x56x56 x C", "8x28x28 x 2C", "4x14x14 x 4C", "2x7x7 x 8C"];
      var vg = S("g", {}, g);
      S("rect", {x: 45, y: 195, width: 95, height: 70, rx: 8, fill: C.panel, stroke: C.red, "stroke-width": 1.4}, vg);
      TX(vg, 92, 224, "video clip", {fill: C.red, fs: 13, anchor: "middle", w: 700});
      TX(vg, 92, 244, "32x224x224", {fill: C.sub, fs: 12, anchor: "middle"});
      arrow(g, 145, 230, 183, 230, C.sub, "arrS");
      TX(g, 164, 218, "3D patch", {fill: C.dim, fs: 11, anchor: "middle"});
      var els = [vg];
      for (var i = 0; i < 4; i++) {
        var sg = S("g", {}, g);
        S("rect", {x: st[i], y: 150, width: ws[i], height: 160, rx: 10, fill: C.panel, stroke: C.line, "stroke-width": 1.2}, sg);
        TX(sg, st[i] + ws[i] / 2, 172, "Stage " + (i + 1), {fill: C.teal, fs: 13, anchor: "middle", w: 700});
        var n = cells[i][0], cs = 96 / n, x0 = st[i] + (ws[i] - n * cs) / 2, y0 = 190;
        for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) {
          S("rect", {x: x0 + c * cs + 1, y: y0 + r * cs + 1, width: cs - 2, height: cs - 2, rx: 1.5,
            fill: C.blue, opacity: 0.25 + 0.5 * (i / 3)}, sg);
        }
        TX(sg, st[i] + ws[i] / 2, 330, lab[i], {fill: C.sub, fs: 11, anchor: "middle"});
        els.push(sg);
        if (i < 3) {
          arrow(g, st[i] + ws[i], 230, st[i + 1] - 8, 230, C.orange, "arrO");
          TX(g, st[i] + ws[i] + 17, 218, "merge", {fill: C.orange, fs: 11, anchor: "middle"});
        }
      }
      chip(g, 300, 380, "space halves x2 per stage, channels double", C.orange);
      chip(g, 300, 412, "attention only inside 3D windows of each stage", C.teal);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Attention lives inside 3D windows",
    foot: "default window P x M x M = 8 x 7 x 7 splits 16x56x56 tokens into 2x8x8 = 128 windows",
    build: function (g, t) {
      var x0 = 70, y0 = 140, cs = 13, W = 14, H = 9;
      var els = [];
      var gg = S("g", {}, g);
      TX(gg, x0 + W * cs / 2, y0 - 14, "token grid (time x space)", {fill: C.sub, fs: 12, anchor: "middle"});
      for (var r = 0; r < H; r++) for (var c = 0; c < W; c++) {
        S("rect", {x: x0 + c * cs, y: y0 + r * cs, width: cs - 2, height: cs - 2, rx: 1.5, fill: C.blue, opacity: 0.3}, gg);
      }
      els.push(gg);
      var wg = S("g", {}, g);
      for (var wr = 0; wr < 3; wr++) for (var wc = 0; wc < 3; wc++) {
        S("rect", {x: x0 + wc * 5 * cs - 2, y: y0 + wr * 3 * cs - 2, width: 5 * cs + 2, height: 3 * cs + 2,
          rx: 4, fill: "none", stroke: C.red, "stroke-width": 1.4}, wg);
      }
      els.push(wg);
      var ag = S("g", {}, g);
      var cx = x0 + 1 * cs, cy = y0 + 1 * cs;
      for (var k = 0; k < 6; k++) {
        var dx = (k % 3) * cs - cs, dy = Math.floor(k / 3) * cs - cs;
        S("circle", {cx: cx + dx + 4, cy: cy + dy + 4, r: 3.4, fill: C.teal}, ag);
      }
      S("rect", {x: cx - 2, y: cy - 2, width: 3 * cs + 2, height: 2 * cs + 2, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 1.6}, ag);
      arrow(ag, x0 + 2.4 * cs, y0 + 2.6 * cs, x0 + 4.6 * cs, y0 + 1.2 * cs, C.teal, "arrT", "4 3");
      els.push(ag);
      var rg = S("g", {}, g);
      var px = 380;
      panel(rg, px, 140, 250, 118, "cost with windows", C.teal);
      TX(rg, px + 14, 190, "each window: " + (8 * 7 * 7) + " tokens", {fill: C.ink, fs: 13});
      TX(rg, px + 14, 212, "attends only to its own 392", {fill: C.sub, fs: 13});
      TX(rg, px + 14, 234, "cost linear in total tokens", {fill: C.teal, fs: 13});
      panel(rg, px, 280, 250, 96, "cost if global", C.red);
      TX(rg, px + 14, 330, "50,176 tokens per clip", {fill: C.ink, fs: 13});
      TX(rg, px + 14, 352, "quadratic: ~2.5B token pairs", {fill: C.red, fs: 13});
      els.push(rg);
      chip(g, 660, 160, "TimeSformer paid 2380 GFLOPs", C.dim);
      chip(g, 660, 194, "ViViT-H paid 8316 GFLOPs", C.dim);
      chip(g, 660, 228, "Swin-T: 88 GFLOPs, 78.8 top-1", C.teal);
      fade(els, ease(t * 1.8));
    }
  },
  {
    cap: "Shift half a window: neighbours meet",
    foot: "every token reaches its neighbours one layer later, at zero extra kernels",
    build: function (g, t) {
      var cs = 12, W = 11, H = 8, y0 = 150;
      function grid(ox, shifted) {
        var gg = S("g", {}, g);
        TX(gg, ox + W * cs / 2, y0 - 16, shifted ? "layer l+1: shifted windows" : "layer l: regular windows", {fill: C.sub, fs: 12, anchor: "middle"});
        for (var r = 0; r < H; r++) for (var c = 0; c < W; c++) {
          S("rect", {x: ox + c * cs, y: y0 + r * cs, width: cs - 2, height: cs - 2, rx: 1.5, fill: C.blue, opacity: 0.28}, gg);
        }
        var off = shifted ? Math.floor(cs * 0.5) : 0;
        for (var wr = -1; wr < 4; wr++) for (var wc = -1; wc < 4; wc++) {
          var rx = ox + off + wc * 5 * cs, ry = y0 + off + wr * 4 * cs;
          var x1 = Math.max(rx, ox - 2), y1 = Math.max(ry, y0 - 2);
          var x2 = Math.min(rx + 5 * cs + 2, ox + W * cs + 2), y2 = Math.min(ry + 4 * cs + 2, y0 + H * cs + 2);
          if (x2 > x1 && y2 > y1) {
            S("rect", {x: x1, y: y1, width: x2 - x1, height: y2 - y1, rx: 3, fill: "none", stroke: C.red, "stroke-width": 1.2}, gg);
          }
        }
        return gg;
      }
      var g1 = grid(70, false), g2 = grid(430, true);
      var tg = S("g", {}, g);
      var ax = 70 + 2 * cs, ay = y0 + 2 * cs;
      S("circle", {cx: ax + 4, cy: ay + 4, r: 4, fill: C.teal}, tg);
      TX(tg, ax - 4, ay - 8, "A", {fill: C.teal, fs: 12, w: 700});
      var bx = 70 + 5 * cs, by = y0 + 3 * cs;
      S("circle", {cx: bx + 4, cy: by + 4, r: 4, fill: C.orange}, tg);
      TX(tg, bx - 12, by - 8, "B", {fill: C.orange, fs: 12, w: 700});
      var bx2 = 430 + 4 * cs, by2 = y0 + 3 * cs;
      S("circle", {cx: bx2 + 4, cy: by2 + 4, r: 4, fill: C.orange}, tg);
      arrow(tg, 300, y0 + 40, 420, y0 + 40, C.purple, "arrP", "5 4");
      TX(tg, 360, y0 + 28, "shift by half a", {fill: C.purple, fs: 11, anchor: "middle"});
      TX(tg, 360, y0 + 60, "window: (P/2, M/2, M/2)", {fill: C.purple, fs: 11, anchor: "middle"});
      var ig = S("g", {}, g);
      TX(ig, 430 + W * cs / 2, y0 + H * cs + 28, "A and B now share one window", {fill: C.teal, fs: 12, anchor: "middle"});
      chip(g, 700, 160, "8 windows become 27", C.orange);
      chip(g, 700, 194, "cyclic trick: still computes 8", C.teal);
      chip(g, 700, 228, "shift cost is one reordering", C.blue);
      fade([g1], ease(t * 3));
      fade([g2, tg, ig], ease(t * 2 - 0.8));
    }
  },
  {
    cap: "Joint 3D attention beats both factorizations",
    foot: "Swin-T on K400, Table 4: locality makes joint 3D attention affordable",
    build: function (g, t) {
      var px = [70, 375, 680], names = ["joint", "split", "factorized"], tops = ["78.8", "76.4", "78.5"], gf = ["88G", "83G", "95G"];
      var cols = [C.teal, C.dim, C.orange], els = [];
      for (var i = 0; i < 3; i++) {
        var pg = S("g", {}, g);
        panel(pg, px[i], 130, 210, 120, names[i], cols[i]);
        if (i === 0) {
          S("rect", {x: px[i] + 75, y: 180, width: 60, height: 46, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 1.6}, pg);
          TX(pg, px[i] + 105, 208, "3D W-MSA", {fill: C.ink, fs: 11, anchor: "middle"});
        } else if (i === 1) {
          S("rect", {x: px[i] + 75, y: 156, width: 60, height: 24, rx: 4, fill: "none", stroke: C.sub, "stroke-width": 1.3}, pg);
          S("rect", {x: px[i] + 75, y: 202, width: 60, height: 24, rx: 4, fill: "none", stroke: C.sub, "stroke-width": 1.3}, pg);
          TX(pg, px[i] + 105, 172, "spatial", {fill: C.sub, fs: 10, anchor: "middle"});
          TX(pg, px[i] + 105, 218, "temporal", {fill: C.sub, fs: 10, anchor: "middle"});
          arrow(pg, px[i] + 105, 180, px[i] + 105, 200, C.sub, "arrS");
        } else {
          S("rect", {x: px[i] + 75, y: 156, width: 60, height: 22, rx: 4, fill: "none", stroke: C.sub, "stroke-width": 1.3}, pg);
          S("rect", {x: px[i] + 75, y: 186, width: 60, height: 22, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 1.3}, pg);
          S("rect", {x: px[i] + 75, y: 216, width: 60, height: 22, rx: 4, fill: "none", stroke: C.sub, "stroke-width": 1.3}, pg);
          TX(pg, px[i] + 105, 171, "spatial", {fill: C.sub, fs: 10, anchor: "middle"});
          TX(pg, px[i] + 105, 201, "temporal", {fill: C.orange, fs: 10, anchor: "middle"});
          TX(pg, px[i] + 105, 231, "spatial", {fill: C.sub, fs: 10, anchor: "middle"});
        }
        els.push(pg);
      }
      var yBase = 420, sc = (v) => yBase - (v - 74) * 18;
      for (var j = 0; j < 3; j++) {
        var bx = 110 + j * 300;
        els.push(bar(g, bx, sc(tops[j] == null ? 78 : parseFloat(tops[j])), 90, yBase, cols[j], tops[j], names[j] + "  " + gf[j]));
      }
      fade(els, ease(t * 1.5));
    }
  },
  {
    cap: "Damp the backbone LR: forget images slowly",
    foot: "Swin-B on ImageNet (Table 7): damping the backbone preserves pre-trained weights",
    build: function (g, t) {
      var els = [];
      var pg = S("g", {}, g);
      panel(pg, 70, 130, 300, 150, "fine-tuning schedules", C.blue);
      arrow(pg, 100, 250, 340, 250, C.line, "arrS");
      arrow(pg, 100, 250, 100, 165, C.line, "arrS");
      TX(pg, 344, 254, "epochs", {fill: C.dim, fs: 11});
      TX(pg, 88, 162, "lr", {fill: C.dim, fs: 11});
      arrow(pg, 100, 240, 340, 240, C.teal, "arrT");
      arrow(pg, 100, 205, 340, 205, C.orange, "arrO", "5 4");
      TX(pg, 220, 232, "head 3e-4", {fill: C.teal, fs: 12, w: 700});
      TX(pg, 220, 197, "backbone 3e-5 (0.1x)", {fill: C.orange, fs: 12, w: 700});
      chip(pg, 90, 262, "one flat schedule per group", C.sub, 11);
      els.push(pg);
      var bg = S("g", {}, g);
      var yBase = 420, sc = (v) => yBase - (v - 79.2) * 44;
      var sets = [["ImageNet-1K", 80.6, 80.2], ["ImageNet-21K", 82.6, 82.0]];
      for (var i = 0; i < 2; i++) {
        var x0 = 470 + i * 240;
        TX(bg, x0 + 90, 152, sets[i][0], {fill: C.ink, fs: 13, anchor: "middle", w: 700});
        bar(bg, x0, sc(sets[i][1]), 70, yBase, C.teal, sets[i][1].toFixed(1), "backbone 0.1x");
        bar(bg, x0 + 110, sc(sets[i][2]), 70, yBase, C.dim, sets[i][2].toFixed(1), "backbone 1.0x");
      }
      els.push(bg);
      chip(g, 470, 452, "+0.6 top-1 from damping alone", C.teal);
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
  subTx = TX(svg, 40, 84, "Liu et al., CVPR 2022 - Video Swin Transformer", {fill: C.dim, fs: 15});
  S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, svg);
  footerTx = TX(svg, 40, 522, "", {fill: C.sub, fs: 14});
  stage = S("g", {}, svg);
  var loc = window.location || (typeof location !== "undefined" ? location : {search: ""});
  var qs = new URLSearchParams(loc.search);
  var st = parseInt(qs.get("step"), 10);
  idx = isNaN(st) ? 0 : Math.max(0, Math.min(STEPS.length - 1, st - 1));
  var prev = btn(svg, 740, "prev", function () { go(idx - 1); });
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