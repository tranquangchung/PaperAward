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
function viit(g, x, y, opts) {
  // mini ViT: input strip, backbone trapezoid, head box; opts.tuned flags colors
  var gg = S("g", {}, g);
  var bb = opts.backboneFrozen ? C.blue : C.red;
  var hd = opts.headFrozen ? C.blue : C.red;
  S("polygon", { points: (x + 12) + "," + (y + 96) + " " + (x + 88) + "," + (y + 96) + " " +
    (x + 74) + "," + (y + 44) + " " + (x + 26) + "," + (y + 44), fill: bb, opacity: 0.85 }, gg);
  TX(gg, x + 50, y + 76, "backbone", { fs: 11, w: 700, fill: "#0e1217", anchor: "middle" });
  S("rect", { x: x + 30, y: y + 14, width: 40, height: 22, rx: 4, fill: hd, opacity: 0.9 }, gg);
  TX(gg, x + 50, y + 29, "head", { fs: 11, w: 700, fill: "#0e1217", anchor: "middle" });
  S("rect", { x: x + 18, y: y + 104, width: 64, height: 10, rx: 3, fill: C.dim }, gg);
  if (opts.prompt) S("rect", { x: x + 88, y: y + 102, width: 14, height: 14, rx: 3, fill: C.red }, gg);
  return gg;
}

// ---- Scene 1: where do you tune? the taxonomy ----
step("Scene 1 — Three ways to transfer, one new place", "Full fine-tuning rewrites all 86M weights per task; head- and backbone-oriented methods tune slices; VPT tunes the input instead.", function (g, t) {
  var cards = [
    { x: 40, name: "Full fine-tune", sub: "all weights updated", frozen: false, prompt: false, cost: "86M × every task", cc: C.red },
    { x: 270, name: "Head-oriented", sub: "Linear / Partial / Mlp-3", frozen: true, prompt: false, cost: "≈ head only", cc: C.orange },
    { x: 500, name: "Backbone-oriented", sub: "Bias / Adapter / Sidetune", frozen: true, prompt: false, cost: "≈ 1–4× head", cc: C.orange },
    { x: 730, name: "VPT (ours)", sub: "prompts in input space", frozen: true, prompt: true, cost: "0.04 – 0.5%", cc: C.teal }
  ];
  var groups = cards.map(function (cd) {
    var gg = S("g", {}, g);
    panel(gg, cd.x, 110, 200, 220, null);
    TX(gg, cd.x + 100, 138, cd.name, { fs: 16, w: 700, anchor: "middle", fill: cd.cc });
    TX(gg, cd.x + 100, 158, cd.sub, { fs: 11, fill: C.dim, anchor: "middle" });
    viit(gg, cd.x + 50, 170, { backboneFrozen: cd.frozen, headFrozen: false, prompt: cd.prompt });
    TX(gg, cd.x + 100, 312, cd.cost, { fs: 13, w: 700, fill: cd.cc, anchor: "middle" });
    return gg;
  });
  var tuned = chip(g, 300, 352, 170, "🔥 tuned", C.red);
  var froz = chip(g, 490, 352, 170, "❄ frozen", C.blue);
  var note = TX(g, 480, 424, "Full: strong per-task, but 24× the storage - and it loses on 4 of 24 tasks", { fs: 15, w: 700, fill: C.sub, anchor: "middle" });
  var note2 = TX(g, 480, 452, "VPT: same accuracy band as Full, ~1% of the parameters", { fs: 16, w: 800, fill: C.teal, anchor: "middle" });
  fade([
    { at: 0.0, els: [groups[0]] },
    { at: 0.12, els: [groups[1]] },
    { at: 0.24, els: [groups[2]] },
    { at: 0.36, els: [groups[3]], on: function (e, p) {
      e.setAttribute("opacity", p);
      e.setAttribute("transform", "translate(0," + (1 - p) * 14 + ")");
    } },
    { at: 0.55, els: [tuned, froz] },
    { at: 0.68, els: [note] },
    { at: 0.8, els: [note2] }
  ], t);
});

