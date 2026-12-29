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

step("Three pre-training objectives: two inherited, one new.", "InfoXLM pre-trains XLM-R with three objectives; XLCO is the only one that sees whole sentences.", function (g) {
  TX(g, 40, 54, "Three tasks, one budget", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "MMLM and TLM come from XLM-R and BERT; XLCO is the new sequence-level task.", { "font-size": "17px", fill: C.sub });
  var cards = [];
  var defs = [
    { x: 60, col: C.blue, tag: "token-level bound", name: "MMLM", l1: "Masked multilingual LM:", l2: "one language at a time" },
    { x: 345, col: C.violet, tag: "token-level bound", name: "TLM", l1: "Translated LM: translate", l2: "source, predict target" },
    { x: 630, col: C.orange, tag: "sentence-level bound", name: "XLCO", l1: "Cross-lingual contrast:", l2: "parallel sentences match" }
  ];
  defs.forEach(function (cf) {
    var cg = S("g", { opacity: 0 }, g);
    S("rect", { x: cf.x, y: 130, width: 270, height: 170, rx: 10, fill: "#141b23", stroke: cf.col, "stroke-width": cf.name === "XLCO" ? 2.4 : 1.4 }, cg);
    TX(cg, cf.x + 135, 172, cf.name, { "font-size": "24px", "font-weight": 800, fill: cf.col, "text-anchor": "middle" });
    TX(cg, cf.x + 135, 212, cf.l1, { "font-size": "14px", fill: C.ink, "text-anchor": "middle" });
    TX(cg, cf.x + 135, 234, cf.l2, { "font-size": "14px", fill: C.ink, "text-anchor": "middle" });
    TX(cg, cf.x + 135, 276, cf.tag, { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
    cards.push(cg);
  });
  var nb = S("g", { opacity: 0 }, g);
  S("rect", { x: 830, y: 112, width: 70, height: 30, rx: 15, fill: C.orange }, nb);
  TX(nb, 865, 132, "NEW", { "font-size": "14px", "font-weight": 800, fill: C.bg, "text-anchor": "middle" });
  var strip = S("g", { opacity: 0 }, g);
  S("rect", { x: 60, y: 340, width: 840, height: 52, rx: 10, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.2 }, strip);
  TX(strip, 480, 372, "94 CommonCrawl languages + 14 English-involving translation pairs", { "font-size": "16px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  var note = TX(g, 480, 432, "", { "font-size": "15px", fill: C.sub, "text-anchor": "middle" });
  note.textContent = "All three run on top of the XLM-R initialization — this is continued pre-training.";
  return {
    update: function (t) {
      for (var i = 0; i < 3; i++) cards[i].setAttribute("opacity", ramp(t, 0.05 + i * 0.22, 3));
      nb.setAttribute("opacity", ramp(t, 0.62, 3));
      strip.setAttribute("opacity", ramp(t, 0.75, 3.4));
      note.setAttribute("opacity", ramp(t, 0.84, 4));
    }
  };
});

step("Chain rule: masking covers one term, translation the other.", "MMLM bounds the first term, TLM the second; whole-sentence alignment is what is missing.", function (g) {
  TX(g, 40, 54, "What a sentence encodes", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Mutual information between the two language views and the source sentence splits in two.", { "font-size": "17px", fill: C.sub });
  var eq = S("g", { opacity: 0 }, g);
  S("rect", { x: 150, y: 120, width: 660, height: 56, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, eq);
  TX(eq, 480, 156, "I(c₁, c₂ ; x₁)  =  I(c₁ ; x₁)  +  I(c₂ ; x₁ | c₁)", { "font-size": "24px", "font-weight": 700, fill: C.ink, "text-anchor": "middle", "font-family": "Georgia, serif" });
  var aL = mkArrow(g, 330, 176, 260, 216, C.blue); aL.setAttribute("opacity", 0);
  var aR = mkArrow(g, 630, 176, 700, 216, C.violet); aR.setAttribute("opacity", 0);
  var boxL = S("g", { opacity: 0 }, g);
  S("rect", { x: 90, y: 222, width: 350, height: 168, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.4 }, boxL);
  TX(boxL, 265, 254, "MMLM → first term", { "font-size": "17px", "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
  S("rect", { x: 130, y: 272, width: 270, height: 40, rx: 6, fill: "#0e1217", stroke: C.line, "stroke-width": 1 }, boxL);
  TX(boxL, 265, 298, "lo [MASK] à Paris et à Lyon", { "font-size": "15px", fill: C.ink, "text-anchor": "middle" });
  TX(boxL, 265, 344, "Predict the masked token from the", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  TX(boxL, 265, 364, "same sentence — a token-level bound.", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  var boxR = S("g", { opacity: 0 }, g);
  S("rect", { x: 520, y: 222, width: 350, height: 168, rx: 10, fill: "#141b23", stroke: C.violet, "stroke-width": 1.4 }, boxR);
  TX(boxR, 695, 254, "TLM → second term", { "font-size": "17px", "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  S("rect", { x: 560, y: 272, width: 270, height: 40, rx: 6, fill: "#0e1217", stroke: C.line, "stroke-width": 1 }, boxR);
  TX(boxR, 695, 298, "Où est le chat ?  ←  Where is the cat?", { "font-size": "14px", fill: C.ink, "text-anchor": "middle" });
  TX(boxR, 695, 344, "Translate the source, then model the", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  TX(boxR, 695, 364, "target tokens — the conditional bound.", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  var gap = S("g", { opacity: 0 }, g);
  S("rect", { x: 90, y: 412, width: 780, height: 50, rx: 10, fill: "#241a10", stroke: C.orange, "stroke-width": 1.2 }, gap);
  TX(gap, 480, 443, "Neither term ever compares the full sentence embeddings — that gap is XLCO.", { "font-size": "16px", "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  return {
    update: function (t) {
      eq.setAttribute("opacity", ramp(t, 0.05, 3));
      aL.setAttribute("opacity", ramp(t, 0.28, 3));
      boxL.setAttribute("opacity", ramp(t, 0.3, 3));
      aR.setAttribute("opacity", ramp(t, 0.5, 3));
      boxR.setAttribute("opacity", ramp(t, 0.52, 3));
      gap.setAttribute("opacity", ramp(t, 0.76, 3.4));
    }
  };
});
step("A parallel pair is the positive; the queue supplies negatives.", "Queue holds 16384 stale encodings; the key encoder lags by momentum, so negatives stay diverse.", function (g) {
  TX(g, 40, 54, "XLCO: pull pairs, push negatives", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Momentum contrast over the queue turns sentence alignment into a retrieval problem.", { "font-size": "17px", fill: C.sub });
  var s1 = S("g", { opacity: 0 }, g);
  S("rect", { x: 60, y: 130, width: 210, height: 48, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.4 }, s1);
  TX(s1, 165, 160, "The cat sits.", { "font-size": "15px", fill: C.ink, "text-anchor": "middle" });
  S("rect", { x: 60, y: 190, width: 210, height: 48, rx: 8, fill: "#141b23", stroke: C.violet, "stroke-width": 1.4 }, s1);
  TX(s1, 165, 220, "Die Katze sitzt.", { "font-size": "15px", fill: C.ink, "text-anchor": "middle" });
  TX(s1, 180, 266, "parallel pair = the positive ✓", { "font-size": "13px", fill: C.teal, "text-anchor": "start" });
  var aq1 = mkArrow(g, 270, 154, 326, 172, C.blue); aq1.setAttribute("opacity", 0);
  var aq2 = mkArrow(g, 270, 214, 326, 194, C.violet); aq2.setAttribute("opacity", 0);
  var qe = S("g", { opacity: 0 }, g);
  S("rect", { x: 330, y: 150, width: 190, height: 64, rx: 8, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.6 }, qe);
  TX(qe, 425, 176, "query encoder", { "font-size": "16px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  TX(qe, 425, 198, "current parameters", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  var aqo = mkArrow(g, 520, 182, 572, 182); aqo.setAttribute("opacity", 0);
  var qd = S("g", { opacity: 0 }, g);
  S("circle", { cx: 590, cy: 182, r: 9, fill: C.teal }, qd);
  TX(qd, 590, 214, "query", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  var ak1 = mkArrow(g, 165, 246, 165, 316, C.violet); ak1.setAttribute("opacity", 0);
  var ak2 = mkArrow(g, 165, 316, 326, 316, C.violet); ak2.setAttribute("opacity", 0);
  var ke = S("g", { opacity: 0 }, g);
  S("rect", { x: 330, y: 288, width: 190, height: 56, rx: 8, fill: "#1a1426", stroke: C.violet, "stroke-width": 1.4 }, ke);
  TX(ke, 425, 310, "key encoder", { "font-size": "15px", "font-weight": 700, fill: C.violet, "text-anchor": "middle" });
  TX(ke, 425, 332, "lags by momentum", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  var akq = mkArrow(g, 520, 316, 552, 316, C.violet); akq.setAttribute("opacity", 0);
  var sqs = [];
  for (var r = 0; r < 3; r++) {
    for (var c = 0; c < 5; c++) {
      var sg = S("g", { opacity: 0 }, g);
      var isPos = (r === 0 && c === 0);
      S("rect", { x: 560 + c * 68, y: 278 + r * 32, width: 56, height: 24, rx: 4, fill: "#141b23", stroke: isPos ? C.teal : C.line, "stroke-width": isPos ? 1.8 : 1 }, sg);
      if (isPos) TX(sg, 588, 295, "k⁺", { "font-size": "13px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      sqs.push(sg);
    }
  }
  var ql = S("g", { opacity: 0 }, g);
  TX(ql, 730, 396, "queue · 16384 stale keys", { "font-size": "14px", fill: C.dim, "text-anchor": "middle" });
  var strip = S("g", { opacity: 0 }, g);
  S("rect", { x: 60, y: 416, width: 840, height: 52, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, strip);
  TX(strip, 480, 448, "InfoNCE: softmax over sim(q, k⁺) vs sim(q, kᵢ) — pull the positive, push the negatives.", { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  return {
    update: function (t) {
      s1.setAttribute("opacity", ramp(t, 0.04, 3));
      aq1.setAttribute("opacity", ramp(t, 0.2, 3)); aq2.setAttribute("opacity", ramp(t, 0.2, 3));
      qe.setAttribute("opacity", ramp(t, 0.26, 3));
      aqo.setAttribute("opacity", ramp(t, 0.4, 3));
      qd.setAttribute("opacity", ramp(t, 0.44, 3));
      ak1.setAttribute("opacity", ramp(t, 0.52, 3)); ak2.setAttribute("opacity", ramp(t, 0.52, 3));
      ke.setAttribute("opacity", ramp(t, 0.56, 3));
      akq.setAttribute("opacity", ramp(t, 0.62, 3));
      for (var i = 0; i < sqs.length; i++) sqs[i].setAttribute("opacity", ramp(t, 0.64 + i * 0.012, 5));
      ql.setAttribute("opacity", ramp(t, 0.84, 4));
      strip.setAttribute("opacity", ramp(t, 0.9, 10));
    }
  };
});

step("Masked modeling pollutes the last layer, so contrast taps mid-network.", "Base model contrasts at layer 8 of 12; the large model at layer 12 of 24 — never the last layer.", function (g) {
  TX(g, 40, 54, "Contrast must run mid-network", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "XLCO reads an earlier, universal layer — the last one is dragged toward token space.", { "font-size": "17px", fill: C.sub });
  var layers = [];
  for (var i = 1; i <= 12; i++) {
    var lg = S("g", { opacity: 0 }, g);
    var y = 120 + (12 - i) * 26;
    var isUni = (i === 8), isTop = (i === 12);
    S("rect", { x: 140, y: y, width: 170, height: 20, rx: 4, fill: isUni ? "#0f2b24" : "#141b23", stroke: isUni ? C.teal : (isTop ? C.red : C.line), "stroke-width": isUni ? 1.8 : 1 }, lg);
    layers.push(lg);
  }
  var inp = S("g", { opacity: 0 }, g);
  mkArrow(inp, 225, 458, 225, 434, C.dim);
  TX(inp, 225, 480, "tokens x₁", { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
  var uni = S("g", { opacity: 0 }, g);
  TX(uni, 225, 241, "layer 8", { "font-size": "12px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  var tap = mkArrow(g, 310, 234, 416, 234); tap.setAttribute("opacity", 0);
  var tl = S("g", { opacity: 0 }, g);
  TX(tl, 428, 230, "XLCO contrast here", { "font-size": "15px", "font-weight": 700, fill: C.teal });
  TX(tl, 428, 252, "the universal layer", { "font-size": "13px", fill: C.dim });
  var top = S("g", { opacity: 0 }, g);
  TX(top, 330, 128, "last layer: pulled toward token prediction", { "font-size": "14px", fill: C.red });
  var boxA = S("g", { opacity: 0 }, g);
  S("rect", { x: 420, y: 292, width: 480, height: 84, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, boxA);
  TX(boxA, 440, 320, "Which layer?", { "font-size": "16px", "font-weight": 700, fill: C.teal });
  TX(boxA, 440, 348, "Base: layer 8 of 12   ·   Large: layer 12 of 24", { "font-size": "15px", fill: C.ink });
  var boxB = S("g", { opacity: 0 }, g);
  S("rect", { x: 420, y: 396, width: 480, height: 84, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, boxB);
  TX(boxB, 440, 424, "Evidence", { "font-size": "16px", "font-weight": 700, fill: C.orange });
  TX(boxB, 440, 452, "Figure 1: InfoXLM beats XLM-R on all 12 layers.", { "font-size": "14px", fill: C.sub });
  return {
    update: function (t) {
      for (var i = 0; i < 12; i++) layers[i].setAttribute("opacity", ramp(t, 0.04 + i * 0.03, 2));
      inp.setAttribute("opacity", ramp(t, 0.05, 2));
      uni.setAttribute("opacity", ramp(t, 0.5, 3));
      tap.setAttribute("opacity", ramp(t, 0.56, 3));
      tl.setAttribute("opacity", ramp(t, 0.6, 3));
      top.setAttribute("opacity", ramp(t, 0.66, 3));
      boxA.setAttribute("opacity", ramp(t, 0.72, 3.4));
      boxB.setAttribute("opacity", ramp(t, 0.82, 5));
    }
  };
});
step("The three objectives are simply added with equal weights.", "Sum with equal weights; XLCO joins only after 200K warmup steps so the queue starts clean.", function (g) {
  TX(g, 40, 54, "One loss, three bounds", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "MMLM, TLM and XLCO are summed with equal weights during continued pre-training.", { "font-size": "17px", fill: C.sub });
  var names = [["MMLM loss", "token-level bound", C.blue], ["TLM loss", "token-level bound", C.violet], ["XLCO loss", "sentence-level bound", C.orange]];
  var boxes = [];
  for (var i = 0; i < 3; i++) {
    var bg = S("g", { opacity: 0 }, g);
    var y = 140 + i * 80;
    S("rect", { x: 80, y: y, width: 300, height: 64, rx: 10, fill: "#141b23", stroke: names[i][2], "stroke-width": i === 2 ? 2.4 : 1.4 }, bg);
    TX(bg, 230, y + 27, names[i][0], { "font-size": "17px", "font-weight": 700, fill: names[i][2], "text-anchor": "middle" });
    TX(bg, 230, y + 50, names[i][1], { "font-size": "13px", fill: C.dim, "text-anchor": "middle" });
    boxes.push(bg);
    var ar = mkArrow(g, 380, y + 32, 514, 216 + i * 34); ar.setAttribute("opacity", 0);
    boxes.push(ar);
  }
  var sum = S("g", { opacity: 0 }, g);
  S("rect", { x: 520, y: 190, width: 400, height: 120, rx: 12, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.8 }, sum);
  TX(sum, 720, 220, "total objective", { "font-size": "14px", fill: C.sub, "text-anchor": "middle" });
  TX(sum, 720, 266, "ℒ = ℒ(MMLM) + ℒ(TLM) + ℒ(XLCO)", { "font-size": "19px", "font-family": "Georgia, serif", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  var n1 = S("g", { opacity: 0 }, g);
  TX(n1, 520, 360, "Equal weights — no tuning.", { "font-size": "15px", "font-weight": 700, fill: C.teal });
  TX(n1, 520, 392, "XLCO switches on after a 200K-step warmup —", { "font-size": "15px", fill: C.sub });
  TX(n1, 520, 416, "the key encoder alone fills the queue first.", { "font-size": "14px", fill: C.dim });
  var tl = S("g", { opacity: 0 }, g);
  S("rect", { x: 80, y: 416, width: 300, height: 36, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, tl);
  var fill = S("rect", { x: 82, y: 418, width: 0, height: 32, rx: 6, fill: "#173a30" }, tl);
  TX(tl, 230, 440, "200K warmup steps", { "font-size": "14px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
  return {
    update: function (t) {
      for (var i = 0; i < 3; i++) {
        boxes[i * 2].setAttribute("opacity", ramp(t, 0.05 + i * 0.14, 2.5));
        boxes[i * 2 + 1].setAttribute("opacity", ramp(t, 0.12 + i * 0.14, 2.5));
      }
      sum.setAttribute("opacity", ramp(t, 0.5, 2.5));
      n1.setAttribute("opacity", ramp(t, 0.62, 2.6));
      tl.setAttribute("opacity", ramp(t, 0.7, 3));
      fill.setAttribute("width", 296 * ease(clamp((t - 0.72) * 2.2, 0, 1)));
    }
  };
});

step("Tatoeba retrieval jumps +20.2 points over XLM-R.", "InfoXLM beats XLM-R on Tatoeba by +20.2, on XNLI by +1.5, and shrinks the zero-resource gap.", function (g) {
  TX(g, 40, 54, "The receipt: retrieval pays most", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Tatoeba cross-lingual retrieval, XNLI transfer, and the zero-resource gap.", { "font-size": "17px", fill: C.sub });
  var lg = S("g", { opacity: 0 }, g);
  S("rect", { x: 652, y: 106, width: 14, height: 14, rx: 3, fill: C.dim }, lg);
  TX(lg, 674, 118, "XLM-R", { "font-size": "14px", fill: C.sub });
  S("rect", { x: 762, y: 106, width: 14, height: 14, rx: 3, fill: C.teal }, lg);
  TX(lg, 784, 118, "InfoXLM", { "font-size": "14px", fill: C.ink });
  var rows = [
    { y: 160, label: "Tatoeba top-1 · 14 parallel pairs", a: 57.6, b: 77.8, badge: "+20.2", sub: "" },
    { y: 270, label: "XNLI cross-lingual avg · base model", a: 75.0, b: 76.5, badge: "+1.5", sub: "" },
    { y: 380, label: "Zero-resource gap · Table 5 · lower better", a: 14.0, b: 13.1, badge: "−0.9", sub: "(smaller = better)" }
  ];
  var x0 = 300, sc = 6.0;
  var built = [];
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    var rg = S("g", { opacity: 0 }, g);
    TX(rg, 40, r.y - 14, r.label, { "font-size": "16px", "font-weight": 700, fill: C.ink });
    var ba = S("rect", { x: x0, y: r.y, width: 0, height: 22, rx: 4, fill: C.dim }, rg);
    var bb = S("rect", { x: x0, y: r.y + 26, width: 0, height: 22, rx: 4, fill: C.teal }, rg);
    var va = TX(rg, x0 + r.a * sc + 8, r.y + 16, String(r.a.toFixed(1)), { "font-size": "15px", fill: C.sub });
    var vb = TX(rg, x0 + r.b * sc + 8, r.y + 42, String(r.b.toFixed(1)), { "font-size": "15px", "font-weight": 700, fill: C.ink });
    var bd = TX(rg, 830, r.y + 36, r.badge, { "font-size": "20px", "font-weight": 800, fill: C.teal });
    if (r.sub) TX(rg, 830, r.y + 58, r.sub, { "font-size": "12px", fill: C.dim });
    built.push({ g: rg, ba: ba, bb: bb, va: va, vb: vb, bd: bd, r: r });
  }
  return {
    update: function (t) {
      lg.setAttribute("opacity", ramp(t, 0.02, 4));
      for (var i = 0; i < built.length; i++) {
        var b = built[i], st = 0.06 + i * 0.28;
        b.g.setAttribute("opacity", ramp(t, st, 3));
        var p = ease(clamp((t - st) * 2.6, 0, 1));
        b.ba.setAttribute("width", b.r.a * sc * p);
        b.bb.setAttribute("width", b.r.b * sc * p);
        b.va.setAttribute("opacity", clamp((p - 0.85) * 7, 0, 1));
        b.vb.setAttribute("opacity", clamp((p - 0.85) * 7, 0, 1));
        b.bd.setAttribute("opacity", clamp((p - 0.9) * 10, 0, 1));
      }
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