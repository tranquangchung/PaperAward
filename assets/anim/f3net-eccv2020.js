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

step("JPEG compression destroys the RGB blending traces deep detectors rely on — same model, 12.4 points lost.",
  "Table 1: Xception falls from 99.26% (RAW) to 86.86% (low quality) — AUC 0.992 → 0.893.",
  function (g) {
    TX(g, 40, 54, "The problem: low quality erases RGB clues", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "GAN blends leave tiny color traces — compression and resizing wipe them out.", { "font-size": 17, fill: C.sub });
    S("rect", { x: 70, y: 130, width: 300, height: 260, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
    TX(g, 90, 158, "RGB face image", { "font-size": 14, fill: C.dim });
    S("circle", { cx: 220, cy: 250, r: 58, fill: "none", stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 4" }, g);
    var dots = [], leg;
    for (var i = 0; i < 10; i++) {
      var a = Math.PI * (0.15 + 0.7 * i / 9);
      dots.push(S("circle", { cx: Math.round((220 + 40 * Math.cos(a)) * 10) / 10, cy: Math.round((268 + 34 * Math.sin(a)) * 10) / 10, r: 3.4, fill: C.red, opacity: 0 }, g));
    }
    leg = TX(g, 90, 362, "blending traces (red)", { "font-size": 13, fill: C.red, opacity: 0 });
    var badge = S("g", { opacity: 0 }, g);
    S("rect", { x: 292, y: 142, width: 62, height: 26, rx: 5, fill: "#3a2410", stroke: C.orange, "stroke-width": 1.2 }, badge);
    TX(badge, 308, 160, "JPEG", { "font-size": 14, fill: C.orange, "font-weight": 700 });
    mkArrow(g, 385, 260, 460, 260, C.orange);
    TX(g, 422, 246, "compress", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
    var base = 430;
    function bar(x, v, col) {
      var h = (v - 60) * 5;
      var r = S("rect", { x: x, y: base, width: 80, height: 0, rx: 3, fill: col }, g);
      var vt = TX(g, x + 40, base - h - 10, v.toFixed(2) + "%", { "font-size": 20, "font-weight": 800, fill: col, "text-anchor": "middle", opacity: 0 });
      return { r: r, vt: vt, h: h };
    }
    var b1 = bar(520, 99.26, C.teal);
    var b2 = bar(660, 86.86, C.red);
    TX(g, 560, 456, "RAW", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    TX(g, 700, 456, "low quality", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    var note = TX(g, 620, 180, "−12.4 points on the same Xception.", { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    return { update: function (t) {
      var dIn = ramp(t, 0.05, 5), fade = ramp(t, 0.4, 3);
      for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", dIn * (1 - 0.92 * fade));
      leg.setAttribute("opacity", dIn);
      badge.setAttribute("opacity", ramp(t, 0.3, 5));
      var p1 = ramp(t, 0.5, 3), p2 = ramp(t, 0.6, 3);
      b1.r.setAttribute("height", b1.h * p1); b1.r.setAttribute("y", base - b1.h * p1);
      b2.r.setAttribute("height", b2.h * p2); b2.r.setAttribute("y", base - b2.h * p2);
      b1.vt.setAttribute("opacity", ramp(t, 0.72, 4));
      b2.vt.setAttribute("opacity", ramp(t, 0.8, 4));
      note.setAttribute("opacity", ramp(t, 0.88, 4));
    } };
  });

step("FAD splits the DCT spectrum into equal-energy bands and gives each band a learned filter.",
  "FAD: 8×8 DCT → 3 equal-energy bands → learned filters base + σ(f_w) → IDCT reconstructs.",
  function (g) {
    TX(g, 40, 54, "FAD: frequency-aware decomposition", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "Cut the spectrum at the 1/16 and 1/8 marks so each band carries equal energy.", { "font-size": 17, fill: C.sub });
    var gx = 80, gy = 150, cell = 17;
    var low = [[0, 0], [0, 1], [1, 0], [2, 0]];
    var mid = [[1, 1], [0, 2], [0, 3], [1, 2]];
    var loMap = {}, mdMap = {}, i;
    for (i = 0; i < low.length; i++) loMap[low[i][0] + "," + low[i][1]] = 1;
    for (i = 0; i < mid.length; i++) mdMap[mid[i][0] + "," + mid[i][1]] = 1;
    var cellEls = [];
    for (var ry = 0; ry < 8; ry++) for (var rx = 0; rx < 8; rx++) {
      var key = rx + "," + ry;
      var fillC = loMap[key] ? C.teal : mdMap[key] ? C.orange : C.blue;
      cellEls.push({ el: S("rect", { x: gx + rx * cell, y: gy + ry * cell, width: cell - 1, height: cell - 1, rx: 2, fill: fillC, stroke: C.line, "stroke-width": 0.6, opacity: 0 }, g), hi: !loMap[key] && !mdMap[key] });
    }
    TX(g, 80, 306, "8×8 DCT, zigzag order", { "font-size": 13, fill: C.dim });
    var bands = [[C.teal, "low · first 1/16"], [C.orange, "mid · 1/16 → 1/8"], [C.blue, "high · last 7/8"]];
    var leg = [];
    for (i = 0; i < 3; i++) {
      var ly = 330 + i * 26;
      leg.push(S("rect", { x: 80, y: ly, width: 14, height: 14, rx: 3, fill: bands[i][0], opacity: 0 }, g));
      leg.push(TX(g, 102, ly + 12, bands[i][1], { "font-size": 14, fill: C.sub, opacity: 0 }, g ? undefined : undefined));
    }
    var note = TX(g, 80, 426, "Each band ≈ 1/3 of the signal energy.", { "font-size": 15, fill: C.ink, opacity: 0 });
    var fbox = S("g", { opacity: 0 }, g);
    S("rect", { x: 330, y: 160, width: 264, height: 150, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, fbox);
    mkArrow(fbox, 224, 235, 326, 235, C.teal);
    TX(fbox, 346, 190, "one filter per band:", { "font-size": 15, fill: C.sub });
    TX(fbox, 346, 222, "F = base + σ(f_w)", { "font-size": 18, "font-weight": 700, fill: C.ink });
    TX(fbox, 346, 252, "σ(x) = (1 − exp(−x)) / (1 + exp(−x))", { "font-size": 13, fill: C.sub });
    TX(fbox, 346, 282, "σ squashes weights into (−1, 1)", { "font-size": 13, fill: C.dim });
    var ibox = S("g", { opacity: 0 }, g);
    S("rect", { x: 640, y: 195, width: 110, height: 64, rx: 8, fill: "#131a22", stroke: C.teal, "stroke-width": 1.5 }, ibox);
    mkArrow(ibox, 600, 227, 636, 227, C.teal);
    TX(ibox, 695, 233, "IDCT", { "font-size": 18, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    var outs = S("g", { opacity: 0 }, g);
    mkArrow(outs, 758, 227, 796, 227, C.teal);
    for (i = 0; i < 3; i++) {
      S("rect", { x: 800, y: 170 + i * 52, width: 64, height: 44, rx: 5, fill: "#1b2430", stroke: bands[i][0], "stroke-width": 1.5 }, outs);
    }
    TX(outs, 800, 342, "3 filtered images", { "font-size": 13, fill: C.dim });
    return { update: function (t) {
      var gr = ramp(t, 0.05, 3);
      for (var i = 0; i < cellEls.length; i++) cellEls[i].el.setAttribute("opacity", gr * (cellEls[i].hi ? 0.22 : 1));
      for (var j = 0; j < leg.length; j++) leg[j].setAttribute("opacity", ramp(t, 0.3 + (j >> 1) * 0.08, 4));
      note.setAttribute("opacity", ramp(t, 0.62, 4));
      fbox.setAttribute("opacity", ramp(t, 0.45, 4));
      ibox.setAttribute("opacity", ramp(t, 0.68, 4));
      outs.setAttribute("opacity", ramp(t, 0.8, 4));
    } };
  });

step("LFS runs a sliding-window DCT and keeps log-energy statistics per frequency band.",
  "LFS: SW-DCT window 10, stride 2, M = 6 bands → 149×149×6 log-energy maps feed the classifier.",
  function (g) {
    TX(g, 40, 54, "LFS: local frequency statistics", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "Whole-image DCT hides where the forgery is — so scan with windows instead.", { "font-size": 17, fill: C.sub });
    S("rect", { x: 70, y: 140, width: 240, height: 240, rx: 6, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, g);
    for (var i = 1; i < 6; i++) {
      S("line", { x1: 70 + i * 40, y1: 140, x2: 70 + i * 40, y2: 380, stroke: C.line, "stroke-width": 0.5 }, g);
      S("line", { x1: 70, y1: 140 + i * 40, x2: 310, y2: 140 + i * 40, stroke: C.line, "stroke-width": 0.5 }, g);
    }
    var win = S("rect", { x: 78, y: 150, width: 52, height: 52, rx: 3, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0 }, g);
    TX(g, 70, 404, "299×299 input image", { "font-size": 13, fill: C.dim });
    TX(g, 150, 130, "10×10 window · stride 2", { "font-size": 13, fill: C.teal });
    function winPos(p) {
      var seg = Math.min(2, Math.floor(p * 3)), u = clamp(p * 3 - seg, 0, 1);
      var span = 240 - 52 - 16;
      var x = 78 + (seg === 1 ? (1 - u) : u) * span;
      return [x, 150 + seg * 70];
    }
    var mid = S("g", { opacity: 0 }, g);
    mkArrow(mid, 320, 260, 400, 260, C.teal);
    S("rect", { x: 405, y: 228, width: 110, height: 64, rx: 8, fill: "#131a22", stroke: C.line, "stroke-width": 1.5 }, mid);
    TX(mid, 460, 266, "SW-DCT", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    mkArrow(mid, 520, 260, 580, 260, C.teal);
    var hs = [150, 122, 96, 76, 60, 46];
    var bars = [];
    for (var k = 0; k < 6; k++) {
      bars.push(S("rect", { x: 590 + k * 48, y: 400, width: 32, height: 0, rx: 3, fill: C.teal }, g));
      TX(g, 606 + k * 48, 422, "b" + (k + 1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    }
    TX(g, 590, 180, "log energy per band (M = 6)", { "font-size": 15, fill: C.sub });
    var out = TX(g, 590, 452, "→ 149×149×6 statistic map", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 });
    return { update: function (t) {
      var p = ease(clamp(t * 1.1, 0, 1));
      var pos = winPos(p);
      win.setAttribute("x", pos[0]); win.setAttribute("y", pos[1]);
      win.setAttribute("opacity", ramp(t, 0.02, 5));
      mid.setAttribute("opacity", ramp(t, 0.25, 4));
      for (var i = 0; i < 6; i++) {
        var h = hs[i] * ramp(t, 0.35 + i * 0.06, 4);
        bars[i].setAttribute("height", h);
        bars[i].setAttribute("y", 400 - h);
      }
      out.setAttribute("opacity", ramp(t, 0.8, 4));
    } };
  });

// ---- scene 4: MixBlock two-stream fusion ----
step("Two streams, one dialogue: MixBlock cross-attention after blocks 7 and 12 lets RGB and frequency features correct each other.",
  "MixBlock after blocks 7 and 12: each stream re-weights the other's features by cross-attention.",
  function (g) {
    TX(g, 40, 54, "MixBlock: two streams, one dialogue", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "RGB stream and frequency stream exchange information twice, mid-network.", { "font-size": 17, fill: C.sub });
    TX(g, 220, 132, "RGB stream (Xception)", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
    TX(g, 740, 132, "frequency stream", { "font-size": 15, "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
    var ys = [160, 264, 368], names = ["blocks 1–7", "blocks 8–12", "blocks 13–15"];
    var blocks = [];
    for (var i = 0; i < 3; i++) {
      var cA = S("rect", { x: 120, y: ys[i], width: 200, height: 64, rx: 8, fill: "#131a22", stroke: C.blue, "stroke-width": 1.5 }, g);
      var cB = S("rect", { x: 640, y: ys[i], width: 200, height: 64, rx: 8, fill: "#131a22", stroke: C.violet, "stroke-width": 1.5 }, g);
      var lA = TX(g, 220, ys[i] + 38, names[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      var lB = TX(g, 740, ys[i] + 38, names[i], { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      blocks.push([cA, cB, lA, lB]);
    }
    var va = S("g", {}, g);
    mkArrow(va, 220, 226, 220, 258, C.teal);
    mkArrow(va, 220, 330, 220, 362, C.teal);
    mkArrow(va, 740, 226, 740, 258, C.teal);
    mkArrow(va, 740, 330, 740, 362, C.teal);
    var m1 = S("g", {}, g);
    TX(m1, 480, 228, "after block 7", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 430, y: 236, width: 100, height: 44, rx: 8, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, m1);
    TX(m1, 480, 263, "MixBlock", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var m2 = S("g", {}, g);
    TX(m2, 480, 332, "after block 12", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
    S("rect", { x: 430, y: 340, width: 100, height: 44, rx: 8, fill: "#12241f", stroke: C.teal, "stroke-width": 1.5 }, m2);
    TX(m2, 480, 367, "MixBlock", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
    var ca = S("g", {}, g);
    mkArrow(ca, 325, 200, 424, 246, C.blue);
    mkArrow(ca, 635, 200, 536, 246, C.violet);
    mkArrow(ca, 424, 272, 325, 292, C.teal);
    mkArrow(ca, 536, 272, 635, 292, C.teal);
    mkArrow(ca, 325, 304, 424, 350, C.blue);
    mkArrow(ca, 635, 304, 536, 350, C.violet);
    mkArrow(ca, 424, 376, 325, 396, C.teal);
    mkArrow(ca, 536, 376, 635, 396, C.teal);
    var note = TX(g, 480, 462, "RGB asks frequency 'is this real?', frequency asks RGB 'where is the blend?'", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
    return {
      update: function (t) {
        var j, p;
        for (j = 0; j < 3; j++) {
          p = ramp(t, 0.05 + j * 0.07, 5);
          blocks[j].forEach(function (e) { e.setAttribute("opacity", p); });
        }
        va.setAttribute("opacity", ramp(t, 0.3, 4));
        m1.setAttribute("opacity", ramp(t, 0.42, 4));
        ca.setAttribute("opacity", ramp(t, 0.52, 4));
        m2.setAttribute("opacity", ramp(t, 0.66, 4));
        note.setAttribute("opacity", ramp(t, 0.85, 6));
      }
    };
  });

// ---- scene 5: headline result (last scene) ----
step("Low-quality accuracy: 86.86 → 90.43 (Xception) and 90.53 → 93.02 (SlowFast) — F³-Net wins exactly where compression hides the traces.",
  "Table 1 (low quality): 86.86 → 90.43 (Xception), 90.53 → 93.02 (SlowFast) — frequency clues added.",
  function (g) {
    TX(g, 40, 54, "Headline: the gain lives in low quality", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "Low-quality accuracy (Table 1) — same backbones, with and without F³ clues.", { "font-size": 17, fill: C.sub });
    var gg = S("g", {}, g);
    var gv = [85, 90, 95];
    for (var i = 0; i < 3; i++) {
      var gy = 440 - (gv[i] - 60) * 8;
      S("line", { x1: 150, y1: gy, x2: 880, y2: gy, stroke: C.line, "stroke-width": 1, "stroke-dasharray": "4 4" }, gg);
      TX(gg, 142, gy + 4, gv[i] + "%", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
    }
    TX(g, 289, 118, "backbone: Xception", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    TX(g, 677, 118, "backbone: SlowFast", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    var vals = [86.86, 90.43, 90.53, 93.02];
    var xs = [190, 300, 578, 688];
    var cols = [C.dim, C.teal, C.dim, C.teal];
    var nms = ["base", "F³-Net", "base", "F³-Net"];
    var rects = [], vts = [], nmT = [];
    for (var k = 0; k < 4; k++) {
      var hh = (vals[k] - 60) * 8;
      rects.push(S("rect", { x: xs[k], y: 440 - hh, width: 88, height: hh, rx: 3, fill: cols[k] }, g));
      vts.push(TX(g, xs[k] + 44, 440 - hh - 10, vals[k].toFixed(2), { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      nmT.push(TX(g, xs[k] + 44, 462, nms[k], { "font-size": 13, fill: C.sub, "text-anchor": "middle" }));
    }
    var d1 = TX(g, 289, 144, "Δ +3.57", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    var d2 = TX(g, 677, 144, "Δ +2.49", { "font-size": 17, "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
    var note = TX(g, 480, 484, "F³-Net wins exactly where compression hides the traces — 93.02% is the best low-quality score.", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
    return {
      update: function (t) {
        gg.setAttribute("opacity", ramp(t, 0.04, 4));
        for (var k = 0; k < 4; k++) {
          var p = ramp(t, 0.08 + k * 0.08, 3);
          var hh = (vals[k] - 60) * 8 * p;
          rects[k].setAttribute("height", hh);
          rects[k].setAttribute("y", 440 - hh);
          nmT[k].setAttribute("opacity", ramp(t, 0.12 + k * 0.08, 4));
          vts[k].setAttribute("opacity", ramp(t, 0.4 + k * 0.06, 4));
        }
        d1.setAttribute("opacity", ramp(t, 0.62, 5));
        d2.setAttribute("opacity", ramp(t, 0.7, 5));
        note.setAttribute("opacity", ramp(t, 0.85, 6));
      }
    };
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