// ---- Scene 2: the prompt mechanism, token by token ----
step("Scene 2 — Prepend prompts after Embed", "A frozen ViT embeds the image into 197 tokens; VPT slips p learnable vectors in after the embedding, so positions do not matter.", function (g, t) {
  var img = S("g", {}, g);
  panel(img, 40, 190, 90, 90, null);
  S("rect", { x: 52, y: 202, width: 66, height: 66, rx: 6, fill: "#1d2833", stroke: C.dim }, img);
  S("path", { d: "M58,258 L76,232 L90,248 L102,222 L112,258 z", fill: C.blue, opacity: 0.7 }, img);
  S("circle", { cx: 100, cy: 216, r: 6, fill: C.orange }, img);
  TX(img, 85, 300, "image I", { fs: 13, fill: C.sub, anchor: "middle" });
  var emb = S("g", {}, g);
  panel(emb, 170, 205, 120, 60, null);
  TX(emb, 230, 230, "Embed", { fs: 15, w: 700, anchor: "middle" });
  TX(emb, 230, 250, "❄ frozen", { fs: 12, fill: C.blue, anchor: "middle" });
  var e1 = arrow(g, 130, 235, 170, 235, C.dim);
  // token row: CLS + patches, prompts slide in
  var row = S("g", {}, g);
  var cls = S("rect", { x: 330, y: 216, width: 22, height: 22, rx: 4, fill: C.blue }, row);
  TX(row, 341, 260, "CLS", { fs: 11, fill: C.sub, anchor: "middle" });
  var dots = [];
  for (var d = 0; d < 7; d++) {
    dots.push(S("rect", { x: 360 + d * 22, y: 216, width: 16, height: 22, rx: 4, fill: C.dim }, row));
  }
  TX(row, 452, 260, "+ 196 patches, + pos. enc. E₀", { fs: 12, fill: C.dim });
  var prompts = S("g", {}, g);
  for (var q = 0; q < 5; q++) {
    S("rect", { x: 360 + q * 24, y: 216, width: 18, height: 22, rx: 4, fill: C.red }, prompts);
  }
  TX(prompts, 428, 196, "P = 5 prompts 🔥", { fs: 13, w: 700, fill: C.red });
  var cnt = TX(g, 330, 300, "197 tokens", { fs: 15, w: 700, fill: C.sub });
  var cnt2 = TX(g, 500, 300, "→ 202 tokens", { fs: 15, w: 700, fill: C.red });
  var enc = S("g", {}, g);
  panel(enc, 560, 190, 160, 90, null);
  TX(enc, 640, 226, "ViT encoder", { fs: 15, w: 700, anchor: "middle" });
  TX(enc, 640, 248, "L₁ … L₁₂  ❄ frozen", { fs: 12, fill: C.blue, anchor: "middle" });
  var e2 = arrow(g, 480, 235, 560, 235, C.teal);
  var headG = S("g", {}, g);
  panel(headG, 770, 205, 130, 60, null);
  TX(headG, 835, 230, "linear head", { fs: 14, w: 700, anchor: "middle" });
  TX(headG, 835, 250, "🔥 trained", { fs: 12, fill: C.red, anchor: "middle" });
  var e3 = arrow(g, 720, 235, 770, 235, C.dim);
  var note = TX(g, 480, 380, "Inserted AFTER Embed ⇒ [x₀, P, E₀] ≡ [x₀, E₀, P]", { fs: 16, w: 700, fill: C.teal, anchor: "middle" });
  var note2 = TX(g, 480, 410, "prompts are position-free: they steer attention, never the coordinates", { fs: 14, fill: C.sub, anchor: "middle" });
  var warn = TX(g, 480, 444, "Prepend-pixel (before Embed): −6.9 · concat-channel: up to −30 (Fig. 5)", { fs: 13, fill: C.orange, anchor: "middle" });
  fade([
    { at: 0.0, els: [img, emb, e1] },
    { at: 0.14, els: [row, cls].concat(dots) },
    { at: 0.3, els: [cnt] },
    { at: 0.44, els: [prompts], on: function (e, p) {
      e.setAttribute("opacity", p);
      e.setAttribute("transform", "translate(" + (-80 * (1 - p)) + ",0)");
    } },
    { at: 0.56, els: [cnt2] },
    { at: 0.64, els: [enc, e2, headG, e3] },
    { at: 0.76, els: [note] },
    { at: 0.84, els: [note2] },
    { at: 0.9, els: [warn] }
  ], t);
});
// ---- Scene 3: shallow vs deep insertion ----
step("Scene 3 — VPT-shallow vs VPT-deep", "Shallow prompts layer 1 only (0.038M params); deep re-prompts every layer (0.46M) and is the variant that beats Full.", function (g, t) {
  function stack(gx, title, deep, cost, cc) {
    var gg = S("g", {}, g);
    panel(gg, gx, 110, 330, 300, null);
    TX(gg, gx + 165, 138, title, { fs: 17, w: 800, fill: cc, anchor: "middle" });
    // head
    S("rect", { x: gx + 125, y: 152, width: 80, height: 26, rx: 5, fill: C.red, opacity: 0.9 }, gg);
    TX(gg, gx + 165, 170, "head 🔥", { fs: 12, w: 700, fill: "#0e1217", anchor: "middle" });
    var layers = ["L_N", "...", "L₂", "L₁"];
    var ys = [196, 236, 276, 316];
    for (var i = 0; i < 4; i++) {
      S("rect", { x: gx + 65, y: ys[i], width: 200, height: 30, rx: 5, fill: C.blue, opacity: 0.75 }, gg);
      TX(gg, gx + 165, ys[i] + 20, "❄ " + layers[i], { fs: 13, w: 700, fill: "#0e1217", anchor: "middle" });
    }
    // input strip
    S("rect", { x: gx + 85, y: 362, width: 160, height: 12, rx: 3, fill: C.dim }, gg);
    TX(gg, gx + 165, 392, "image tokens x₀ ❄", { fs: 12, fill: C.sub, anchor: "middle" });
    // prompts
    var pAt = deep ? [196, 276, 316] : [316];
    var ps = pAt.map(function (py) {
      return S("rect", { x: gx + 30, y: py + 6, width: 22, height: 18, rx: 4, fill: C.red }, gg);
    });
    var pl = TX(gg, gx + 285, deep ? 250 : 330, deep ? "P at every layer" : "P at layer 1 only", { fs: 12, w: 700, fill: C.red });
    TX(gg, gx + 165, 436, cost, { fs: 14, w: 700, fill: cc, anchor: "middle" });
    return { gg: gg, ps: ps, pl: pl };
  }
  var a = stack(70, "VPT-shallow", false, "p × d = 0.038M  (0.04%)", C.orange);
  var b = stack(560, "VPT-deep", true, "N × p × d = 0.46M  (0.53%)", C.teal);
  var winner = chip(g, 640, 452, 250, "beats Full on 20 / 24 tasks", C.teal);
  fade([
    { at: 0.0, els: [a.gg], on: function (e, p) { e.setAttribute("opacity", p); } },
    { at: 0.15, els: a.ps },
    { at: 0.22, els: [a.pl] },
    { at: 0.36, els: [b.gg] },
    { at: 0.5, els: b.ps, on: function (e, p) {
      e.setAttribute("opacity", p);
      e.setAttribute("transform", "translate(" + (-40 * (1 - p)) + ",0)");
    } },
    { at: 0.62, els: [b.pl] },
    { at: 0.78, els: [winner] }
  ], t);
});

