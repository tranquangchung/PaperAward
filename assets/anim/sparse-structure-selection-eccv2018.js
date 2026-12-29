/* PaperAward animation — Sparse Structure Selection (ECCV 2018)
   id: sparse-structure-selection-eccv2018 · vanilla JS + inline SVG, no libraries. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: "#9aa8b6", "font-size": 16 };
    for (var k in attrs) a[k] = attrs[k];
    var t = S("text", a, parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }


step("One ordinary training run starts from a big network.", "ResNet-50 baseline: 23.88% top-1, 25.5M params, 4.089B FLOPs (Table 2).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  var title = F(TX(g, 42, 130, "Baseline: ResNet-50", { "font-size": 24, "font-weight": 700, fill: C.ink }), 0);
  var stages = [[3, "conv2"], [4, "conv3"], [6, "conv4"], [3, "conv5"]];
  var y0 = 170;
  for (var s = 0; s < stages.length; s++) {
    var n = stages[s][0];
    var lbl = F(TX(g, 42, y0 + 26, stages[s][1], { "font-size": 16, fill: C.sub }), 0.1 * s);
    var row = S("g", {}, g);
    for (var b = 0; b < n; b++) {
      S("rect", { x: 130 + b * 64, y: y0, width: 52, height: 34, rx: 7, fill: "#16202b", stroke: C.line }, row);
    }
    F(row, 0.1 * s + 0.05);
    if (s < stages.length - 1) {
      S("line", { x1: 42, y1: y0 + 40, x2: 520, y2: y0 + 40, stroke: C.line, "stroke-dasharray": "3 5" }, row);
    }
    y0 += 78;
  }
  var card = F(S("rect", { x: 600, y: 150, width: 320, height: 290, rx: 12, fill: "#131b24", stroke: C.line }, g), 0.2);
  var c1 = F(TX(g, 624, 190, "Cost of depth", { "font-size": 20, "font-weight": 700, fill: C.teal }), 0.3);
  var lines = [["Params", "25.5M"], ["FLOPs", "4.089B"], ["Top-1 error", "23.88%"]];
  for (var i = 0; i < lines.length; i++) {
    F(TX(g, 624, 234 + i * 44, lines[i][0], { "font-size": 16, fill: C.sub }), 0.4 + 0.08 * i);
    F(TX(g, 780, 234 + i * 44, lines[i][1], { "font-size": 18, "font-weight": 700, fill: C.ink }), 0.4 + 0.08 * i);
  }
  var c2 = F(TX(g, 624, 388, "Hand-designed smaller nets need", { "font-size": 15, fill: C.dim }), 0.7);
  var c3 = F(TX(g, 624, 412, "expert trials; SSS learns it instead.", { "font-size": 15, fill: C.dim }), 0.75);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


step("Every structure gets one learnable knob, the scaling factor lambda.", "All lambda start at 1, so the model is exactly the baseline at step 0.", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 130, "Inside a residual block", { "font-size": 24, "font-weight": 700, fill: C.ink }), 0);
  var ay = 230;
  F(S("circle", { cx: 70, cy: ay, r: 9, fill: C.blue }, g), 0.1);
  F(TX(g, 58, ay + 34, "r(i)", { "font-size": 15, fill: C.sub }), 0.12);
  F(S("line", { x1: 79, y1: ay, x2: 165, y2: ay, stroke: C.sub, "stroke-width": 2 }, g), 0.15);
  F(S("rect", { x: 165, y: ay - 28, width: 110, height: 56, rx: 10, fill: "#16202b", stroke: C.line }, g), 0.2);
  F(TX(g, 192, ay + 7, "F(·, W)", { "font-size": 18, fill: C.ink }), 0.22);
  F(S("line", { x1: 275, y1: ay, x2: 360, y2: ay, stroke: C.sub, "stroke-width": 2 }, g), 0.3);
  var lam = F(S("rect", { x: 360, y: ay - 28, width: 84, height: 56, rx: 10, fill: "#0f2a22", stroke: C.teal, "stroke-width": 2 }, g), 0.4);
  F(TX(g, 386, ay + 8, "× λ", { "font-size": 24, "font-weight": 700, fill: C.teal }), 0.42);
  F(S("line", { x1: 444, y1: ay, x2: 520, y2: ay, stroke: C.sub, "stroke-width": 2 }, g), 0.5);
  F(S("circle", { cx: 545, cy: ay, r: 13, fill: "none", stroke: C.sub, "stroke-width": 2 }, g), 0.55);
  F(TX(g, 539, ay + 6, "+", { "font-size": 18, "font-weight": 700, fill: C.sub }), 0.56);
  F(TX(g, 575, ay + 6, "→ r(i+1)", { "font-size": 16, fill: C.sub }), 0.58);
  F(S("path", { d: "M 70 " + (ay + 12) + " Q 300 " + (ay + 96) + " 533 " + (ay + 14), fill: "none", stroke: C.blue, "stroke-width": 2, "stroke-dasharray": "5 5" }, g), 0.65);
  var eq = F(TX(g, 42, 420, "r(i+1) = r(i) + λ · F(r(i), W)      (one scalar λ per block, group, or neuron)", { "font-size": 19, fill: C.ink }), 0.75);
  var card = F(S("rect", { x: 640, y: 130, width: 280, height: 250, rx: 12, fill: "#131b24", stroke: C.line }, g), 0.3);
  F(TX(g, 664, 168, "One scalar controls", { "font-size": 19, "font-weight": 700, fill: C.orange }), 0.45);
  F(TX(g, 664, 200, "a whole structure:", { "font-size": 16, fill: C.sub }), 0.5);
  F(TX(g, 664, 236, "λ = 1  →  structure intact", { "font-size": 16, fill: C.ink }), 0.6);
  F(TX(g, 664, 268, "λ = 0  →  output is zero,", { "font-size": 16, fill: C.ink }), 0.65);
  F(TX(g, 664, 296, "so it can be deleted", { "font-size": 16, fill: C.ink }), 0.7);
  F(TX(g, 664, 340, "l1 penalty γ·‖λ‖₁ added to loss", { "font-size": 15, fill: C.dim }), 0.8);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


step("The L1 penalty is applied exactly by soft-thresholding each factor.", "Small values snap to exactly 0; large values shrink by ηγ per step.", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 130, "Soft-threshold S(z) = sign(z) · max(0, |z| − ηγ)", { "font-size": 22, "font-weight": 700, fill: C.ink }), 0);
  var ox = 120, oy = 420, sx = 420, sy = -1.6;
  F(S("line", { x1: ox, y1: oy, x2: ox + 560, y2: oy, stroke: C.line, "stroke-width": 2 }, g), 0.1);
  F(S("line", { x1: ox + 280, y1: oy, x2: ox + 280, y2: 170, stroke: C.line, "stroke-width": 2 }, g), 0.1);
  F(TX(g, ox + 548, oy + 26, "z", { "font-size": 16, fill: C.sub }), 0.12);
  F(TX(g, ox + 292, 182, "S(z)", { "font-size": 16, fill: C.sub }), 0.12);
  var thL = F(TX(g, ox + 120, oy - 14, "−ηγ", { "font-size": 16, fill: C.orange }), 0.3);
  var thR = F(TX(g, ox + 400, oy - 14, "+ηγ", { "font-size": 16, fill: C.orange }), 0.3);
  F(S("line", { x1: ox + 148, y1: oy - 20, x2: ox + 148, y2: oy, stroke: C.orange, "stroke-dasharray": "4 4" }, g), 0.32);
  F(S("line", { x1: ox + 412, y1: oy - 20, x2: ox + 412, y2: oy, stroke: C.orange, "stroke-dasharray": "4 4" }, g), 0.32);
  F(S("line", { x1: ox, y1: oy, x2: ox + 148, y2: oy, stroke: C.teal, "stroke-width": 4 }, g), 0.5);
  F(S("line", { x1: ox + 412, y1: oy, x2: ox + 560, y2: oy - 225, stroke: C.teal, "stroke-width": 4 }, g), 0.55);
  var flat = F(TX(g, ox + 12, oy - 40, "output = 0", { "font-size": 17, "font-weight": 700, fill: C.red }), 0.65);
  var slp = F(TX(g, ox + 416, oy - 232, "slope 1, shifted down", { "font-size": 14, fill: C.sub }), 0.7);
  var card = F(S("rect", { x: 700, y: 150, width: 220, height: 240, rx: 12, fill: "#131b24", stroke: C.line }, g), 0.35);
  F(TX(g, 722, 186, "Why exact?", { "font-size": 19, "font-weight": 700, fill: C.teal }), 0.45);
  F(TX(g, 722, 218, "Soft-threshold is the", { "font-size": 15, fill: C.ink }), 0.55);
  F(TX(g, 722, 244, "closed-form solution of", { "font-size": 15, fill: C.ink }), 0.6);
  F(TX(g, 722, 270, "loss + γ‖λ‖₁ — the", { "font-size": 15, fill: C.ink }), 0.65);
  F(TX(g, 722, 296, "proximal step. Small", { "font-size": 15, fill: C.ink }), 0.7);
  F(TX(g, 722, 322, "factors die completely.", { "font-size": 15, fill: C.ink }), 0.75);
  F(TX(g, 722, 356, "l1 shrinks; it kills.", { "font-size": 14, fill: C.dim }), 0.8);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


step("When a factor reaches zero, the block is deleted after training.", "A zero output contributes nothing downstream, so removal is free.", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 130, "λ = 0: the block becomes identity", { "font-size": 24, "font-weight": 700, fill: C.ink }), 0);
  var ay = 240;
  F(S("circle", { cx: 70, cy: ay, r: 9, fill: C.blue }, g), 0.1);
  F(S("line", { x1: 79, y1: ay, x2: 165, y2: ay, stroke: C.sub, "stroke-width": 2 }, g), 0.12);
  F(S("rect", { x: 165, y: ay - 28, width: 110, height: 56, rx: 10, fill: "#10151b", stroke: C.dim, "stroke-dasharray": "4 4" }, g), 0.2);
  F(TX(g, 192, ay + 7, "F(·, W)", { "font-size": 18, fill: C.dim }), 0.22);
  F(S("line", { x1: 165, y1: ay - 28, x2: 275, y2: ay + 28, stroke: C.red, "stroke-width": 3 }, g), 0.5);
  F(S("line", { x1: 275, y1: ay - 28, x2: 165, y2: ay + 28, stroke: C.red, "stroke-width": 3 }, g), 0.52);
  F(S("line", { x1: 275, y1: ay, x2: 360, y2: ay, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "4 4" }, g), 0.25);
  F(S("rect", { x: 360, y: ay - 28, width: 84, height: 56, rx: 10, fill: "#10151b", stroke: C.red, "stroke-width": 2 }, g), 0.3);
  F(TX(g, 384, ay + 8, "× 0", { "font-size": 24, "font-weight": 700, fill: C.red }), 0.32);
  F(S("line", { x1: 444, y1: ay, x2: 520, y2: ay, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "4 4" }, g), 0.27);
  F(S("circle", { cx: 545, cy: ay, r: 13, fill: "none", stroke: C.sub, "stroke-width": 2 }, g), 0.35);
  F(TX(g, 539, ay + 6, "+", { "font-size": 18, "font-weight": 700, fill: C.sub }), 0.36);
  F(TX(g, 575, ay + 6, "→ r(i+1)", { "font-size": 16, fill: C.sub }), 0.38);
  var skip = F(S("path", { d: "M 70 " + (ay + 12) + " Q 300 " + (ay + 100) + " 533 " + (ay + 14), fill: "none", stroke: C.teal, "stroke-width": 4 }, g), 0.6);
  var note = F(TX(g, 42, 420, "Adding r(i) alone: the shortened network keeps working; delete λ = 0 filters, groups, or blocks.", { "font-size": 17, fill: C.ink }), 0.7);
  var card = F(S("rect", { x: 640, y: 140, width: 280, height: 230, rx: 12, fill: "#131b24", stroke: C.line }, g), 0.4);
  F(TX(g, 664, 178, "Learned depth", { "font-size": 19, "font-weight": 700, fill: C.orange }), 0.5);
  F(TX(g, 664, 214, "ResNet-50  →  41 / 32 / 26", { "font-size": 16, fill: C.ink }), 0.6);
  F(TX(g, 664, 246, "ResNeXt-50  →  41 / 38 / 35", { "font-size": 16, fill: C.ink }), 0.65);
  F(TX(g, 664, 286, "Depth is chosen by the data,", { "font-size": 15, fill: C.dim }), 0.7);
  F(TX(g, 664, 312, "not by an expert.", { "font-size": 15, fill: C.dim }), 0.75);
  F(TX(g, 664, 348, "All from ONE training pass.", { "font-size": 16, "font-weight": 700, fill: C.teal }), 0.8);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


step("Factors are updated by accelerated proximal gradient descent (APG).", "Same training loop; the proximal step replaces hand-thresholding.", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 130, "One update, ten lines of MXNet", { "font-size": 24, "font-weight": 700, fill: C.ink }), 0);
  F(S("rect", { x: 42, y: 160, width: 560, height: 250, rx: 12, fill: "#10151b", stroke: C.line }, g), 0.1);
  var mono = { "font-family": "Consolas, Menlo, monospace", "font-size": 17 };
  F(TX(g, 70, 205, "z    = lambda' - eta * grad(G(lambda'))", mono, C.ink), 0.2);
  F(TX(g, 70, 245, "s    = sign(z) * max(0, |z| - eta*gamma)", mono, C.teal), 0.3);
  F(TX(g, 70, 285, "mom  = s - lambda' + 0.9 * mom", mono, C.ink), 0.4);
  F(TX(g, 70, 325, "lambda' = s + 0.9 * mom", { "font-family": "Consolas, Menlo, monospace", "font-size": 17, "font-weight": 700 }, C.orange), 0.5);
  F(TX(g, 70, 375, "line 2 is exactly the soft-threshold of scene 3", { "font-size": 14, fill: C.dim }), 0.55);
  var card = F(S("rect", { x: 640, y: 160, width: 280, height: 250, rx: 12, fill: "#131b24", stroke: C.line }, g), 0.3);
  F(TX(g, 664, 198, "Why momentum?", { "font-size": 19, "font-weight": 700, fill: C.teal }), 0.4);
  F(TX(g, 664, 232, "Plain ISTA failed to converge", { "font-size": 15, fill: C.ink }), 0.5);
  F(TX(g, 664, 258, "training from scratch.", { "font-size": 15, fill: C.ink }), 0.55);
  F(TX(g, 664, 292, "Plain SGD needed a hard", { "font-size": 15, fill: C.ink }), 0.6);
  F(TX(g, 664, 318, "threshold at 0.0001 to zero", { "font-size": 15, fill: C.ink }), 0.65);
  F(TX(g, 664, 344, "tiny factors (Table 6).", { "font-size": 15, fill: C.ink }), 0.7);
  F(TX(g, 664, 382, "Momentum fixes both.", { "font-size": 15, "font-weight": 700, fill: C.teal }), 0.75);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


step("One pass prunes ResNet-50 into several working variants.", "Shorter and faster, with accuracy matching hand-pruned nets.", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 128, "ResNet on ImageNet: FLOPs after one training pass", { "font-size": 21, "font-weight": 700, fill: C.ink }), 0);
  var rows = [
    ["ResNet-50 (baseline)", 4.089, "23.88%", C.sub],
    ["ResNet-41  (ours)", 3.473, "24.56%", C.teal],
    ["ResNet-32  (ours)", 2.818, "25.82%", C.teal],
    ["ResNet-26  (ours)", 2.329, "28.18%", C.orange]
  ];
  var bx = 240, bw = 350, by = 170, bh = 44, bgap = 64, scale = bw / 4.089;
  var bars = [];
  for (var i = 0; i < rows.length; i++) {
    var y = by + i * bgap;
    F(TX(g, 42, y + 28, rows[i][0], { "font-size": 16, fill: C.ink }), 0.05 * i);
    F(S("rect", { x: bx, y: y, width: bw, height: bh, rx: 8, fill: "#10151b", stroke: C.line }, g), 0.05 * i);
    var r = F(S("rect", { x: bx, y: y, width: 0, height: bh, rx: 8, fill: rows[i][3], opacity: 0.85 }, g), 0.1);
    bars.push([r, rows[i][1] * scale, 0.15 + 0.08 * i]);
    var lab = F(TX(g, bx + 12, y + 28, "", { "font-size": 15, "font-weight": 700, fill: "#0e1217" }), 0.2);
    lab.__num = rows[i][1] + "B FLOPs · " + rows[i][2] + " top-1";
    els.push([lab, 0.55 + 0.05 * i]);
  }
  function paintLabels(t) {
    for (var k = 0; k < bars.length; k++) {
      var w = bars[k][1] * ease(clamp(2 * t - bars[k][2] - 0.25, 0, 1));
      bars[k][0].setAttribute("width", w);
      var lab = bars[k][0].nextSibling;
      lab.setAttribute("x", bx + w + 10);
      lab.setAttribute("fill", C.ink);
      lab.setAttribute("opacity", ease(clamp(2 * t - 0.7, 0, 1)));
      if (lab.textContent !== lab.__num) lab.textContent = lab.__num;
    }
  }
  var card = F(S("rect", { x: 42, y: 430, width: 876, height: 56, rx: 10, fill: "#131b24", stroke: C.line }, g), 0.4);
  var cmp = F(TX(g, 60, 466, "Compare (Table 4): pruned ResNet-34 [24] reaches 27.44% at 3.080B FLOPs — ResNet-32 needs no hand-pruning.", { "font-size": 15, fill: C.sub }), 0.5);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); paintLabels(t); } };
});


step("Headline: one training pass, no retraining, half the parameters.", "SSS turns depth reduction into a byproduct of normal training.", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 42, 128, "Result: ResNeXt-50 → ResNeXt-41", { "font-size": 24, "font-weight": 700, fill: C.ink }), 0);
  F(S("rect", { x: 42, y: 160, width: 460, height: 240, rx: 14, fill: "#131b24", stroke: C.teal, "stroke-width": 2 }, g), 0.1);
  F(TX(g, 70, 240, "24.07%", { "font-size": 64, "font-weight": 800, fill: C.teal }), 0.2);
  F(TX(g, 70, 280, "top-1 error, ResNeXt-41 (Table 2)", { "font-size": 17, fill: C.ink }), 0.3);
  F(TX(g, 70, 320, "vs 22.43% for the full ResNeXt-50", { "font-size": 16, fill: C.sub }), 0.4);
  F(TX(g, 70, 360, "after ONE training pass — no retrain", { "font-size": 16, fill: C.sub }), 0.45);
  F(S("rect", { x: 530, y: 160, width: 390, height: 110, rx: 12, fill: "#10151b", stroke: C.line }, g), 0.3);
  F(TX(g, 552, 200, "12.4M parameters", { "font-size": 21, "font-weight": 700, fill: C.orange }), 0.4);
  F(TX(g, 552, 236, "half of ResNeXt-50 (25.0M)", { "font-size": 15, fill: C.sub }), 0.45);
  F(S("rect", { x: 530, y: 290, width: 390, height: 110, rx: 12, fill: "#10151b", stroke: C.line }, g), 0.5);
  F(TX(g, 552, 330, "3.234B FLOPs  vs  4.230B", { "font-size": 21, "font-weight": 700, fill: C.blue }), 0.55);
  F(TX(g, 552, 366, "23% less compute for 1.6pt error", { "font-size": 15, fill: C.sub }), 0.6);
  var strip = F(S("rect", { x: 42, y: 430, width: 876, height: 56, rx: 10, fill: "#131b24", stroke: C.line }, g), 0.6);
  var stripT = F(TX(g, 60, 466, "Also: VGG-16 pruned to 31.47% at 7.667B FLOPs · PeleeNet down to 32.81% · ResNet-164: 2.5x faster, ~2% loss.", { "font-size": 15, fill: C.sub }), 0.7);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});


  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, rx: 10, fill: C.bg }, svg);
  TX(svg, 40, 54, "Sparse Structure Selection: pruning learned in one pass", { "font-size": 26, "font-weight": 800, fill: C.ink });
  TX(svg, 40, 84, "Huang & Wang (ECCV 2018) · TuSimple · Data-Driven Sparse Structure Selection", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { st: st, g: grp, api: st.build(grp) };
    });
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px}" +
      ".pwa-nav{background:#3b82f6;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-size:15px;cursor:pointer}" +
      ".pwa-play{background:#2dd4bf;color:#0e1217;border:0;border-radius:8px;padding:8px 14px;font-size:15px;font-weight:700;cursor:pointer}";
    document.head.appendChild(style);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;line-height:1.35";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim;
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var q = new URLSearchParams(window.location.search);
    var qStep = parseInt(q.get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].st.footer;
      capTx.textContent = scenes[idx].st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) {
          t = 0;
          idx = (idx + 1) % scenes.length;
        }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    prevB.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 0; playing = true; last = null; };
    nextB.onclick = function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; last = null; };
    playB.onclick = function () { playing = !playing; last = null; };
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      if (style.parentNode) style.parentNode.removeChild(style);
    };
    render();
    raf = requestAnimationFrame(tick);
  }
  window.PaperAnim = { mount: mount };
})();
