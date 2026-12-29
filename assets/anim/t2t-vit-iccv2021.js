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
  blue: "#5aa7f0", purple: "#c084fc", pink: "#f9a8d4", panel: "#141b23" };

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

// ---- Scene 1: hard split severs edges, soft split keeps them ----
step("Hard patch split severs edges; overlapping soft split keeps them whole",
  "ViT's non-overlapping patches can slice an object boundary in half; T2T re-splits with stride smaller than patch size, so every boundary sits fully inside one window.",
  function (g, t) {
    panel(g, 40, 110, 420, 320, "ViT: hard split (stride = patch size)");
    panel(g, 500, 110, 420, 320, "T2T: soft split (overlap = stride < patch)");
    var gs = [], i, r, c;
    for (i = 0; i < 36; i++) gs.push(S("rect", { x: 0, y: 0, width: 46, height: 46,
      fill: "#1b2530", stroke: C.line, "stroke-width": 1 }, g));
    var ox = 105, oy = 160, cs = 46;
    for (r = 0; r < 6; r++) for (c = 0; c < 6; c++) {
      var e = gs[r * 6 + c];
      e.setAttribute("x", ox + c * cs); e.setAttribute("y", oy + r * cs);
    }
    var eL = S("line", { x1: ox + 3 * cs, y1: oy + cs, x2: ox + 3 * cs, y2: oy + 5 * cs,
      stroke: C.orange, "stroke-width": 4, "stroke-linecap": "round" }, g);
    var tL = TX(g, ox + 3 * cs + 10, oy - 8, "object edge", { fs: 13, w: 700, fill: C.orange });
    var patchLines = [];
    for (i = 0; i <= 2; i++) {
      patchLines.push(S("line", { x1: ox + 3 * cs * i, y1: oy, x2: ox + 3 * cs * i, y2: oy + 6 * cs,
        stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g));
      patchLines.push(S("line", { x1: ox, y1: oy + 3 * cs * i, x2: ox + 6 * cs, y2: oy + 3 * cs * i,
        stroke: C.red, "stroke-width": 2, "stroke-dasharray": "6 5" }, g));
    }
    var aL = TX(g, 60, 500, "Patch grid lines land exactly on the edge: half the boundary lives in one token, half in the neighbor.", { fs: 14, fill: C.sub });
    var ox2 = 565, oy2 = 160, rg = [];
    for (r = 0; r < 6; r++) for (c = 0; c < 6; c++) {
      rg.push(S("rect", { x: ox2 + c * cs, y: oy2 + r * cs, width: 46, height: 46,
        fill: "#1b2530", stroke: C.line, "stroke-width": 1 }, g));
    }
    var win = S("rect", { x: ox2 + 2 * cs, y: oy2 + cs, width: 2 * cs, height: 2 * cs, rx: 4,
      fill: C.teal, opacity: 0.25, stroke: C.teal, "stroke-width": 2.5 }, g);
    var eR = S("line", { x1: ox2 + 3 * cs, y1: oy2 + cs, x2: ox2 + 3 * cs, y2: oy2 + 5 * cs,
      stroke: C.orange, "stroke-width": 4, "stroke-linecap": "round" }, g);
    var winLine = [];
    for (i = 0; i < 4; i++) {
      winLine.push(S("rect", { x: ox2 + i * cs, y: oy2 + 4 * cs, width: cs, height: cs,
        fill: "none", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "4 4", opacity: 0.7 }, g));
    }
    var aR = TX(g, 520, 500, "Windows overlap: the whole edge is contained inside the highlighted 2x2 window, so one token sees it.", { fs: 14, fill: C.sub });
    fade([
      { at: 0.02, els: gs },
      { at: 0.12, els: [eL] },
      { at: 0.20, els: [tL].concat(patchLines) },
      { at: 0.32, els: [aL] },
      { at: 0.44, els: rg },
      { at: 0.54, els: [eR] },
      { at: 0.64, els: [win] },
      { at: 0.74, els: winLine.concat([aR]) }
    ], t);
  });

// ---- Scene 2: one T2T iteration in detail ----
step("One Tokens-to-Token iteration: attend, reshape, re-split with overlap, concatenate",
  "T2T alternates a narrow transformer with overlapping re-splitting; the pink window merges tokens (1,2,4,5) into one richer token, shrinking the sequence.",
  function (g, t) {
    var chain = ["T_i (tokens)", "narrow MSA + MLP", "reshape to image I_i", "soft split, overlap", "concat windows -> T_{i+1}"];
    var cx = 50, cy = 104, chs = [];
    for (var i = 0; i < chain.length; i++) {
      var wch = 24 + chain[i].length * 6.8;
      chs.push(chip(g, cx, cy, wch, chain[i], i === chain.length - 1 ? C.teal : C.blue));
      cx += wch + 12;
    }
    var grid = [], n = 0;
    for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
      var e = S("rect", { x: 90 + c * 62, y: 170 + r * 62, width: 56, height: 56, rx: 6,
        fill: "#1b2530", stroke: C.blue, "stroke-width": 2 }, g);
      var lb = TX(g, 90 + c * 62 + 28, 170 + r * 62 + 36, String(++n), { fs: 18, w: 700, fill: C.blue, anchor: "middle" });
      grid.push(e, lb);
    }
    TX(g, 182, 390, "tokens T_i", { fs: 14, fill: C.sub, anchor: "middle" });
    var ar1 = arrow(g, 300, 250, 380, 250, C.sub);
    var grid2 = [], m = 0;
    for (var r2 = 0; r2 < 3; r2++) for (var c2 = 0; c2 < 3; c2++) {
      var e2 = S("rect", { x: 400 + c2 * 62, y: 170 + r2 * 62, width: 56, height: 56, rx: 6,
        fill: "#1b2530", stroke: C.line, "stroke-width": 2 }, g);
      grid2.push(e2);
    }
    var win = S("rect", { x: 400, y: 170, width: 118, height: 118, rx: 8,
      fill: C.pink, opacity: 0.3, stroke: C.pink, "stroke-width": 3 }, g);
    var wl = [TX(g, 430, 208, "1", { fs: 17, w: 700, fill: C.ink }), TX(g, 492, 208, "2", { fs: 17, w: 700, fill: C.ink }),
      TX(g, 430, 270, "4", { fs: 17, w: 700, fill: C.ink }), TX(g, 492, 270, "5", { fs: 17, w: 700, fill: C.ink })];
    TX(g, 493, 390, "image I_i re-cut with overlap", { fs: 14, fill: C.sub, anchor: "middle" });
    var ar2 = arrow(g, 610, 230, 690, 230, C.pink);
    var tok = S("g", {}, g);
    S("rect", { x: 700, y: 196, width: 180, height: 68, rx: 8, fill: C.teal, opacity: 0.18,
      stroke: C.teal, "stroke-width": 2.5 }, tok);
    TX(tok, 790, 224, "one new token", { fs: 15, w: 700, fill: C.teal, anchor: "middle" });
    TX(tok, 790, 248, "MLP over patch(1,2,4,5)", { fs: 13, fill: C.ink, anchor: "middle" });
    var note = TX(g, 90, 452, "Every window becomes one flattened token; the 3x3 grid collapses toward fewer, larger tokens.", { fs: 14, fill: C.sub });
    fade([
      { at: 0.02, els: chs },
      { at: 0.12, els: grid },
      { at: 0.24, els: [ar1] },
      { at: 0.34, els: grid2 },
      { at: 0.46, els: [win] },
      { at: 0.56, els: wl },
      { at: 0.68, els: [ar2] },
      { at: 0.78, els: [tok] },
      { at: 0.86, els: [note] }
    ], t);
  });