// ---- Scene 4: Table 1 - VPT vs Full, four task groups ----
step("Scene 4 — Table 1: prompting beats fine-tuning", "ViT-B/16 on FGVC and VTAB: VPT-deep (red) matches or beats Full fine-tuning (blue) in 3 of 4 groups at 1.18× parameters.", function (g, t) {
  var base = 430, maxH = 270;
  var ax = S("line", { x1: 70, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 2 }, g);
  var groups = [
    { name: "FGVC (5)", full: 88.54, vpt: 89.11 },
    { name: "Natural (7)", full: 75.88, vpt: 78.48 },
    { name: "Specialized (4)", full: 83.36, vpt: 82.43 },
    { name: "Structured (8)", full: 47.64, vpt: 54.98 }
  ];
  var bars = [];
  groups.forEach(function (gr, i) {
    var gx = 110 + i * 210;
    var hF = maxH * gr.full / 100, hV = maxH * gr.vpt / 100;
    var bF = S("rect", { x: gx, y: base, width: 60, height: 0, rx: 3, fill: C.blue }, g);
    var bV = S("rect", { x: gx + 70, y: base, width: 60, height: 0, rx: 3, fill: C.red }, g);
    var lF = TX(g, gx + 30, base - hF - 8, gr.full.toFixed(2), { fs: 13, w: 700, fill: C.blue, anchor: "middle" });
    var lV = TX(g, gx + 100, base - hV - 8, gr.vpt.toFixed(2), { fs: 13, w: 700, fill: C.red, anchor: "middle" });
    var mark = gr.vpt > gr.full
      ? TX(g, gx + 65, 128, "VPT ✓", { fs: 14, w: 800, fill: C.teal, anchor: "middle" })
      : TX(g, gx + 65, 128, "Full ✓", { fs: 14, w: 800, fill: C.blue, anchor: "middle" });
    TX(g, gx + 65, base + 26, gr.name, { fs: 14, w: 700, fill: C.sub, anchor: "middle" });
    bars.push({ bF: bF, bV: bV, hF: hF, hV: hV, lF: lF, lV: lV, mark: mark });
  });
  TX(g, 60, 160, "Top-1 %", { fs: 12, fill: C.dim });
  var lgF = S("rect", { x: 640, y: 96, width: 16, height: 16, rx: 3, fill: C.blue }, g);
  var ltF = TX(g, 662, 109, "Full fine-tune (24.02×)", { fs: 13, fill: C.sub });
  var lgV = S("rect", { x: 640, y: 460, width: 16, height: 16, rx: 3, fill: C.red }, g);
  var ltV = TX(g, 662, 473, "VPT-deep (1.18×)", { fs: 13, fill: C.sub });
  fade([
    { at: 0.0, els: [ax] },
    { at: 0.1, els: bars.map(function (b) { return [b.bF, b.bV]; }).reduce(function (a2, b2) { return a2.concat(b2); }, []),
      on: function (e, p) {
        var idx = bars.findIndex(function (b) { return b.bF === e || b.bV === e; });
        var bb = bars[idx];
        var h = (e === bb.bF ? bb.hF : bb.hV) * p;
        e.setAttribute("height", h);
        e.setAttribute("y", base - h);
      } },
    { at: 0.45, els: bars.map(function (b) { return b.lF; }).concat(bars.map(function (b) { return b.lV; })) },
    { at: 0.6, els: bars.map(function (b) { return b.mark; }) },
    { at: 0.72, els: [lgF, ltF] },
    { at: 0.78, els: [lgV, ltV] }
  ], t);
});
// ---- Scene 5: robust across data scale and model scale ----
step("Scene 5 — Wins hold as data and models grow", "Fig. 3: VPT-deep stays above Full at every training-data fraction. Fig. 4: the edge grows from ViT-B to ViT-H.", function (g, t) {
  // left panel: data fraction curves
  panel(g, 40, 110, 420, 300, null);
  TX(g, 250, 138, "FGVC avg vs training data", { fs: 15, w: 700, anchor: "middle", fill: C.sub });
  var X0 = 80, X1 = 430, Y0 = 380, Y1 = 170;
  S("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: C.line, "stroke-width": 2 }, g);
  S("line", { x1: X0, y1: Y0, x2: X0, y2: 160, stroke: C.line, "stroke-width": 2 }, g);
  TX(g, X1, Y0 + 20, "100%", { fs: 12, fill: C.dim, anchor: "end" });
  TX(g, X0 + 4, Y0 + 20, "10%", { fs: 12, fill: C.dim });
  function curve(pts, color) {
    var d = "";
    pts.forEach(function (p, i) {
      var x = X0 + (X1 - X0) * p[0], y = Y0 + (Y1 - Y0) * (p[1] - 50) / 40;
      d += (i === 0 ? "M" : "L") + x.toFixed(1) + "," + y.toFixed(1) + " ";
    });
    return S("path", { d: d, fill: "none", stroke: color, "stroke-width": 3 }, g);
  }
  var cFull = curve([[0, 0.13], [0.25, 0.42], [0.55, 0.72], [1, 0.96]], C.blue);
  var cVpt = curve([[0, 0.45], [0.3, 0.62], [0.6, 0.83], [1, 0.98]], C.red);
  var cLin = curve([[0, 0.40], [0.35, 0.55], [0.7, 0.68], [1, 0.73]], C.dim);
  var lFull = TX(g, X1 - 4, Y0 + (Y1 - Y0) * 0.96 - 8, "Full 88.5", { fs: 12, w: 700, fill: C.blue, anchor: "end" });
  var lVpt = TX(g, X1 - 4, Y0 + (Y1 - Y0) * 0.98 - 24, "VPT-deep 89.1", { fs: 12, w: 700, fill: C.red, anchor: "end" });
  var n1 = TX(g, X0 + 20, 205, "at 10% data, Full collapses;", { fs: 12, fill: C.sub });
  var n2 = TX(g, X0 + 20, 223, "VPT-deep keeps its margin", { fs: 12, fill: C.sub });
  // right panel: model scale
  panel(g, 500, 110, 420, 300, null);
  TX(g, 710, 138, "VTAB-Structured vs backbone size", { fs: 15, w: 700, anchor: "middle", fill: C.sub });
  var SX = [560, 710, 860], sNames = ["ViT-B", "ViT-L", "ViT-H"];
  S("line", { x1: 540, y1: 380, x2: 900, y2: 380, stroke: C.line, "stroke-width": 2 }, g);
  var fPts = [[560, 300], [710, 310], [860, 330]];
  var vPts = [[560, 285], [710, 275], [860, 262]];
  function poly(pts, color) {
    var d = pts.map(function (p, i) { return (i === 0 ? "M" : "L") + p[0] + "," + p[1]; }).join(" ");
    var pg = S("path", { d: d, fill: "none", stroke: color, "stroke-width": 3 }, g);
    pts.forEach(function (p) { S("circle", { cx: p[0], cy: p[1], r: 5, fill: color }, g); });
    return pg;
  }
  var sf = poly(fPts, C.blue), sv = poly(vPts, C.red);
  sNames.forEach(function (nm, i) {
    TX(g, SX[i], 402, nm, { fs: 13, fill: C.sub, anchor: "middle" });
  });
  var rNote = TX(g, 710, 440, "VPT-deep ≥ Full on Natural & Structured even at ViT-H (Fig. 4)", { fs: 13, w: 700, fill: C.teal, anchor: "middle" });
  var foot = TX(g, 480, 468, "left: curves illustrative (from Fig. 3), end values exact from Table 1 · right: trend from Fig. 4", { fs: 12, fill: C.dim, anchor: "middle" });
  fade([
    { at: 0.0, els: [cFull, cVpt, cLin] },
    { at: 0.3, els: [lFull, lVpt] },
    { at: 0.4, els: [n1, n2] },
    { at: 0.55, els: [sf] },
    { at: 0.7, els: [sv] },
    { at: 0.82, els: [rNote, foot] }
  ], t);
});

// ---- Scene 6: ablations - location, length, depth ----
step("Scene 6 — Ablations: where, how many, how deep", "Prepend-after-Embed wins; accuracy is flat from p = 1 to 200; bottom-up insertion beats top-down.", function (g, t) {
  // A: location
  panel(g, 40, 110, 280, 320, null);
  TX(g, 180, 138, "Where? (Fig. 5, Δ Natural)", { fs: 14, w: 700, anchor: "middle", fill: C.sub });
  var locs = [
    { name: "Prepend (default)", d: 0, c: C.teal },
    { name: "Prepend-pixel", d: -6.9, c: C.orange },
    { name: "Concat-channel", d: -30, c: C.red }
  ];
  var lb = [];
  locs.forEach(function (lo, i) {
    var y = 170 + i * 70;
    TX(g, 60, y + 12, lo.name, { fs: 12, fill: C.sub });
    var w = Math.max(4, 200 * (1 + lo.d / 30) / 1.0);
    if (lo.d === 0) w = 200;
    else w = 200 * (30 + lo.d) / 30;
    lb.push(S("rect", { x: 60, y: y + 20, width: Math.max(w, 6), height: 20, rx: 3, fill: lo.c }, g));
    lb.push(TX(g, 60 + Math.max(w, 6) + 6, y + 35, lo.d === 0 ? "best" : lo.d.toFixed(1), { fs: 12, w: 700, fill: lo.c }));
  });
  // B: length
  panel(g, 350, 110, 260, 320, null);
  TX(g, 480, 138, "How many? (Fig. 6)", { fs: 14, w: 700, anchor: "middle", fill: C.sub });
  var flat = S("path", { d: "M380,300 C420,260 470,250 520,248 L580,246", fill: "none", stroke: C.teal, "stroke-width": 3 }, g);
  var flat2 = S("path", { d: "M380,340 C430,315 490,305 580,300", fill: "none", stroke: C.dim, "stroke-width": 2.5, "stroke-dasharray": "5 5" }, g);
  TX(g, 380, 380, "p = 1 … 200", { fs: 12, fill: C.dim });
  TX(g, 480, 230, "even p = 1 beats all baselines", { fs: 12, w: 700, fill: C.teal, anchor: "middle" });
  TX(g, 480, 404, "flat: length is not fragile", { fs: 12, fill: C.sub, anchor: "middle" });
  // C: depth
  panel(g, 640, 110, 280, 320, null);
  TX(g, 780, 138, "How deep? (Fig. 7)", { fs: 14, w: 700, anchor: "middle", fill: C.sub });
  var bu = arrow(g, 700, 360, 700, 190, C.teal);
  var td = arrow(g, 860, 190, 860, 360, C.dim);
  TX(g, 700, 180, "bottom-up", { fs: 13, w: 700, fill: C.teal, anchor: "middle" });
  TX(g, 860, 388, "top-down", { fs: 13, fill: C.dim, anchor: "middle" });
  var dn1 = TX(g, 780, 255, "early layers carry", { fs: 12, fill: C.sub, anchor: "middle" });
  var dn2 = TX(g, 780, 273, "most of the adaptation", { fs: 12, fill: C.sub, anchor: "middle" });
  fade([
    { at: 0.0, els: lb.slice(0, 2) },
    { at: 0.1, els: [lb[2], lb[3]] },
    { at: 0.25, els: [lb[4], lb[5]] },
    { at: 0.42, els: [flat, flat2] },
    { at: 0.55, els: [bu, td] },
    { at: 0.7, els: [dn1, dn2] }
  ], t);
});
// ---- Scene 7: storage & compute win ----
step("Scene 7 — Tiny storage, cheaper training", "ViT-B: Full needs 85.8M tunable params; VPT-deep needs 0.46M (0.53%), VPT-shallow 0.038M (0.04%). Training also gets faster (Table 12, A100).", function (g, t) {
  panel(g, 40, 110, 880, 250, null);
  TX(g, 60, 142, "Tunable parameters, ViT-B (log scale)", { fs: 16, w: 700, fill: C.sub });
  var rows = [
    { name: "Full fine-tune", v: "85.8M", pct: "", w: 560, c: C.blue },
    { name: "VPT-deep", v: "0.46M", pct: "0.53%", w: 150, c: C.red },
    { name: "VPT-shallow", v: "0.038M", pct: "0.04%", w: 90, c: C.teal }
  ];
  var bars = [];
  rows.forEach(function (r, i) {
    var y = 170 + i * 60;
    TX(g, 60, y + 24, r.name, { fs: 15, w: 700, fill: C.ink });
    bars.push(S("rect", { x: 280, y: y + 4, width: r.w, height: 30, rx: 5, fill: r.c, opacity: 0.85 }, g));
    bars.push(TX(g, 280 + r.w + 12, y + 25, r.v + (r.pct ? "  (" + r.pct + " of Full)" : ""), { fs: 14, w: 700, fill: r.c }));
  });
  var panel2 = panel(g, 40, 376, 880, 74, null);
  TX(g, 60, 404, "Training cost (Table 12, A100):", { fs: 14, w: 700, fill: C.sub });
  var cost = chip(g, 300, 388, 220, "Full: 358.7 ms · 11.7 GB", C.blue);
  var cost2 = chip(g, 540, 388, 230, "VPT-deep: 213.6 ms · 10.3 GB", C.red);
  var take = chip(g, 320, 462, 320, "1 frozen backbone + 0.5M prompts / task", C.teal);
  fade([
    { at: 0.0, els: [bars[0], bars[1]] },
    { at: 0.15, els: [bars[2], bars[3]] },
    { at: 0.35, els: [panel2, cost, cost2], on: function (e, p) { e.setAttribute("opacity", p); } },
    { at: 0.6, els: [take] }
  ], t);
});

var svg, titleTx, subTx, footerTx;
playState.playing = true;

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
  titleTx = TX(svg, 40, 54, "Visual Prompt Tuning: prompts instead of weights", { fs: 33, w: 800 });
  subTx = TX(svg, 40, 84, "VPT — Visual Prompt Tuning (ECCV 2022, arXiv 2203.12119)", { fs: 17, fill: C.sub });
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