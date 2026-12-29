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

function thumb(parent, x, y, w, hue) {
  var g = S("g", {}, parent);
  S("rect", { x: x, y: y, width: w, height: w, rx: 3, fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g);
  var n = 4, cell = (w - 6) / n;
  for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) {
    var v = ((i * 7 + j * 13 + hue * 5) % 9) / 9;
    S("rect", { x: x + 3 + j * cell, y: y + 3 + i * cell, width: cell, height: cell, fill: hue < 0 ? C.dim : (v > 0.55 ? C.teal : v > 0.3 ? "#1d6b58" : "#182430"), opacity: 0.25 + 0.7 * v }, g);
  }
  return g;
}

step("Look inside a trained CNN: many feature maps are near-duplicates of each other.", "Figure 1: ResNet-50 first residual group — same-color boxes mark duplicate pairs; a cheap op links each pair.", function (g) {
  TX(g, 40, 54, "Redundancy is hiding in plain sight", { "font-size": 33, "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Visualized feature maps of ResNet-50's first residual group — pairs (same color) look almost identical.", { "font-size": 17, fill: C.sub });
  var cols = [C.teal, C.orange, C.violet, C.blue, C.red, C.teal];
  var maps = [];
  for (var i = 0; i < 6; i++) maps.push(thumb(g, 60 + i * 150, 150, 96, i));
  var pairs = [];
  var pc = [C.teal, C.orange, C.violet];
  var px = [[60, 210], [360, 510], [660, 810]];
  for (var p = 0; p < 3; p++) {
    var pr = S("rect", { x: px[p][0] - 6, y: 144, width: px[p][1] - px[p][0] + 108 + 12, height: 108, rx: 8, fill: "none", stroke: pc[p], "stroke-width": 2.5, opacity: 0 }, g);
    var ar = mkArrow(g, px[p][0] + 100, 268, px[p][0] + 152, 268, pc[p]); ar.setAttribute("opacity", 0);
    var lb = TX(g, px[p][0] + 126, 296, "≈ Φ", { "font-size": 15, fill: pc[p], "text-anchor": "middle", opacity: 0 });
    pairs.push([pr, ar, lb]);
  }
  var note = TX(g, 60, 350, "One map ≈ a cheap linear transform of its twin — so why compute both?", { "font-size": 17, fill: C.ink, opacity: 0 });
  var note2 = TX(g, 60, 380, "GhostNet turns this observation into an architecture.", { "font-size": 15, fill: C.sub, opacity: 0 });
  return { update: function (t) {
    for (var i = 0; i < 6; i++) maps[i].setAttribute("opacity", ramp(t, 0.04 + i * 0.05, 5));
    for (var p = 0; p < 3; p++) {
      var a = ramp(t, 0.45 + p * 0.12, 4);
      pairs[p][0].setAttribute("opacity", a);
      pairs[p][1].setAttribute("opacity", a);
      pairs[p][2].setAttribute("opacity", a);
    }
    note.setAttribute("opacity", ramp(t, 0.82, 4));
    note2.setAttribute("opacity", ramp(t, 0.9, 4));
  } };
});

step("Ghost module: compute m intrinsic maps with real convs, conjure the rest with tiny depthwise ops.", "Figure 2 + Eqs. 2–3: Y' = X*f', then y_ij = Φ(y'_i); n = m·s outputs for ~1/s of the FLOPs.", function (g) {
  TX(g, 40, 50, "Standard conv vs Ghost module (n = 6 outputs)", { "font-size": 28, "font-weight": 800, fill: C.ink });
  TX(g, 40, 106, "Standard: 6 full k×k kernels", { "font-size": 16, fill: C.red });
  var kerS = [], mapS = [];
  for (var i = 0; i < 6; i++) {
    var kk = S("rect", { x: 60 + (i % 3) * 58, y: 124 + Math.floor(i / 3) * 58, width: 44, height: 44, rx: 4, fill: "#1b2430", stroke: C.red, "stroke-width": 2 }, g);
    TX(kk, 82 + (i % 3) * 58, 151 + Math.floor(i / 3) * 58, "k×k", { "font-size": 11, fill: C.red, "text-anchor": "middle" });
    kerS.push(kk);
  }
  var arS = mkArrow(g, 246, 180, 320, 180, C.red); arS.setAttribute("opacity", 0);
  for (var j = 0; j < 6; j++) mapS.push(thumb(g, 336 + (j % 3) * 52, 124 + Math.floor(j / 3) * 52, 40, j));
  TX(g, 425, 268, "6 maps, 6 full convs", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });

  TX(g, 40, 330, "Ghost: 2 real convs + depthwise ghosts", { "font-size": 16, fill: C.teal });
  var kerG = [], base = [];
  for (var m2 = 0; m2 < 2; m2++) {
    var kg = S("rect", { x: 60 + m2 * 70, y: 348 + m2 * 0, width: 52, height: 52, rx: 4, fill: "#14321f", stroke: C.teal, "stroke-width": 2 }, g);
    TX(kg, 86 + m2 * 70, 379, "k'×k'", { "font-size": 11, fill: C.teal, "text-anchor": "middle" });
    kerG.push(kg);
    base.push(thumb(g, 196, 342 + m2 * 64, 44, m2 + 3));
    var ab = mkArrow(g, 118 + m2 * 70, 408, 190, 366 + m2 * 64, C.teal); ab.setAttribute("opacity", 0); kerG.push(ab);
  }
  var phis = [], ghosts = [];
  for (var m3 = 0; m3 < 2; m3++) for (var j2 = 0; j2 < 2; j2++) {
    var yy = 336 + m3 * 64 + j2 * 26;
    var ph = S("rect", { x: 268, y: yy, width: 30, height: 22, rx: 4, fill: "#16222e", stroke: C.blue, "stroke-width": 1.6 }, g);
    TX(ph, 283, yy + 15, "Φ", { "font-size": 12, fill: C.blue, "text-anchor": "middle" });
    phis.push(ph);
    var gh = thumb(g, 316, yy - 4, 30, j2 + m3 + 1);
    ghosts.push(gh);
    var ag = mkArrow(g, 300, yy + 11, 314, yy + 11, C.blue); ag.setAttribute("opacity", 0); phis.push(ag);
  }
  var idt = TX(g, 331, 480, "last Φ = Identity", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
  var nnTx = TX(g, 430, 372, "n = m·s = 6", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 });
  var card = S("g", { opacity: 0 }, g);
  S("rect", { x: 600, y: 130, width: 300, height: 300, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, card);
  TX(card, 750, 168, "Cost per layer (Eq. 4)", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
  TX(card, 630, 212, "standard", { "font-size": 14, fill: C.sub });
  S("rect", { x: 630, y: 220, width: 240, height: 22, rx: 4, fill: C.red, opacity: 0.85 }, card);
  TX(card, 630, 272, "ghost (s = 3)", { "font-size": 14, fill: C.sub });
  var bar = S("rect", { x: 630, y: 280, width: 240, height: 22, rx: 4, fill: C.teal, opacity: 0.85 }, card);
  TX(card, 630, 330, "r_s ≈ s·c / (s+c−1) ≈ s", { "font-size": 16, fill: C.ink });
  TX(card, 630, 358, "Same 6 maps, ~1/s of the", { "font-size": 13, fill: C.sub });
  TX(card, 630, 378, "convolution FLOPs.", { "font-size": 13, fill: C.sub });
  TX(card, 630, 410, "d×d depthwise ≪ k×k cost", { "font-size": 12, fill: C.dim });
  return { update: function (t) {
    var a1 = ramp(t, 0.05, 4);
    for (var i = 0; i < 6; i++) kerS[i].setAttribute("opacity", a1);
    arS.setAttribute("opacity", ramp(t, 0.18, 4));
    for (var j = 0; j < 6; j++) mapS[j].setAttribute("opacity", ramp(t, 0.25 + j * 0.03, 5));
    var a2 = ramp(t, 0.45, 4);
    kerG[0].setAttribute("opacity", a2); kerG[1].setAttribute("opacity", a2);
    kerG[2].setAttribute("opacity", a2); kerG[3].setAttribute("opacity", a2);
    for (var b = 0; b < 2; b++) base[b].setAttribute("opacity", ramp(t, 0.5 + b * 0.06, 4));
    for (var p2 = 0; p2 < phis.length; p2++) {
      var el2 = phis[p2];
      el2.setAttribute("opacity", ramp(t, 0.6 + (p2 % 4) * 0.04, 4));
    }
    for (var q = 0; q < ghosts.length; q++) ghosts[q].setAttribute("opacity", ramp(t, 0.66 + q * 0.03, 5));
    idt.setAttribute("opacity", ramp(t, 0.78, 4));
    nnTx.setAttribute("opacity", ramp(t, 0.8, 4));
    card.setAttribute("opacity", ramp(t, 0.35, 3));
    bar.setAttribute("width", lerp(240, 240 / 3 + 34, ramp(t, 0.55, 3)));
  } };
});

// ---- Scene 3: Ghost bottleneck (Figure 3) ----
step(
  "The Ghost bottleneck stacks two Ghost modules — stride=1 keeps size, stride=2 inserts a strided depthwise conv.",
  "Figure 3 + Sec. 3.2: first Ghost module expands channels, second compresses; BN+ReLU everywhere except after the 2nd Ghost module.",
  function (g) {
    TX(g, 40, 54, "Ghost bottleneck (G-bneck)", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "Two stacked Ghost modules + a shortcut, ResNet-style — the building block of GhostNet.",
      { "font-size": 17, fill: C.sub });
    var all = [];
    function box(x, y, w, h, label, col) {
      var r = S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: "#141b23", stroke: col, "stroke-width": 2 }, g);
      var l = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      var grp = S("g", {}, g);
      grp.appendChild(r); grp.appendChild(l);
      all.push(grp);
      return grp;
    }
    function arrowEl(x0, y0, x1, y1, col) {
      var a = mkArrow(g, x0, y0, x1, y1, col);
      all.push(a);
      return a;
    }
    function plus(cx, cy) {
      var p = S("g", {}, g);
      p.appendChild(S("circle", { cx: cx, cy: cy, r: 12, fill: "none", stroke: C.ink, "stroke-width": 2 }, p));
      p.appendChild(TX(p, cx, cy + 5, "+", { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
      all.push(p);
      return p;
    }
    function tx(x, y, str, attrs) { var e = TX(g, x, y, str, attrs); all.push(e); return e; }
    function pathEl(d) { var e = S("path", { d: d, stroke: C.sub, "stroke-width": 1.8, fill: "none" }, g); all.push(e); return e; }

    // left panel: stride = 1 (center x=240)
    tx(240, 118, "stride = 1", { "font-size": 16, fill: C.teal, "text-anchor": "middle" });
    tx(240, 140, "input", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    box(150, 150, 180, 38, "Ghost module (expand)", C.teal);
    arrowEl(240, 188, 240, 206);
    box(150, 208, 180, 38, "Ghost module", C.teal);
    arrowEl(240, 246, 240, 264);
    plus(240, 278);
    arrowEl(240, 290, 240, 308);
    tx(240, 330, "output (same size)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    pathEl("M 150 169 L 104 169 L 104 278 L 224 278");
    tx(100, 226, "shortcut", { "font-size": 12, fill: C.dim, "text-anchor": "end" });

    // right panel: stride = 2 (center x=720)
    tx(720, 118, "stride = 2", { "font-size": 16, fill: C.orange, "text-anchor": "middle" });
    tx(720, 140, "input", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
    box(630, 150, 180, 38, "Ghost module (expand)", C.teal);
    arrowEl(720, 188, 720, 202);
    box(630, 204, 180, 38, "DWConv 3×3, stride 2", C.orange);
    arrowEl(720, 242, 720, 256);
    box(630, 258, 180, 38, "Ghost module", C.teal);
    arrowEl(720, 296, 720, 312);
    plus(720, 326);
    arrowEl(720, 338, 720, 354);
    tx(720, 376, "output (½ size)", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
    pathEl("M 630 169 L 584 169 L 584 326 L 704 326");
    tx(580, 246, "shortcut + downsample", { "font-size": 12, fill: C.dim, "text-anchor": "end" });

    var note = tx(40, 440, "BN + ReLU after each layer — except after the 2nd Ghost module (MobileNetV2 style).",
      { "font-size": 15, fill: C.sub });

    var seq = [0.05, 0.12, 0.18, 0.24, 0.3, 0.34, 0.38, 0.42, 0.46, 0.55,
               0.6, 0.65, 0.7, 0.74, 0.78, 0.82, 0.86, 0.89, 0.92, 0.5];
    return { update: function (t) {
      for (var i = 0; i < all.length; i++) {
        all[i].setAttribute("opacity", ramp(t, seq[i % seq.length], 6));
      }
    } };
  }
);

// ---- Scene 4: width multiplier dial (Table 7) ----
step(
  "Turn one width knob and you get a family: 0.5×, 1.0×, 1.3× trade FLOPs against accuracy.",
  "Table 7 (ImageNet): bar height = FLOPs (M), label = top-1 %. MobileNetV2 shown for reference.",
  function (g) {
    TX(g, 40, 54, "One width multiplier, one dial for cost", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "GhostNet width multiplier × ImageNet FLOPs × top-1 (Table 7).",
      { "font-size": 17, fill: C.sub });
    var base = 430;
    S("line", { x1: 80, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2 }, g);
    var data = [
      { x: 120, lab: "MobileNetV2", h: 300, col: C.dim, acc: "71.8%", fl: "300M" },
      { x: 320, lab: "Ghost 0.5×", h: 42, col: "#1d6b58", acc: "66.2%", fl: "42M" },
      { x: 520, lab: "Ghost 1.0×", h: 141, col: C.teal, acc: "73.9%", fl: "141M" },
      { x: 720, lab: "Ghost 1.3×", h: 226, col: C.teal, acc: "75.7%", fl: "226M" }
    ];
    var bars = [], accs = [], fls = [];
    data.forEach(function (d, i) {
      bars.push(S("rect", { x: d.x, y: base, width: 120, height: 0, rx: 4, fill: d.col, opacity: 0.9 }, g));
      accs.push(TX(g, d.x + 60, base - d.h - 26, d.acc, { "font-size": 20, "font-weight": 800,
        fill: i === 0 ? C.sub : C.ink, "text-anchor": "middle" }));
      fls.push(TX(g, d.x + 60, base - d.h - 8, d.fl, { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      TX(g, d.x + 60, base + 24, d.lab, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    });
    var note = TX(g, 80, 480, "Ghost 1.3×: +3.9 pts over MobileNetV2 with ~25% fewer FLOPs",
      { "font-size": 16, fill: C.orange });
    return { update: function (t) {
      data.forEach(function (d, i) {
        var gr = ramp(t, 0.1 + i * 0.12, 4);
        bars[i].setAttribute("height", d.h * gr);
        bars[i].setAttribute("y", base - d.h * gr);
        accs[i].setAttribute("opacity", ramp(t, 0.2 + i * 0.12, 4));
        fls[i].setAttribute("opacity", ramp(t, 0.24 + i * 0.12, 4));
      });
      note.setAttribute("opacity", ramp(t, 0.75, 4));
    } };
  }
);

// ---- Scene 5: headline result ----
step(
  "Headline: GhostNet 1.3× hits 75.7% top-1 at 226M FLOPs — ahead of MobileNetV3-Large, and faster on phones.",
  "Figure 7: top-1 vs latency on ImageNet — about +0.5% top-1 over MobileNetV3 at equal latency.",
  function (g) {
    TX(g, 40, 54, "Same accuracy budget, fewer FLOPs", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, "ImageNet-1k top-1 (Table 7) and phone latency (Figure 7).",
      { "font-size": 17, fill: C.sub });
    var c1 = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 120, width: 380, height: 210, rx: 12, fill: "#12241e", stroke: C.teal, "stroke-width": 2.5 }, c1);
    TX(c1, 260, 160, "GhostNet 1.3×", { "font-size": 20, fill: C.teal, "text-anchor": "middle" });
    TX(c1, 260, 240, "75.7%", { "font-size": 56, "font-weight": 800, fill: C.ink, "text-anchor": "middle" });
    TX(c1, 260, 272, "top-1, ImageNet", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(c1, 260, 302, "226M FLOPs · 7.3M params", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    var c2 = S("g", { opacity: 0 }, g);
    S("rect", { x: 510, y: 120, width: 380, height: 210, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 2 }, c2);
    TX(c2, 700, 160, "MobileNetV3-Large", { "font-size": 20, fill: C.sub, "text-anchor": "middle" });
    TX(c2, 700, 240, "75.2%", { "font-size": 56, "font-weight": 800, fill: C.sub, "text-anchor": "middle" });
    TX(c2, 700, 272, "top-1, ImageNet", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
    TX(c2, 700, 302, "219M FLOPs · 5.4M params", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
    TX(g, 480, 235, "vs", { "font-size": 22, fill: C.dim, "text-anchor": "middle" });
    var ban = S("g", { opacity: 0 }, g);
    S("rect", { x: 70, y: 360, width: 820, height: 86, rx: 10, fill: "#1b2430", stroke: C.line, "stroke-width": 1.4 }, ban);
    TX(ban, 480, 394, "On a phone CPU (TFLite, ARM): ~40 ms → 75.0% top-1",
      { "font-size": 18, fill: C.ink, "text-anchor": "middle" });
    TX(ban, 480, 424, "≈ +0.5% top-1 over MobileNetV3 at the same latency — Figure 7",
      { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
    return { update: function (t) {
      c1.setAttribute("opacity", ramp(t, 0.1, 4));
      c2.setAttribute("opacity", ramp(t, 0.35, 4));
      ban.setAttribute("opacity", ramp(t, 0.65, 4));
    } };
  }
);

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