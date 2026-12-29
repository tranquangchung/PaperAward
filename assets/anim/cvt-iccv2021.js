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

// ---- Scene 1: linear vs convolutional Q/K/V projection ----
step("Linear projection mixes one patch at a time; convolutional projection mixes a local neighborhood",
  "ViT's linear map gives every token an independent Q/K/V vector. CvT replaces it with a depth-wise conv, so each token attends through a 3x3 receptive field.",
  function (g, t) {
    panel(g, 40, 110, 420, 330, "ViT: linear projection (per token)");
    panel(g, 500, 110, 420, 330, "CvT: convolutional projection (3x3)");
    var gs = [], i, r, c;
    for (i = 0; i < 36; i++) gs.push(S("rect", { x: 0, y: 0, width: 44, height: 44,
      fill: "#1b2530", stroke: C.line, "stroke-width": 1 }, g));
    var ox = 105, oy = 165, cs = 44;
    for (r = 0; r < 6; r++) for (c = 0; c < 6; c++) {
      var e = gs[r * 6 + c];
      e.setAttribute("x", ox + c * cs); e.setAttribute("y", oy + r * cs);
    }
    var tok = box(g, ox + 3 * cs, oy + 2 * cs, cs, cs, C.blue);
    var lab1 = TX(g, ox + 3 * cs + cs / 2, oy - 10, "token x_i", { fs: 13, w: 700, fill: C.blue, anchor: "middle" });
    var lin = chip(g, 90, 445, 320, "q_i = W x_i + b   (sees 1 patch)", C.blue);
    var noteL = TX(g, 60, 500, "Only the highlighted patch feeds the projection.", { fs: 14, fill: C.sub });
    var cells = [], hi = [];
    for (i = 0; i < 36; i++) {
      cells.push(S("rect", { x: 0, y: 0, width: 44, height: 44,
        fill: "#1b2530", stroke: C.line, "stroke-width": 1 }, g));
    }
    var ox2 = 565, oy2 = 165;
    for (r = 0; r < 6; r++) for (c = 0; c < 6; c++) {
      var e2 = cells[r * 6 + c];
      e2.setAttribute("x", ox2 + c * cs); e2.setAttribute("y", oy2 + r * cs);
    }
    var kern = [];
    for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) {
      hi.push(S("rect", { x: ox2 + (3 + c) * cs, y: oy2 + (2 + r) * cs, width: cs, height: cs,
        fill: C.teal, opacity: 0.28, stroke: C.teal, "stroke-width": 2 }, g));
    }
    var lab2 = TX(g, ox2 + 3.5 * cs, oy2 - 10, "3x3 kernel window", { fs: 13, w: 700, fill: C.teal, anchor: "middle" });
    var conv = chip(g, 550, 445, 350, "q = Conv2d(x; 3x3)   (sees 9 patches)", C.teal);
    var noteR = TX(g, 520, 500, "Each output token pools a 3x3 patch neighborhood.", { fs: 14, fill: C.sub });
    fade([
      { at: 0.02, els: gs },
      { at: 0.12, els: [tok, lab1] },
      { at: 0.24, els: [lin, noteL] },
      { at: 0.40, els: cells },
      { at: 0.52, els: hi },
      { at: 0.62, els: [lab2] },
      { at: 0.74, els: [conv, noteR] }
    ], t);
  });

