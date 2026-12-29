(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
function S(tag, attrs, parent) {
  var e = document.createElementNS(NS, tag);
  if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function TX(parent, x, y, str, opts) {
  opts = opts || {};
  var t = S("text", { x: x, y: y, "font-size": opts.fs || 16,
    "font-weight": opts.w || 400, fill: opts.fill || "#eef3f8",
    "text-anchor": opts.anchor || "start", "font-family": "system-ui, sans-serif" }, parent);
  t.textContent = str;
  return t;
}
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
  line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
  blue: "#5aa7f0", purple: "#c084fc", panel: "#141b23" };

var STEPS = [];
var root, svg, titleTx, subTx, footerTx, stepTx, playState = { playing: true, idx: 0 };
var DUR = 2600, HOLD = 500;

function fade(items, t) {
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    var p = clamp((t - it.at) / 0.18, 0, 1);
    for (var j = 0; j < it.els.length; j++) {
      var e = it.els[j];
      if (it.on) { it.on(e, p); }
      else { e.setAttribute("opacity", p); }
    }
  }
}
function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
function panel(g, x, y, w, h, label) {
  var r = S("rect", { x: x, y: y, width: w, height: h, rx: 10,
    fill: C.panel, stroke: C.line, "stroke-width": 1.5 }, g);
  if (label) TX(g, x + 12, y + 22, label, { fs: 13, w: 700, fill: C.sub });
  return r;
}
function box(g, x, y, w, h, stroke, dash) {
  var a = { x: x, y: y, width: w, height: h, rx: 4, fill: "none", stroke: stroke, "stroke-width": 2.5 };
  if (dash) a["stroke-dasharray"] = dash;
  return S("rect", a, g);
}
var defsRef = null;
function arrow(g, x1, y1, x2, y2, color) {
  var id = "arr" + Math.random().toString(36).slice(2, 7);
  var m = S("marker", { id: id, viewBox: "0 0 10 10", refX: 9, refY: 5,
    markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, defsRef);
  S("path", { d: "M0,0 L10,5 L0,10 z", fill: color }, m);
  return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color,
    "stroke-width": 2.5, "marker-end": "url(#" + id + ")" }, g);
}
function chip(g, x, y, w, str, color) {
  var grp = S("g", {}, g);
  S("rect", { x: x, y: y, width: w, height: 30, rx: 15, fill: color, opacity: 0.16,
    stroke: color, "stroke-width": 1.5 }, grp);
  TX(grp, x + w / 2, y + 20, str, { fs: 14, w: 700, fill: color, anchor: "middle" });
  return grp;
}

