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

// ---- Scene 1: the static-prompt failure ----
step("Scene 1 — CoOp's static context overfits base classes", "SUN397, 16 shots per class, base vs new class halves (Figure 1). CoOp gains +11.2 on base classes but LOSES 9.5 on new classes vs zero-shot; CoCoOp keeps both.", function (g, t) {
  var base = 408, maxH = 250, sc = 90;
  var groups = [
    { m: "Zero-shot CLIP", b: 69.36, n: 75.35, at: 0.05 },
    { m: "CoOp", b: 80.60, n: 65.89, at: 0.3 },
    { m: "CoCoOp", b: 79.74, n: 76.86, at: 0.55 }
  ];
  var bars = [];
  groups.forEach(function (o, i) {
    var gg = S("g", {}, g);
    var x = 190 + i * 240;
    var hb = maxH * o.b / sc, hn = maxH * o.n / sc;
    var r1 = S("rect", { x: x, y: base, width: 62, height: 0, rx: 5, fill: C.blue, opacity: 0.85 }, gg);
    var r2 = S("rect", { x: x + 74, y: base, width: 62, height: 0, rx: 5, fill: o.n < o.b - 8 ? C.red : C.teal, opacity: 0.85 }, gg);
    var v1 = TX(gg, x + 31, base - 10, o.b.toFixed(2), { fs: 16, w: 800, fill: C.blue, anchor: "middle" });
    var v2 = TX(gg, x + 105, base - 10, o.n.toFixed(2), { fs: 16, w: 800, fill: o.n < o.b - 8 ? C.red : C.teal, anchor: "middle" });
    TX(gg, x + 68, base + 26, o.m, { fs: 16, w: 700, fill: C.ink, anchor: "middle" });
    bars.push({ r1: r1, r2: r2, hb: hb, hn: hn, at: o.at });
  });
  S("line", { x1: 140, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
  var lg = S("g", {}, g);
  S("rect", { x: 40, y: 116, width: 14, height: 14, rx: 3, fill: C.blue }, lg);
  TX(lg, 60, 128, "Base classes (trained)", { fs: 14, fill: C.sub });
  S("rect", { x: 240, y: 116, width: 14, height: 14, rx: 3, fill: C.teal }, lg);
  TX(lg, 260, 128, "New classes (never trained)", { fs: 14, fill: C.sub });
  var warn = TX(g, 640, 128, "CoOp's red bar: below zero-shot!", { fs: 14, w: 700, fill: C.red });
  fade([{ at: 0.0, els: [lg] }, { at: 0.75, els: [warn] }], t);
  for (var i = 0; i < bars.length; i++) {
    var b = bars[i];
    var p = ease(clamp((t - b.at) / 0.22, 0, 1));
    b.r1.setAttribute("height", b.hb * p);
    b.r1.setAttribute("y", base - b.hb * p);
    b.r2.setAttribute("height", b.hn * p);
    b.r2.setAttribute("y", base - b.hn * p);
  }
});

// ---- Scene 2: static prompt vs conditional prompt ----
step("Scene 2 — CoOp: one prompt for all. CoCoOp: one prompt per image", "Top: CoOp concatenates shared context vectors with the frozen class embedding - every image gets the same text features. Bottom: a Meta-Net reads the image and adds a token pi to the context, rebuilding the prompt per image.", function (g, t) {
  // top row: CoOp
  var gTop = S("g", {}, g);
  panel(gTop, 40, 104, 880, 130, "CoOp — static context (shared by every image and class)");
  function tokRow(gg, y, labels, colors) {
    var els = [];
    for (var i = 0; i < labels.length; i++) {
      var x = 70 + i * 108;
      box(gg, x, y, 88, 34, colors[i]);
      TX(gg, x + 44, y + 23, labels[i], { fs: 14, w: 700, fill: colors[i], anchor: "middle" });
      els.push(gg.lastChild.previousSibling); // noop-safe
    }
    return els;
  }
  var l1 = ["v₁", "v₂", "⋯", "v_M", "cᵢ"];
  var c1 = [C.blue, C.blue, C.dim, C.blue, C.orange];
  tokRow(gTop, 148, l1, c1);
  box(gTop, 640, 148, 120, 34, C.sub); TX(gTop, 700, 171, "text encoder", { fs: 13, fill: C.sub, anchor: "middle" });
  arrow(gTop, 600, 165, 636, 165, C.sub);
  arrow(gTop, 760, 165, 800, 165, C.sub);
  TX(gTop, 812, 171, "g(tᵢ)", { fs: 15, w: 700, fill: C.sub });
  var note1 = TX(gTop, 70, 214, "Same vectors for every image → memorizes the base classes.", { fs: 14, fill: C.red });
  // bottom row: CoCoOp
  var gBot = S("g", {}, g);
  panel(gBot, 40, 250, 880, 190, "CoCoOp — conditional context (rebuilt for every image)");
  box(gBot, 70, 300, 88, 34, C.dim); TX(gBot, 114, 323, "v₁", { fs: 14, w: 700, fill: C.blue, anchor: "middle" });
  box(gBot, 170, 300, 88, 34, C.dim); TX(gBot, 214, 323, "v₂", { fs: 14, w: 700, fill: C.blue, anchor: "middle" });
  TX(gBot, 288, 323, "⋯", { fs: 16, fill: C.dim });
  box(gBot, 316, 300, 88, 34, C.dim); TX(gBot, 360, 323, "v_M", { fs: 14, w: 700, fill: C.blue, anchor: "middle" });
  var mn = S("g", {}, gBot);
  box(mn, 130, 380, 150, 34, C.purple); TX(mn, 205, 403, "Meta-Net h_θ(x)", { fs: 13, w: 700, fill: C.purple, anchor: "middle" });
  var piB = S("g", {}, gBot);
  box(piB, 320, 380, 60, 34, C.purple); TX(piB, 350, 403, "π", { fs: 16, w: 800, fill: C.purple, anchor: "middle" });
  arrow(gBot, 280, 397, 316, 397, C.purple);
  arrow(gBot, 350, 380, 114, 338, C.purple);
  arrow(gBot, 350, 380, 360, 338, C.purple);
  var cond = S("g", {}, gBot);
  box(cond, 440, 300, 96, 34, C.teal); TX(cond, 488, 323, "v₁+π", { fs: 13, w: 700, fill: C.teal, anchor: "middle" });
  TX(cond, 548, 323, "⋯", { fs: 16, fill: C.dim });
  box(cond, 566, 300, 96, 34, C.teal); TX(cond, 614, 323, "v_M+π", { fs: 13, w: 700, fill: C.teal, anchor: "middle" });
  box(cond, 690, 300, 88, 34, C.orange); TX(cond, 734, 323, "cᵢ (frozen)", { fs: 12, w: 700, fill: C.orange, anchor: "middle" });
  var te2 = S("g", {}, gBot);
  box(te2, 800, 300, 100, 34, C.sub); TX(te2, 850, 323, "text enc.", { fs: 13, fill: C.sub, anchor: "middle" });
  arrow(gBot, 778, 317, 796, 317, C.sub);
  arrow(gBot, 420, 317, 436, 317, C.teal);
  var img = S("g", {}, gBot);
  box(img, 60, 260 + 18, 0, 0, C.bg);
  var note2 = TX(gBot, 440, 403, "π = h_θ(image feature)  →  prompt depends on the image", { fs: 14, fill: C.teal });
  var note3 = TX(gBot, 440, 425, "One Meta-Net pass conditions the whole label set.", { fs: 13, fill: C.sub });
  fade([{ at: 0.02, els: [gTop] }, { at: 0.2, els: [note1] }, { at: 0.4, els: [gBot] }, { at: 0.65, els: [mn, piB] }, { at: 0.8, els: [cond, note2, note3] }], t);
});

// ---- Scene 3: inside the Meta-Net, one token for all ----
step("Scene 3 — Meta-Net: a 16× bottleneck that emits one token", "Left: Linear-ReLU-Linear squeezing the image feature 16x and back - the whole conditioning path is ~33k parameters. Right: the single token pi is added to every context position and reused for every class prompt.", function (g, t) {
  var gL = S("g", {}, g);
  panel(gL, 40, 108, 430, 330, "Meta-Net architecture (Figure 2, left)");
  var chain = [
    { s: "x  (image feature)", w: 300, cc: C.dim },
    { s: "Linear  d → d/16", w: 240, cc: C.purple },
    { s: "ReLU", w: 180, cc: C.purple },
    { s: "Linear  d/16 → d", w: 240, cc: C.purple },
    { s: "π  (meta token)", w: 300, cc: C.teal }
  ];
  var chEls = [];
  chain.forEach(function (c, i) {
    var gg = S("g", {}, gL);
    var y = 150 + i * 54;
    box(gg, 255 - c.w / 2, y, c.w, 36, c.cc);
    TX(gg, 255, y + 24, c.s, { fs: 13, w: 700, fill: c.cc, anchor: "middle" });
    if (i < chain.length - 1) arrow(gg, 255, y + 36, 255, y + 50, C.sub);
    chEls.push({ at: 0.05 + i * 0.12, els: [gg] });
  });
  var cap = TX(gL, 70, 428, "16× hidden bottleneck → ~33k extra params", { fs: 13, fill: C.sub });
  chEls.push({ at: 0.75, els: [cap] });
  var gR = S("g", {}, g);
  panel(gR, 500, 108, 420, 330, "One π, everywhere");
  var piG = S("g", {}, gR);
  box(piG, 540, 240, 110, 44, C.teal); TX(piG, 595, 268, "π = h_θ(x)", { fs: 15, w: 800, fill: C.teal, anchor: "middle" });
  var tgts = [
    { s: "v₁ + π", y: 160 }, { s: "v₂ + π", y: 216 }, { s: "⋯", y: 262 }, { s: "v_M + π", y: 300 }
  ];
  var tEls = [];
  tgts.forEach(function (o, i) {
    var gg = S("g", {}, gR);
    if (o.s !== "⋯") {
      box(gg, 760, o.y, 110, 34, C.blue);
      TX(gg, 815, o.y + 23, o.s, { fs: 13, w: 700, fill: C.blue, anchor: "middle" });
      arrow(gR, 650, 262, 756, o.y + 17, C.purple);
    } else {
      TX(gg, 815, o.y + 23, "⋯", { fs: 16, fill: C.dim, anchor: "middle" });
    }
    tEls.push({ at: 0.4 + i * 0.1, els: [gg] });
  });
  var reuse = TX(gR, 540, 370, "…and the SAME π is prepended to all K class prompts:", { fs: 13, fill: C.sub });
  var prG = S("g", {}, gR);
  box(prG, 540, 384, 340, 34, C.orange);
  TX(prG, 710, 406, "tᵢ(x) = [v₁(x) … v_M(x), cᵢ]", { fs: 13, w: 700, fill: C.orange, anchor: "middle" });
  fade([{ at: 0.02, els: [piG] }].concat(chEls, tEls, [{ at: 0.85, els: [reuse, prG] }]), t);
});
// ---- Scene 4: what trains and what stays frozen ----
step("Scene 4 — Training: CLIP frozen, context + Meta-Net updated", "Cross-entropy on 16 shots per base class updates only the context vectors and the Meta-Net. Because prompts differ per image, the text encoder runs per image: batch size 1, 10 epochs.", function (g, t) {
  var gF = S("g", {}, g);
  panel(gF, 40, 108, 300, 200, "Frozen (no gradients)");
  box(gF, 70, 150, 240, 44, C.dim, "6 4");
  TX(gF, 190, 177, "CLIP image encoder", { fs: 14, fill: C.dim, anchor: "middle" });
  box(gF, 70, 220, 240, 44, C.dim, "6 4");
  TX(gF, 190, 247, "CLIP text encoder  g(·)", { fs: 14, fill: C.dim, anchor: "middle" });
  var gT = S("g", {}, g);
  panel(gT, 380, 108, 260, 200, "Trainable (~33k params)");
  var cv = S("g", {}, gT);
  box(cv, 410, 150, 200, 44, C.blue);
  TX(cv, 510, 177, "context vectors {vₘ}", { fs: 14, w: 700, fill: C.blue, anchor: "middle" });
  var th = S("g", {}, gT);
  box(th, 410, 220, 200, 44, C.purple);
  TX(th, 510, 247, "Meta-Net θ", { fs: 14, w: 700, fill: C.purple, anchor: "middle" });
  var gL = S("g", {}, g);
  panel(gL, 680, 108, 240, 200, "Objective");
  var ce = S("g", {}, gL);
  box(ce, 710, 150, 180, 44, C.orange);
  TX(ce, 800, 170, "cross-entropy", { fs: 14, w: 700, fill: C.orange, anchor: "middle" });
  TX(ce, 800, 188, "16 shots × base classes", { fs: 11, fill: C.sub, anchor: "middle" });
  arrow(gL, 710, 190, 640, 240, C.orange);
  arrow(gL, 710, 172, 614, 172, C.orange);
  var flow = S("g", {}, g);
  var stepsTx = ["1. image → x", "2. π = h_θ(x)", "3. prompts tᵢ(x)", "4. sim + softmax", "5. loss → update {vₘ}, θ"];
  stepsTx.forEach(function (s, i) {
    var gg = S("g", {}, flow);
    TX(gg, 80 + i * 175, 360, s, { fs: 14, w: 700, fill: C.ink, anchor: "middle" });
    if (i < 4) TX(gg, 80 + i * 175 + 87, 360, "→", { fs: 16, fill: C.dim, anchor: "middle" });
  });
  var chips = S("g", {}, g);
  var k1 = chip(chips, 80, 390, 330, "batch size 1: prompt differs per image", C.red);
  var k2 = chip(chips, 430, 390, 250, "M = 4, init 'a photo of a'", C.blue);
  var k3 = chip(chips, 700, 390, 200, "3 runs averaged", C.teal);
  fade([{ at: 0.02, els: [gF] }, { at: 0.2, els: [gT] }, { at: 0.38, els: [gL] }, { at: 0.58, els: [flow] }, { at: 0.78, els: [chips] }], t);
});

// ---- Scene 5: unseen-class gains on all 11 datasets ----
step("Scene 5 — CoCoOp beats CoOp on unseen classes: 11 out of 11", "Absolute improvement in new-class accuracy over CoOp (Figure 3a): UCF101 +17.40 down to FGVCAircraft +1.41. No dataset regresses; base-class losses stay mostly under 3% (Figure 3b).", function (g, t) {
  var rows = [
    ["UCF101", 17.40], ["DTD", 14.82], ["StanfordCars", 13.19], ["Flowers102", 12.08],
    ["SUN397", 10.97], ["Food101", 9.03], ["EuroSAT", 5.30], ["Caltech101", 4.00],
    ["ImageNet", 2.55], ["OxfordPets", 2.40], ["FGVCAircraft", 1.41]
  ];
  var y0 = 116, rh = 29, x0 = 190, maxW = 620, maxV = 17.40;
  var items = [];
  rows.forEach(function (r, i) {
    var gg = S("g", {}, g);
    TX(gg, x0 - 12, y0 + i * rh + 16, r[0], { fs: 13, w: 700, fill: C.ink, anchor: "end" });
    var w = maxW * r[1] / maxV;
    var bar = S("rect", { x: x0, y: y0 + i * rh, width: 0, height: 18, rx: 4, fill: C.teal, opacity: 0.85 }, gg);
    var vt = TX(gg, x0 + w + 8, y0 + i * rh + 15, "+" + r[1].toFixed(2), { fs: 13, w: 800, fill: C.teal });
    items.push({ bar: bar, vt: vt, w: w, at: 0.04 + i * 0.06 });
  });
  var hd = TX(g, 190, 104, "Δ new-class accuracy, CoCoOp − CoOp (%)", { fs: 14, w: 700, fill: C.sub });
  items.push({ at: 0.0, els: [hd] });
  fade(items.map(function (o) { return o.els ? o : { at: o.at, els: [o.vt] }; }), t);
  for (var i = 0; i < items.length; i++) {
    var o = items[i];
    if (!o.bar) continue;
    var p = ease(clamp((t - o.at) / 0.22, 0, 1));
    o.bar.setAttribute("width", o.w * p);
    o.vt.setAttribute("x", x0 + o.w * p + 8);
    o.vt.setAttribute("opacity", p);
  }
});

// ---- Scene 6: conditioning, not capacity ----
step("Scene 6 — It is the conditioning, not the parameter count", "Table 5: tripling CoOp's context to 60 tokens (30,720 params) makes it WORSE; CoCoOp's 34,816-param conditioning is best. Cross-dataset transfer and domain generalization agree (Tables 2-3).", function (g, t) {
  var gL = S("g", {}, g);
  panel(gL, 40, 108, 460, 240, "ImageNet base-to-new (Table 5)");
  var rows = [
    { n: "CoOp ctx=4", p: "2,048", h: 71.92, cc: C.blue },
    { n: "CoOp ctx=60", p: "30,720", h: 70.34, cc: C.dim },
    { n: "CoCoOp", p: "34,816", h: 73.10, cc: C.teal }
  ];
  var items = [];
  rows.forEach(function (r, i) {
    var gg = S("g", {}, gL);
    var y = 150 + i * 62;
    TX(gg, 70, y + 4, r.n, { fs: 14, w: 700, fill: C.ink });
    TX(gg, 70, y + 24, r.p + " params", { fs: 11, fill: C.dim });
    var w = 250 * (r.h - 69) / 5;
    var bar = S("rect", { x: 200, y: y - 6, width: 0, height: 22, rx: 4, fill: r.cc, opacity: 0.85 }, gg);
    var vt = TX(gg, 200 + w + 8, y + 11, "H " + r.h.toFixed(2), { fs: 14, w: 800, fill: r.cc });
    items.push({ bar: bar, vt: vt, w: w, at: 0.06 + i * 0.12 });
  });
  TX(gL, 200, 336, "H scale starts at 69 — bigger static context LOSES accuracy.", { fs: 12, fill: C.sub });
  var gR = S("g", {}, g);
  panel(gR, 530, 108, 390, 240, "Beyond one dataset");
  var t2 = S("g", {}, gR);
  TX(t2, 560, 160, "Cross-dataset (10 targets):", { fs: 14, w: 700, fill: C.ink });
  TX(t2, 560, 186, "avg 63.88 (CoOp) → 65.74 (CoCoOp)", { fs: 14, fill: C.teal });
  TX(t2, 560, 210, "FGVCAircraft +4.47, DTD +3.81", { fs: 13, fill: C.sub });
  var t3 = S("g", {}, gR);
  TX(t3, 560, 250, "Domain generalization:", { fs: 14, w: 700, fill: C.ink });
  TX(t3, 560, 276, "wins on ImageNet-Sketch / -A / -R", { fs: 14, fill: C.teal });
  TX(t3, 560, 300, "(slightly behind on ImageNetV2)", { fs: 13, fill: C.sub });
  var t4 = S("g", {}, gR);
  TX(t4, 560, 332, "Class-incremental: 69.13 vs CoOp 65.55,", { fs: 13, fill: C.sub });
  TX(t4, 560, 350, "CLIP 65.22 (Table 4)", { fs: 13, fill: C.sub });
  var k1 = chip(g, 170, 380, 300, "one conditional token > 15× more static tokens", C.purple);
  var k2 = chip(g, 500, 380, 300, "conditioning transfers across datasets & domains", C.teal);
  fade(items.map(function (o) { return { at: o.at, els: [o.vt] }; })
    .concat([{ at: 0.0, els: [gL] }, { at: 0.35, els: [t2, t3, t4] }, { at: 0.8, els: [k1, k2] }]), t);
  for (var i = 0; i < items.length; i++) {
    var o = items[i];
    var p = ease(clamp((t - o.at) / 0.22, 0, 1));
    o.bar.setAttribute("width", o.w * p);
    o.vt.setAttribute("x", 200 + o.w * p + 8);
    o.vt.setAttribute("opacity", p);
  }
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
  titleTx = TX(svg, 40, 54, "CoCoOp: a prompt that reads the image", { fs: 33, w: 800 });
  subTx = TX(svg, 40, 84, "Conditional Prompt Learning for Vision-Language Models (CVPR 2022, arXiv 2203.05557)", { fs: 17, fill: C.sub });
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