// ---- Scene 2: hierarchical 3-stage token-map pyramid ----
step("Convolutional token embedding builds a ResNet-style pyramid: 56x56, 28x28, 14x14",
  "Three strided conv stages halve the token grid each time: 224 -> 56x56 (64 ch) -> 28x28 (192 ch) -> 14x14 (384 ch), with 1 / 2 / 10 transformer blocks per stage.",
  function (g, t) {
    panel(g, 40, 110, 880, 310, "CvT token-map pyramid (CvT-13)");
    var img = S("rect", { x: 75, y: 210, width: 120, height: 120, rx: 6, fill: "#22303f",
      stroke: C.blue, "stroke-width": 2 }, g);
    TX(g, 135, 360, "224x224 input", { fs: 14, fill: C.sub, anchor: "middle" });
    var stages = [
      { x: 285, sz: 88, lab: "stage 1: 56x56 x 64", tag: "7x7 conv, stride 4", blocks: "1 block" },
      { x: 495, sz: 60, lab: "stage 2: 28x28 x 192", tag: "3x3 conv, stride 2", blocks: "2 blocks" },
      { x: 675, sz: 40, lab: "stage 3: 14x14 x 384", tag: "3x3 conv, stride 2", blocks: "10 blocks" }
    ];
    var stageEls = [];
    for (var i = 0; i < stages.length; i++) {
      var s = stages[i];
      var gg = S("g", {}, g);
      var ax = i === 0 ? 200 : stages[i - 1].x + stages[i - 1].sz + 40;
      var ar = arrow(g, ax, 270, s.x - 14, 270, C.teal);
      var parts = [gg, ar];
      parts.push(TX(g, (ax + s.x) / 2, 254, s.tag, { fs: 12, w: 700, fill: C.teal, anchor: "middle" }));
      S("rect", { x: s.x, y: 270 - s.sz / 2, width: s.sz, height: s.sz, rx: 5,
        fill: "#22303f", stroke: C.blue, "stroke-width": 2 }, gg);
      var n = Math.max(2, Math.round(s.sz / 14));
      var step2 = s.sz / n;
      for (var dx = 0; dx < n; dx++) for (var dy = 0; dy < n; dy++) {
        if ((dx + dy) % 2 === 0) S("rect", { x: s.x + dx * step2, y: 270 - s.sz / 2 + dy * step2,
          width: step2 - 1, height: step2 - 1, fill: C.dim, opacity: 0.55 }, gg);
      }
      TX(gg, s.x + s.sz / 2, 360, s.lab, { fs: 13, w: 700, fill: C.ink, anchor: "middle" });
      TX(gg, s.x + s.sz / 2, 382, s.blocks, { fs: 12, fill: C.sub, anchor: "middle" });
      stageEls.push(parts);
    }
    var counts = [["3136 tokens", 305], ["784 tokens", 525], ["196 tokens", 700]];
    var cntEls = [];
    for (i = 0; i < 3; i++) cntEls.push(TX(g, counts[i][1], 175, counts[i][0], { fs: 14, w: 700, fill: C.teal, anchor: "middle" }));
    var note = TX(g, 90, 450, "Unlike ViT's single 16x16 patch split, CvT downsamples gradually like a CNN, then attends inside each stage.", { fs: 14, fill: C.sub });
    fade([
      { at: 0.02, els: [img] },
      { at: 0.14, els: stageEls[0] },
      { at: 0.30, els: stageEls[1] },
      { at: 0.46, els: stageEls[2] },
      { at: 0.60, els: cntEls },
      { at: 0.72, els: [note] }
    ], t);
  });

// ---- Scene 3: squeezed K/V at stride 2 ----
step("Full-resolution queries, squeezed keys/values: attention cost drops from 6.55 to 4.53 GFLOPs",
  "Stage 1 keeps Q at the full 56x56 grid but projects K and V with stride-2 convolutions, so attention runs over a 28x28 grid: +0.3 accuracy back, -31% FLOPs.",
  function (g, t) {
    panel(g, 40, 110, 420, 280, "Q: full 56x56 grid");
    panel(g, 500, 110, 420, 280, "K, V: stride-2 squeezed 28x28");
    var q = [], r, c;
    for (r = 0; r < 8; r++) for (c = 0; c < 8; c++) {
      q.push(S("rect", { x: 90 + c * 42, y: 150 + r * 26, width: 40, height: 24, rx: 3,
        fill: C.blue, opacity: 0.55 }, g));
    }
    TX(g, 250, 375, "3136 queries", { fs: 14, w: 700, fill: C.blue, anchor: "middle" });
    var kv = [];
    for (r = 0; r < 4; r++) for (c = 0; c < 4; c++) {
      kv.push(S("rect", { x: 590 + c * 55, y: 175 + r * 50, width: 52, height: 46, rx: 3,
        fill: C.teal, opacity: 0.55 }, g));
    }
    TX(g, 700, 375, "784 key/value slots", { fs: 14, w: 700, fill: C.teal, anchor: "middle" });
    panel(g, 40, 405, 880, 90, "Attention FLOPs (Table 7, CvT-13 @224)");
    var b1 = S("rect", { x: 320, y: 425, width: 420, height: 20, rx: 4, fill: C.red, opacity: 0.8 }, g);
    var b2 = S("rect", { x: 320, y: 457, width: 290, height: 20, rx: 4, fill: C.teal, opacity: 0.85 }, g);
    var l1 = TX(g, 60, 440, "stride 1: 6.55 G  (82.3%)", { fs: 14, fill: C.sub });
    var l2 = TX(g, 60, 472, "stride 2: 4.53 G  (81.6%)", { fs: 14, fill: C.sub });
    fade([
      { at: 0.02, els: q },
      { at: 0.16, els: kv },
      { at: 0.30, els: [b1, l1] },
      { at: 0.46, els: [b2, l2] }
    ], t);
  });