// ---- Scene 1: why plain 3x3 - kernel throughput ----
step("Scene 1 — GPUs love plain 3×3", "Table 1: one conv layer, 2048 channels, 56×56, stride 1, GTX 1080Ti. The 3×3 kernel is ~4x faster than 5×5 or 7×7 and ~4x the throughput of 1×1, which is memory-bound.", function (g, t) {
  var rows = [
    { k: "1×1", tf: 9.96, cc: C.blue },
    { k: "3×3", tf: 38.10, cc: C.teal },
    { k: "5×5", tf: 10.57, cc: C.dim },
    { k: "7×7", tf: 9.38, cc: C.dim }
  ];
  var base = 402, maxH = 252, bw = 96;
  var groups = rows.map(function (r, i) {
    var gg = S("g", {}, g);
    var x = 150 + i * 180;
    var h = maxH * r.tf / 38.10;
    var bar = S("rect", { x: x, y: base, width: bw, height: 0, rx: 6, fill: r.cc, opacity: 0.85 }, gg);
    var vt = TX(gg, x + bw / 2, base - 12, r.tf.toFixed(2), { fs: 19, w: 800, fill: r.cc, anchor: "middle" });
    TX(gg, x + bw / 2, base + 26, r.k, { fs: 17, w: 700, fill: C.ink, anchor: "middle" });
    TX(gg, x + bw / 2, base + 46, "TFLOPS", { fs: 11, fill: C.dim, anchor: "middle" });
    return { gg: gg, bar: bar, vt: vt, h: h, at: 0.05 + i * 0.13 };
  });
  S("line", { x1: 110, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
  var note = TX(g, 40, 128, "Same FLOPs budget? No - same layer spec. Wide 3×3 convs are the most parallel, least memory-bound op on the GPU.", { fs: 15, fill: C.sub });
  fade(groups.map(function (o) { return { at: o.at, els: [o.vt] }; }), t);
  fade([{ at: 0.0, els: [note] }], t);
  for (var i = 0; i < groups.length; i++) {
    var o = groups[i];
    var p = ease(clamp((t - o.at) / 0.22, 0, 1));
    o.bar.setAttribute("height", o.h * p);
    o.bar.setAttribute("y", base - o.h * p);
  }
});

// ---- Scene 2: train multi-branch, infer plain ----
step("Scene 2 — Train multi-branch, infer plain", "ResNet keeps its skip branch forever, paying memory and latency at inference. RepVGG trains the extra branches, then folds them into one conv - the shipped graph is plain, with peak activation memory like Fig 3.", function (g, t) {
  var pL = panel(g, 40, 108, 400, 300, "ResNet block: train = infer");
  var pR = panel(g, 480, 108, 440, 300, "RepVGG: train ≠ infer");
  // left: resnet block
  var gl = S("g", {}, g);
  box(gl, 70, 240, 70, 34, C.dim); TX(gl, 105, 262, "input", { fs: 13, fill: C.sub, anchor: "middle" });
  box(gl, 190, 240, 90, 34, C.blue); TX(gl, 235, 262, "conv+BN", { fs: 13, fill: C.blue, anchor: "middle" });
  box(gl, 320, 240, 90, 34, C.blue); TX(gl, 365, 262, "conv+BN", { fs: 13, fill: C.blue, anchor: "middle" });
  arrow(gl, 140, 257, 186, 257, C.sub);
  arrow(gl, 280, 257, 316, 257, C.sub);
  arrow(gl, 105, 240, 105, 190, C.orange);
  arrow(gl, 105, 190, 365, 190, C.orange);
  arrow(gl, 365, 190, 365, 236, C.orange);
  TX(gl, 235, 180, "identity shortcut (kept forever)", { fs: 12, fill: C.orange, anchor: "middle" });
  TX(gl, 70, 320, "Skip branch costs memory + latency", { fs: 13, fill: C.sub });
  TX(gl, 70, 342, "at every inference pass.", { fs: 13, fill: C.sub });
  // right: repvgg train -> fold -> infer
  var gr = S("g", {}, g);
  var tb = S("g", {}, gr);
  box(tb, 510, 150, 120, 110, C.purple, "5 4");
  TX(tb, 570, 172, "3 branches", { fs: 13, w: 700, fill: C.purple, anchor: "middle" });
  TX(tb, 570, 194, "3×3 + BN", { fs: 12, fill: C.sub, anchor: "middle" });
  TX(tb, 570, 212, "1×1 + BN", { fs: 12, fill: C.sub, anchor: "middle" });
  TX(tb, 570, 230, "id + BN", { fs: 12, fill: C.sub, anchor: "middle" });
  TX(tb, 570, 250, "(training only)", { fs: 11, fill: C.dim, anchor: "middle" });
  var foldTx = TX(gr, 668, 200, "fold", { fs: 15, w: 800, fill: C.teal, anchor: "middle" });
  arrow(gr, 636, 205, 700, 205, C.teal);
  var pb = S("g", {}, gr);
  box(pb, 706, 178, 150, 56, C.teal);
  TX(pb, 781, 200, "one 3×3 conv", { fs: 14, w: 700, fill: C.teal, anchor: "middle" });
  TX(pb, 781, 220, "+ ReLU", { fs: 12, fill: C.sub, anchor: "middle" });
  TX(gr, 510, 300, "Inference graph is plain:", { fs: 13, fill: C.sub });
  TX(gr, 510, 322, "one path, low memory access cost,", { fs: 13, fill: C.sub });
  TX(gr, 510, 344, "same accuracy as multi-branch training.", { fs: 13, fill: C.sub });
  fade([
    { at: 0.0, els: [pL, gl] },
    { at: 0.25, els: [pR] },
    { at: 0.4, els: [tb] },
    { at: 0.55, els: [foldTx] },
    { at: 0.6, els: [pb] }
  ], t);
});
// ---- Scene 3: the three-branch block (Eq 1) ----
step("Scene 3 — The RepVGG block (Eq 1)", "Each training block sums three branches, each with its own BN, before ReLU. The BNs sit before the addition - moving BN after it or deleting it loses accuracy (Table 7).", function (g, t) {
  var midY = 250;
  var xin = S("g", {}, g);
  box(xin, 60, midY - 22, 80, 44, C.dim);
  TX(xin, 100, midY + 5, "M(1)", { fs: 15, w: 700, fill: C.ink, anchor: "middle" });
  var branches = [
    { y: midY - 100, lab: "M(1) · W(3)", bn: "BN(3)", cc: C.teal, at: 0.1 },
    { y: midY, lab: "M(1) · W(1)", bn: "BN(1)", cc: C.blue, at: 0.25 },
    { y: midY + 100, lab: "M(1)", bn: "BN(0)", cc: C.orange, at: 0.4 }
  ];
  var bgroups = branches.map(function (b) {
    var gg = S("g", {}, g);
    arrow(gg, 140, midY, 210, b.y, C.sub);
    arrow(gg, 140, midY, 210, midY, C.sub);
    var cv = box(gg, 210, b.y - 20, 130, 40, b.cc);
    TX(gg, 275, b.y + 5, b.lab, { fs: 14, fill: b.cc, anchor: "middle" });
    arrow(gg, 340, b.y, 396, b.y, C.sub);
    var bn = box(gg, 396, b.y - 20, 90, 40, C.purple);
    TX(gg, 441, b.y + 5, b.bn, { fs: 14, fill: C.purple, anchor: "middle" });
    arrow(gg, 486, b.y, 560, midY, C.sub);
    var tag = TX(gg, 275, b.y - 28, b.bn === "BN(0)" ? "identity path" : b.bn === "BN(1)" ? "1×1 path" : "3×3 path", { fs: 11, fill: C.dim, anchor: "middle" });
    return { gg: gg, at: b.at };
  });
  var sumg = S("g", {}, g);
  S("circle", { cx: 590, cy: midY, r: 24, fill: "none", stroke: C.ink, "stroke-width": 2.5 }, sumg);
  TX(sumg, 590, midY + 7, "+", { fs: 26, w: 800, fill: C.ink, anchor: "middle" });
  var relu = S("g", {}, g);
  arrow(relu, 614, midY, 668, midY, C.sub);
  box(relu, 668, midY - 22, 100, 44, C.teal);
  TX(relu, 718, midY + 6, "ReLU", { fs: 15, w: 700, fill: C.teal, anchor: "middle" });
  arrow(relu, 768, midY, 830, midY, C.sub);
  TX(relu, 850, midY + 5, "M(2)", { fs: 15, w: 700, fill: C.ink });
  var eq = TX(g, 60, 128, "M(2) = BN₃(M(1)·W(3)) + BN₁(M(1)·W(1)) + BN₀(M(1))", { fs: 17, w: 700, fill: C.sub });
  var note = TX(g, 60, 400, "Three branches trained jointly; at depth n this behaves like an average of 3ⁿ plain nets (next scene).", { fs: 14, fill: C.sub });
  fade(bgroups.map(function (o) { return { at: o.at, els: [o.gg] }; }).concat([
    { at: 0.55, els: [sumg, relu] },
    { at: 0.7, els: [eq] },
    { at: 0.8, els: [note] }
  ]), t);
});

// ---- Scene 4: fold BN, pad kernels, add ----
step("Scene 4 — Fold it all into one kernel", "Step 1: fold each BN into its conv (Eq 3) - conv+BN becomes one affine conv. Step 2: zero-pad the 1×1 kernel and place the identity at the 3×3 center. Step 3: add the three kernels and the three biases. The result is exactly equal on every input (Eq 4).", function (g, t) {
  var p1 = panel(g, 40, 108, 300, 180, "1 · Fold BN (Eq 3)");
  var g1 = S("g", {}, g);
  TX(g1, 60, 160, "W′ = (γ/σ) · W", { fs: 16, w: 700, fill: C.blue });
  TX(g1, 60, 186, "b′ = −(μγ/σ) + β", { fs: 16, w: 700, fill: C.blue });
  TX(g1, 60, 220, "bn(M·W) = M·W′ + b′", { fs: 15, fill: C.sub });
  TX(g1, 60, 244, "two ops → one affine conv", { fs: 13, fill: C.dim });
  var p2 = panel(g, 370, 108, 550, 180, "2 · Pad 3 kernels to 3×3");
  function kern(gg, x, y, filled, dash, color, lab) {
    var cell = 26;
    var cells = [];
    for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
      var on = filled.indexOf(i * 3 + j) >= 0;
      cells.push(S("rect", { x: x + j * cell, y: y + i * cell, width: cell, height: cell,
        fill: on ? color : "none", opacity: on ? 0.8 : 1,
        stroke: on ? color : (dash ? C.dim : C.line), "stroke-width": 1.2,
        "stroke-dasharray": dash && !on ? "3 3" : "" }, gg));
    }
    if (lab) TX(gg, x + 39, y + 96, lab, { fs: 12, fill: C.sub, anchor: "middle" });
    return cells;
  }
  var g2 = S("g", {}, g);
  var kg33 = S("g", {}, g2);
  kern(kg33, 400, 140, [0, 1, 2, 3, 4, 5, 6, 7, 8], "", C.teal, "3×3 (as is)");
  var kg11 = S("g", {}, g2);
  kern(kg11, 560, 140, [4], "1", C.blue, "1×1 → center");
  var kgid = S("g", {}, g2);
  kern(kgid, 720, 140, [4], "1", C.orange, "identity → center");
  var p3 = panel(g, 40, 310, 880, 116, "3 · Add kernels and biases (Eq 4)");
  var g3 = S("g", {}, g);
  TX(g3, 70, 366, "W_eq = W(3) + P(W(1)) + P(γ(0)/σ(0)·I)", { fs: 17, w: 700, fill: C.ink });
  TX(g3, 70, 394, "b_eq = b(3) + b(1) + b(0)      (P = zero-pad to center)", { fs: 15, fill: C.sub });
  var plus1 = TX(g2, 520, 190, "+", { fs: 24, w: 800, fill: C.sub, anchor: "middle" });
  var plus2 = TX(g2, 680, 190, "+", { fs: 24, w: 800, fill: C.sub, anchor: "middle" });
  var eq4 = TX(g3, 560, 366, "= one 3×3 conv, zero extra cost", { fs: 15, w: 700, fill: C.teal });
  fade([
    { at: 0.0, els: [p1, g1] },
    { at: 0.2, els: [p2] },
    { at: 0.3, els: [kg33, plus1] },
    { at: 0.42, els: [kg11, plus2] },
    { at: 0.54, els: [kgid] },
    { at: 0.66, els: [p3, g3] },
    { at: 0.8, els: [eq4] }
  ], t);
});
// ---- Scene 5: implicit ensemble + branch ablation ----
step("Scene 5 — Why branches help: an implicit ensemble", "An n-layer RepVGG can be read as an average of 3ⁿ plain nets - one per choice of branch at each layer. Ablation (Table 6): each branch contributes, and together they lift RepVGG-B0 from 72.39% to 75.14%.", function (g, t) {
  var pL = panel(g, 40, 108, 460, 300, "3ⁿ training paths, 1 inference path");
  var gl = S("g", {}, g);
  var xs = [90, 220, 350, 470];
  var colNodes = [];
  for (var c = 0; c < 4; c++) {
    var cnt = c === 0 ? 1 : 3;
    var col = [];
    for (var i = 0; i < cnt; i++) {
      var y = 240 + (i - (cnt - 1) / 2) * 74;
      col.push({ x: xs[c], y: y });
      S("circle", { cx: xs[c], cy: y, r: 13, fill: c === 3 ? C.teal : C.panel,
        stroke: c === 3 ? C.teal : C.dim, "stroke-width": 2 }, gl);
    }
    colNodes.push(col);
  }
  var lines = [];
  for (c = 0; c < 3; c++) {
    for (i = 0; i < colNodes[c].length; i++) {
      for (var j = 0; j < colNodes[c + 1].length; j++) {
        lines.push(S("line", { x1: colNodes[c][i].x + 13, y1: colNodes[c][i].y,
          x2: colNodes[c + 1][j].x - 13, y2: colNodes[c + 1][j].y,
          stroke: C.line, "stroke-width": 1.5 }, gl));
      }
    }
  }
  TX(gl, 90, 150, "layer 1", { fs: 12, fill: C.dim, anchor: "middle" });
  TX(gl, 220, 150, "layer 2", { fs: 12, fill: C.dim, anchor: "middle" });
  TX(gl, 350, 150, "layer 3", { fs: 12, fill: C.dim, anchor: "middle" });
  TX(gl, 470, 150, "out", { fs: 12, fill: C.dim, anchor: "middle" });
  TX(gl, 280, 380, "9 shown; n layers give 3ⁿ paths", { fs: 13, fill: C.sub, anchor: "middle" });
  var pR = panel(g, 540, 108, 380, 300, "Ablation on B0 (Table 6)");
  var ab = [
    { lab: "no branches", acc: 72.39, cc: C.dim },
    { lab: "+ 1×1 only", acc: 73.15, cc: C.blue },
    { lab: "+ id only", acc: 74.79, cc: C.orange },
    { lab: "+ both", acc: 75.14, cc: C.teal }
  ];
  var bars = ab.map(function (r, i) {
    var gg = S("g", {}, g);
    var y = 160 + i * 56;
    TX(gg, 560, y + 4, r.lab, { fs: 13, fill: r.cc });
    var w = 240 * (r.acc - 71) / 4.5;
    var bar = S("rect", { x: 560, y: y + 12, width: 0, height: 16, rx: 4, fill: r.cc, opacity: 0.85 }, gg);
    var vt = TX(gg, 560 + w + 10, y + 25, r.acc.toFixed(2), { fs: 14, w: 700, fill: r.cc });
    return { gg: gg, bar: bar, w: w, vt: vt, at: 0.35 + i * 0.12 };
  });
  fade([
    { at: 0.0, els: [pL] },
    { at: 0.1, els: [gl] },
    { at: 0.3, els: [pR] },
    { at: 0.85, els: bars.map(function (b) { return b.vt; }) }
  ], t);
  for (var bi = 0; bi < bars.length; bi++) {
    var b2 = bars[bi];
    var pb = ease(clamp((t - b2.at) / 0.18, 0, 1));
    b2.bar.setAttribute("width", b2.w * pb);
  }
});

// ---- Scene 6: accuracy-speed frontier ----
step("Scene 6 — Accuracy–speed frontier (Tables 4–5)", "ImageNet top-1 vs measured examples/s (1080Ti). RepVGG points sit above the ResNet curve at equal speed - and RepVGG-B3 is the first plain model above 80%.", function (g, t) {
  var x0 = 130, x1 = 880, y0 = 400, y1 = 140;
  var smin = 200, smax = 1450, amin = 71, amax = 81.5;
  function px(s) { return x0 + (s - smin) / (smax - smin) * (x1 - x0); }
  function py(a) { return y0 - (a - amin) / (amax - amin) * (y0 - y1); }
  S("line", { x1: x0, y1: y0, x2: x1, y2: y0, stroke: C.line, "stroke-width": 1.5 }, g);
  S("line", { x1: x0, y1: y0, x2: x0, y2: y1 - 20, stroke: C.line, "stroke-width": 1.5 }, g);
  TX(g, (x0 + x1) / 2, 438, "inference speed (examples/s, higher is right)", { fs: 13, fill: C.dim, anchor: "middle" });
  TX(g, 46, (y0 + y1) / 2, "top-1 (%)", { fs: 13, fill: C.dim, anchor: "middle", w: 700 });
  [300, 600, 900, 1200].forEach(function (s) { TX(g, px(s), y0 + 20, String(s), { fs: 12, fill: C.dim, anchor: "middle" }); });
  [72, 76, 80].forEach(function (a) { TX(g, x0 - 10, py(a) + 4, String(a), { fs: 12, fill: C.dim, anchor: "end" }); });
  var pts = [
    { n: "VGG-16", s: 415, a: 72.21, cc: C.dim, at: 0.15, dx: 10, dy: 4 },
    { n: "ResNet-50", s: 719, a: 76.31, cc: C.blue, at: 0.3, dx: 10, dy: -8 },
    { n: "ResNet-152", s: 297, a: 77.78, cc: C.blue, at: 0.45, dx: 10, dy: -8 },
    { n: "RepVGG-A2", s: 1322, a: 76.48, cc: C.teal, at: 0.6, dx: -10, dy: -10, anchor: "end" },
    { n: "RepVGG-B1g2", s: 792, a: 77.78, cc: C.teal, at: 0.7, dx: 12, dy: 12 },
    { n: "RepVGG-B3", s: 363, a: 80.52, cc: C.teal, at: 0.8, dx: 12, dy: -8 }
  ];
  var els = [];
  pts.forEach(function (p) {
    var gg = S("g", {}, g);
    S("circle", { cx: px(p.s), cy: py(p.a), r: 8, fill: p.cc, opacity: 0.9 }, gg);
    TX(gg, px(p.s) + p.dx, py(p.a) + p.dy, p.n + "  " + p.a.toFixed(2) + "% @ " + p.s, { fs: 13, w: 700, fill: p.cc, anchor: p.anchor || "start" });
    els.push({ at: p.at, els: [gg] });
  });
  var k1 = chip(g, 150, 118, 250, "A2 beats ResNet-50: +0.17% @ 83% faster", C.teal);
  var k2 = chip(g, 420, 118, 240, "B1g2 = ResNet-152 acc, 2.66× speed", C.teal);
  var k3 = chip(g, 680, 118, 230, "B3: first plain net > 80%", C.orange);
  els.push({ at: 0.88, els: [k1, k2, k3] });
  fade(els, t);
});

function mount(rootEl) {
  root = rootEl;
  root.innerHTML = "";
  var wrap = document.createElement("div");
  wrap.style.cssText = "position:relative;width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;";
  root.appendChild(wrap);
  svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS });
  svg.style.cssText = "display:block;";
  wrap.appendChild(svg);
  defsRef = S("defs", {}, svg);
  S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
  titleTx = TX(svg, 40, 54, "RepVGG: train 3 branches, ship 1", { fs: 33, w: 800 });
  subTx = TX(svg, 40, 84, "RepVGG: Making VGG-style ConvNets Great Again (CVPR 2021, arXiv 2101.03697)", { fs: 17, fill: C.sub });
  var sep = S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1.5 }, svg);
  footerTx = TX(svg, 40, 522, "", { fs: 15, fill: C.sub });
  var stage = S("g", {}, svg);

  var params = new URLSearchParams(location.search);
  var startStep = clamp(parseInt(params.get("step") || "1", 10) - 1, 0, STEPS.length - 1);
  playState.idx = startStep;
  playState.playing = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  var raf = null, t0 = 0;
  function draw(idx, t) {
    while (stage.lastChild) stage.removeChild(stage.lastChild);
    var st = STEPS[idx];
    st.build(stage, clamp(t, 0, 1));
    subTx.textContent = "Scene " + (idx + 1) + " / " + STEPS.length + " — " + st.caption;
    footerTx.textContent = st.footer;
  }
  function tick(ts) {
    if (!playState.playing) return;
    if (!t0) t0 = ts;
    var el = ts - t0;
    var total = DUR + HOLD;
    if (el >= total) {
      playState.idx = (playState.idx + 1) % STEPS.length;
      t0 = ts;
    }
    draw(playState.idx, Math.min(el / DUR, 1));
    raf = requestAnimationFrame(tick);
  }
  function start() {
    if (raf) cancelAnimationFrame(raf);
    t0 = 0;
    draw(playState.idx, playState.playing ? 0 : 1);
    if (playState.playing) raf = requestAnimationFrame(tick);
  }
  function btn(label, color, x, fn) {
    var g2 = S("g", { cursor: "pointer" }, svg);
    S("rect", { x: x, y: 452, width: 110, height: 32, rx: 8, fill: color, opacity: 0.18, stroke: color, "stroke-width": 1.5 }, g2);
    TX(g2, x + 55, 473, label, { fs: 15, w: 700, fill: color, anchor: "middle" });
    g2.onclick = fn;
    return g2;
  }
  btn("◀ Prev", "#3b82f6", 600, function () {
    playState.idx = (playState.idx + STEPS.length - 1) % STEPS.length; start();
  });
  btn("Pause", "#2dd4bf", 720, function () {
    playState.playing = !playState.playing;
    if (playState.playing) start(); else { if (raf) cancelAnimationFrame(raf); raf = null; draw(playState.idx, 1); }
  });
  btn("Next ▶", "#3b82f6", 840, function () {
    playState.idx = (playState.idx + 1) % STEPS.length; start();
  });
  start();
  root._pwaDestroy = function () {
    playState.playing = false;
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  };
}
window.PaperAnim = { mount: mount };
})();