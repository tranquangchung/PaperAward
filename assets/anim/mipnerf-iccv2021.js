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

// ---- Scene 1: the aliasing problem across scales ----
step("Scene 1 — One scale trained, every scale aliased", "NeRF trained at full resolution goes jaggy when the camera pulls back; multi-resolution training helps a little but blurs full res and keeps jaggies at low res. Mip-NeRF is sharp everywhere.", function (g, t) {
  var rows = [
    { name: "NeRF (full-res train)", full: 0.954, low: 0.751, aliasLow: true, blurFull: false, cc: C.red },
    { name: "NeRF (multi-res train)", full: 0.863, low: 0.835, aliasLow: true, blurFull: true, cc: C.orange },
    { name: "Mip-NeRF (multi-res train)", full: 0.962, low: 0.976, aliasLow: false, blurFull: false, cc: C.teal }
  ];
  function miniImg(gg, x, y, w, h, coarse, jaggy, blur) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: "#1a232e", stroke: C.line, "stroke-width": 1 }, gg);
    var n = coarse ? 4 : 12, i, j;
    var cell = w / n;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
      var on = ((i + j) % 2 === 0);
      var f = on ? "#3d4c5c" : "#232e3a";
      if (jaggy && (i * 7 + j * 3) % 5 === 0) f = "#5a4c3c";
      S("rect", { x: x + i * cell, y: y + j * cell, width: cell, height: cell, fill: f,
        opacity: blur ? 0.55 : 0.95 }, gg);
    }
    if (blur) S("rect", { x: x, y: y, width: w, height: h, rx: 6, fill: C.blue, opacity: 0.10 }, gg);
  }
  var groups = rows.map(function (r, ri) {
    var gg = S("g", {}, g);
    var y = 112 + ri * 108;
    TX(gg, 40, y + 26, r.name, { fs: 15, w: 700, fill: r.cc });
    miniImg(gg, 300, y, 76, 76, false, r.aliasLow && false, r.blurFull);
    miniImg(gg, 420, y, 76, 76, true, r.aliasLow, false);
    TX(gg, 338, y + 92, "full res", { fs: 11, fill: C.dim, anchor: "middle" });
    TX(gg, 458, y + 92, "1/8 res", { fs: 11, fill: C.dim, anchor: "middle" });
    var c1 = chip(gg, 560, y + 8, 130, "SSIM " + r.full.toFixed(3), r.aliasLow || r.blurFull ? C.orange : C.teal);
    var c2 = chip(gg, 706, y + 8, 130, "SSIM " + r.low.toFixed(3), r.aliasLow ? C.red : C.teal);
    return { gg: gg, c1: c1, c2: c2 };
  });
  var note = TX(g, 40, 452, "Same scene, same camera - only the rendering scale changes. Point-sampled features cannot tell the scales apart.", { fs: 14, fill: C.sub });
  fade([
    { at: 0.0, els: [groups[0].gg] },
    { at: 0.2, els: [groups[1].gg] },
    { at: 0.4, els: [groups[2].gg] },
    { at: 0.65, els: [note] }
  ], t);
});
// ---- Scene 2: ray vs cone ----
step("Scene 2 — A pixel is a cone, not a ray", "NeRF point-samples one ray per pixel and ignores the pixel's 3D footprint. Mip-NeRF casts the cone and cuts it into frustums - each one featurized by its own integrated encoding.", function (g, t) {
  var pL = panel(g, 40, 108, 420, 330, "NeRF: one ray, point samples");
  var pR = panel(g, 500, 108, 420, 330, "Mip-NeRF: one cone, frustum samples");
  // left: camera + ray + dots
  var gl = S("g", {}, g);
  S("rect", { x: 236, y: 404, width: 28, height: 18, rx: 3, fill: C.dim }, gl);
  S("polygon", { points: "250,404 242,392 258,392", fill: C.dim }, gl);
  S("line", { x1: 250, y1: 392, x2: 250, y2: 140, stroke: C.red, "stroke-width": 2.5 }, gl);
  var dots = [360, 315, 270, 225, 180, 145].map(function (y) {
    return S("circle", { cx: 250, cy: y, r: 5, fill: C.red }, gl);
  });
  TX(gl, 270, 250, "γ(x) at a point", { fs: 13, fill: C.sub });
  TX(gl, 270, 270, "same feature at any scale", { fs: 12, fill: C.dim });
  // right: camera + cone + frustums
  var gr = S("g", {}, g);
  S("rect", { x: 696, y: 404, width: 28, height: 18, rx: 3, fill: C.dim }, gr);
  S("polygon", { points: "710,404 702,392 718,392", fill: C.dim }, gr);
  function hw(y) { return (420 - y) * 0.2679; }
  var ys = [380, 330, 280, 230, 180, 142];
  var frs = [];
  for (var i = 0; i < ys.length - 1; i++) {
    var y1 = ys[i], y2 = ys[i + 1], h1 = hw(y1), h2 = hw(y2);
    frs.push(S("polygon", {
      points: (710 - h1) + "," + y1 + " " + (710 + h1) + "," + y1 + " " +
        (710 + h2) + "," + y2 + " " + (710 - h2) + "," + y2,
      fill: C.teal, opacity: 0.22, stroke: C.teal, "stroke-width": 1.5 }, gr));
  }
  S("line", { x1: 710, y1: 392, x2: 710 - hw(142), y2: 142, stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, gr);
  S("line", { x1: 710, y1: 392, x2: 710 + hw(142), y2: 142, stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, gr);
  TX(gr, 790, 250, "IPE over the volume", { fs: 13, fill: C.sub });
  TX(gr, 790, 270, "size + shape encoded", { fs: 12, fill: C.dim });
  var note = TX(g, 40, 468, "Two cameras at different scales crossing the same point: NeRF sees one ambiguous feature; Mip-NeRF sees two differently-sized frustums.", { fs: 14, fill: C.sub });
  fade([
    { at: 0.0, els: [pL, gl] },
    { at: 0.25, els: [pR] },
    { at: 0.4, els: frs },
    { at: 0.7, els: [note] }
  ], t);
});

// ---- Scene 3: frustum -> Gaussian ----
step("Scene 3 — Approximate each frustum by a Gaussian", "Circular symmetry means three scalars suffice: mean distance μt along the axis, axial variance σt², perpendicular variance σr² - then map (μ, Σ) into world coordinates.", function (g, t) {
  var pL = panel(g, 40, 108, 420, 330, "The frustum slides along the cone axis");
  var pR = panel(g, 500, 108, 420, 330, "Its best-fit Gaussian: an axis-aligned cigar");
  // left: cone with sliding slab
  var gl = S("g", {}, g);
  S("line", { x1: 120, y1: 410, x2: 250, y2: 130, stroke: C.line, "stroke-width": 2 }, gl);
  S("line", { x1: 120, y1: 410, x2: 50, y2: 130, stroke: C.line, "stroke-width": 2 }, gl);
  S("line", { x1: 120, y1: 410, x2: 150, y2: 130, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, gl);
  var slab = S("polygon", { points: "0,0", fill: C.orange, opacity: 0.3, stroke: C.orange, "stroke-width": 2 }, gl);
  var tLab = TX(gl, 262, 200, "slab [t₀, t₁]", { fs: 13, fill: C.orange });
  var mLab = TX(gl, 262, 222, "midpoint tμ, half-width tδ", { fs: 12, fill: C.dim });
  // right: gaussian cigar following same t
  var gr = S("g", {}, g);
  S("line", { x1: 560, y1: 410, x2: 690, y2: 130, stroke: C.dim, "stroke-width": 1.5, "stroke-dasharray": "4 4" }, gr);
  var ell = S("ellipse", { cx: 625, cy: 270, rx: 14, ry: 46, fill: C.teal, opacity: 0.25, stroke: C.teal, "stroke-width": 2,
    transform: "rotate(26 625 270)" }, gr);
  var muDot = S("circle", { cx: 625, cy: 270, r: 5, fill: C.teal }, gr);
  var sLab = TX(gr, 716, 200, "μ = o + μt·d", { fs: 13, fill: C.teal });
  var sLab2 = TX(gr, 716, 222, "Σ = σt²·ddᵀ + σr²·(I − ddᵀ/‖d‖²)", { fs: 13, fill: C.teal });
  var sLab3 = TX(gr, 716, 250, "σt² ∝ tδ²  (axial)", { fs: 12, fill: C.sub });
  var sLab4 = TX(gr, 716, 270, "σr² ∝ ṙ²·tμ²  (perp., grows with distance)", { fs: 12, fill: C.sub });
  var note = TX(g, 40, 468, "The Gaussian is a tractable surrogate: integrating the positional encoding over it has a two-line closed form (next scene).", { fs: 14, fill: C.sub });
  function build(t) {
    var u = ease(clamp(t * 1.2, 0, 1));
    var yC = 380 - u * 200;           // slab center slides up
    var hgt = 26;
    var cxL = 120 + (410 - yC) * (30 / 280);  // axis x at height yC (approx)
    var hwS = 8 + (410 - yC) * 0.05;
    slab.setAttribute("points",
      (cxL - hwS) + "," + (yC + hgt / 2) + " " + (cxL + hwS) + "," + (yC + hgt / 2) + " " +
      (cxL + hwS + 3) + "," + (yC - hgt / 2) + " " + (cxL - hwS - 3) + "," + (yC - hgt / 2));
    tLab.setAttribute("y", yC - 6); mLab.setAttribute("y", yC + 14);
    var cxR = 560 + (410 - yC) * (130 / 280), cyR = yC;
    ell.setAttribute("cx", cxR); ell.setAttribute("cy", cyR);
    ell.setAttribute("transform", "rotate(26 " + cxR + " " + cyR + ")");
    ell.setAttribute("ry", 30 + u * 30);
    muDot.setAttribute("cx", cxR); muDot.setAttribute("cy", cyR);
  }
  fade([
    { at: 0.0, els: [pL, pR] },
    { at: 0.15, els: [gl, gr], on: function (e, p) { e.setAttribute("opacity", p); build(t); } },
    { at: 0.7, els: [note] }
  ], t);
});

// ---- Scene 4: IPE attenuation ----
step("Scene 4 — The closed form: frequencies attenuate themselves", "For a Gaussian of variance σ², E[sin(ωx)] = sin(ωμ)·exp(−ω²σ²/2). Fat frustums (large σ) erase high frequencies; thin frustums pass everything - anti-aliasing with no tuning.", function (g, t) {
  var p = panel(g, 40, 108, 880, 300, "One frustum, σ = 0.058 along the ray");
  var midY = 268, A = 70, x0 = 80, x1 = 880;
  var axis = S("line", { x1: x0, y1: midY, x2: x1, y2: midY, stroke: C.line, "stroke-width": 1.5 }, g);
  function wave(gg, cycles, amp, color, width, dash) {
    var d = "", n = 240, i;
    for (i = 0; i <= n; i++) {
      var x = x0 + (x1 - x0) * i / n;
      var y = midY - amp * A * Math.sin(2 * Math.PI * cycles * i / n);
      d += (i === 0 ? "M" : "L") + x.toFixed(1) + "," + y.toFixed(1);
    }
    var a = { d: d, fill: "none", stroke: color, "stroke-width": width || 2.5 };
    if (dash) a["stroke-dasharray"] = dash;
    return S("path", a, gg);
  }
  var pe = wave(g, 4, 1.0, C.red, 2, "6 5");
  var w1 = wave(g, 4, 0.998, C.teal, 2.5);
  var w16 = wave(g, 16, 0.65, C.blue, 2.5);
  var w64 = S("line", { x1: x0, y1: midY, x2: x1, y2: midY, stroke: C.purple, "stroke-width": 2.5 }, g);
  var l1 = chip(g, 120, 130, 210, "ω = 1   →  × 0.998  (passes)", C.teal);
  var l16 = chip(g, 360, 130, 210, "ω = 16  →  × 0.65   (softened)", C.blue);
  var l64 = chip(g, 600, 130, 230, "ω = 64  →  × 0.001  (erased)", C.purple);
  var lpe = TX(g, 120, 392, "dashed red: NeRF point PE at full amplitude - it cannot know the frustum is fat", { fs: 13, fill: C.dim });
  var note = TX(g, 40, 468, "Each octave k sees variance scaled by 4ᵏ, so attenuation grows geometrically with frequency - a built-in low-pass filter driven purely by geometry.", { fs: 14, fill: C.sub });
  fade([
    { at: 0.0, els: [p, axis] },
    { at: 0.15, els: [pe] },
    { at: 0.3, els: [w1, l1] },
    { at: 0.5, els: [w16, l16] },
    { at: 0.7, els: [w64, l64] },
    { at: 0.85, els: [lpe, note] }
  ], t);
});
// ---- Scene 5: single MLP + hierarchical sampling ----
step("Scene 5 — Scale-aware features let one MLP replace two", "NeRF needs a coarse (64) and a fine (128) network. Mip-NeRF runs 128 stratified samples through one MLP, blurpools the weights, and resamples 128 fine frustums through the same network.", function (g, t) {
  var p1 = panel(g, 40, 108, 880, 110, "NeRF: two networks");
  var b1 = S("rect", { x: 90, y: 140, width: 150, height: 52, rx: 8, fill: C.red, opacity: 0.2, stroke: C.red, "stroke-width": 2 }, g);
  TX(g, 165, 162, "coarse MLP", { fs: 14, w: 700, fill: C.red, anchor: "middle" });
  TX(g, 165, 182, "Nc = 64 samples", { fs: 12, fill: C.sub, anchor: "middle" });
  var a1 = arrow(g, 250, 166, 330, 166, C.dim);
  var b2 = S("rect", { x: 340, y: 140, width: 150, height: 52, rx: 8, fill: C.red, opacity: 0.2, stroke: C.red, "stroke-width": 2 }, g);
  TX(g, 415, 162, "fine MLP", { fs: 14, w: 700, fill: C.red, anchor: "middle" });
  TX(g, 415, 182, "Nf = 128 samples", { fs: 12, fill: C.sub, anchor: "middle" });
  var c1 = chip(g, 560, 151, 170, "1,191K parameters", C.red);
  var p2 = panel(g, 40, 238, 880, 200, "Mip-NeRF: one network, two passes");
  // coarse stratified dots
  var ray = S("line", { x1: 80, y1: 290, x2: 420, y2: 290, stroke: C.line, "stroke-width": 2 }, g);
  var cdots = [];
  for (var i = 0; i < 16; i++) cdots.push(S("circle", { cx: 88 + i * 21, cy: 290, r: 4, fill: C.blue }, g));
  TX(g, 80, 272, "128 stratified coarse samples", { fs: 12, fill: C.sub });
  // raw weights (spiky)
  var spikes = [6, 8, 5, 22, 4, 3, 26, 7, 30, 5, 3, 9, 4, 2, 5, 3];
  var rawBars = spikes.map(function (h, i2) {
    return S("rect", { x: 88 + i2 * 21, y: 380 - h, width: 12, height: h, fill: C.red, opacity: 0.75, rx: 2 }, g);
  });
  TX(g, 80, 396, "raw weights wₖ: spiky", { fs: 12, fill: C.dim });
  var arrB = arrow(g, 440, 340, 500, 340, C.orange);
  var bLab = TX(g, 470, 322, "blurpool", { fs: 13, w: 700, fill: C.orange, anchor: "middle" });
  // blurred weights (plateau)
  var smooth = [4, 6, 10, 18, 22, 24, 24, 20, 14, 8, 5, 4, 3, 3, 3, 3];
  var smBars = smooth.map(function (h, i3) {
    return S("rect", { x: 510 + i3 * 21, y: 380 - h, width: 12, height: h, fill: C.teal, opacity: 0.8, rx: 2 }, g);
  });
  TX(g, 510, 396, "smoothed w′ₖ: plateaus", { fs: 12, fill: C.dim });
  // fine dots concentrated
  var fdots = [];
  var fx = [560, 580, 596, 610, 622, 632, 640, 646, 650, 653, 655, 656, 657, 658, 659, 660];
  for (var i4 = 0; i4 < 16; i4++) fdots.push(S("circle", { cx: fx[i4], cy: 290, r: 4, fill: C.teal }, g));
  TX(g, 540, 272, "128 importance-sampled fine frustums", { fs: 12, fill: C.sub });
  var mlp = S("rect", { x: 740, y: 262, width: 150, height: 56, rx: 8, fill: C.teal, opacity: 0.2, stroke: C.teal, "stroke-width": 2 }, g);
  TX(g, 815, 286, "one MLP", { fs: 14, w: 700, fill: C.teal, anchor: "middle" });
  TX(g, 815, 306, "612K params", { fs: 12, fill: C.sub, anchor: "middle" });
  var note = TX(g, 40, 468, "α = 0.01 floor keeps every interval samplable; coarse loss weighted λ = 0.1. NeRF's Nc, Nf and L hyperparameters are gone.", { fs: 14, fill: C.sub });
  fade([
    { at: 0.0, els: [p1, b1, a1, b2, c1] },
    { at: 0.2, els: [p2, ray].concat(cdots) },
    { at: 0.4, els: rawBars },
    { at: 0.55, els: [arrB, bLab] },
    { at: 0.65, els: smBars },
    { at: 0.78, els: fdots },
    { at: 0.85, els: [mlp, note] }
  ], t);
});

// ---- Scene 6: Table 1 bars ----
step("Scene 6 — Multiscale Blender: the IPE is the whole story", "PSNR per scale. Mip-NeRF (teal) dominates every scale; w/o IPE (purple) collapses onto improved NeRF (orange) - the cone alone does nothing, the integrated encoding does everything.", function (g, t) {
  var p = panel(g, 40, 108, 880, 330, "Table 1 — PSNR by rendering scale");
  var scales = ["full", "1/2", "1/4", "1/8"];
  var series = [
    { name: "NeRF", color: C.red, vals: [31.196, 30.647, 26.252, 22.533] },
    { name: "NeRF + Area,Center,Misc", color: C.orange, vals: [29.900, 32.127, 33.404, 29.470] },
    { name: "Mip-NeRF", color: C.teal, vals: [32.629, 34.336, 35.471, 35.602] },
    { name: "Mip-NeRF w/o IPE", color: C.purple, vals: [29.876, 32.160, 33.679, 29.647] }
  ];
  var base = 400, top = 150;
  function yy(v) { return base - (v - 20) * (base - top) / 17; }
  var axis = S("line", { x1: 70, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
  var legX = 90;
  var legs = series.map(function (s2) {
    var lg = S("g", {}, g);
    S("rect", { x: legX, y: 122, width: 14, height: 14, rx: 3, fill: s2.color }, lg);
    TX(lg, legX + 20, 134, s2.name, { fs: 12, fill: C.sub });
    legX += 30 + s2.name.length * 6.6;
    return lg;
  });
  var bars = [], labs = [];
  for (var gi = 0; gi < 4; gi++) {
    var gx = 110 + gi * 200;
    TX(g, gx + 62, 424, scales[gi], { fs: 13, w: 700, fill: C.sub, anchor: "middle" });
    for (var si = 0; si < 4; si++) {
      var v = series[si].vals[gi];
      var bx = gx + si * 32;
      var by = yy(v);
      bars.push(S("rect", { x: bx, y: by, width: 26, height: base - by, rx: 3,
        fill: series[si].color, opacity: si === 2 ? 0.95 : 0.7 }, g));
      if (si === 2) labs.push(TX(g, bx + 13, by - 6, v.toFixed(2), { fs: 11, w: 700, fill: C.teal, anchor: "middle" }));
    }
  }
  var note = TX(g, 40, 468, "Average error: 0.0114 (Mip) vs 0.0190 (best improved NeRF) vs 0.0288 (vanilla) - a 40-60% reduction, at half the parameters.", { fs: 14, fill: C.sub });
  fade([
    { at: 0.0, els: [p, axis].concat(legs) },
    { at: 0.15, els: bars },
    { at: 0.5, els: labs },
    { at: 0.7, els: [note] }
  ], t);
});

// ---- Scene 7: the cost win ----
step("Scene 7 — Anti-aliasing cheaper than the model it replaces", "Half the parameters, 7% faster training than NeRF - and 13x faster to train and 16x faster to evaluate than brute-force 16x supersampled NeRF, which is still worse.", function (g, t) {
  var panels = [
    { x: 40, label: "Parameters", rows: [["NeRF", 1191, "1,191K", C.red], ["Mip-NeRF", 612, "612K (−49%)", C.teal]], max: 1191 },
    { x: 350, label: "Train time (multiscale)", rows: [["16× SS NeRF", 37.18, "37.18 h", C.red], ["NeRF", 3.05, "3.05 h", C.orange], ["Mip-NeRF", 2.84, "2.84 h (−7%)", C.teal]], max: 37.18 },
    { x: 660, label: "Eval (sec / megapixel)", rows: [["16× SS NeRF", 41.76, "41.76", C.red], ["NeRF", 2.61, "2.61", C.orange], ["Mip-NeRF", 2.48, "2.48 (16× faster)", C.teal]], max: 41.76 }
  ];
  var groups = panels.map(function (pn) {
    var gg = S("g", {}, g);
    panel(gg, pn.x, 112, 280, 250, pn.label);
    pn.rows.forEach(function (r, ri) {
      var y = 160 + ri * 62;
      TX(gg, pn.x + 14, y - 6, r[0], { fs: 12, fill: C.sub });
      var w = Math.max(6, 190 * r[1] / pn.max);
      S("rect", { x: pn.x + 14, y: y, width: w, height: 20, rx: 4, fill: r[3], opacity: 0.8 }, gg);
      TX(gg, pn.x + 20 + w, y + 15, r[2], { fs: 11, w: 700, fill: r[3] });
    });
    return gg;
  });
  var take = chip(g, 240, 392, 480, "1 cone + closed-form IPE  →  60% less error, half the params", C.teal);
  var note = TX(g, 40, 468, "Supersampling is the obvious fix for aliasing - here it is slower AND worse. Getting the sampling model right beats throwing samples at it.", { fs: 14, fill: C.sub });
  fade([
    { at: 0.0, els: [groups[0]] },
    { at: 0.2, els: [groups[1]] },
    { at: 0.4, els: [groups[2]] },
    { at: 0.6, els: [take] },
    { at: 0.75, els: [note] }
  ], t);
});

function mount(root) {
  root.innerHTML = "";
  var wrap = document.createElement("div");
  wrap.style.cssText = "position:relative;width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;";
  root.appendChild(wrap);
  svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS });
  svg.style.cssText = "display:block;";
  wrap.appendChild(svg);
  defsRef = S("defs", {}, svg);
  S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
  titleTx = TX(svg, 40, 54, "Mip-NeRF: cones, not rays", { fs: 33, w: 800 });
  subTx = TX(svg, 40, 84, "Mip-NeRF — A Multiscale Representation for Anti-Aliasing Neural Radiance Fields (ICCV 2021, arXiv 2103.13415)", { fs: 17, fill: C.sub });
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