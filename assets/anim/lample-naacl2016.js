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

step("Characters first: two char LSTMs embed every word.", "Char LSTMs use 25 units per direction (50-dim concat); dropout 0.5 on the final embedding.", function (g) {
  TX(g, 40, 54, "Characters build the word", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, 'Two character LSTMs turn "Mars" into a 50-dim vector: 25 left + 25 right.', { "font-size": "17px", fill: C.sub });
  var chars = [];
  var letters = ["M", "a", "r", "s"];
  for (var i = 0; i < 4; i++) {
    var cg = S("g", { opacity: 0 }, g);
    S("rect", { x: 70 + i * 64, y: 150, width: 48, height: 48, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.4 }, cg);
    TX(cg, 94 + i * 64, 181, letters[i], { "font-size": "20px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    chars.push(cg);
  }
  var a1 = mkArrow(g, 316, 162, 372, 152); a1.setAttribute("opacity", 0);
  var a2 = mkArrow(g, 316, 190, 372, 240); a2.setAttribute("opacity", 0);
  var fg = S("g", { opacity: 0 }, g);
  S("rect", { x: 378, y: 130, width: 172, height: 44, rx: 8, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.4 }, fg);
  TX(fg, 464, 157, "fwd LSTM · 25 units", { "font-size": "15px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  var bg = S("g", { opacity: 0 }, g);
  S("rect", { x: 378, y: 220, width: 172, height: 44, rx: 8, fill: "#1a1426", stroke: C.violet, "stroke-width": 1.4 }, bg);
  TX(bg, 464, 247, "bwd LSTM · 25 units", { "font-size": "15px", "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  var a3 = mkArrow(g, 556, 152, 596, 186); a3.setAttribute("opacity", 0);
  var a4 = mkArrow(g, 556, 242, 596, 214); a4.setAttribute("opacity", 0);
  var cg2 = S("g", { opacity: 0 }, g);
  S("rect", { x: 600, y: 170, width: 140, height: 64, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, cg2);
  TX(cg2, 670, 196, "concatenate", { "font-size": "15px", fill: C.ink, "text-anchor": "middle" });
  TX(cg2, 670, 218, "50-dim", { "font-size": "15px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  var a5 = mkArrow(g, 740, 202, 776, 202); a5.setAttribute("opacity", 0);
  var wg = S("g", { opacity: 0 }, g);
  S("rect", { x: 780, y: 170, width: 140, height: 64, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.4 }, wg);
  TX(wg, 850, 194, "word vector", { "font-size": "15px", "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(wg, 850, 216, "+ pretrained", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
  var n1 = TX(g, 70, 320, "Fig. 4: char vectors concatenate with a pretrained embedding lookup.", { "font-size": "15px", fill: C.sub, opacity: 0 });
  var n2 = TX(g, 70, 348, "UNK words: trained with random single-char substitutions (p = 0.5).", { "font-size": "15px", fill: C.sub, opacity: 0 });
  return {
    update: function (t) {
      chars.forEach(function (cg, i) { cg.setAttribute("opacity", ramp(t, 0.04 + i * 0.05, 3)); });
      var ar = ramp(t, 0.3, 2.6);
      [a1, a2, a3, a4, a5].forEach(function (a) { a.setAttribute("opacity", ar); });
      fg.setAttribute("opacity", ramp(t, 0.28, 3));
      bg.setAttribute("opacity", ramp(t, 0.38, 3));
      cg2.setAttribute("opacity", ramp(t, 0.55, 3));
      wg.setAttribute("opacity", ramp(t, 0.68, 3));
      n1.setAttribute("opacity", ramp(t, 0.82, 4));
      n2.setAttribute("opacity", ramp(t, 0.88, 4));
    }
  };
});

step("A bidirectional LSTM gives each word full sentence context.", "Word LSTM: 100 units per direction; cᵢ = concat of left context lᵢ and right context rᵢ (Fig. 1).", function (g) {
  TX(g, 40, 54, "One LSTM reads both ways", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "A bidirectional LSTM reads the whole sentence; cᵢ merges left and right context.", { "font-size": "17px", fill: C.sub });
  var band = S("g", { opacity: 0 }, g);
  S("rect", { x: 60, y: 118, width: 840, height: 56, rx: 10, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.4 }, band);
  TX(band, 480, 152, "Bidirectional LSTM · 100 units per direction · dropout 0.5", { "font-size": "16px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  var toks = ["Hanoi", "is", "in", "Vietnam"];
  var tgs = [];
  for (var i = 0; i < 4; i++) {
    var tg = S("g", { opacity: 0 }, g);
    S("rect", { x: 60 + i * 210, y: 300, width: 180, height: 44, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, tg);
    TX(tg, 150 + i * 210, 328, toks[i], { "font-size": "18px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    tgs.push(tg);
  }
  var arrs = [], cls = [];
  for (var j = 0; j < 4; j++) {
    var cx = 150 + j * 210;
    var ar = mkArrow(g, cx, 180, cx, 292); ar.setAttribute("opacity", 0); arrs.push(ar);
    var cl = TX(g, cx + 14, 244, "c" + "₁₂₃₄"[j], { "font-size": "16px", "font-weight": 700, fill: C.teal, opacity: 0 }); cls.push(cl);
  }
  var zl = TX(g, 250, 388, "Zoom on token 2:", { "font-size": "14px", fill: C.dim, opacity: 0 });
  var lg2 = S("g", { opacity: 0 }, g);
  S("rect", { x: 250, y: 400, width: 160, height: 42, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.4 }, lg2);
  TX(lg2, 330, 426, "l₂  left context", { "font-size": "15px", fill: C.ink, "text-anchor": "middle" });
  var rg = S("g", { opacity: 0 }, g);
  S("rect", { x: 440, y: 400, width: 190, height: 42, rx: 8, fill: "#141b23", stroke: C.violet, "stroke-width": 1.4 }, rg);
  TX(rg, 535, 426, "r₂  right context", { "font-size": "15px", fill: C.ink, "text-anchor": "middle" });
  var a6 = mkArrow(g, 640, 421, 690, 421); a6.setAttribute("opacity", 0);
  var cc = S("g", { opacity: 0 }, g);
  S("rect", { x: 696, y: 400, width: 170, height: 42, rx: 8, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.4 }, cc);
  TX(cc, 781, 426, "c₂ = concat", { "font-size": "15px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  return {
    update: function (t) {
      band.setAttribute("opacity", ramp(t, 0.05, 3));
      tgs.forEach(function (tg, i) { tg.setAttribute("opacity", ramp(t, 0.2 + i * 0.06, 3)); });
      var av = ramp(t, 0.45, 2.4);
      arrs.forEach(function (a) { a.setAttribute("opacity", av); });
      cls.forEach(function (c, i) { c.setAttribute("opacity", ramp(t, 0.5 + i * 0.05, 3)); });
      zl.setAttribute("opacity", ramp(t, 0.72, 4));
      lg2.setAttribute("opacity", ramp(t, 0.75, 3.4));
      rg.setAttribute("opacity", ramp(t, 0.82, 3.4));
      a6.setAttribute("opacity", ramp(t, 0.86, 4));
      cc.setAttribute("opacity", ramp(t, 0.88, 4));
    }
  };
});

step("The CRF scores entire tag chains, not tokens alone.", "Chain score = emission terms P + transition terms A; impossible chains get near-zero probability.", function (g) {
  TX(g, 40, 54, "The CRF scores whole chains", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Transition scores forbid impossible jumps, like O → I-PER.", { "font-size": "17px", fill: C.sub });
  var tags = [["B-PER", C.teal], ["O", C.dim], ["O", C.dim], ["B-LOC", C.orange]];
  var tbs = [];
  for (var i = 0; i < 4; i++) {
    var tg = S("g", { opacity: 0 }, g);
    S("rect", { x: 90 + i * 200, y: 140, width: 130, height: 52, rx: 8, fill: "#141b23", stroke: tags[i][1], "stroke-width": 1.6 }, tg);
    TX(tg, 155 + i * 200, 172, tags[i][0], { "font-size": "16px", "font-weight": 700, fill: tags[i][1], "text-anchor": "middle" });
    tbs.push(tg);
  }
  var ars = [];
  for (var j = 0; j < 3; j++) {
    var ar = mkArrow(g, 226 + j * 200, 166, 284 + j * 200, 166, C.sub); ar.setAttribute("opacity", 0); ars.push(ar);
    var lb = TX(g, 255 + j * 200, 152, "A", { "font-size": "13px", fill: C.dim, "text-anchor": "middle", opacity: 0 }); ars.push(lb);
  }
  var okg = S("g", { opacity: 0 }, g);
  S("rect", { x: 90, y: 250, width: 96, height: 38, rx: 7, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.4 }, okg);
  TX(okg, 138, 274, "B-PER", { "font-size": "14px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  var aok = mkArrow(g, 192, 269, 250, 269); okg.appendChild(aok);
  S("rect", { x: 256, y: 250, width: 96, height: 38, rx: 7, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.4 }, okg);
  TX(okg, 304, 274, "I-PER", { "font-size": "14px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(okg, 380, 275, "✓  same entity continues — allowed", { "font-size": "16px", fill: C.teal });
  var badg = S("g", { opacity: 0 }, g);
  S("rect", { x: 90, y: 320, width: 70, height: 38, rx: 7, fill: "#141b23", stroke: C.dim, "stroke-width": 1.4 }, badg);
  TX(badg, 125, 344, "O", { "font-size": "14px", "font-weight": 700, fill: C.sub, "text-anchor": "middle" });
  var ab = mkArrow(g, 166, 339, 244, 339, C.red); badg.appendChild(ab);
  S("rect", { x: 250, y: 320, width: 96, height: 38, rx: 7, fill: "#141b23", stroke: C.red, "stroke-width": 1.4 }, badg);
  TX(badg, 298, 344, "I-PER", { "font-size": "14px", "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  TX(badg, 214, 322, "✗", { "font-size": "18px", "font-weight": 700, fill: C.red, "text-anchor": "middle" });
  TX(badg, 380, 345, "an I-tag cannot start an entity — near-zero score", { "font-size": "16px", fill: C.red });
  var nt = TX(g, 90, 430, "s(X, y) sums emission scores P and transition scores A (Eq. 1).", { "font-size": "16px", fill: C.sub, opacity: 0 });
  return {
    update: function (t) {
      tbs.forEach(function (tg, i) { tg.setAttribute("opacity", ramp(t, 0.05 + i * 0.07, 3)); });
      var av = ramp(t, 0.35, 2.6);
      ars.forEach(function (a) { a.setAttribute("opacity", av); });
      okg.setAttribute("opacity", ramp(t, 0.52, 3));
      badg.setAttribute("opacity", ramp(t, 0.66, 3));
      nt.setAttribute("opacity", ramp(t, 0.84, 4));
    }
  };
});

step("Viterbi dynamic programming decodes the best chain.", "Viterbi: dynamic programming finds the highest-scoring tag chain in linear time.", function (g) {
  TX(g, 40, 54, "Viterbi picks the best path", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Dynamic programming decodes the highest-scoring tag sequence.", { "font-size": "17px", fill: C.sub });
  var toks = ["Hanoi", "is", "in", "Vietnam"];
  var tgs = [];
  for (var i = 0; i < 4; i++) {
    var tg = S("g", { opacity: 0 }, g);
    S("rect", { x: 100 + i * 210, y: 120, width: 150, height: 44, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, tg);
    TX(tg, 175 + i * 210, 148, toks[i], { "font-size": "17px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
    tgs.push(tg);
  }
  var cand = [];
  var best = [0, 1, 1, 0];
  for (var j = 0; j < 4; j++) {
    for (var r = 0; r < 2; r++) {
      var isBest = best[j] === r;
      var lbl = r === 0 ? (j === 1 || j === 2 ? "B-LOC" : "B-LOC") : "O";
      if (j === 0) lbl = r === 0 ? "B-LOC" : "O";
      var cg = S("g", { opacity: 0 }, g);
      var yy = 205 + r * 62;
      S("rect", { x: 110 + j * 210, y: yy, width: 130, height: 38, rx: 7, fill: isBest ? "#0f2b24" : "#141b23", stroke: isBest ? C.teal : C.line, "stroke-width": isBest ? 1.6 : 1.2 }, cg);
      TX(cg, 160 + j * 210, yy + 24, lbl + (isBest ? " ✓" : ""), { "font-size": "14px", "font-weight": 700, fill: isBest ? C.teal : C.dim, "text-anchor": "middle" });
      cand.push(cg);
    }
  }
  var paths = [];
  var pts = [[175, 224], [385, 286], [595, 286], [805, 224]];
  for (var k = 0; k < 3; k++) {
    var pa = mkArrow(g, pts[k][0] + 68, pts[k][1] + (k === 0 ? 10 : 0), pts[k + 1][0] - 68, pts[k + 1][1] - (k === 2 ? -10 : 10) + (k === 2 ? 0 : 0), C.teal);
    pa.setAttribute("opacity", 0); paths.push(pa);
  }
  var res = [];
  var rl = TX(g, 320, 418, "decoded:", { "font-size": "16px", fill: C.sub, opacity: 0 }); res.push(rl);
  var rtags = ["B-LOC", "O", "O", "B-LOC"], rcols = [C.teal, C.dim, C.dim, C.orange];
  for (var m = 0; m < 4; m++) {
    var rg = S("g", { opacity: 0 }, g);
    S("rect", { x: 430 + m * 105, y: 394, width: 92, height: 38, rx: 7, fill: "#141b23", stroke: rcols[m], "stroke-width": 1.4 }, rg);
    TX(rg, 476 + m * 105, 418, rtags[m], { "font-size": "14px", "font-weight": 700, fill: rcols[m], "text-anchor": "middle" });
    res.push(rg);
  }
  var nt = TX(g, 320, 464, "Best path via dynamic programming (Eq. 2).", { "font-size": "15px", fill: C.dim, opacity: 0 });
  return {
    update: function (t) {
      tgs.forEach(function (tg, i) { tg.setAttribute("opacity", ramp(t, 0.04 + i * 0.05, 3)); });
      cand.forEach(function (cg, i) { cg.setAttribute("opacity", ramp(t, 0.22 + Math.floor(i / 2) * 0.06, 3)); });
      var pv = ramp(t, 0.52, 2.6);
      paths.forEach(function (p) { p.setAttribute("opacity", pv); });
      res.forEach(function (r, i) { r.setAttribute("opacity", ramp(t, 0.7 + i * 0.04, 3.4)); });
      nt.setAttribute("opacity", ramp(t, 0.88, 4));
    }
  };
});

step("Stack-LSTM: an alternative that chunks with transitions.", "Stack-LSTM: greedy shift / chunk / reduce actions, no CRF; 90.33 F1 English (Table 1).", function (g) {
  TX(g, 40, 54, "Alternative: Stack-LSTM", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "A transition-based model shifts words on a stack and chunks entities greedily.", { "font-size": "17px", fill: C.sub });
  var pg = S("g", { opacity: 0 }, g);
  S("rect", { x: 60, y: 120, width: 230, height: 250, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, pg);
  TX(pg, 80, 148, "stack", { "font-size": "14px", fill: C.dim });
  var bg2 = S("g", { opacity: 0 }, g);
  S("rect", { x: 330, y: 120, width: 280, height: 250, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, bg2);
  TX(bg2, 350, 148, "buffer", { "font-size": "14px", fill: C.dim });
  var ag = S("g", { opacity: 0 }, g);
  S("rect", { x: 650, y: 120, width: 270, height: 250, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, ag);
  TX(ag, 670, 148, "actions", { "font-size": "14px", fill: C.dim });
  var si = [];
  var sItems = [["is", C.ink, C.line], ["Hanoi · B-LOC", C.teal, C.teal]];
  for (var i = 0; i < 2; i++) {
    var sg = S("g", { opacity: 0 }, g);
    S("rect", { x: 80, y: 168 + i * 48, width: 190, height: 38, rx: 7, fill: "#0e1217", stroke: sItems[i][2], "stroke-width": 1.4 }, sg);
    TX(sg, 175, 192 + i * 48, sItems[i][0], { "font-size": "15px", "font-weight": 700, fill: sItems[i][1], "text-anchor": "middle" });
    si.push(sg);
  }
  var bi = [];
  var bItems = ["in", "Vietnam"];
  for (var j = 0; j < 2; j++) {
    var bgg = S("g", { opacity: 0 }, g);
    S("rect", { x: 350, y: 168 + j * 48, width: 240, height: 38, rx: 7, fill: "#0e1217", stroke: C.line, "stroke-width": 1.4 }, bgg);
    TX(bgg, 470, 192 + j * 48, bItems[j], { "font-size": "15px", fill: C.ink, "text-anchor": "middle" });
    bi.push(bgg);
  }
  var acts = ["1. shift", "2. chunk B-LOC", "3. shift", "…"];
  var ai = [];
  for (var k = 0; k < 4; k++) {
    var acg = S("g", { opacity: 0 }, g);
    TX(acg, 670, 186 + k * 38, acts[k], { "font-size": "15px", "font-weight": 700, fill: k === 1 ? C.teal : C.ink });
    ai.push(acg);
  }
  var n1 = TX(g, 60, 414, "Greedy loop: pick the highest-scoring action, apply it, repeat.", { "font-size": "16px", fill: C.sub, opacity: 0 });
  var n2 = TX(g, 60, 446, "2-layer LSTM · dim 100 · action emb 16 · dropout 0.2 (English).", { "font-size": "15px", fill: C.sub, opacity: 0 });
  return {
    update: function (t) {
      pg.setAttribute("opacity", ramp(t, 0.05, 3));
      bg2.setAttribute("opacity", ramp(t, 0.12, 3));
      ag.setAttribute("opacity", ramp(t, 0.19, 3));
      si.forEach(function (s, i) { s.setAttribute("opacity", ramp(t, 0.3 + i * 0.08, 3)); });
      bi.forEach(function (b, i) { b.setAttribute("opacity", ramp(t, 0.4 + i * 0.08, 3)); });
      ai.forEach(function (a, i) { a.setAttribute("opacity", ramp(t, 0.52 + i * 0.07, 3)); });
      n1.setAttribute("opacity", ramp(t, 0.8, 4));
      n2.setAttribute("opacity", ramp(t, 0.87, 4));
    }
  };
});

step("Pretraining mattered most; the model hits 90.94 F1.", "LSTM-CRF: 90.94 F1 English, state of the art on CoNLL 2003 plus German, Dutch, Spanish.", function (g) {
  TX(g, 40, 54, "Ablation, then 90.94 F1", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Each factor in the ablation (Table 5) and the headline number on English.", { "font-size": "17px", fill: C.sub });
  var rows = [["pretrained emb", 7.31], ["CRF layer", 1.79], ["dropout", 1.17], ["char embeddings", 0.74]];
  var bars = [], labs = [], vals = [];
  for (var i = 0; i < 4; i++) {
    var w = rows[i][1] * 50;
    var lg = S("g", { opacity: 0 }, g);
    TX(lg, 250, 152 + i * 50, rows[i][0], { "font-size": "16px", fill: C.ink, "text-anchor": "end" });
    labs.push(lg);
    var brr = S("rect", { x: 270, y: 134 + i * 50, width: 0, height: 28, rx: 6, fill: i === 0 ? C.teal : C.blue, opacity: 0 }, g);
    bars.push(brr);
    var vt = TX(g, 282 + w, 154 + i * 50, "+" + rows[i][1].toFixed(2), { "font-size": "15px", "font-weight": 700, fill: i === 0 ? C.teal : C.blue, opacity: 0 });
    vals.push(vt);
  }
  var hl = TX(g, 60, 424, "90.94 F1", { "font-size": "46px", "font-weight": 800, fill: C.teal, opacity: 0 });
  var hsub = TX(g, 320, 424, "English CoNLL-2003 — state of the art", { "font-size": "18px", fill: C.ink, opacity: 0 });
  var langs = TX(g, 60, 462, "Also best of 4 languages: German 78.76 · Dutch 81.74 · Spanish 85.75 (Tables 1–4)", { "font-size": "15px", fill: C.sub, opacity: 0 });
  return {
    update: function (t) {
      for (var i = 0; i < 4; i++) {
        var p = ramp(t, 0.08 + i * 0.13, 2.6);
        labs[i].setAttribute("opacity", p);
        bars[i].setAttribute("width", rows[i][1] * 50 * p);
        bars[i].setAttribute("opacity", p);
        vals[i].setAttribute("opacity", ramp(t, 0.16 + i * 0.13, 3));
      }
      hl.setAttribute("opacity", ramp(t, 0.66, 3));
      hsub.setAttribute("opacity", ramp(t, 0.74, 3.4));
      langs.setAttribute("opacity", ramp(t, 0.84, 4));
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