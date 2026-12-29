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
/* rot6d-cvpr2019 scenes */

step("The angle code tears the circle of rotations at the identity.",
  "Rotations within a couple degrees of identity get codes 0.01 and 6.26 — a jump for a smooth input.",
  function (g) {
    TX(g, 40, 54, "A 2D example: the tear at the identity", { "font-size": "33px", "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "SO(2) is one connected circle, but the angle code [0, 2pi) splits it", { "font-size": "17px", fill: C.sub });
    var cg = S("g", { opacity: 0 }, g);
    var cx = 230, cy = 300, R = 130;
    S("circle", { cx: cx, cy: cy, r: R, fill: "none", stroke: C.line, "stroke-width": 2 }, cg);
    S("circle", { cx: cx + R, cy: cy, r: 5, fill: C.sub }, cg);
    TX(cg, cx + R + 13, cy + 5, "identity", { "font-size": "14px", fill: C.dim });
    var a1 = 6 * Math.PI / 180;
    var px = cx + R * Math.cos(a1), py = R * Math.sin(a1);
    S("circle", { cx: px, cy: cy - py, r: 6, fill: C.teal }, cg);
    S("circle", { cx: px, cy: cy + py, r: 6, fill: C.teal }, cg);
    TX(cg, px + 14, cy - py - 8, "θ = 0.01", { "font-size": "15px", fill: C.teal });
    TX(cg, px + 14, cy + py + 20, "θ = 2π − 0.01", { "font-size": "15px", fill: C.teal });
    var ax = 700;
    S("line", { x1: ax, y1: 150, x2: ax, y2: 450, stroke: C.line, "stroke-width": 2 }, cg);
    TX(cg, ax + 14, 156, "code 0", { "font-size": "15px", fill: C.dim });
    TX(cg, ax + 14, 452, "code 2π", { "font-size": "15px", fill: C.dim });
    S("circle", { cx: ax, cy: 158, r: 7, fill: C.red }, cg);
    S("circle", { cx: ax, cy: 442, r: 7, fill: C.red }, cg);
    TX(cg, ax - 14, 164, "0.01", { "font-size": "16px", fill: C.red, "text-anchor": "end" });
    TX(cg, ax - 14, 448, "6.26", { "font-size": "16px", fill: C.red, "text-anchor": "end" });
    var arr = mkArrow(cg, ax, 176, ax, 424, C.red);
    arr.setAttribute("opacity", 0);
    var gap = TX(cg, ax + 16, 300, "codes 6.26 apart", { "font-size": "17px", fill: C.red });
    gap.setAttribute("opacity", 0);
    var gr = TX(cg, 60, 478, "Code by the first column [cos θ, sin θ] instead: distance 0.02 — continuous ✓", { "font-size": "18px", fill: C.teal });
    gr.setAttribute("opacity", 0);
    return {
      update: function (t) {
        cg.setAttribute("opacity", ramp(t, 0.04, 3));
        arr.setAttribute("opacity", ramp(t, 0.38, 3.4));
        gap.setAttribute("opacity", ramp(t, 0.42, 3.4));
        gr.setAttribute("opacity", ramp(t, 0.6, 3.4));
      }
    };
  });

step("A representation reconstructs every rotation; continuity means the encoder is continuous.",
  "The proof: SO(3) ≅ RP^3 embeds in R^5 but not below — quaternions in 4D must tear.",
  function (g) {
    TX(g, 40, 54, "What is a representation?", { "font-size": "33px", "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "A pair of maps around the network — and a topological price tag", { "font-size": "17px", fill: C.sub });
    var cg = S("g", { opacity: 0 }, g);
    function box(x, y, w, l1, l2, col) {
      S("rect", { x: x, y: y, width: w, height: 70, rx: 10, fill: "none", stroke: col, "stroke-width": 2 }, cg);
      TX(cg, x + w / 2, y + 30, l1, { "font-size": "17px", fill: C.ink, "text-anchor": "middle" });
      TX(cg, x + w / 2, y + 54, l2, { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
    }
    box(50, 140, 230, "Rotation M", "in SO(3)", C.sub);
    box(365, 140, 230, "Encoder g", "code in R^d", C.teal);
    box(680, 140, 230, "Decoder f", "back to rotation", C.violet);
    var a1 = mkArrow(cg, 284, 175, 361, 175, C.sub);
    var a2 = mkArrow(cg, 599, 175, 676, 175, C.sub);
    a1.setAttribute("opacity", 0); a2.setAttribute("opacity", 0);
    var f1 = TX(cg, 50, 268, "representation:   f(g(x)) = x   for every rotation x", { "font-size": "21px", fill: C.ink });
    var f2 = TX(cg, 50, 302, "continuous   —   the encoder g itself is continuous", { "font-size": "21px", fill: C.teal });
    f1.setAttribute("opacity", 0); f2.setAttribute("opacity", 0);
    var p1 = TX(cg, 50, 366, "Theorem:  SO(3) is homeomorphic to RP^3,", { "font-size": "19px", fill: C.ink });
    var p2 = TX(cg, 50, 396, "which embeds in R^5 but not in R^d for d < 5.", { "font-size": "19px", fill: C.ink });
    var p3 = TX(cg, 50, 436, "So a continuous representation needs d ≥ 5 — quaternions (4D) cannot.", { "font-size": "19px", fill: C.red });
    p1.setAttribute("opacity", 0); p2.setAttribute("opacity", 0); p3.setAttribute("opacity", 0);
    var big = TX(cg, 660, 400, "min d = 5", { "font-size": "36px", "font-weight": 800, fill: C.teal });
    big.setAttribute("opacity", 0);
    return {
      update: function (t) {
        cg.setAttribute("opacity", ramp(t, 0.04, 3));
        a1.setAttribute("opacity", ramp(t, 0.16, 3.4));
        a2.setAttribute("opacity", ramp(t, 0.2, 3.4));
        f1.setAttribute("opacity", ramp(t, 0.24, 3.4));
        f2.setAttribute("opacity", ramp(t, 0.3, 3.4));
        p1.setAttribute("opacity", ramp(t, 0.36, 3.4));
        p2.setAttribute("opacity", ramp(t, 0.4, 3.4));
        p3.setAttribute("opacity", ramp(t, 0.44, 3.4));
        big.setAttribute("opacity", ramp(t, 0.48, 3.4));
      }
    };
  });

step("The 6D encoder drops the third column: two orthonormal vectors, six numbers.",
  "g_GS keeps the first two columns of the rotation matrix; the third is their cross product.",
  function (g) {
    TX(g, 40, 54, "Encode: keep the first two columns", { "font-size": "33px", "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "The encoder g_GS is just dropping a column of the rotation matrix", { "font-size": "17px", fill: C.sub });
    var cg = S("g", { opacity: 0 }, g);
    var x0 = 120, y0 = 150, cw = 62;
    S("rect", { x: x0 - 10, y: y0 - 10, width: 3 * cw + 20, height: 3 * cw + 20, rx: 8, fill: "none", stroke: C.line, "stroke-width": 2 }, cg);
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 3; c++) {
        S("rect", { x: x0 + c * cw, y: y0 + r * cw, width: cw, height: cw, fill: "none", stroke: C.line, "stroke-width": 1 }, cg);
      }
    }
    TX(cg, x0 + cw / 2, y0 + 3 * cw + 34, "a1", { "font-size": "18px", fill: C.teal, "text-anchor": "middle" });
    TX(cg, x0 + cw * 1.5, y0 + 3 * cw + 34, "a2", { "font-size": "18px", fill: C.violet, "text-anchor": "middle" });
    TX(cg, x0 + cw * 2.5, y0 + 3 * cw + 34, "a1 × a2", { "font-size": "18px", fill: C.dim, "text-anchor": "middle" });
    var cg3 = S("g", { opacity: 0 }, cg);
    S("rect", { x: x0 + 2 * cw, y: y0, width: cw, height: 3 * cw, fill: C.red, opacity: 0.12 }, cg3);
    var s1 = S("line", { x1: x0 + 2 * cw + 8, y1: y0 + 8, x2: x0 + 3 * cw - 8, y2: y0 + 3 * cw - 8, stroke: C.red, "stroke-width": 3 }, cg3);
    var s2 = S("line", { x1: x0 + 3 * cw - 8, y1: y0 + 8, x2: x0 + 2 * cw + 8, y2: y0 + 3 * cw - 8, stroke: C.red, "stroke-width": 3 }, cg3);
    TX(cg3, x0 + 2.5 * cw, y0 - 22, "drop", { "font-size": "17px", fill: C.red, "text-anchor": "middle" });
    var note = TX(cg, x0 - 10, y0 + 3 * cw + 76, "M = [ a1  a2  a1 × a2 ] — the last column is redundant", { "font-size": "16px", fill: C.dim });
    var ar1 = mkArrow(cg, 350, 220, 480, 190, C.teal);
    var ar2 = mkArrow(cg, 350, 270, 480, 300, C.violet);
    ar1.setAttribute("opacity", 0); ar2.setAttribute("opacity", 0);
    function chip(y, l1, l2, col) {
      S("rect", { x: 490, y: y, width: 330, height: 66, rx: 10, fill: "none", stroke: col, "stroke-width": 2 }, cg);
      TX(cg, 510, y + 28, l1, { "font-size": "17px", fill: col });
      TX(cg, 510, y + 52, l2, { "font-size": "15px", fill: C.sub });
    }
    chip(160, "a1 — first column of M", "3 numbers", C.teal);
    chip(270, "a2 — second column of M", "3 numbers", C.violet);
    var tot = TX(cg, 490, 390, "6 numbers total — the 6D code", { "font-size": "20px", fill: C.ink });
    tot.setAttribute("opacity", 0);
    return {
      update: function (t) {
        cg.setAttribute("opacity", ramp(t, 0.04, 3));
        cg3.setAttribute("opacity", ramp(t, 0.3, 3.4));
        ar1.setAttribute("opacity", ramp(t, 0.36, 3.4));
        ar2.setAttribute("opacity", ramp(t, 0.4, 3.4));
        tot.setAttribute("opacity", ramp(t, 0.46, 3.4));
      }
    };
  });

step("The decoder is Gram-Schmidt: normalize, orthogonalize, then a cross product.",
  "Every step is continuous, so the network needs no orthogonalization layer or postprocess.",
  function (g) {
    TX(g, 40, 54, "Decode: Gram-Schmidt + cross product", { "font-size": "33px", "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "Two vectors in, one valid rotation out — continuous everywhere", { "font-size": "17px", fill: C.sub });
    var cg = S("g", { opacity: 0 }, g);
    var ox = 230, oy = 380;
    function vec(x1, y1, x2, y2, col, dash) {
      var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 3 };
      if (dash) at["stroke-dasharray"] = "6 6";
      return S("line", at, cg);
    }
    vec(ox, oy, 360, 336, C.orange);
    TX(cg, 368, 334, "a1", { "font-size": "16px", fill: C.orange });
    vec(ox, oy, 348, 341, C.teal, true);
    TX(cg, 300, 386, "b1 = N(a1)", { "font-size": "16px", fill: C.teal });
    vec(ox, oy, 300, 248, C.orange);
    TX(cg, 306, 244, "a2", { "font-size": "16px", fill: C.orange });
    vec(300, 248, 330, 346, C.dim, true);
    TX(cg, 336, 300, "project", { "font-size": "14px", fill: C.dim });
    vec(ox, oy, 190, 282, C.violet);
    TX(cg, 150, 278, "b2", { "font-size": "16px", fill: C.violet });
    var b3 = S("g", { opacity: 0 }, cg);
    S("circle", { cx: 420, cy: 300, r: 10, fill: "none", stroke: C.blue, "stroke-width": 2 }, b3);
    S("circle", { cx: 420, cy: 300, r: 3, fill: C.blue }, b3);
    TX(b3, 438, 306, "b3 = b1 × b2  (out of page)", { "font-size": "16px", fill: C.blue });
    var fx = 540;
    var L1 = TX(cg, fx, 160, "b1 = N(a1)", { "font-size": "21px", fill: C.teal });
    var L2 = TX(cg, fx, 200, "b2 = N(a2 − (b1 · a2) b1)", { "font-size": "21px", fill: C.violet });
    var L3 = TX(cg, fx, 240, "b3 = b1 × b2", { "font-size": "21px", fill: C.blue });
    var L4 = TX(cg, fx, 280, "R = [ b1  b2  b3 ]   orthogonal ✓", { "font-size": "21px", fill: C.ink });
    L1.setAttribute("opacity", 0); L2.setAttribute("opacity", 0);
    L3.setAttribute("opacity", 0); L4.setAttribute("opacity", 0);
    var gx = 700, gy = 330, cs = 34;
    S("rect", { x: gx, y: gy, width: 3 * cs, height: 3 * cs, fill: "none", stroke: C.line, "stroke-width": 2 }, cg);
    var cols = [C.teal, C.violet, C.blue];
    for (var c = 0; c < 3; c++) {
      for (var r = 0; r < 3; r++) {
        S("rect", { x: gx + c * cs + 3, y: gy + r * cs + 3, width: cs - 6, height: cs - 6, fill: cols[c], opacity: 0.55 }, cg);
      }
    }
    var gl = TX(cg, gx + 1.5 * cs, gy + 3 * cs + 30, "R = f_GS(a1, a2)", { "font-size": "16px", fill: C.sub, "text-anchor": "middle" });
    gl.setAttribute("opacity", 0);
    return {
      update: function (t) {
        cg.setAttribute("opacity", ramp(t, 0.04, 3));
        L1.setAttribute("opacity", ramp(t, 0.1, 3.6));
        L2.setAttribute("opacity", ramp(t, 0.2, 3.6));
        L3.setAttribute("opacity", ramp(t, 0.3, 3.6));
        L4.setAttribute("opacity", ramp(t, 0.4, 3.6));
        b3.setAttribute("opacity", ramp(t, 0.34, 3.4));
        gl.setAttribute("opacity", ramp(t, 0.46, 3.4));
      }
    };
  });

step("Three tasks, three datasets — the rotation code is the only variable.",
  "Same architectures and optimizers everywhere; only the output representation changes.",
  function (g) {
    TX(g, 40, 54, "Three experiments, one variable", { "font-size": "33px", "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "Sanity auto-encoder · point-cloud registration · human pose IK", { "font-size": "17px", fill: C.sub });
    var cg = S("g", { opacity: 0 }, g);
    function card(x, num, head, lines, col) {
      S("rect", { x: x, y: 140, width: 280, height: 250, rx: 12, fill: "none", stroke: col, "stroke-width": 2 }, cg);
      TX(cg, x + 20, 180, num + " · " + head, { "font-size": "21px", "font-weight": 700, fill: col });
      for (var i = 0; i < lines.length; i++) {
        TX(cg, x + 20, 224 + i * 34, lines[i], { "font-size": "16px", fill: C.sub });
      }
    }
    card(45, "1", "Sanity check", ["MLP auto-encoder", "4 layers × 128 units", "code → rotation → code", "loss: L2 on matrix entries"], C.teal);
    card(340, "2", "Point clouds", ["Siamese PointNet", "2,290 ShapeNet airplanes", "predict relative rotation", "400 held-out shapes"], C.violet);
    card(635, "3", "Human pose", ["CMU MoCap, 865 clips", "inverse kinematics", "loss on joint positions", "forward kinematics check"], C.blue);
    var note = TX(cg, 45, 448, "Evaluation: geodesic angle error between predicted and ground-truth rotations", { "font-size": "16px", fill: C.dim });
    note.setAttribute("opacity", 0);
    return {
      update: function (t) {
        cg.setAttribute("opacity", ramp(t, 0.04, 3));
        note.setAttribute("opacity", ramp(t, 0.4, 3.4));
      }
    };
  });

step("Mean error by representation: 6D wins on every task.",
  "Sanity at 500k and point cloud at 2600k in degrees; human IK at 1960k in centimeters.",
  function (g) {
    TX(g, 40, 54, "Headline result: 6D wins everywhere", { "font-size": "33px", "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "Mean error, lower is better — 6D vs the worst classical code per task", { "font-size": "17px", fill: C.sub });
    var cg = S("g", { opacity: 0 }, g);
    S("line", { x1: 80, y1: 430, x2: 900, y2: 430, stroke: C.line, "stroke-width": 2 }, cg);
    var base = 430, maxH = 200, bw = 52;
    var groups = [
      { x: 150, lab: "sanity · 500k", unit: "°", a: 0.49, av: 6.98, an: "Euler", max: 6.98 },
      { x: 430, lab: "point cloud · 2600k", unit: "°", a: 2.85, av: 14.13, an: "Euler", max: 14.13 },
      { x: 710, lab: "human IK · 1960k", unit: " cm", a: 1.9, av: 22.9, an: "Matrix", max: 22.9 }
    ];
    var bars = [];
    for (var i = 0; i < groups.length; i++) {
      var gr = groups[i];
      TX(cg, gr.x + bw + 6, 462, gr.lab, { "font-size": "16px", fill: C.sub, "text-anchor": "middle" });
      var h1 = Math.max(12, maxH * gr.a / gr.max);
      var h2 = maxH * gr.av / gr.max;
      var bA = S("rect", { x: gr.x, y: base, width: bw, height: 0, rx: 4, fill: C.teal }, cg);
      var bB = S("rect", { x: gr.x + bw + 12, y: base, width: bw, height: 0, rx: 4, fill: C.red }, cg);
      var tA = TX(cg, gr.x + bw / 2, base - h1 - 10, gr.a + gr.unit, { "font-size": "17px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var tB = TX(cg, gr.x + bw + 12 + bw / 2, base - h2 - 10, gr.av + gr.unit + " " + gr.an, { "font-size": "17px", "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      tA.setAttribute("opacity", 0); tB.setAttribute("opacity", 0);
      bars.push({ bA: bA, bB: bB, h1: h1, h2: h2, tA: tA, tB: tB, d: i * 0.08 });
    }
    var legend = S("g", { opacity: 0 }, cg);
    S("rect", { x: 700, y: 110, width: 16, height: 16, rx: 3, fill: C.teal }, legend);
    TX(legend, 722, 123, "6D", { "font-size": "16px", fill: C.ink });
    S("rect", { x: 770, y: 110, width: 16, height: 16, rx: 3, fill: C.red }, legend);
    TX(legend, 792, 123, "classical", { "font-size": "16px", fill: C.ink });
    return {
      update: function (t) {
        cg.setAttribute("opacity", ramp(t, 0.04, 3));
        legend.setAttribute("opacity", ramp(t, 0.2, 3.4));
        for (var i = 0; i < bars.length; i++) {
          var b = bars[i];
          var k = ramp(t, 0.12 + b.d, 3.2);
          b.bA.setAttribute("height", b.h1 * k);
          b.bA.setAttribute("y", base - b.h1 * k);
          b.bB.setAttribute("height", b.h2 * k);
          b.bB.setAttribute("y", base - b.h2 * k);
          b.tA.setAttribute("opacity", ramp(t, 0.3 + b.d, 3.4));
          b.tB.setAttribute("opacity", ramp(t, 0.34 + b.d, 3.4));
        }
      }
    };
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
