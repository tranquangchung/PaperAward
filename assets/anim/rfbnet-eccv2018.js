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

step("The biological blueprint: cortex receptive fields grow with eccentricity, at map-specific rates.", "Figure 1: pRF size grows with eccentricity in every retinotopic map, at map-specific rates.", function (g) {
  TX(g, 40, 54, "The fMRI clue: pRF size tracks eccentricity", { "font-size": 27, "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Population receptive fields (pRFs) measured in human visual cortex — the pattern RFB copies.", { "font-size": 17, fill: C.sub });
  S("line", { x1: 100, y1: 420, x2: 900, y2: 420, stroke: C.line, "stroke-width": 1.5 }, g);
  S("line", { x1: 100, y1: 420, x2: 100, y2: 120, stroke: C.line, "stroke-width": 1.5 }, g);
  TX(g, 500, 452, "eccentricity (distance from fovea) →", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
  TX(g, 66, 270, "pRF size", { "font-size": 14, fill: C.dim, transform: "rotate(-90 66 270)", "text-anchor": "middle" });
  var maps = [
    { col: C.teal, slope: 30, name: "map A" },
    { col: C.orange, slope: 22, name: "map B" },
    { col: C.violet, slope: 14, name: "map C" }
  ];
  var pts = [], lines = [], legend = [];
  for (var k = 0; k < 3; k++) {
    var m = maps[k], row = [];
    for (var i = 0; i < 8; i++) {
      var px = 150 + i * 95, py = 400 - i * m.slope - (i % 2) * 5 + k * 6;
      row.push(S("circle", { cx: px, cy: py, r: 6 + i * (m.slope / 12), fill: m.col, opacity: 0 }, g));
    }
    pts.push(row);
    lines.push(S("line", { x1: 140, y1: 402, x2: 140 + 7 * 95 + 10, y2: 402 - 7 * m.slope, stroke: m.col, "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0 }, g));
    legend.push(TX(g, 132, 150 + k * 26, m.name, { "font-size": 15, fill: m.col, opacity: 0 }));
    S("circle", { cx: 118, cy: 145 + k * 26, r: 5, fill: m.col, opacity: 0 }, g);
  }
  var note = TX(g, 100, 490, "Bigger fields farther out, coarser sampling for far context — a built-in multi-scale code.", { "font-size": 15, fill: C.ink, opacity: 0 });
  return { update: function (t) {
    for (var k = 0; k < 3; k++) {
      for (var i = 0; i < 8; i++) pts[k][i].setAttribute("opacity", ramp(t, 0.05 + i * 0.03 + k * 0.02, 6));
      lines[k].setAttribute("opacity", 0.9 * ramp(t, 0.4 + k * 0.08, 4));
      legend[k].setAttribute("opacity", ramp(t, 0.45 + k * 0.08, 4));
    }
    note.setAttribute("opacity", ramp(t, 0.85, 4));
  } };
});

step("RFB stacks two ideas: multi-size branches like Inception, plus a dilation rate per branch like cortex.", "Figure 2: 1×1 / 3×3 / 5×5 branches with trailing dilated convs at rates 1 / 3 / 5 → concat → 1×1 fusion.", function (g) {
  TX(g, 40, 54, "RFB: kernel size matched to dilation rate", { "font-size": 27, "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Each branch simulates a pRF size; its trailing dilated conv sets the eccentricity.", { "font-size": 17, fill: C.sub });
  var rows = [];
  var kers = ["1×1", "3×3", "5×5"], rates = ["rate 1", "rate 3", "rate 5"];
  for (var i = 0; i < 3; i++) {
    var y = 150 + i * 100, row = [];
    row.push(S("rect", { x: 60, y: y, width: 100, height: 48, rx: 6, fill: "#1b2430", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
    row.push(TX(g, 110, y + 29, "1×1", { "font-size": 16, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    row.push(TX(g, 110, y + 45, "bottleneck", { "font-size": 10, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
    row.push(mkArrow(g, 164, y + 24, 196, y + 24));
    row.push(S("rect", { x: 200, y: y, width: 100, height: 48, rx: 6, fill: "#1b2430", stroke: C.blue, "stroke-width": 1.5, opacity: 0 }, g));
    row.push(TX(g, 250, y + 30, kers[i], { "font-size": 17, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
    row.push(mkArrow(g, 304, y + 24, 336, y + 24));
    row.push(S("rect", { x: 340, y: y, width: 128, height: 48, rx: 6, fill: "#1b2430", stroke: C.orange, "stroke-width": 1.5, opacity: 0 }, g));
    row.push(TX(g, 404, y + 22, "dilated conv", { "font-size": 13, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
    row.push(TX(g, 404, y + 40, rates[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    row.push(mkArrow(g, 472, y + 24, 520, y + 24));
    rows.push(row);
  }
  var cc = S("rect", { x: 524, y: 144, width: 14, height: 258, rx: 4, fill: C.teal, opacity: 0 }, g);
  var cct = TX(g, 531, 132, "concat", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var fa = mkArrow(g, 542, 270, 596, 270);
  var fuse = S("rect", { x: 600, y: 246, width: 92, height: 48, rx: 6, fill: "#14321f", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
  var ft = TX(g, 646, 276, "1×1 fuse", { "font-size": 15, fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var cx = 830, cy = 268;
  var petals = [];
  for (var p = 0; p < 8; p++) {
    var ang = p * Math.PI / 4;
    petals.push(S("circle", { cx: cx + Math.cos(ang) * 58, cy: cy + Math.sin(ang) * 58, r: 8 + (p % 4) * 4, fill: "none", stroke: C.violet, "stroke-width": 2, opacity: 0 }, g));
  }
  petals.push(S("circle", { cx: cx, cy: cy, r: 9, fill: C.violet, opacity: 0 }, g));
  var dlb = TX(g, cx, 360, "daisy-shaped RF", { "font-size": 14, fill: C.violet, "text-anchor": "middle", opacity: 0 });
  var dlb2 = TX(g, cx, 380, "like pRFs in V1", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    for (var i = 0; i < 3; i++) {
      var a = ramp(t, 0.05 + i * 0.1, 5);
      for (var j = 0; j < rows[i].length; j++) {
        var el = rows[i][j];
        if (el.getAttribute) el.setAttribute("opacity", a);
      }
    }
    var b = ramp(t, 0.45, 4);
    cc.setAttribute("opacity", b); cct.setAttribute("opacity", b);
    fa.setAttribute("opacity", b); fuse.setAttribute("opacity", b); ft.setAttribute("opacity", b);
    for (var p = 0; p < petals.length; p++) petals[p].setAttribute("opacity", ramp(t, 0.6 + p * 0.02, 5) * 0.9);
    dlb.setAttribute("opacity", ramp(t, 0.8, 4));
    dlb2.setAttribute("opacity", ramp(t, 0.85, 4));
  } };
});

step("RFB Net300 drops RFB into SSD's VGG16 backbone at the top layers only.", "SSD backbone unchanged; RFB-s at 38×38, RFB at 19×19, stride-2 RFBs at 10×10 and 5×5.", function (g) {
  TX(g, 40, 54, "RFB Net300: SSD backbone, cortical top layers", { "font-size": 27, "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Only the top of the feature pyramid is replaced — small maps keep small kernels.", { "font-size": 17, fill: C.sub });
  var names = ["VGG16", "conv4_3", "RFB-s", "conv7", "RFB", "RFB s2", "RFB s2", "heads"];
  var sizes = ["backbone", "38×38", "38×38", "19×19", "19×19", "10×10", "5×5", "detect"];
  var isRFB = [false, false, true, false, true, true, true, false];
  var bw = 92, gap = 16, x0 = 46, y = 210, bh = 56;
  var groups = [];
  for (var i = 0; i < 8; i++) {
    var x = x0 + i * (bw + gap), hot = isRFB[i];
    var grp = {};
    grp.rect = S("rect", { x: x, y: y, width: bw, height: bh, rx: 7, fill: hot ? "#14321f" : "#1b2430", stroke: hot ? C.teal : C.line, "stroke-width": hot ? 2 : 1.5, opacity: 0 }, g);
    grp.t1 = TX(g, x + bw / 2, y + 26, names[i], { "font-size": 14, fill: hot ? C.teal : C.ink, "text-anchor": "middle", opacity: 0 });
    grp.t2 = TX(g, x + bw / 2, y + 45, sizes[i], { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    if (i < 7) grp.arrow = mkArrow(g, x + bw + 2, y + bh / 2, x + bw + gap - 3, y + bh / 2, (hot || isRFB[i + 1]) ? C.teal : C.dim);
    groups.push(grp);
  }
  var n1 = TX(g, 480, 330, "fc6 / fc7 become convolutions; pool5 shrunk to 3×3; extra anchors on conv4_3.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
  var n2 = TX(g, 480, 358, "Last conv layers kept intact — maps there are too small for big kernels.", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
  var n3 = TX(g, 480, 386, "Net512-E adds an FPN-like fuse and a 7×7 branch → 34.4% COCO.", { "font-size": 15, fill: C.violet, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    for (var i = 0; i < 8; i++) {
      var a = ramp(t, 0.05 + i * 0.06, 5), grp = groups[i];
      grp.rect.setAttribute("opacity", a);
      grp.t1.setAttribute("opacity", a);
      grp.t2.setAttribute("opacity", a);
      if (grp.arrow) grp.arrow.setAttribute("opacity", ramp(t, 0.08 + i * 0.06, 5));
    }
    n1.setAttribute("opacity", ramp(t, 0.6, 4));
    n2.setAttribute("opacity", ramp(t, 0.7, 4));
    n3.setAttribute("opacity", ramp(t, 0.8, 4));
  } };
});

step("Every part of the RFB earns its accuracy: the ablation climbs one ingredient at a time.", "Table 2: SSD* 77.2 → 80.5 mAP on VOC07; Table 3: RFB 80.1 beats Inception-L, ASPP-S, Deformable.", function (g) {
  TX(g, 40, 54, "Ablation: every ingredient earns its points", { "font-size": 27, "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "VOC07 test mAP. Left: the ladder. Right: same-budget multi-scale blocks.", { "font-size": 17, fill: C.sub });
  S("line", { x1: 70, y1: 430, x2: 590, y2: 430, stroke: C.line, "stroke-width": 1.5 }, g);
  var ladder = [
    { v: 77.2, lab: "SSD*", col: C.dim },
    { v: 79.1, lab: "+RFB", col: C.blue },
    { v: 79.6, lab: "+cortex", col: C.blue },
    { v: 79.8, lab: "+priors", col: C.blue },
    { v: 80.1, lab: "dil-conv", col: C.orange },
    { v: 80.5, lab: "tuned", col: C.teal }
  ];
  var bars = [], vals = [];
  for (var i = 0; i < ladder.length; i++) {
    var bx = 84 + i * 84, h = (ladder[i].v - 75) * 27;
    bars.push(S("rect", { x: bx, y: 430, width: 56, height: 0, fill: ladder[i].col, rx: 3 }, g));
    vals.push(TX(g, bx + 28, 430 - h - 8, ladder[i].v.toFixed(1), { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
    TX(g, bx + 28, 450, ladder[i].lab, { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
  }
  var blocks = [
    { n: "Inception", v: 78.4, col: C.dim },
    { n: "Inception-L", v: 79.5, col: C.dim },
    { n: "ASPP-S", v: 79.7, col: C.dim },
    { n: "Deformable", v: 79.5, col: C.dim },
    { n: "RFB", v: 80.1, col: C.teal }
  ];
  TX(g, 640, 140, "VOC07 mAP · ~34M params", { "font-size": 14, fill: C.dim });
  var brows = [], bvals = [];
  for (var k = 0; k < 5; k++) {
    var y2 = 170 + k * 52, w = (blocks[k].v - 77) * 40;
    brows.push(S("rect", { x: 740, y: y2, width: 0, height: 22, rx: 4, fill: blocks[k].col }, g));
    bvals.push(TX(g, 740 + w + 10, y2 + 16, blocks[k].v.toFixed(1), { "font-size": 13, fill: C.ink, opacity: 0 }));
    TX(g, 640, y2 + 16, blocks[k].n, { "font-size": 14, fill: blocks[k].col === C.teal ? C.teal : C.sub });
  }
  return { update: function (t) {
    for (var i = 0; i < ladder.length; i++) {
      var a = ramp(t, 0.05 + i * 0.08, 5);
      var h = (ladder[i].v - 75) * 27;
      bars[i].setAttribute("y", 430 - h * a);
      bars[i].setAttribute("height", h * a);
      vals[i].setAttribute("opacity", a);
      vals[i].setAttribute("y", 430 - h * a - 8);
    }
    for (var k = 0; k < 5; k++) {
      var a2 = ramp(t, 0.55 + k * 0.07, 5);
      var w2 = (blocks[k].v - 77) * 46;
      brows[k].setAttribute("width", w2 * a2);
      bvals[k].setAttribute("opacity", a2);
    }
  } };
});

step("Speed–accuracy headline: RFB Net matches or beats far heavier detectors on both benchmarks.", "Tables 1 & 4: RFB Net512-E tops COCO at 34.4 mAP in 33 ms; RetinaNet500 ties accuracy at 90 ms.", function (g) {
  TX(g, 40, 54, "Headline: 80.5 mAP at 83 fps on VOC07", { "font-size": 27, "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Each row: model, mAP, measured speed. Teal = RFB Net.", { "font-size": 17, fill: C.sub });
  S("line", { x1: 500, y1: 118, x2: 500, y2: 430, stroke: C.line, "stroke-width": 1 }, g);
  var voc = [
    { n: "SSD300", v: 77.2, s: "120 fps", hot: false },
    { n: "SSD512", v: 79.8, s: "50 fps", hot: false },
    { n: "DSSD513", v: 81.5, s: "5.5 fps", hot: false },
    { n: "RFB Net300", v: 80.5, s: "83 fps", hot: true },
    { n: "RFB Net512", v: 82.2, s: "38 fps", hot: true }
  ];
  var coco = [
    { n: "SSD300", v: 25.1, s: "12 ms", hot: false },
    { n: "SSD512", v: 28.8, s: "28 ms", hot: false },
    { n: "RetinaNet500", v: 34.4, s: "90 ms", hot: false },
    { n: "RFB Net512", v: 33.8, s: "30 ms", hot: true },
    { n: "RFB Net512-E", v: 34.4, s: "33 ms", hot: true }
  ];
  TX(g, 60, 132, "VOC07 test · mAP", { "font-size": 15, fill: C.dim });
  TX(g, 560, 132, "COCO test-dev · mAP", { "font-size": 15, fill: C.dim });
  function panel(rows, x0, lo, sc, delay) {
    var bars = [], vals = [], labs = [];
    for (var i = 0; i < rows.length; i++) {
      var y = 152 + i * 52, r = rows[i];
      labs.push(TX(g, x0, y + 15, r.n, { "font-size": 13, fill: r.hot ? C.teal : C.sub, opacity: 0 }));
      bars.push(S("rect", { x: x0 + 130, y: y, width: 0, height: 20, rx: 4, fill: r.hot ? C.teal : "#3a4756" }, g));
      vals.push(TX(g, x0 + 130 + (r.v - lo) * sc + 8, y + 15, r.v.toFixed(1) + "  ·  " + r.s, { "font-size": 12, fill: r.hot ? C.teal : C.ink, opacity: 0 }));
    }
    return { set: function (t) {
      for (var i = 0; i < rows.length; i++) {
        var a = ramp(t, delay + i * 0.06, 5);
        labs[i].setAttribute("opacity", a);
        vals[i].setAttribute("opacity", a);
        bars[i].setAttribute("width", (rows[i].v - lo) * sc * a);
      }
    } };
  }
  var pv = panel(voc, 60, 75, 15, 0.05);
  var pc = panel(coco, 560, 23, 12, 0.4);
  var note = TX(g, 60, 460, "RFB Net300 keeps 66 fps on COCO while beating SSD512 by 5 mAP.", { "font-size": 14, fill: C.sub, opacity: 0 });
  return { update: function (t) {
    pv.set(t);
    pc.set(t);
    note.setAttribute("opacity", ramp(t, 0.85, 4));
  } };
});

function mount(el) {
  if (el._pwaDestroy) el._pwaDestroy();
  el.innerHTML = "";
  var svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 960 540");
  svg.setAttribute("width", "100%");
  svg.style.display = "block";
  el.appendChild(svg);
  S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  var defs = S("defs", {}, svg);
  function mkMarker(id, col) {
    var mk = S("marker", { id: id, viewBox: "0 0 10 10", refX: 9, refY: 5,
      markerWidth: 6.5, markerHeight: 6.5, orient: "auto-start-reverse" }, defs);
    S("path", { d: "M0,0 L10,5 L0,10 z", fill: col }, mk);
  }
  mkMarker("tfArrow", C.teal);
  mkMarker("tfArrowO", C.orange);
  S("line", { x1: 0, y1: 496, x2: 960, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
  var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
  var scenes = STEPS.map(function (st) {
    var sc = S("g", { display: "none" }, svg);
    var api = st.build(sc);
    return { g: sc, st: st, api: api };
  });
  var idx = 0, t = 1, playing = false, raf = 0, holdUntil = 0, lastTs = 0;
  var mStep = /[?&]step=(\d+)/.exec(location.search);
  if (mStep) idx = clamp(parseInt(mStep[1], 10) || 0, 0, STEPS.length - 1);
  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  if (mStep || reduce) { t = 1; playing = false; } else { t = 0; playing = true; }
  var ctrl = document.createElement("div");
  ctrl.style.cssText = "display:flex;align-items:center;gap:8px;margin-top:8px;font:14px system-ui,sans-serif;color:#9aa8b6;";
  el.appendChild(ctrl);
  function btn(label, fn) {
    var b = document.createElement("button");
    b.textContent = label;
    b.style.cssText = "background:#1b2430;color:#eef3f8;border:1px solid #27313d;border-radius:6px;padding:4px 12px;cursor:pointer;font:13px system-ui,sans-serif;";
    b.onclick = fn;
    ctrl.appendChild(b);
    return b;
  }
  var playTx = btn("Play", function () {
    playing = !playing;
    playTx.textContent = playing ? "Pause" : "Play";
    if (playing && t >= 1) { t = 0; scenes[idx].api.update(0); }
    lastTs = 0;
  });
  btn("Prev", function () { show((idx + STEPS.length - 1) % STEPS.length); });
  btn("Next", function () { show((idx + 1) % STEPS.length); });
  var capTx = document.createElement("span");
  capTx.style.cssText = "margin-left:8px;flex:1;";
  ctrl.appendChild(capTx);
  var indTx = document.createElement("span");
  indTx.style.cssText = "color:#66737f;";
  ctrl.appendChild(indTx);
  function show(i) {
    idx = i; t = 1;
    scenes.forEach(function (sc, k) { sc.g.setAttribute("display", k === i ? "" : "none"); });
    footerTx.textContent = scenes[i].st.footer;
    capTx.textContent = scenes[i].st.caption;
    indTx.textContent = "Scene " + (i + 1) + " / " + STEPS.length;
    scenes[i].api.update(1);
  }
  function frame(ts) {
    raf = requestAnimationFrame(frame);
    var dt = lastTs ? ts - lastTs : 0;
    lastTs = ts;
    if (!playing) return;
    if (t < 1) {
      t = clamp(t + dt / DUR, 0, 1);
      scenes[idx].api.update(t);
    } else if (ts >= holdUntil) {
      holdUntil = ts + HOLD;
      show((idx + 1) % STEPS.length);
      t = 0;
      scenes[idx].api.update(0);
    }
  }
  show(idx);
  if (playing) { t = 0; scenes[idx].api.update(0); }
  raf = requestAnimationFrame(frame);
  el._pwaDestroy = function () { cancelAnimationFrame(raf); };
}

window.PaperAnim = { mount: mount };
})();