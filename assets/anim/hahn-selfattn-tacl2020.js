(function () {
"use strict";
var NS = "http://www.w3.org/2000/svg";
var C = {bg:"#0e1217", ink:"#eef3f8", sub:"#9aa8b6", dim:"#66737f", line:"#27313d", teal:"#2dd4a7", red:"#f4587a", orange:"#f5a623", blue:"#5aa7f0", purple:"#c084fc", pink:"#f9a8d4", panel:"#141b23"};

function S(tag, attrs, parent) {
  var e = document.createElementNS(NS, tag);
  for (var k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function TX(parent, x, y, str, opts) {
  opts = opts || {};
  var e = S("text", {x: x, y: y, fill: opts.fill || C.ink, "font-size": opts.fs || 15,
    "font-weight": opts.w || 400, "text-anchor": opts.anchor || "start",
    "font-family": "ui-monospace, Menlo, Consolas, monospace"}, parent);
  e.textContent = str;
  return e;
}
function clamp(t) { return t < 0 ? 0 : (t > 1 ? 1 : t); }
function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }
function fade(els, t) {
  for (var i = 0; i < els.length; i++) {
    var o = typeof t === "number" ? t : 1;
    els[i].setAttribute("opacity", o);
  }
}
function panel(g, x, y, w, h, label, color) {
  var p = S("g", {}, g);
  S("rect", {x: x, y: y, width: w, height: h, rx: 8, fill: C.panel, stroke: color || C.line, "stroke-width": 1.2}, p);
  if (label) TX(p, x + 12, y + 20, label, {fill: color || C.sub, fs: 13, w: 700});
  return p;
}
function chip(g, x, y, str, color, fs) {
  fs = fs || 13;
  var wch = str.length * fs * 0.62 + 18;
  var p = S("g", {}, g);
  S("rect", {x: x, y: y, width: wch, height: fs + 14, rx: (fs + 14) / 2, fill: "none", stroke: color, "stroke-width": 1.2}, p);
  TX(p, x + wch / 2, y + fs + 4, str, {fill: color, fs: fs, anchor: "middle"});
  return p;
}
function arrow(g, x1, y1, x2, y2, color, markerId, dash) {
  var a = {x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.6, fill: "none"};
  if (dash) a["stroke-dasharray"] = dash;
  if (markerId) a["marker-end"] = "url(#" + markerId + ")";
  return S("line", a, g);
}
function bar(g, x, yTop, w, yBase, color, valTx, label) {
  var p = S("g", {}, g);
  var h = Math.max(0, yBase - yTop);
  S("rect", {x: x, y: yTop, width: w, height: h, rx: 3, fill: color, opacity: 0.85}, p);
  if (valTx) TX(p, x + w / 2, yTop - 6, valTx, {fill: color, fs: 13, anchor: "middle", w: 700});
  if (label) TX(p, x + w / 2, yBase + 16, label, {fill: C.sub, fs: 12, anchor: "middle"});
  return p;
}
function bits(g, x, y, arr, fs, gap) {
  fs = fs || 16; gap = gap || 26;
  var out = [];
  for (var i = 0; i < arr.length; i++) {
    var e = TX(g, x + i * gap, y, arr[i], {fs: fs, w: 700, anchor: "middle"});
    out.push(e);
  }
  return out;
}

var STEPS = [
  {
    cap: "Two victims: PARITY needs every bit, 2DYCK needs a stack",
    foot: "Both are easy for automata - RNNs emulate them - and both are provably out of reach for fixed-size self-attention.",
    build: function (g, t) {
      var p1 = panel(g, 40, 110, 420, 250, "PARITY: even number of 1s", C.teal);
      var row = ["1", "0", "1", "1", "0", "1", "0"];
      var cells = bits(p1, 80, 165, row, 20, 34);
      var sumTx = TX(p1, 80, 205, "count of 1s = 4  ->  EVEN  (in language)", {fill: C.teal, fs: 14, w: 700});
      var flipTx = TX(p1, 80, 235, "flip ANY single bit:", {fill: C.sub, fs: 14});
      var flip2 = TX(p1, 80, 262, "count = 3 or 5 -> ODD (out)  -  every bit matters", {fill: C.red, fs: 14});
      var need = TX(p1, 80, 315, "required resource: a running counter over n positions", {fill: C.dim, fs: 13});
      var p2 = panel(g, 500, 110, 420, 250, "2DYCK: well-bracketed, two bracket types", C.blue);
      var bs = bits(p2, 550, 165, ["(", "[", "]", "(", "[", "]", ")"], 20, 34);
      var stack = [];
      var sy = 200;
      for (var i = 0; i < 3; i++) {
        stack.push(S("rect", {x: 560, y: sy + i * 26, width: 90 - i * 0, height: 20, rx: 3, fill: "none", stroke: C.blue, "stroke-width": 1.3}, p2));
        TX(p2, 605, sy + i * 26 + 15, ["(  [  (", "[  (  [", "(  (  ["][i], {fill: C.blue, fs: 13, anchor: "middle"});
      }
      var stx = TX(p2, 680, 235, "open brackets must be", {fill: C.sub, fs: 14});
      var stx2 = TX(p2, 680, 258, "remembered, in order", {fill: C.sub, fs: 14});
      var need2 = TX(p2, 550, 315, "required resource: unbounded memory (a stack)", {fill: C.dim, fs: 13});
      var p3 = panel(g, 40, 385, 880, 90, "controls the transformer CAN do", C.orange);
      var c1 = chip(p3, 70, 420, "1*  (only 1s)", C.orange);
      var c2 = chip(p3, 250, 420, "a^n b^n  (fixed count matches)", C.orange);
      var cnote = TX(p3, 520, 438, "pinning a few inputs already forces nonmembership - no hierarchy needed", {fill: C.dim, fs: 13});
      var t1 = ease(t * 2);
      fade([p1, p2], t1);
      fade([cells[3], flipTx, flip2, need], ease(t * 2 - 0.6));
      fade([stack[1], stack[2], stx, stx2, need2], ease(t * 2 - 0.6));
      fade([p3, c1, c2, cnote], ease(t * 2 - 1.1));
    }
  },
  {
    cap: "The weapon: an input restriction that captures every head",
    foot: "Figure 2: fix a few input bits and each layer-1 head can only possibly attend to c=1 input - the rest is invisible.",
    build: function (g, t) {
      var gA = S("g", {}, g);
      panel(gA, 40, 110, 420, 260, "(a) before: any head, any input", C.dim);
      var xs = [];
      for (var i = 0; i < 8; i++) {
        xs.push(TX(gA, 70 + i * 48, 330, "x" + (i + 1), {fs: 15, w: 700, anchor: "middle"}));
      }
      var head1 = TX(gA, 250, 150, "layer-1 head at i = 5", {fill: C.teal, fs: 13, anchor: "middle", w: 700});
      var arcs = [];
      for (var j = 0; j < 8; j++) {
        arcs.push(arrow(gA, 250, 160, 70 + j * 48, 312, C.blue, "arrB", "4 4"));
      }
      var free = TX(gA, 70, 250, "all n positions are candidates", {fill: C.dim, fs: 13});
      var gB = S("g", {}, g);
      panel(gB, 500, 110, 420, 260, "(b) after restriction rho_n", C.teal);
      var fixed = {2: "1", 6: "0"};
      var xs2 = [];
      for (var k = 0; k < 8; k++) {
        var lab = fixed.hasOwnProperty(k) ? fixed[k] : "x" + (k + 1);
        var col = fixed.hasOwnProperty(k) ? C.red : C.ink;
        xs2.push(TX(gB, 530 + k * 48, 330, lab, {fs: 15, w: 700, anchor: "middle", fill: col}));
      }
      var head2 = TX(gB, 710, 150, "same head: max attention is c = 1", {fill: C.teal, fs: 13, anchor: "middle", w: 700});
      var arcs2 = [];
      for (var m = 0; m < 8; m++) {
        var on = (m === 2 || m === 6);
        arcs2.push(arrow(gB, 710, 160, 530 + m * 48, 312, on ? C.teal : C.line, on ? "arrT" : null));
      }
      var pin = TX(gB, 530, 250, "x3 = 1 and x7 = 0 pinned; pigeonhole says some bits feed", {fill: C.sub, fs: 12});
      var pin2 = TX(gB, 530, 270, "this head alone - pin those and the rest cannot win attention", {fill: C.sub, fs: 12});
      var p3 = panel(g, 40, 390, 880, 85, null, C.line);
      var s1 = TX(p3, 70, 420, "Furst-Saxena-Seiferas-Lipsig (1984): bounded-depth circuits cannot do PARITY -", {fill: C.ink, fs: 14});
      var s2 = TX(p3, 70, 444, "Hahn ports the trick: for ANY parameter values there is a restriction pinning few symbols yet capturing all heads.", {fill: C.teal, fs: 14});
      var tA = 1 - ease(t * 2.2);
      fade(xs.concat([head1, free]), 1);
      fade(arcs, tA);
      var tB = ease(t * 2.2 - 0.8);
      fade([gB], tB);
      fade([p3, s1, s2], ease(t * 1.6 - 1.0));
    }
  },
  {
    cap: "Depth reduction: peel the layers one at a time (Lemma 4)",
    foot: "Figure 1: each captured layer's dependence collapses onto the layer below; after L rounds the output sees <= c input positions.",
    build: function (g, t) {
      var labels = ["(a) restrict: attract layer-1 heads", "(b) Lemma 4: layer 1 depends on few inputs", "(c) restrict again: attract layer-2 heads", "(d) remove layer 1 - repeat upward"];
      var px = [40, 268, 496, 724];
      var groups = [];
      for (var q = 0; q < 4; q++) {
        var p = panel(g, px[q], 110, 210, 250, null, C.line);
        TX(p, px[q] + 10, 130, labels[q], {fill: C.sub, fs: 11, w: 700});
        var cx = px[q] + 105;
        var yL2 = 165, yL1 = 245, yIn = 325;
        S("rect", {x: cx - 70, y: yL2 - 14, width: 140, height: 26, rx: 5, fill: C.panel, stroke: C.purple, "stroke-width": 1.2}, p);
        TX(p, cx, yL2 + 4, "layer 2", {fill: C.purple, fs: 12, anchor: "middle", w: 700});
        S("rect", {x: cx - 70, y: yL1 - 14, width: 140, height: 26, rx: 5, fill: C.panel, stroke: C.teal, "stroke-width": 1.2}, p);
        TX(p, cx, yL1 + 4, "layer 1", {fill: C.teal, fs: 12, anchor: "middle", w: 700});
        for (var i = 0; i < 4; i++) {
          TX(p, cx - 60 + i * 40, yIn + 4, "x" + (i + 1), {fs: 12, anchor: "middle", fill: C.ink, w: 700});
        }
        groups.push(p);
        if (q === 0 || q === 2) {
          var pins = [];
          for (var i2 = 0; i2 < 2; i2++) {
            pins.push(TX(p, cx - 60 + i2 * 80, yIn - 14, "*", {fill: C.red, fs: 14, anchor: "middle", w: 700}));
          }
          var at = arrow(p, cx - 30, yL2 - 16, cx - 30, yL1 + 16, C.orange, "arrO", "3 3");
          if (q === 2) {
            var at2 = arrow(p, cx + 30, yL2 - 16, cx + 30, yL1 + 16, C.orange, "arrO", "3 3");
          }
        }
        if (q === 1) {
          var dep = arrow(p, cx, yL1 - 16, cx, yIn + 12, C.teal, "arrT");
          var sk = arrow(p, cx + 45, yL1 - 16, cx + 45, yIn + 12, C.dim, null, "4 4");
          TX(p, cx + 55, 290, "skip", {fill: C.dim, fs: 10});
        }
        if (q === 3) {
          var gone = TX(p, cx - 70, yL1 + 4, "", {fs: 12});
          S("line", {x1: cx - 70, y1: yL1, x2: cx + 70, y2: yL1, stroke: C.red, "stroke-width": 2}, p);
          var up = arrow(p, cx, yIn + 12, cx, yL2 - 16, C.purple, "arrP");
          var rem = TX(p, cx, yL1 + 30, "layer 1 removed", {fill: C.red, fs: 11, anchor: "middle"});
        }
      }
      var p3 = panel(g, 40, 385, 880, 90, null, C.line);
      var s1 = TX(p3, 70, 415, "Each round: pigeonhole picks bits that feed selected activations; Lovasz Local Lemma shows", {fill: C.ink, fs: 14});
      var s2 = TX(p3, 70, 439, "mostly-free restrictions exist. After L rounds: output depends on <= c positions, c independent of n.", {fill: C.teal, fs: 14, w: 700});
      for (var q2 = 0; q2 < 4; q2++) {
        fade([groups[q2]], ease(t * 4.4 - q2 * 0.9));
      }
      fade([p3, s1, s2], ease(t * 2 - 1.2));
    }
  },
  {
    cap: "The contradiction: two strings, one answer, different truths",
    foot: "Corollary 2 (hard attention): the output cannot depend on every bit - so it must be wrong about something.",
    build: function (g, t) {
      var p1 = panel(g, 40, 110, 440, 190, "PARITY trap (Theorem 1 + Corollary 2)", C.teal);
      var r1 = ["1", "0", "1", "1", "0", "1", "*"];
      var cells1 = [];
      for (var i = 0; i < 7; i++) {
        var col = r1[i] === "*" ? C.red : C.ink;
        cells1.push(TX(p1, 80 + i * 34, 165, r1[i], {fs: 18, w: 700, anchor: "middle", fill: col}));
      }
      TX(p1, 80, 200, "x   (pinned positions fixed, * = one free bit shown)", {fill: C.dim, fs: 12});
      var r2 = ["1", "0", "1", "1", "0", "1", "*"];
      var cells2 = [];
      for (var j = 0; j < 7; j++) {
        var col2 = j === 6 ? C.red : C.ink;
        cells2.push(TX(p1, 80 + j * 34, 240, r2[j], {fs: 18, w: 700, anchor: "middle", fill: col2}));
      }
      var dflip = TX(p1, 80 + 6 * 34, 240, "", {fs: 1});
      var out1 = TX(p1, 340, 165, "output(x)  =  YES", {fill: C.ink, fs: 14, w: 700});
      var out2 = TX(p1, 340, 240, "output(x') =  YES", {fill: C.ink, fs: 14, w: 700});
      var eq = TX(p1, 340, 205, "same!  (depends on <= c positions)", {fill: C.orange, fs: 12});
      var bad = TX(p1, 80, 278, "but flip any one bit: truth(x) = YES, truth(x') = NO  ->  model is wrong", {fill: C.red, fs: 13, w: 700});
      var p2 = panel(g, 520, 110, 400, 190, "2DYCK trap", C.blue);
      TX(p2, 550, 165, "( [ ", {fill: C.ink, fs: 18, w: 700});
      TX(p2, 620, 165, " ]", {fill: C.ink, fs: 18, w: 700});
      TX(p2, 660, 165, " ( [ ] ) ", {fill: C.ink, fs: 18, w: 700});
      var hide = TX(p2, 830, 165, "[ ", {fill: C.red, fs: 18, w: 700});
      TX(p2, 550, 205, "legal word: all brackets matched", {fill: C.teal, fs: 13});
      TX(p2, 550, 240, "( [  [ ]  ]  )   vs   ( [  [ ]  )  ]", {fill: C.ink, fs: 14, w: 700});
      var bad2 = TX(p2, 550, 278, "mismatch deep in the invisible middle: same output, one illegal", {fill: C.red, fs: 12, w: 700});
      var p3 = panel(g, 40, 325, 880, 150, null, C.line);
      var q1 = TX(p3, 70, 355, "Why can't the model just use more positions as n grows?", {fill: C.ink, fs: 14, w: 700});
      var a1 = TX(p3, 70, 382, "Because L, H and the parameter norms are FIXED: c does not grow with n (Theorem 1).", {fill: C.sub, fs: 14});
      var q2 = TX(p3, 70, 412, "What about the free positions - aren't they still there?", {fill: C.ink, fs: 14, w: 700});
      var a2 = TX(p3, 70, 439, "Yes - but on EVERY string consistent with the restriction the output is constant.", {fill: C.sub, fs: 14});
      fade([p1].concat(cells1, [out1]), ease(t * 2));
      fade(cells2.concat([out2, eq, bad]), ease(t * 2 - 0.7));
      fade([p2, bad2, hide], ease(t * 2 - 1.0));
      fade([p3, q1, a1, q2, a2], ease(t * 1.5 - 1.2));
    }
  },
  {
    cap: "Soft attention: one symbol out of n can only matter O(1/n)",
    foot: "Lemma 5: softmax dilutes every symbol; fixed depth L cannot amplify the 1/n back. RNN parity state has no such dilution.",
    build: function (g, t) {
      var p1 = panel(g, 40, 110, 430, 240, "influence of ONE edited symbol (log scale feel)", C.blue);
      var yb = 300;
      var b1 = bar(p1, 90, yb - 130, 60, yb, C.blue, "0.10", "n = 10");
      var b2 = bar(p1, 200, yb - 26, 60, yb, C.teal, "0.010", "n = 100");
      var b3 = bar(p1, 310, yb - 4, 60, yb, C.purple, "0.001", "n = 1000");
      var f1 = TX(p1, 90, 330, "edit x_i by distance D; own position moves", {fill: C.sub, fs: 12});
      var f2 = TX(p1, 90, 350, "C * 2^k * D;  every OTHER position moves", {fill: C.sub, fs: 12});
      var f3 = TX(p1, 90, 370, "H^k * C * 2^k * D / n   ->  vanishes as n grows", {fill: C.teal, fs: 12, w: 700});
      var p2 = panel(g, 510, 110, 410, 240, "contrast: the RNN parity bit", C.red);
      var rrow = bits(p2, 560, 165, ["1", "0", "1", "1", "0", "1"], 18, 30);
      var st1 = TX(p2, 560, 210, "state after 6 bits: EVEN", {fill: C.ink, fs: 14});
      var fl = arrow(p2, 700, 200, 700, 235, C.red, "arrR");
      var st2 = TX(p2, 560, 255, "flip bit #3  ->  state: ODD  (any n!)", {fill: C.red, fs: 14, w: 700});
      var note = TX(p2, 560, 300, "recurrence keeps one persistent bit;", {fill: C.dim, fs: 12});
      var note2 = TX(p2, 560, 320, "attention rebuilds everything from diluting weights", {fill: C.dim, fs: 12});
      var p3 = panel(g, 40, 375, 880, 100, null, C.line);
      var s1 = TX(p3, 70, 405, "Why constants never see n: activation norms <= F, logits <= A, largest softmax weight <= exp(2A)/(n-1);", {fill: C.ink, fs: 14});
      var s2 = TX(p3, 70, 429, "F, A, C depend only on L, H, parameter norms. Induct over the L layers: cross-position terms stay divided by n.", {fill: C.teal, fs: 14});
      var s3 = TX(p3, 70, 453, "Doubling parameter norms grows the constants - it does not remove the 1/n.", {fill: C.dim, fs: 13});
      fade([p1, b1, b2, b3], ease(t * 2));
      fade([f1, f2, f3], ease(t * 2 - 0.8));
      fade([p2].concat(rrow, [st1, fl, st2]), ease(t * 2 - 0.9));
      fade([note, note2, p3, s1, s2, s3], ease(t * 1.6 - 1.1));
    }
  },
  {
    cap: "Theorem 6: measured in cross-entropy - and an honest asymptotic caveat",
    foot: "PARITY: loss converges to chance. 2DYCK: loss stays >= epsilon above optimal. All statements are about n -> infinity.",
    build: function (g, t) {
      var p1 = panel(g, 40, 110, 430, 230, "PARITY: cross-entropy vs length", C.teal);
      var pts = [];
      for (var i = 0; i <= 40; i++) {
        var x = 90 + i * 8;
        var yv = 150 + 110 * (1 - Math.exp(-i / 9));
        pts.push(x.toFixed(1) + "," + yv.toFixed(1));
      }
      S("polyline", {points: pts.join(" "), fill: "none", stroke: C.teal, "stroke-width": 2.2}, p1);
      S("line", {x1: 90, y1: 260, x2: 420, y2: 260, stroke: C.red, "stroke-width": 1.4, "stroke-dasharray": "5 4"}, p1);
      TX(p1, 250, 280, "chance level = log 2 = 1 bit (unigram)", {fill: C.red, fs: 12, anchor: "middle"});
      TX(p1, 90, 305, "n ->", {fill: C.dim, fs: 12});
      TX(p1, 380, 305, "length n", {fill: C.dim, fs: 12, anchor: "end"});
      var lim = TX(p1, 300, 170, "converges to chance:", {fill: C.ink, fs: 12});
      var lim2 = TX(p1, 300, 188, "the model learns nothing", {fill: C.ink, fs: 12, w: 700});
      var p2 = panel(g, 510, 110, 410, 230, "2DYCK: cross-entropy vs length", C.blue);
      var pts2 = [];
      for (var j = 0; j <= 40; j++) {
        var x2 = 560 + j * 8;
        var y2 = 200 + 30 * Math.exp(-j / 12);
        pts2.push(x2.toFixed(1) + "," + y2.toFixed(1));
      }
      S("polyline", {points: pts2.join(" "), fill: "none", stroke: C.blue, "stroke-width": 2.2}, p2);
      var optY = 245;
      S("line", {x1: 560, y1: optY, x2: 890, y2: optY, stroke: C.teal, "stroke-width": 1.4, "stroke-dasharray": "5 4"}, p2);
      TX(p2, 720, optY + 20, "optimal CE*  (PCFG: stochastic at large heights)", {fill: C.teal, fs: 11, anchor: "middle"});
      var epsTx = TX(p2, 800, 222, "epsilon", {fill: C.red, fs: 13, w: 700});
      arrow(p2, 830, 232, 830, 243, C.red, "arrR");
      TX(p2, 560, 305, "gap >= epsilon forever: height-blind model cannot track the stack", {fill: C.red, fs: 12});
      var p3 = panel(g, 40, 365, 880, 110, null, C.orange);
      TX(p3, 70, 393, "Read honestly (Section 7):", {fill: C.orange, fs: 13, w: 700});
      var c1 = TX(p3, 70, 418, "for any length bound N, a bigger transformer is perfect up to N - failure appears past the architecture's horizon", {fill: C.sub, fs: 13});
      var c2 = TX(p3, 70, 440, "chain-of-thought, recurrence, extra memory change the object; natural language may sit inside the horizon", {fill: C.sub, fs: 13});
      var c3 = TX(p3, 70, 462, "humans reject deep center embedding too - the brain may face the same wall", {fill: C.dim, fs: 13});
      fade([p1, lim, lim2], ease(t * 2));
      fade([p2, epsTx], ease(t * 2 - 0.8));
      fade([p3, c1, c2, c3], ease(t * 1.6 - 1.0));
    }
  }
];

var DUR = 2600, HOLD = 500;
var root = null, svg = null, stage = null, titleTx = null, subTx = null, footerTx = null;
var idx = 0, t0 = 0, raf = 0, playing = true, btnG = null, btnTx = null;

function draw() {
  while (stage.lastChild) stage.removeChild(stage.lastChild);
  var s = STEPS[idx];
  titleTx.textContent = s.cap;
  footerTx.textContent = s.foot;
  btnTx.textContent = playing ? "pause" : "play";
  var g = S("g", {}, stage);
  s.build(g, playing ? clamp((performance.now() - t0) / DUR) : 1);
}
function frame() {
  if (playing) {
    var el = performance.now() - t0;
    if (el > DUR + HOLD) { idx = (idx + 1) % STEPS.length; t0 = performance.now(); draw(); }
  }
  raf = requestAnimationFrame(frame);
}
function go(i) { idx = ((i % STEPS.length) + STEPS.length) % STEPS.length; t0 = performance.now(); draw(); }
function btn(parent, x, label, fn) {
  var g = S("g", {cursor: "pointer"}, parent);
  S("rect", {x: x, y: 452, width: 74, height: 26, rx: 13, fill: C.panel, stroke: C.line, "stroke-width": 1.2}, g);
  var tx = S("text", {x: x + 37, y: 470, fill: C.sub, "font-size": 13, "text-anchor": "middle", "font-family": "ui-monospace, Menlo, monospace"}, g);
  tx.textContent = label;
  g.onclick = fn;
  return tx;
}

function mount(rootEl) {
  root = rootEl;
  root.innerHTML = "";
  var wrap = document.createElement("div");
  wrap.style.cssText = "background:" + C.bg + ";border-radius:10px;overflow:hidden;font-family:system-ui,sans-serif;";
  svg = S("svg", {viewBox: "0 0 960 540", width: "100%", style: "display:block"}, wrap);
  var defs = S("defs", {}, svg);
  var mk = function (id, color) {
    var m = S("marker", {id: id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M0,0 L10,5 L0,10 z", fill: color}, m);
  };
  mk("arrS", C.sub); mk("arrT", C.teal); mk("arrR", C.red); mk("arrP", C.purple); mk("arrB", C.blue); mk("arrO", C.orange);
  S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, svg);
  titleTx = TX(svg, 40, 54, "", {fs: 33, w: 800});
  subTx = TX(svg, 40, 84, "Hahn, TACL 2020 - Theoretical Limitations of Self-Attention", {fill: C.dim, fs: 17});
  S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, svg);
  footerTx = TX(svg, 40, 522, "", {fill: C.sub, fs: 15});
  stage = S("g", {}, svg);
  var loc = window.location || (typeof location !== "undefined" ? location : {search: ""});
  var qs = new URLSearchParams(loc.search);
  var st = parseInt(qs.get("step"), 10);
  idx = isNaN(st) ? 0 : Math.max(0, Math.min(STEPS.length - 1, st - 1));
  var prev = btn(svg, 740, "prev", function () { go(idx - 1); });
  btnTx = btn(svg, 824, "pause", function () { playing = !playing; if (playing) t0 = performance.now(); btnTx.textContent = playing ? "pause" : "play"; });
  btn(svg, 908, "next", function () { go(idx + 1); });
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) playing = false;
  t0 = performance.now();
  draw();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(frame);
  root._pwaDestroy = function () { cancelAnimationFrame(raf); };
  root.appendChild(wrap);
}
window.PaperAnim = {mount: mount};
})();