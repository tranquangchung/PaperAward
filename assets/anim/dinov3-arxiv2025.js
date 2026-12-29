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
{cap: "1. Curate 1.7B images from a 17B pool", foot: "LVD-1689M via hierarchical k-means on DINOv2 embeddings + retrieval seeds + raw IN sets",
build: function (g, t) {
  var e = ease(t);
  var raw = panel(g, 40, 100, 180, 260, "raw pool", C.orange);
  TX(raw, 60, 180, "~17B", {fill: C.orange, fs: 30, w: 800});
  TX(raw, 60, 205, "public Instagram", {fill: C.sub, fs: 13});
  TX(raw, 60, 225, "images", {fill: C.sub, fs: 13});
  fade([raw], clamp(t * 4));
  arrow(g, 220, 230, 290, 230, C.teal, "arrT");
  TX(g, 232, 218, "DINOv2 emb.", {fill: C.dim, fs: 12});
  var km = panel(g, 292, 90, 240, 300, "hier. k-means clusters", C.teal);
  var lv = [["200M", 210], ["8M", 180], ["800k", 150], ["100k", 120], ["25k", 92]];
  for (var i = 0; i < lv.length; i++) {
    var w = lv[i][1], y = 130 + i * 48;
    var vis = clamp((e - i * 0.15) * 4);
    S("rect", {x: 312, y: y, width: w, height: 34, rx: 5, fill: C.teal, opacity: 0.15 + 0.5 * vis}, km);
    TX(km, 320, y + 22, lv[i][0] + " clusters", {fill: vis > 0.4 ? C.ink : C.dim, fs: 14, w: 700});
  }
  fade([km], clamp((t - 0.2) * 4));
  arrow(g, 532, 230, 600, 230, C.teal, "arrT");
  var lvd = panel(g, 602, 100, 300, 130, "LVD-1689M", C.blue);
  TX(lvd, 620, 160, "balanced sampling", {fill: C.ink, fs: 15, w: 700});
  TX(lvd, 620, 184, "over-represented clusters", {fill: C.sub, fs: 13});
  TX(lvd, 620, 204, "capped per cluster", {fill: C.sub, fs: 13});
  fade([lvd], clamp((t - 0.4) * 4));
  var s2 = panel(g, 602, 250, 300, 55, "retrieval seeds", C.purple);
  TX(s2, 620, 283, "expand seed sets by NN search", {fill: C.sub, fs: 13});
  var s3 = panel(g, 602, 315, 300, 55, "raw sets", C.dim);
  TX(s3, 620, 348, "IN1k / IN22k / Mapillary SLS", {fill: C.sub, fs: 13});
  fade([s2, s3], clamp((t - 0.5) * 4));
  var ab = chip(g, 40, 400, "data ablation @200k iters: curated mix wins (Table 1)", C.orange, 13);
  fade([ab], clamp((t - 0.7) * 4));
  var c2 = chip(g, 40, 435, "ImageNet-1k-only batches = 10% of iterations", C.blue, 13);
  fade([c2], clamp((t - 0.8) * 4));
}},
{cap: "2. DINO + iBOT + 0.1 Koleo at 1M iterations", foot: "batch 4096 on 256 H100s | multi-crop 2x256 + 8x112 | 3.7M tokens/batch | constant LR 4e-4",
build: function (g, t) {
  var e = ease(t);
  var img = panel(g, 40, 110, 150, 190, "image", C.dim);
  S("rect", {x: 60, y: 150, width: 110, height: 110, rx: 6, fill: C.blue, opacity: 0.25}, img);
  fade([img], clamp(t * 5));
  var crops = panel(g, 240, 90, 250, 300, "multi-crop", C.teal);
  var gc = [[260, 120, 100, 100], [370, 120, 100, 100]];
  for (var i = 0; i < 2; i++) {
    S("rect", {x: gc[i][0], y: gc[i][1], width: gc[i][2], height: gc[i][3], rx: 5, fill: C.teal, opacity: 0.35 * clamp((e - 0.15) * 5)}, crops);
    TX(crops, gc[i][0] + 8, gc[i][1] + 60, "global", {fill: C.ink, fs: 12});
    TX(crops, gc[i][0] + 8, gc[i][1] + 78, "256px", {fill: C.sub, fs: 12});
  }
  for (var j = 0; j < 8; j++) {
    var x = 260 + (j % 4) * 56, y = 250 + Math.floor(j / 4) * 62;
    S("rect", {x: x, y: y, width: 48, height: 48, rx: 4, fill: C.orange, opacity: 0.3 * clamp((e - 0.3) * 5)}, crops);
    TX(crops, x + 6, y + 30, "112", {fill: C.sub, fs: 11});
  }
  fade([crops], clamp((t - 0.1) * 5));
  arrow(g, 190, 200, 240, 200, C.teal, "arrT");
  var stu = panel(g, 540, 90, 180, 140, "student", C.blue);
  TX(stu, 558, 150, "ViT-7B", {fill: C.ink, fs: 16, w: 700});
  TX(stu, 558, 172, "all crops", {fill: C.sub, fs: 13});
  var tea = panel(g, 540, 250, 180, 140, "teacher (EMA)", C.purple);
  TX(tea, 558, 310, "global only", {fill: C.sub, fs: 13});
  TX(tea, 558, 332, "temp. warmup", {fill: C.sub, fs: 13});
  fade([stu, tea], clamp((t - 0.45) * 4));
  arrow(g, 490, 160, 540, 160, C.blue, "arrB");
  arrow(g, 490, 300, 540, 300, C.purple, "arrP");
  var loss = panel(g, 760, 140, 160, 200, "loss (Eq 1)", C.teal);
  TX(loss, 776, 195, "L_DINO", {fill: C.ink, fs: 15, w: 700});
  TX(loss, 776, 220, "+ L_iBOT", {fill: C.ink, fs: 15, w: 700});
  TX(loss, 776, 245, "+ 0.1 L_Koleo", {fill: C.ink, fs: 15, w: 700});
  TX(loss, 776, 278, "Sinkhorn-Knopp", {fill: C.teal, fs: 12});
  TX(loss, 776, 296, "no centering", {fill: C.sub, fs: 12});
  fade([loss], clamp((t - 0.6) * 4));
  arrow(g, 720, 240, 760, 240, C.teal, "arrT");
  var c = chip(g, 40, 415, "dedicated LayerNorm on local-crop outputs: +0.2 kNN, +1 mIoU ADE20k", C.blue, 13);
  fade([c], clamp((t - 0.8) * 4));
}},
{cap: "3. But dense features rot: segmentation falls while accuracy rises", foot: "VOC linear-seg mIoU peaks ~200k iters; patch similarity maps turn noisy (Fig 6)",
build: function (g, t) {
  var e = ease(t);
  var ax = panel(g, 40, 90, 380, 290, "metrics vs iterations (ViT-7B)", C.blue);
  S("line", {x1: 80, y1: 330, x2: 390, y2: 330, stroke: C.line, "stroke-width": 1.4}, ax);
  S("line", {x1: 80, y1: 330, x2: 80, y2: 120, stroke: C.line, "stroke-width": 1.4}, ax);
  TX(ax, 300, 352, "iterations ->", {fill: C.dim, fs: 12});
  var n = 40, up = [], dn = [];
  for (var i = 0; i <= n; i++) {
    var x = 80 + i * (310 / n);
    var u = 320 - 150 * (1 - Math.exp(-i / 14));
    var fall = i > 8 ? Math.min(1, (i - 8) / 22) : 0;
    var d = 210 + 70 * fall - 25 * Math.min(1, i / 8);
    up.push(x + "," + u.toFixed(1));
    dn.push(x + "," + d.toFixed(1));
  }
  var cut = Math.floor(clamp(e * 1.3) * (n + 1));
  S("polyline", {points: up.slice(0, cut).join(" "), fill: "none", stroke: C.blue, "stroke-width": 2.4}, ax);
  S("polyline", {points: dn.slice(0, cut).join(" "), fill: "none", stroke: C.red, "stroke-width": 2.4}, ax);
  if (cut > 8) {
    S("line", {x1: 80 + 8 * (310 / n), y1: 120, x2: 80 + 8 * (310 / n), y2: 330, stroke: C.dim, "stroke-dasharray": "4 4", "stroke-width": 1}, ax);
    TX(ax, 86 + 8 * (310 / n), 135, "~200k", {fill: C.dim, fs: 12});
  }
  TX(ax, 240, 155, "IN1k linear acc: rises", {fill: C.blue, fs: 13});
  TX(ax, 240, 300, "VOC seg mIoU: falls", {fill: C.red, fs: 13});
  fade([ax], clamp(t * 4));
  var mp = panel(g, 460, 90, 440, 290, "cosine map of one red patch", C.red);
  var labels = ["200k", "400k", "600k", "800k", "1M"];
  for (var sIdx = 0; sIdx < 5; sIdx++) {
    var ox = 478 + sIdx * 84, oy = 130, cs = 16, cnt = 0;
    var vis = clamp((e - 0.15 - sIdx * 0.12) * 6);
    for (var r = 0; r < 10; r++) {
      for (var cI = 0; cI < 4; cI++) {
        var dx = cI - 1.5, dy = r - 4.5;
        var d2 = dx * dx + dy * dy;
        var base = Math.exp(-d2 / 6) * 0.9;
        var noise = ((r * 73 + cI * 151 + sIdx * 97) % 89) / 89;
        var v = base + noise * (0.25 + 0.55 * sIdx / 4);
        S("rect", {x: ox + cI * cs, y: oy + r * 17, width: cs - 2, height: 15, rx: 2,
          fill: v > 0.75 ? "#f5d76e" : (v > 0.45 ? "#3fa66a" : "#28306e"), opacity: 0.85 * vis}, mp);
      }
    }
    S("rect", {x: ox + 1.5 * cs, y: oy + 4 * 17, width: cs - 2, height: 15, rx: 2, fill: C.red, opacity: vis}, mp);
    TX(mp, ox + 24, oy + 200, labels[sIdx], {fill: C.sub, fs: 12, anchor: "middle"});
  }
  TX(mp, 680, 370, "localized -> noisy", {fill: C.dim, fs: 13, anchor: "middle"});
  fade([mp], clamp((t - 0.1) * 4));
  var c = chip(g, 40, 400, "patch-class cosine grows: patches stop encoding local content", C.red, 13);
  fade([c], clamp((t - 0.75) * 4));
}},{cap: "4. Gram anchoring: match an early teacher's similarity structure", foot: "after 1M iters, w_Gram = 2, global crops only; dense gains within 10k refinement iterations",
build: function (g, t) {
  var e = ease(t);
  function grid(ox, oy, mode, vis, label, color) {
    var p = S("g", {}, g);
    for (var r = 0; r < 8; r++) {
      for (var cI = 0; cI < 8; cI++) {
        var v;
        if (mode === "clean") {
          var d2 = (cI - 4) * (cI - 4) + (r - 4) * (r - 4);
          v = Math.exp(-d2 / 10);
        } else {
          v = ((r * 73 + cI * 151) % 89) / 89;
          var d2b = (cI - 4) * (cI - 4) + (r - 4) * (r - 4);
          v = v * 0.7 + Math.exp(-d2b / 14) * 0.5;
        }
        S("rect", {x: ox + cI * 18, y: oy + r * 18, width: 16, height: 16, rx: 2,
          fill: v > 0.7 ? "#f5d76e" : (v > 0.4 ? "#3fa66a" : "#28306e"), opacity: 0.9 * vis}, p);
      }
    }
    TX(p, ox + 72, oy - 10, label, {fill: color, fs: 14, anchor: "middle", w: 700});
    return p;
  }
  var s1 = grid(90, 130, "noisy", clamp(e * 3), "student X_S (drifted)", C.red);
  var s2 = grid(420, 130, "clean", clamp((e - 0.25) * 3), "Gram teacher X_G (early EMA)", C.purple);
  fade([s1], clamp(t * 4));
  fade([s2], clamp((t - 0.25) * 4));
  var eq = panel(g, 250, 285, 460, 62, null, C.teal);
  TX(eq, 480, 322, "|| X_S X_S^T - X_G X_G^T ||_F^2", {fill: C.teal, fs: 18, anchor: "middle", w: 700});
  fade([eq], clamp((t - 0.45) * 4));
  arrow(g, 190, 250, 330, 285, C.red, "arrR");
  arrow(g, 520, 250, 630, 285, C.purple, "arrP");
  var rep = panel(g, 760, 110, 150, 200, null, C.teal);
  var vis = clamp((e - 0.65) * 3);
  for (var r = 0; r < 8; r++) {
    for (var cI = 0; cI < 8; cI++) {
      var d2 = (cI - 3) * (cI - 3) + (r - 3) * (r - 3);
      var v = Math.exp(-d2 / 9);
      S("rect", {x: 780 + cI * 14, y: 145 + r * 14, width: 12, height: 12, rx: 2,
        fill: v > 0.7 ? "#f5d76e" : (v > 0.4 ? "#3fa66a" : "#28306e"), opacity: 0.9 * vis}, rep);
    }
  }
  TX(rep, 835, 290, "repaired", {fill: C.teal, fs: 13, anchor: "middle", w: 700});
  fade([rep], clamp((t - 0.65) * 4));
  arrow(g, 710, 316, 780, 250, C.teal, "arrT");
  var c1 = chip(g, 40, 380, "teacher = early EMA snapshot, refresh <=3x, then = main EMA", C.purple, 13);
  var c2 = chip(g, 40, 415, "high-res variant L_HRef: 2x teacher resolution, +2 mIoU ADE20k", C.orange, 13);
  var c3 = chip(g, 40, 450, "teacher from 1M iters hurts; 100k-200k works", C.red, 13);
  fade([c1], clamp((t - 0.5) * 4));
  fade([c2], clamp((t - 0.65) * 4));
  fade([c3], clamp((t - 0.8) * 4));
}},
{cap: "5. One fixed 7B teacher distills the whole family", foot: "no Gram for students | multi-student groups sized to equal iteration times | ViT-H+ matches the 8x larger 7B",
build: function (g, t) {
  var e = ease(t);
  var tea = panel(g, 350, 90, 260, 70, "frozen teacher", C.orange);
  TX(tea, 372, 135, "ViT-7B (no EMA)", {fill: C.ink, fs: 16, w: 700});
  TX(tea, 590, 135, "one pass, all-gather", {fill: C.dim, fs: 12});
  fade([tea], clamp(t * 4));
  var studs = [["ViT-S", "21M", 90], ["ViT-S+", "29M", 250], ["ViT-B", "86M", 410], ["ViT-L", "0.3B", 570], ["ViT-H+", "0.8B", 730]];
  for (var i = 0; i < studs.length; i++) {
    var vis = clamp((e - 0.2 - i * 0.1) * 4);
    var x = studs[i][2];
    arrow(g, 480, 160, x + 62, 205, C.teal, "arrT");
    var p = panel(g, x, 205, 125, 64, null, C.blue);
    fade([p], vis);
    TX(p, x + 62, 233, studs[i][0], {fill: C.ink, fs: 15, anchor: "middle", w: 700});
    TX(p, x + 62, 253, studs[i][1], {fill: C.sub, fs: 13, anchor: "middle"});
  }
  var barp = panel(g, 90, 300, 420, 130, "ADE20k linear mIoU (frozen)", C.teal);
  var vals = [["7B", 55.9, C.orange], ["H+", 54.8, C.blue], ["L", 54.9, C.blue], ["B", 51.8, C.blue]];
  for (var j = 0; j < vals.length; j++) {
    var bx = 130 + j * 95, hgt = (vals[j][1] - 45) * 4.2 * clamp((e - 0.55 - j * 0.08) * 4);
    bar(barp, bx, 415 - hgt, 56, 415, vals[j][2], vals[j][1].toFixed(1), vals[j][0]);
  }
  var c = chip(g, 540, 320, "ConvNeXt T/S/B/L also distilled", C.purple, 13);
  var c2 = chip(g, 540, 355, "satellite recipe: SAT-493M, 100k + 10k Gram + 8k HR", C.orange, 13);
  fade([c], clamp((t - 0.7) * 4));
  fade([c2], clamp((t - 0.82) * 4));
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
  subTx = TX(svg, 16, 24, "Siméoni et al., arXiv 2025 - DINOv3", {fill: C.dim, fs: 15});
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