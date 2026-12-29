(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
function TX(parent, x, y, str, attrs) { var a = attrs || {}; a.x = x; a.y = y; var e = S("text", a, parent); e.textContent = str; return e; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function ramp(t, a, sp) { return ease((t - a) * sp); }
var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", violet: "#c084fc" };
function mkArrow(g, x0, y0, x1, y1, col) {
  return S("line", { x1: x0, y1: y0, x2: x1, y2: y1, stroke: col || C.teal, "stroke-width": 2.5, "marker-end": "url(#" + (col === C.orange ? "tfArrowO" : "tfArrow") + ")" }, g);
}
var DUR = 2600, HOLD = 500;
var STEPS = [];
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }


step("Mask R-CNN runs a mask network for every detection. Only 8.6 FPS on COCO.", "YOLACT - ICCV 2019 - the problem", function (g) {
  TX(g, 40, 54, "Per-region masks crawl", { "font-size": "33px", "font-weight": "800", fill: C.ink });
  S("rect", { x: 70, y: 130, width: 280, height: 200, fill: "none", stroke: C.line, "stroke-width": 2 }, g);
  TX(g, 210, 355, "one image, 4 detections", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  var boxes = [[95, 150, 62, 50], [205, 142, 70, 62], [118, 252, 82, 56], [252, 240, 76, 72]];
  var rows = [];
  for (var i = 0; i < 4; i++) {
    var b = boxes[i];
    S("rect", { x: b[0], y: b[1], width: b[2], height: b[3], fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1.5 }, g);
    var y = 138 + i * 56;
    var rg = S("g", { opacity: 0 }, g);
    mkArrow(g, 365, b[1] + b[3] / 2, 545, y + 17, C.dim);
    S("rect", { x: 552, y: y, width: 34, height: 34, fill: "#131a22", stroke: C.sub }, rg);
    S("rect", { x: 612, y: y, width: 190, height: 34, rx: 4, fill: "#131a22", stroke: C.orange }, rg);
    TX(rg, 707, y + 22, "crop + mask head", { "font-size": "14px", fill: C.ink, "text-anchor": "middle" });
    rows.push(rg);
  }
  TX(g, 707, 118, "4 network runs per image", { "font-size": "16px", fill: C.orange, "text-anchor": "middle" });
  var chip = S("g", { opacity: 0 }, g);
  S("rect", { x: 70, y: 400, width: 820, height: 52, rx: 8, fill: "#131a22", stroke: C.line }, chip);
  TX(chip, 480, 433, "Mask R-CNN: 8.6 fps  -  116.3 ms per frame  -  every detection costs a network run", { "font-size": "16px", fill: C.sub, "text-anchor": "middle" });
  return { update: function (t) {
    for (var i = 0; i < rows.length; i++) rows[i].setAttribute("opacity", ramp(t, 0.05 + i * 0.09, 3.6));
    chip.setAttribute("opacity", ramp(t, 0.42, 3.4));
  } };
});

step("YOLACT splits the image once: a detector branch and a protonet of k = 32 prototype masks.", "method - two branches", function (g) {
  TX(g, 40, 54, "One image, two branches", { "font-size": "33px", "font-weight": "800", fill: C.ink });
  var bk = S("g", { opacity: 0 }, g);
  S("rect", { x: 280, y: 105, width: 400, height: 56, rx: 6, fill: "#131a22", stroke: C.blue, "stroke-width": 2 }, bk);
  TX(bk, 480, 140, "ResNet-101 + FPN backbone (shared)", { "font-size": "18px", "font-weight": "700", fill: C.ink, "text-anchor": "middle" });
  var lb = S("g", { opacity: 0 }, g);
  mkArrow(g, 380, 161, 300, 208, C.teal);
  S("rect", { x: 120, y: 208, width: 340, height: 92, rx: 6, fill: "#131a22", stroke: C.teal, "stroke-width": 2 }, lb);
  TX(lb, 290, 242, "Detector head", { "font-size": "18px", "font-weight": "700", fill: C.teal, "text-anchor": "middle" });
  TX(lb, 290, 272, "boxes + k coefficients", { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
  TX(lb, 290, 330, "550x550 input - FPN levels P3-P7", { "font-size": "14px", fill: C.dim, "text-anchor": "middle" });
  var rb = S("g", { opacity: 0 }, g);
  mkArrow(g, 580, 161, 660, 208, C.orange);
  S("rect", { x: 510, y: 208, width: 340, height: 92, rx: 6, fill: "#131a22", stroke: C.orange, "stroke-width": 2 }, rb);
  TX(rb, 680, 242, "Protonet", { "font-size": "18px", "font-weight": "700", fill: C.orange, "text-anchor": "middle" });
  TX(rb, 680, 272, "32 full-image prototypes", { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
  var cells = [];
  for (var c = 0; c < 8; c++) {
    var pg = S("g", { opacity: 0 }, g);
    var x0 = 524 + c * 44;
    for (var r = 0; r < 4; r++) for (var q = 0; q < 4; q++) {
      var v = ((c * 7 + r * 3 + q * 5) % 10) / 10;
      S("rect", { x: x0 + q * 8, y: 336 + r * 8, width: 8, height: 8, fill: C.teal, opacity: 0.15 + v * 0.75 }, pg);
    }
    cells.push(pg);
  }
  TX(g, 680, 400, "each 1/8 scale - reused by every detection", { "font-size": "14px", fill: C.dim, "text-anchor": "middle" });
  return { update: function (t) {
    bk.setAttribute("opacity", ramp(t, 0.03, 3.4));
    lb.setAttribute("opacity", ramp(t, 0.14, 3.4));
    rb.setAttribute("opacity", ramp(t, 0.22, 3.4));
    for (var i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", ramp(t, 0.3 + i * 0.028, 4));
  } };
});

step("Each detection predicts k coefficients; one matmul assembles all masks in parallel.", "method - parallel assembly", function (g) {
  TX(g, 40, 54, "Assembly is one matmul", { "font-size": "33px", "font-weight": "800", fill: C.ink });
  var cg = S("g", { opacity: 0 }, g);
  TX(cg, 176, 140, "coefficients C", { "font-size": "16px", fill: C.orange, "text-anchor": "middle" });
  for (var r = 0; r < 3; r++) for (var q = 0; q < 8; q++) {
    var v = ((r * 5 + q * 3) % 7) / 7;
    S("rect", { x: 92 + q * 22, y: 160 + r * 22, width: 20, height: 20, fill: C.orange, opacity: 0.25 + v * 0.7 }, cg);
  }
  TX(cg, 176, 265, "3 detections x k numbers", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  TX(g, 305, 215, "x", { "font-size": "34px", "font-weight": "800", fill: C.sub });
  var pg = S("g", { opacity: 0 }, g);
  TX(pg, 420, 140, "prototypes P", { "font-size": "16px", fill: C.teal, "text-anchor": "middle" });
  for (var r2 = 0; r2 < 8; r2++) for (var q2 = 0; q2 < 8; q2++) {
    var v2 = ((r2 * 3 + q2 * 5) % 9) / 9;
    S("rect", { x: 356 + q2 * 17, y: 160 + r2 * 11, width: 15, height: 9, fill: C.teal, opacity: 0.2 + v2 * 0.7 }, pg);
  }
  TX(g, 545, 215, "=", { "font-size": "34px", "font-weight": "800", fill: C.sub });
  var mg = S("g", { opacity: 0 }, g);
  S("rect", { x: 600, y: 160, width: 130, height: 170, rx: 6, fill: "#131a22", stroke: C.line }, mg);
  S("ellipse", { cx: 665, cy: 240, rx: 34, ry: 58, fill: C.teal, opacity: 0.55 }, mg);
  S("rect", { x: 760, y: 160, width: 130, height: 170, rx: 6, fill: "#131a22", stroke: C.line }, mg);
  S("circle", { cx: 825, cy: 210, r: 22, fill: C.red, opacity: 0.6 }, mg);
  S("rect", { x: 795, y: 238, width: 60, height: 66, rx: 14, fill: C.red, opacity: 0.6 }, mg);
  TX(mg, 760, 358, "instance masks M", { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
  var eq = S("g", { opacity: 0 }, g);
  S("rect", { x: 180, y: 402, width: 600, height: 52, rx: 8, fill: "#131a22", stroke: C.line }, eq);
  TX(eq, 480, 435, "M = sigmoid(C x P^T)  -  one batched matmul for the whole image", { "font-size": "16px", fill: C.ink, "text-anchor": "middle" });
  return { update: function (t) {
    cg.setAttribute("opacity", ramp(t, 0.04, 3.4));
    pg.setAttribute("opacity", ramp(t, 0.14, 3.4));
    mg.setAttribute("opacity", ramp(t, 0.28, 3.2));
    eq.setAttribute("opacity", ramp(t, 0.44, 3.2));
  } };
});

step("Fast NMS replaces the sequential loop with batched IoU math: ~12 ms saved for 0.1 mAP.", "method - Fast NMS", function (g) {
  TX(g, 40, 54, "Fast NMS kills the loop", { "font-size": "33px", "font-weight": "800", fill: C.ink });
  var n = 6, cs = 40, x0 = 120, y0 = 145;
  var iou = [
    [0, 0.62, 0.10, 0.31, 0.05, 0.18],
    [0, 0, 0.44, 0.09, 0.71, 0.12],
    [0, 0, 0, 0.23, 0.36, 0.07],
    [0, 0, 0, 0, 0.15, 0.52],
    [0, 0, 0, 0, 0, 0.28],
    [0, 0, 0, 0, 0, 0]
  ];
  var mx = [0.62, 0.71, 0.36, 0.52, 0.28, 0];
  var cells = [];
  for (var r = 0; r < n; r++) for (var q = 0; q < n; q++) {
    var lo = q <= r;
    var v = iou[r][q];
    var cell = S("rect", { x: x0 + q * cs, y: y0 + r * cs, width: cs - 3, height: cs - 3, fill: lo ? C.line : C.teal, opacity: lo ? 0.5 : 0.2 + v * 0.8, stroke: "none" }, g);
    if (!lo && Math.abs(v - mx[r]) < 1e-9) cell.setAttribute("stroke", C.red), cell.setAttribute("stroke-width", 2.5);
    cells.push({ el: cell, r: r, q: q, lo: lo });
  }
  TX(g, x0 + n * cs / 2, y0 - 16, "one n x n IoU matrix per class", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  var steps4 = S("g", { opacity: 0 }, g);
  var s4 = [
    "1.  batched IoU tensor X (c x n x n)",
    "2.  zero lower triangle + diagonal",
    "3.  K_kj = max over higher-scoring boxes",
    "4.  keep box j if K_kj < t for all classes"
  ];
  for (var s = 0; s < 4; s++) TX(steps4, 440, 165 + s * 44, s4[s], { "font-size": "16px", fill: s === 3 ? C.red : C.sub });
  var verdict = S("g", { opacity: 0 }, g);
  TX(verdict, 120, 400, "no Python loop: pure tensor ops", { "font-size": "18px", "font-weight": "700", fill: C.ink });
  var chip = S("g", { opacity: 0 }, g);
  S("rect", { x: 110, y: 418, width: 740, height: 50, rx: 8, fill: "#131a22", stroke: C.line }, chip);
  TX(chip, 480, 450, "41.6 ms  ->  29.8 ms (saves 11.8 ms)  -  costs 0.1 mAP", { "font-size": "16px", fill: C.teal, "text-anchor": "middle" });
  return { update: function (t) {
    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      c.el.setAttribute("opacity", (c.lo ? 0.5 : 0.2 + iou[c.r][c.q] * 0.8) * ramp(t, 0.03 + (c.r + c.q) * 0.035, 4));
    }
    steps4.setAttribute("opacity", ramp(t, 0.34, 3.2));
    verdict.setAttribute("opacity", ramp(t, 0.42, 3.2));
    chip.setAttribute("opacity", ramp(t, 0.5, 3.2));
  } };
});

step("YOLACT-550: 33.5 FPS at 29.8 AP - 3.9x faster than Mask R-CNN with a 2.5-point AP gap.", "result - COCO val2017 (Table 1)", function (g) {
  TX(g, 40, 54, "3.9x faster, still segmenting", { "font-size": "33px", "font-weight": "800", fill: C.ink });
  var chip = S("g", { opacity: 0 }, g);
  S("rect", { x: 250, y: 66, width: 460, height: 46, rx: 8, fill: "#131a22", stroke: C.teal }, chip);
  TX(chip, 480, 96, "29.8 ms vs 116.3 ms per frame - 3.9x faster", { "font-size": "17px", "font-weight": "700", fill: C.teal, "text-anchor": "middle" });
  var baseY = 400, maxH = 220;
  var data = [
    { x: 250, name: "Mask R-CNN", fps: 8.6, ap: "35.7 AP", col: C.red },
    { x: 560, name: "YOLACT-550", fps: 33.5, ap: "29.8 AP", col: C.teal }
  ];
  var bars = [], labs = [];
  for (var i = 0; i < data.length; i++) {
    var d = data[i];
    var h = d.fps / 33.5 * maxH;
    var bar = S("rect", { x: d.x, y: baseY, width: 130, height: 0, fill: d.col, opacity: 0.85 }, g);
    bars.push({ el: bar, h: h, x: d.x });
    var lab = S("g", { opacity: 0 }, g);
    TX(lab, d.x + 65, baseY - h - 34, d.fps + " fps", { "font-size": "21px", "font-weight": "800", fill: C.ink, "text-anchor": "middle" });
    TX(lab, d.x + 65, baseY + 30, d.name, { "font-size": "16px", "font-weight": "700", fill: C.ink, "text-anchor": "middle" });
    TX(lab, d.x + 65, baseY + 54, d.ap, { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
    labs.push(lab);
  }
  S("line", { x1: 180, y1: baseY, x2: 780, y2: baseY, stroke: C.line, "stroke-width": 2 }, g);
  return { update: function (t) {
    chip.setAttribute("opacity", ramp(t, 0.02, 3.6));
    for (var i = 0; i < bars.length; i++) {
      var p = ease(clamp((t - 0.08 - i * 0.12) * 1.8, 0, 1));
      bars[i].el.setAttribute("height", bars[i].h * p);
      bars[i].el.setAttribute("y", baseY - bars[i].h * p);
      labs[i].setAttribute("opacity", ramp(t, 0.3 + i * 0.12, 3.2));
    }
  } };
});

function mount(el) {
  if (el._pwaDestroy) el._pwaDestroy();
  el.innerHTML = "";
  var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, el);
  S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  var defs = S("defs", {}, svg);
  [["tfArrow", C.teal], ["tfArrowO", C.orange]].forEach(function (m) {
    var mk = S("marker", { id: m[0], viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: m[1] }, mk);
  });
  S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
  var footerTx = TX(svg, 40, 522, "", { "font-size": "16px", fill: C.dim });
  var scenes = STEPS.map(function (s) { var g = S("g", { display: "none" }, svg); return { g: g, api: s.build(g) }; });
  var idx = 0, t = 0, playing = true, last = 0, raf = 0, holdT = 0;
  var m = /[?&]step=(\d+)/.exec(location.search);
  if (m) { idx = clamp(parseInt(m[1], 10) - 1, 0, scenes.length - 1); t = 1; playing = false; }
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
  var ctl = document.createElement("div");
  ctl.style.cssText = "display:flex;align-items:center;gap:10px;margin-top:10px;font:14px system-ui;color:#9aa8b6";
  function btn(txt, fn) { var b = document.createElement("button"); b.textContent = txt; b.style.cssText = "background:#1b2430;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:4px 14px;cursor:pointer"; b.onclick = fn; ctl.appendChild(b); return b; }
  btn("Prev", function () { t = 0; holdT = 0; show(idx - 1); });
  var playBtn = btn("Play", function () { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
  btn("Next", function () { t = 0; holdT = 0; show(idx + 1); });
  var capTx = document.createElement("span"); capTx.style.cssText = "margin-left:8px;flex:1";
  var indTx = document.createElement("span"); indTx.style.cssText = "color:#66737f";
  ctl.appendChild(capTx); ctl.appendChild(indTx);
  function show(i) {
    idx = clamp(i, 0, scenes.length - 1);
    scenes.forEach(function (sc, j) { sc.g.setAttribute("display", j === idx ? "inline" : "none"); });
    footerTx.textContent = STEPS[idx].footer;
    capTx.textContent = STEPS[idx].caption;
    indTx.textContent = "Scene " + (idx + 1) + " / " + scenes.length;
    scenes[idx].api.update(t);
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    var dt = last ? Math.min(ts - last, 100) : 16;
    last = ts;
    if (playing) {
      if (t < 1) t = Math.min(1, t + dt / DUR);
      else { holdT += dt; if (holdT > HOLD) { holdT = 0; t = 0; show(idx + 1 > scenes.length - 1 ? 0 : idx + 1); } }
      scenes[idx].api.update(t);
    }
  }
  show(idx);
  el.appendChild(ctl);
  raf = requestAnimationFrame(frame);
  el._pwaDestroy = function () { cancelAnimationFrame(raf); };
}
window.PaperAnim = { mount: mount };
})();