// ---- Scene 3: length reduction chain ----
step("Progressive length reduction: 224x224 becomes a fixed 196-token sequence",
  "Two T2T iterations with P=[7,3,3], S=[3,1,1] shrink 3136 -> 784 -> 196 tokens; the deep-narrow backbone then runs on 14x14=196 tokens like ViT.",
  function (g, t) {
    panel(g, 40, 110, 880, 250, "T2T front-end shrinks the sequence before the backbone");
    var img = S("rect", { x: 75, y: 170, width: 120, height: 120, rx: 6, fill: "#22303f",
      stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 135, 320, "224x224 image", { fs: 14, fill: C.sub, anchor: "middle" });
    var stages = [
      { x: 275, sz: 76, lab: "56x56 = 3136", tag: "soft split P=7 S=3" },
      { x: 465, sz: 52, lab: "28x28 = 784", tag: "T2T iter: P=3 S=1" },
      { x: 645, sz: 34, lab: "14x14 = 196", tag: "T2T iter: P=3 S=1" }
    ];
    var stageEls = [];
    for (var i = 0; i < stages.length; i++) {
      var s = stages[i];
      var gg = S("g", {}, g);
      var ax = i === 0 ? 200 : stages[i - 1].x + stages[i - 1].sz + 40;
      var ar = arrow(g, ax, 230, s.x - 14, 230, C.teal);
      var parts = [gg, ar];
      if (i > 0) parts.push(TX(g, (ax + s.x) / 2, 214, s.tag, { fs: 12, w: 700, fill: C.teal, anchor: "middle" }));
      S("rect", { x: s.x, y: 230 - s.sz / 2, width: s.sz, height: s.sz, rx: 5,
        fill: i === 2 ? C.teal : "#22303f", opacity: i === 2 ? 0.85 : 1,
        stroke: i === 2 ? C.teal : C.blue, "stroke-width": 2 }, gg);
      var step2 = Math.max(6, s.sz / 8);
      for (var dx = step2 / 2; dx < s.sz; dx += step2) for (var dy = step2 / 2; dy < s.sz; dy += step2) {
        S("circle", { cx: s.x + dx, cy: 230 - s.sz / 2 + dy, r: 1.6,
          fill: i === 2 ? "#0e1217" : C.dim }, gg);
      }
      TX(gg, s.x + s.sz / 2, 320, s.lab, { fs: 14, w: 700, fill: i === 2 ? C.teal : C.ink, anchor: "middle" });
      stageEls.push(parts);
    }
    var bars = [], vals = [3136, 784, 196], bxs = [300, 500, 700];
    for (var b = 0; b < 3; b++) {
      var hgt = 6 + 44 * Math.sqrt(vals[b] / 3136);
      bars.push(S("rect", { x: bxs[b], y: 490 - hgt, width: 56, height: hgt, rx: 4,
        fill: b === 2 ? C.teal : C.blue, opacity: 0.8 }, g));
      bars.push(TX(g, bxs[b] + 28, 484 - hgt, String(vals[b]), { fs: 12, w: 700, fill: C.sub, anchor: "middle" }));
    }
    TX(g, 790, 462, "sqrt-scaled token counts", { fs: 11, fill: C.dim });
    var note = TX(g, 90, 415, "T2T fixes the output length: every image ends as the same 196-token sequence, whatever its resolution.", { fs: 13, fill: C.sub });
    fade([
      { at: 0.02, els: [img] },
      { at: 0.14, els: stageEls[0] },
      { at: 0.30, els: stageEls[1] },
      { at: 0.46, els: stageEls[2] },
      { at: 0.60, els: [note] },
      { at: 0.72, els: bars }
    ], t);
  });

// ---- Scene 4: deep-narrow vs shallow-wide ----
step("Deep-narrow beats shallow-wide: 14 layers x 384 with fewer parameters",
  "Transferring ResNet's depth-at-constant-width, the 14x384 backbone reaches 81.5% with 21.5M params; a shallow-wide 4x768 variant drops to 78.8% with 25.0M.",
  function (g, t) {
    panel(g, 40, 110, 420, 300, "T2T-ViT-14: deep-narrow (14 x 384)");
    panel(g, 500, 110, 420, 300, "T2T-ViT-d768-4: shallow-wide (4 x 768)");
    var barsL = [], barsR = [], i;
    for (i = 0; i < 14; i++) {
      barsL.push(S("rect", { x: 90, y: 140 + i * 18, width: 320, height: 12, rx: 3,
        fill: C.teal, opacity: 0.75 }, g));
    }
    for (i = 0; i < 4; i++) {
      barsR.push(S("rect", { x: 550, y: 150 + i * 62, width: 320, height: 44, rx: 4,
        fill: C.red, opacity: 0.6 }, g));
    }
    TX(g, 250, 400, "14 thin layers", { fs: 14, w: 700, fill: C.teal, anchor: "middle" });
    TX(g, 710, 400, "4 fat layers", { fs: 14, w: 700, fill: C.red, anchor: "middle" });
    var c1 = chip(g, 120, 425, 160, "81.5%  /  21.5M", C.teal);
    var c2 = chip(g, 580, 425, 160, "78.8%  /  25.0M", C.red);
    var note = TX(g, 90, 478, "Width wastes hidden dims (dead channels); depth keeps every dimension useful.", { fs: 14, fill: C.sub });
    fade([
      { at: 0.02, els: barsL },
      { at: 0.18, els: barsR },
      { at: 0.36, els: [c1] },
      { at: 0.52, els: [c2] },
      { at: 0.70, els: [note] }
    ], t);
  });

// ---- Scene 5: transferring CNN designs (Table 6) ----
step("Only deep-narrow survives the transfer from CNNs to transformers",
  "Table 6: of five CNN design principles moved onto ViT, deep-narrow is the only consistent winner (+0.9 at half the size); shallow-wide collapses -8.2.",
  function (g, t) {
    var rows = [
      { n: "ViT-DN (deep-narrow)", d: 0.9, fam: 0 },
      { n: "ViT-SE", d: 0.3, fam: 0 },
      { n: "ViT-ResNeXt", d: -0.1, fam: 0 },
      { n: "ViT-Dense", d: -1.3, fam: 0 },
      { n: "ViT-Ghost", d: -4.4, fam: 0 },
      { n: "ViT-SW (shallow-wide)", d: -8.2, fam: 0 },
      { n: "T2T-SE", d: 0.1, fam: 1 },
      { n: "T2T-ResNeXt", d: 0.0, fam: 1 },
      { n: "T2T-Dense", d: -1.1, fam: 1 },
      { n: "T2T-Wide", d: -3.4, fam: 1 },
      { n: "T2T-Ghost", d: -2.0, fam: 1 }
    ];
    var x0 = 560, sc = 34, y0 = 128, dy = 31;
    var axis = S("line", { x1: x0, y1: y0 - 14, x2: x0, y2: y0 + rows.length * dy,
      stroke: C.dim, "stroke-width": 1.5 }, g);
    TX(g, x0, y0 - 22, "delta top-1 vs family baseline", { fs: 13, w: 700, fill: C.sub, anchor: "middle" });
    var famT = TX(g, 40, y0 + 6 * dy + 8, "T2T-ViT backbone", { fs: 12, w: 700, fill: C.dim });
    var els = [axis], i;
    for (i = 0; i < rows.length; i++) {
      var rw = rows[i], y = y0 + i * dy;
      els.push(TX(g, 40, y + 16, rw.n, { fs: 13, fill: rw.d > 0 ? C.ink : C.sub }));
      var w = Math.abs(rw.d) * sc;
      var col = rw.d > 0.05 ? C.teal : rw.d < -0.05 ? C.red : C.dim;
      var bx = rw.d >= 0 ? x0 + 2 : x0 - 2 - w;
      els.push(S("rect", { x: bx, y: y + 4, width: Math.max(w, 2), height: 16, rx: 3,
        fill: col, opacity: 0.85 }, g));
      els.push(TX(g, rw.d >= 0 ? x0 + w + 10 : x0 - w - 10, y + 17,
        (rw.d > 0 ? "+" : "") + rw.d.toFixed(1), { fs: 12, w: 700, fill: col,
        anchor: rw.d >= 0 ? "start" : "end" }));
    }
    fade([
      { at: 0.02, els: [els[0]] },
      { at: 0.10, els: els.slice(1, 19) },
      { at: 0.40, els: els.slice(19, 34) },
      { at: 0.72, els: [famT] }
    ], t);
  });

// ---- Scene 6: headline numbers ----
step("The headline: 81.5% ImageNet from scratch at 21.5M params",
  "T2T-ViT-14 beats re-trained ResNet50* (79.1) with fewer params, beats ViT-S/16 by 3.4 points at 44% of its parameters, and the T2T module alone is worth +2.0.",
  function (g, t) {
    var big = S("g", {}, g);
    S("rect", { x: 40, y: 115, width: 380, height: 120, rx: 12, fill: C.teal, opacity: 0.12,
      stroke: C.teal, "stroke-width": 2 }, big);
    TX(big, 230, 175, "81.5%", { fs: 52, w: 800, fill: C.teal, anchor: "middle" });
    TX(big, 230, 212, "top-1, ImageNet-1k from scratch", { fs: 14, fill: C.sub, anchor: "middle" });
    var c1 = chip(g, 460, 125, 220, "44% of ViT-S params", C.blue);
    var c2 = chip(g, 700, 125, 220, "+2.0 from T2T alone", C.purple);
    var c3 = chip(g, 460, 170, 220, "48% of ViT-S MACs", C.blue);
    var c4 = chip(g, 700, 170, 220, "conv swap only +1.3", C.orange);
    panel(g, 40, 260, 880, 190, "Top-1 accuracy, trained from scratch (Table 2)");
    var rows = [["ViT-S/16", 78.1, C.dim], ["DeiT-small-Distilled", 81.2, C.blue], ["T2T-ViT-14", 81.5, C.teal]];
    var bx = 320, sc = 42, i;
    var els = [];
    for (i = 0; i < rows.length; i++) {
      var y = 300 + i * 46;
      els.push(TX(g, 60, y + 18, rows[i][0], { fs: 14, fill: C.sub }));
      els.push(S("rect", { x: bx, y: y, width: (rows[i][1] - 70) * sc, height: 26, rx: 4,
        fill: rows[i][2], opacity: 0.85 }, g));
      els.push(TX(g, bx + (rows[i][1] - 70) * sc + 10, y + 19, rows[i][1].toFixed(1) + "%",
        { fs: 14, w: 700, fill: rows[i][2] }));
    }
    var note = TX(g, 60, 430, "Same recipe, same data, no pretraining, no teacher for the headline model - tokenization plus depth did it.", { fs: 13, fill: C.dim });
    fade([
      { at: 0.02, els: [big] },
      { at: 0.16, els: [c1, c3] },
      { at: 0.30, els: [c2, c4] },
      { at: 0.46, els: els.slice(0, 3) },
      { at: 0.60, els: els.slice(3, 6) },
      { at: 0.74, els: els.slice(6) },
      { at: 0.86, els: [note] }
    ], t);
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
  titleTx = TX(svg, 40, 54, "Tokens-to-Token ViT: fix tokenization, not the backbone", { fs: 33, w: 800 });
  subTx = TX(svg, 40, 84, "T2T-ViT — Tokens-to-Token ViT (ICCV 2021, arXiv 2101.11986)", { fs: 17, fill: C.sub });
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