// ---- Scene 4: positional encoding ablation ----
step("Convolutional embedding makes the position-embedding ablation disappear",
  "Table 5: removing PE costs DeiT-S 1.8 points but barely dents CvT-13 (81.5 vs 81.6) - the strided convolutions already inject spatial structure.",
  function (g, t) {
    panel(g, 40, 110, 880, 330, "Top-1 ImageNet, with vs without PE (Table 5)");
    var rows = [
      { n: "DeiT-S, with PE", v: 79.8, col: C.blue },
      { n: "DeiT-S, no PE", v: 78.0, col: C.red },
      { n: "CvT-13, with PE", v: 81.5, col: C.teal },
      { n: "CvT-13, no PE (default)", v: 81.6, col: C.teal }
    ];
    var bx = 380, sc = 38, els = [], i;
    for (i = 0; i < rows.length; i++) {
      var y = 160 + i * 56;
      els.push(TX(g, 60, y + 20, rows[i].n, { fs: 14, fill: C.sub }));
      els.push(S("rect", { x: bx, y: y, width: (rows[i].v - 74) * sc, height: 28, rx: 4,
        fill: rows[i].col, opacity: 0.85 }, g));
      els.push(TX(g, bx + (rows[i].v - 74) * sc + 10, y + 21, rows[i].v.toFixed(1) + "%",
        { fs: 14, w: 700, fill: rows[i].col }));
    }
    var d1 = chip(g, 120, 400, 260, "DeiT: PE worth +1.8", C.red);
    var d2 = chip(g, 560, 400, 300, "CvT: PE not needed at all", C.teal);
    fade([
      { at: 0.04, els: els.slice(0, 3) },
      { at: 0.20, els: els.slice(3, 6) },
      { at: 0.36, els: els.slice(6, 9) },
      { at: 0.52, els: els.slice(9) },
      { at: 0.68, els: [d1, d2] }
    ], t);
  });

// ---- Scene 5: per-stage projection staircase (Table 8) ----
step("Every stage needs its own convolutional projection: 80.6 -> 81.6 going deep",
  "Table 8: adding the conv projection to stage 1 alone gains +0.2, stages 1-2 gains +0.4, and all three stages (full CvT-13) reaches 81.6 - the win stacks per stage.",
  function (g, t) {
    panel(g, 40, 110, 880, 250, "Where the conv projection goes (stage blocks 1 / 2 / 10)");
    var rows = [
      { n: "none", v: 80.6 },
      { n: "stage 1 only", v: 80.8 },
      { n: "stages 1-2", v: 81.0 },
      { n: "all stages (=CvT-13)", v: 81.6 }
    ];
    var x0 = 120, step = 200, base = 320, sc = 460, i;
    var axis = S("line", { x1: x0, y1: base, x2: x0 + 720, y2: base, stroke: C.dim, "stroke-width": 1.5 }, g);
    var els = [axis], pts = [];
    for (i = 0; i < rows.length; i++) {
      var x = x0 + 60 + i * step;
      var h = (rows[i].v - 80.0) * sc;
      els.push(S("rect", { x: x, y: base - h, width: 110, height: h, rx: 4,
        fill: i === 3 ? C.teal : C.blue, opacity: i === 3 ? 0.9 : 0.6 }, g));
      els.push(TX(g, x + 55, base - h - 10, rows[i].v.toFixed(1), { fs: 15, w: 700,
        fill: i === 3 ? C.teal : C.ink, anchor: "middle" }));
      els.push(TX(g, x + 55, base + 24, rows[i].n, { fs: 12, fill: C.sub, anchor: "middle" }));
      if (i > 0) pts.push([x - step + 165, base - (rows[i - 1].v - 80.0) * sc - 4, x - 55, base - h - 4]);
    }
    var arrows = [];
    for (i = 0; i < pts.length; i++) arrows.push(arrow(g, pts[i][0], pts[i][1], pts[i][2], pts[i][3], C.teal));
    var note = TX(g, 90, 400, "Axis starts at 80.0% to make the steps visible; the deltas are +0.2 / +0.2 / +0.6.", { fs: 13, fill: C.dim });
    fade([
      { at: 0.04, els: els.slice(0, 4) },
      { at: 0.20, els: els.slice(4, 8) },
      { at: 0.36, els: els.slice(8, 12) },
      { at: 0.52, els: els.slice(12) },
      { at: 0.66, els: arrows },
      { at: 0.78, els: [note] }
    ], t);
  });

