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

step("Step 1: score every word by how much masking it drops the correct-label logit.", "Eq. 1: I(w) = o_y(S) - o_y(S without w). Ranking works: most vs least important, 7.9% vs 27.2%.", function (g) {
  TX(g, 40, 54, "Which words does the model lean on?", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Mask each word once, run the target model, and record the logit drop.", { "font-size": "17px", fill: C.sub });
  var words = ["The", "plot", "is", "tedious", "but", "the", "acting", "is", "great."];
  var chips = [], xs = [];
  var x = 46;
  for (var i = 0; i < words.length; i++) {
    var w = 12 + words[i].length * 11.5;
    xs.push(x);
    var hot = words[i] === "tedious";
    chips.push(S("rect", { x: x, y: 122, width: w, height: 38, rx: 7, fill: hot ? "#3a1622" : "#141b23", stroke: hot ? C.red : C.line, "stroke-width": hot ? 2 : 1.2, opacity: 0 }, g));
    TX(g, x + w / 2, 147, words[i], { "font-size": "16px", "font-weight": 700, fill: hot ? C.red : C.ink, "text-anchor": "middle", opacity: 0 });
    x += w + 10;
  }
  var cx = xs[3] + 34;
  var arr = mkArrow(g, cx, 164, cx, 208, C.red); arr.setAttribute("opacity", 0);
  var msk = S("rect", { x: cx - 46, y: 212, width: 92, height: 34, rx: 7, fill: "#141b23", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
  var mtk = TX(g, cx, 235, "[MASK]", { "font-size": "15px", "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
  var f1 = TX(g, 46, 300, "importance  I(tedious) = o(pos) of S  -  o(pos) of S with tedious masked", { "font-size": "16px", fill: C.ink, opacity: 0 });
  var f2 = TX(g, 46, 330, "one masked pass per word; rank the drops, keep the top epsilon percent", { "font-size": "14px", fill: C.sub, opacity: 0 });
  var rank = TX(g, 46, 392, "ranked list L:  tedious  >  great.  >  plot  >  ...", { "font-size": "16px", fill: C.sub, opacity: 0 });
  TX(g, 640, 132, "why ranking matters - MNLI attacked acc", { "font-size": "14px", "font-weight": 700, fill: C.sub, opacity: 0 });
  var bars = [["most imp.", 7.9, C.teal], ["random", 20.2, C.blue], ["least imp.", 27.2, C.red]];
  var rects = [], vts = [];
  for (var j = 0; j < 3; j++) {
    var bx = 660 + j * 88, h = bars[j][1] * 9.5;
    rects.push(S("rect", { x: bx, y: 430 - h, width: 52, height: h, rx: 4, fill: bars[j][2], opacity: 0 }, g));
    vts.push(TX(g, bx + 26, 430 - h - 8, bars[j][1] + "%", { "font-size": "14px", "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
    TX(g, bx + 26, 452, bars[j][0], { "font-size": "12px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  }
  var base = S("line", { x1: 648, y1: 430, x2: 920, y2: 430, stroke: C.line, "stroke-width": 1.5 }, g);
  var src = TX(g, 784, 478, "Table 8", { "font-size": "12px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    chips.forEach(function (c2, k) {
      var p = clamp(ramp(t, 0.02 + k * 0.045, 2.4) * 1.5, 0, 1);
      c2.setAttribute("opacity", p);
      c2.nextSibling.setAttribute("opacity", p);
    });
    arr.setAttribute("opacity", ramp(t, 0.5, 4));
    msk.setAttribute("opacity", ramp(t, 0.56, 4));
    mtk.setAttribute("opacity", ramp(t, 0.6, 4));
    f1.setAttribute("opacity", ramp(t, 0.64, 3.2));
    f2.setAttribute("opacity", ramp(t, 0.7, 3.2));
    rank.setAttribute("opacity", ramp(t, 0.76, 3.2));
    rects.forEach(function (r, k) {
      var p = clamp(ramp(t, 0.6 + k * 0.08, 2.6) * 1.4, 0, 1);
      r.setAttribute("opacity", p); vts[k].setAttribute("opacity", p);
    });
    src.setAttribute("opacity", ramp(t, 0.9, 5));
  } };
});

step("Step 2: read replacement candidates from the UNMASKED sentence, not a masked one.", "Candidates come from BERT-MLM run on the original, unmasked sequence at the target word's position.", function (g) {
  TX(g, 40, 54, "Masking loses the context", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Same model, same position - two ways of feeding it change what comes back.", { "font-size": "17px", fill: C.sub });
  function panel(x0, stroke, title, sent, sentHot, cands, note, colr) {
    var card = S("rect", { x: x0, y: 130, width: 420, height: 250, rx: 12, fill: "#141b23", stroke: stroke, "stroke-width": 1.6, opacity: 0 }, g);
    var hd = TX(g, x0 + 24, 170, title, { "font-size": "16px", "font-weight": 700, fill: colr, opacity: 0 });
    var s1 = sent[0], s2 = sent[1], s3 = sent[2];
    var wsum = (s1.length + s2.length + s3.length) * 10.5 + 40;
    var sx = x0 + 210 - wsum / 2;
    function tok(txt, hot) {
      var w = txt.length * 11.5 + 16;
      S("rect", { x: sx, y: 196, width: w, height: 34, rx: 6, fill: hot ? "#3a1622" : "#0e1217", stroke: hot ? colr : C.line, "stroke-width": 1.3, opacity: 0 }).classList && 0;
      var el = g.lastChild;
      var tx = TX(g, sx + w / 2, 219, txt, { "font-size": "15px", "font-weight": 700, fill: hot ? colr : C.ink, "text-anchor": "middle", opacity: 0 });
      sx += w + 8;
      return [el, tx];
    }
    var toks = [tok(s1, false), tok(s2, sentHot === 1), tok(s3, sentHot === 2)];
    var a1 = mkArrow(g, x0 + 210, 244, x0 + 210, 282, C.teal); a1.setAttribute("opacity", 0);
    var c1 = TX(g, x0 + 210, 306, cands, { "font-size": "16px", fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var a2 = mkArrow(g, x0 + 210, 318, x0 + 210, 344, C.teal); a2.setAttribute("opacity", 0);
    var n1 = TX(g, x0 + 210, 366, note, { "font-size": "14px", fill: colr, "text-anchor": "middle", opacity: 0 });
    return { card: card, hd: hd, toks: toks, a1: a1, c1: c1, a2: a2, n1: n1 };
  }
  var L = panel(50, C.red, "MASKED - context is gone", ["I like the", "[MASK]", "."], 1, "dog / pet / ... all fit equally", "any pet looks fluent: no way to rank", C.red);
  var R = panel(490, C.teal, "UNMASKED - context intact", ["I like the", "cat", "."], 1, "top-K predictions at cat's position", "candidates ranked with full meaning", C.teal);
  var bot = TX(g, 480, 448, "BERT-MLM reads the ORIGINAL sentence and proposes replacements where the word sits.", { "font-size": "16px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    var pL = ramp(t, 0.05, 2.6), pR = ramp(t, 0.3, 2.6);
    [[L, pL], [R, pR]].forEach(function (pr) {
      var P = pr[0], p = pr[1];
      P.card.setAttribute("opacity", p); P.hd.setAttribute("opacity", p);
      P.toks.forEach(function (tk, k) { tk.forEach(function (e) { e.setAttribute("opacity", clamp(ramp(t, 0.08 + k * 0.05 + (P === R ? 0.25 : 0), 3) * 1.4, 0, 1)); }); });
      P.a1.setAttribute("opacity", clamp(ramp(t, 0.22 + (P === R ? 0.25 : 0), 3.4) * 1.5, 0, 1));
      P.c1.setAttribute("opacity", clamp(ramp(t, 0.3 + (P === R ? 0.25 : 0), 3.4) * 1.5, 0, 1));
      P.a2.setAttribute("opacity", clamp(ramp(t, 0.4 + (P === R ? 0.25 : 0), 3.4) * 1.5, 0, 1));
      P.n1.setAttribute("opacity", clamp(ramp(t, 0.46 + (P === R ? 0.25 : 0), 3.4) * 1.5, 0, 1));
    });
    bot.setAttribute("opacity", ramp(t, 0.82, 5));
  } };
});
step("Step 3: build the candidate list - filter single words, rank sub-word combos by perplexity.", "Single words: drop antonyms. Sub-words: rank the K^t combos by BERT-MLM perplexity.", function (g) {
  TX(g, 40, 54, "Build the candidate list", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "For the most important word, BERT-MLM proposes replacements two ways.", { "font-size": "17px", fill: C.sub });
  var L = S("rect", { x: 50, y: 120, width: 400, height: 270, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 1.4, opacity: 0 }, g);
  var lh = TX(g, 78, 160, "single-word candidates", { "font-size": "16px", "font-weight": 700, fill: C.teal, opacity: 0 });
  var lsrc = TX(g, 78, 196, "top-K of BERT-MLM at 'tedious':", { "font-size": "14px", fill: C.sub, opacity: 0 });
  var cand = ["dull", "boring", "slow", "good"], cxx = 78, cRects = [], cTexts = [];
  for (var i = 0; i < cand.length; i++) {
    var w = cand[i].length * 10 + 26;
    cRects.push(S("rect", { x: cxx, y: 212, width: w, height: 36, rx: 7, fill: "#0e1217", stroke: C.line, "stroke-width": 1.3, opacity: 0 }, g));
    cTexts.push(TX(g, cxx + w / 2, 236, cand[i], { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
    cxx += w + 12;
  }
  var gx = 78 + (66 + 12) + (86 + 12) + (66 + 12) + 29;
  var strike = S("line", { x1: gx - 30, y1: 230, x2: gx + 30, y2: 230, stroke: C.red, "stroke-width": 2.5, opacity: 0 }, g);
  var xtag = TX(g, gx, 274, "antonym - dropped", { "font-size": "13px", fill: C.red, "text-anchor": "middle", opacity: 0 });
  var lnote = TX(g, 78, 330, "stop words and antonyms never become replacements;", { "font-size": "14px", fill: C.sub, opacity: 0 });
  var lnote2 = TX(g, 78, 352, "they would not help the attack flip the label", { "font-size": "14px", fill: C.sub, opacity: 0 });
  var R = S("rect", { x: 490, y: 120, width: 420, height: 270, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 1.4, opacity: 0 }, g);
  var rh = TX(g, 518, 160, "sub-word candidates", { "font-size": "16px", "font-weight": 700, fill: C.orange, opacity: 0 });
  var r1 = TX(g, 518, 200, "split the word into t BPE sub-word tokens:", { "font-size": "14px", fill: C.sub, opacity: 0 });
  var subs = ["sub 1", "sub 2", "sub 3"], sxx = 518;
  var sRects = [];
  for (var j = 0; j < 3; j++) {
    sRects.push(S("rect", { x: sxx, y: 214, width: 84, height: 34, rx: 7, fill: "#0e1217", stroke: C.orange, "stroke-width": 1.3, opacity: 0 }, g));
    sRects[j].nextSibling;
    TX(g, sxx + 42, 237, subs[j], { "font-size": "14px", fill: C.ink, "text-anchor": "middle", opacity: 0 });
    sxx += 96;
  }
  var r2 = TX(g, 518, 292, "enumerate K^t replacements, rank them by BERT-MLM", { "font-size": "14px", fill: C.sub, opacity: 0 });
  var r3 = TX(g, 518, 312, "perplexity, and keep the top-K most fluent ones", { "font-size": "14px", fill: C.sub, opacity: 0 });
  var r4 = TX(g, 518, 352, "finer edits = more chances to flip the label", { "font-size": "14px", fill: C.orange, opacity: 0 });
  var bot = TX(g, 480, 448, "K = 6 / 12 / 24 / 36 candidates tried; more K, higher attack success (Figure 2).", { "font-size": "15px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    L.setAttribute("opacity", ramp(t, 0.03, 2.8)); lh.setAttribute("opacity", ramp(t, 0.06, 2.8)); lsrc.setAttribute("opacity", ramp(t, 0.1, 2.8));
    cRects.forEach(function (r, k) {
      var p = clamp(ramp(t, 0.14 + k * 0.05, 2.8) * 1.5, 0, 1);
      r.setAttribute("opacity", p); cTexts[k].setAttribute("opacity", p);
    });
    strike.setAttribute("opacity", ramp(t, 0.42, 3.4)); xtag.setAttribute("opacity", ramp(t, 0.46, 3.4));
    lnote.setAttribute("opacity", ramp(t, 0.5, 3.2)); lnote2.setAttribute("opacity", ramp(t, 0.54, 3.2));
    R.setAttribute("opacity", ramp(t, 0.16, 2.8)); rh.setAttribute("opacity", ramp(t, 0.2, 2.8)); r1.setAttribute("opacity", ramp(t, 0.24, 2.8));
    sRects.forEach(function (r, k) {
      var p = clamp(ramp(t, 0.3 + k * 0.05, 2.8) * 1.5, 0, 1);
      r.setAttribute("opacity", p);
      r.nextSibling.setAttribute("opacity", p);
    });
    r2.setAttribute("opacity", ramp(t, 0.52, 3)); r3.setAttribute("opacity", ramp(t, 0.56, 3)); r4.setAttribute("opacity", ramp(t, 0.62, 3));
    bot.setAttribute("opacity", ramp(t, 0.78, 4.5));
  } };
});

step("Step 4: query the target model; the first flipped candidate returns the sentence.", "Table 10: one swapped word flips the predicted label - 'highly' to 'inordinately'.", function (g) {
  TX(g, 40, 54, "One query, one flip", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Each candidate is scored by the fine-tuned target model - a forward pass, not a search loop.", { "font-size": "17px", fill: C.sub });
  var c1 = S("rect", { x: 60, y: 124, width: 210, height: 42, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.3, opacity: 0 }, g);
  var c1t = TX(g, 165, 151, "perturbed sentence S-prime", { "font-size": "14px", fill: C.ink, "text-anchor": "middle", opacity: 0 });
  var a1 = mkArrow(g, 278, 145, 336, 145, C.teal); a1.setAttribute("opacity", 0);
  var box = S("rect", { x: 344, y: 124, width: 230, height: 42, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
  var boxt = TX(g, 459, 151, "target BERT (fine-tuned)", { "font-size": "14px", "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var a2 = mkArrow(g, 582, 145, 640, 145, C.orange); a2.setAttribute("opacity", 0);
  var lb1 = S("rect", { x: 648, y: 124, width: 140, height: 42, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.3, opacity: 0 }, g);
  var lb1t = TX(g, 718, 151, "Contradiction", { "font-size": "14px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  var a3 = mkArrow(g, 796, 145, 836, 145, C.red); a3.setAttribute("opacity", 0);
  var lb2 = S("rect", { x: 844, y: 124, width: 76, height: 42, rx: 8, fill: "#10231d", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
  var lb2t = TX(g, 882, 151, "Neutral", { "font-size": "14px", "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var note0 = TX(g, 480, 200, "flip the label in one forward pass?", { "font-size": "14px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  function row(y, tag, before, after, lab, colr) {
    var t0 = TX(g, 60, y, tag, { "font-size": "14px", "font-weight": 700, fill: C.sub, opacity: 0 });
    var t1 = TX(g, 150, y, before, { "font-size": "15px", fill: C.ink, opacity: 0 });
    var ar = mkArrow(g, 150 + before.length * 7.9 + 12, y - 5, 150 + before.length * 7.9 + 46, y - 5, C.orange); ar.setAttribute("opacity", 0);
    var t2 = TX(g, 150 + before.length * 7.9 + 60, y, after, { "font-size": "15px", "font-weight": 700, fill: colr, opacity: 0 });
    var t3 = TX(g, 900, y, lab, { "font-size": "14px", fill: colr, "text-anchor": "end", opacity: 0 });
    var ln = S("line", { x1: 60, y1: y + 14, x2: 900, y2: y + 14, stroke: C.line, "stroke-width": 1, opacity: 0.6 }, g);
    return [t0, t1, ar, t2, t3, ln];
  }
  var rA = row(266, "MNLI", "Some rooms have balconies.", "Many rooms have balconies.", "Contradiction -> Neutral", C.teal);
  var rB = row(340, "IMDB", "i highly recommend it.", "i inordinately recommend it.", "Positive -> Negative", C.red);
  var note1 = TX(g, 480, 420, "no flip? keep the candidate with the best target logit and attack the next word in L.", { "font-size": "15px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    var head = [c1, c1t, box, boxt, lb1, lb1t, lb2, lb2t];
    head.forEach(function (e, k) { e.setAttribute("opacity", clamp(ramp(t, 0.03 + k * 0.015, 3) * 1.6, 0, 1)); });
    [a1, a2, a3].forEach(function (e, k) { e.setAttribute("opacity", clamp(ramp(t, 0.12 + k * 0.05, 3) * 1.6, 0, 1)); });
    note0.setAttribute("opacity", ramp(t, 0.24, 3.4));
    rA.forEach(function (e, k) { e.setAttribute("opacity", clamp(ramp(t, 0.34 + k * 0.02, 3) * 1.6, 0, 1)); });
    rB.forEach(function (e, k) { e.setAttribute("opacity", clamp(ramp(t, 0.52 + k * 0.02, 3) * 1.6, 0, 1)); });
    note1.setAttribute("opacity", ramp(t, 0.74, 3.6));
  } };
});

step("Result: every fine-tuned BERT collapses below 16% accuracy with a few words changed.", "Table 1: attacked accuracy after replacing 1.1-15.4% of words on fine-tuned BERT.", function (g) {
  TX(g, 40, 54, "Every fine-tuned BERT collapses", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Original accuracy vs attacked accuracy, percent (Table 1).", { "font-size": "17px", fill: C.sub });
  S("rect", { x: 660, y: 66, width: 14, height: 14, rx: 3, fill: C.blue, opacity: 0.9 }, g);
  TX(g, 682, 78, "original", { "font-size": "14px", fill: C.sub });
  S("rect", { x: 762, y: 66, width: 14, height: 14, rx: 3, fill: C.red, opacity: 0.9 }, g);
  TX(g, 784, 78, "attacked", { "font-size": "14px", fill: C.sub });
  var groups = [["FAKE", 97.8, 15.5, "1.1% perturbed", "1558 queries"], ["YELP", 95.6, 5.1, "4.1% perturbed", "273 queries"], ["IMDB", 90.9, 11.4, "4.4% perturbed", "454 queries"], ["AG NEWS", 94.2, 10.6, "15.4% perturbed", "213 queries"]];
  var base = 396, sc = 2.3, items = [];
  var bl = S("line", { x1: 50, y1: base, x2: 910, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
  groups.forEach(function (gr, i) {
    var cx = 150 + i * 220;
    var h1 = gr[1] * sc, h2 = gr[2] * sc;
    var r1 = S("rect", { x: cx - 51, y: base, width: 48, height: 0, rx: 4, fill: C.blue }, g);
    var r2 = S("rect", { x: cx + 3, y: base, width: 48, height: 0, rx: 4, fill: C.red }, g);
    var v1 = TX(g, cx - 27, base - h1 - 8, String(gr[1]), { "font-size": "14px", "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
    var v2 = TX(g, cx + 27, base - h2 - 8, String(gr[2]), { "font-size": "14px", "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
    var d1 = TX(g, cx, 422, gr[3], { "font-size": "13px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var d2 = TX(g, cx, 442, gr[4], { "font-size": "13px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
    var d3 = TX(g, cx, 470, gr[0], { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    items.push([r1, r2, h1, h2, v1, v2, d1, d2, d3]);
  });
  return { update: function (t) {
    items.forEach(function (it, k) {
      var p = clamp(ramp(t, 0.06 + k * 0.1, 2.2) * 1.5, 0, 1);
      it[0].setAttribute("height", it[2] * p); it[0].setAttribute("y", base - it[2] * p);
      it[1].setAttribute("height", it[3] * p); it[1].setAttribute("y", base - it[3] * p);
      it[4].setAttribute("opacity", p); it[5].setAttribute("opacity", p);
      it[6].setAttribute("opacity", ramp(t, 0.2 + k * 0.1, 3));
      it[7].setAttribute("opacity", ramp(t, 0.24 + k * 0.1, 3));
      it[8].setAttribute("opacity", ramp(t, 0.14 + k * 0.1, 3));
    });
  } };
});

step("Result: no search loops - about 3x faster than TextFooler and about 160x faster than GA.", "Table 9: 16.0 s per sample - about 3x faster than TextFooler, about 160x faster than GA.", function (g) {
  TX(g, 40, 54, "And it is fast", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Runtime per sample on IMDB, seconds (Table 9). Bars are sqrt-scaled.", { "font-size": "17px", fill: C.sub });
  var rows = [["BERT-Attack w/o BPE", 14.2, C.teal], ["BERT-Attack w/ BPE", 16.0, C.teal], ["TextFooler", 42.4, C.orange], ["GA", 2582.0, C.red]];
  var base = 260, items = [];
  S("line", { x1: 280, y1: 150, x2: 280, y2: 400, stroke: C.line, "stroke-width": 1.5 }, g);
  rows.forEach(function (r, i) {
    var y = 168 + i * 60;
    var w = Math.sqrt(r[1]) * 12.6;
    var lb = TX(g, 60, y + 22, r[0], { "font-size": "16px", fill: C.ink, opacity: 0 });
    var bar = S("rect", { x: 280, y: y, width: 0, height: 30, rx: 4, fill: r[2] }, g);
    var vt;
    if (i === 3) { vt = TX(g, 280 + w - 12, y + 22, "2582.0 s", { "font-size": "15px", "font-weight": 700, fill: C.ink, "text-anchor": "end", opacity: 0 }); }
    else { vt = TX(g, 280 + w + 12, y + 22, r[1].toFixed(1) + " s", { "font-size": "15px", "font-weight": 700, fill: r[2], opacity: 0 }); }
    items.push([bar, w, lb, vt]);
  });
  var note = TX(g, 480, 442, "importance is scored once and each word is attacked in one pass - no beam search, no GA generations.", { "font-size": "15px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    items.forEach(function (it, k) {
      var p = clamp(ramp(t, 0.08 + k * 0.14, 2.2) * 1.5, 0, 1);
      it[0].setAttribute("width", it[1] * p);
      it[2].setAttribute("opacity", clamp(ramp(t, 0.06 + k * 0.14, 2.6) * 1.5, 0, 1));
      it[3].setAttribute("opacity", p);
    });
    note.setAttribute("opacity", ramp(t, 0.72, 3.4));
  } };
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