// ---- Scene 6: headline numbers ----
step("The headline: CvT-21 hits 82.5% with 32M params, beating DeiT-B at 37% of its size",
  "CvT-13 reaches 81.6% with 20M params; at 384 fine-tuning CvT-21 hits 83.3% (ImageNet-22k pretraining: 84.9%), all while staying in CNN-sized compute budgets.",
  function (g, t) {
    var big = S("g", {}, g);
    S("rect", { x: 40, y: 115, width: 380, height: 120, rx: 12, fill: C.teal, opacity: 0.12,
      stroke: C.teal, "stroke-width": 2 }, big);
    TX(big, 230, 175, "82.5%", { fs: 52, w: 800, fill: C.teal, anchor: "middle" });
    TX(big, 230, 212, "top-1, ImageNet-1k, 32M params", { fs: 14, fill: C.sub, anchor: "middle" });
    var c1 = chip(g, 460, 125, 230, "37% of DeiT-B params", C.blue);
    var c2 = chip(g, 710, 125, 190, "+0.7 over DeiT-B", C.teal);
    var c3 = chip(g, 460, 170, 230, "84.9% w/ 22k pretrain", C.purple);
    var c4 = chip(g, 710, 170, 190, "4.53 GFLOPs only", C.orange);
    panel(g, 40, 260, 880, 190, "Top-1 accuracy vs params (Table 3)");
    var rows = [["ResNet-50", 76.2, 25, C.dim], ["DeiT-S", 79.8, 22, C.blue],
      ["CvT-13", 81.6, 20, C.teal], ["DeiT-B", 81.8, 86, C.blue], ["CvT-21", 82.5, 32, C.teal]];
    var bx = 320, sc = 42, els = [], i;
    for (i = 0; i < rows.length; i++) {
      var y = 296 + i * 30;
      els.push(TX(g, 60, y + 16, rows[i][0] + " (" + rows[i][2] + "M)", { fs: 13, fill: C.sub }));
      els.push(S("rect", { x: bx, y: y, width: (rows[i][1] - 74) * sc, height: 18, rx: 4,
        fill: rows[i][3], opacity: 0.85 }, g));
      els.push(TX(g, bx + (rows[i][1] - 74) * sc + 8, y + 15, rows[i][1].toFixed(1) + "%",
        { fs: 12, w: 700, fill: rows[i][3] }));
    }
    var note = TX(g, 60, 462, "Same from-scratch recipe as DeiT: conv tokenization + hierarchical stages bought accuracy CNN-style.", { fs: 13, fill: C.dim });
    fade([
      { at: 0.02, els: [big] },
      { at: 0.16, els: [c1, c3] },
      { at: 0.30, els: [c2, c4] },
      { at: 0.44, els: els.slice(0, 6) },
      { at: 0.58, els: els.slice(6, 12) },
      { at: 0.72, els: els.slice(12) },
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
  titleTx = TX(svg, 40, 54, "CvT: bring convolutions into the Vision Transformer", { fs: 33, w: 800 });
  subTx = TX(svg, 40, 84, "CvT — Introducing Convolutions to Vision Transformers (ICCV 2021, arXiv 2103.15808)", { fs: 17, fill: C.sub });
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