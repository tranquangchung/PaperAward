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
function chip(g, x, y, txt, col) {
  var cg = S("g", { opacity: 0 }, g);
  S("rect", { x: x, y: y, width: 26, height: 20, rx: 5, fill: "#0f2b24", stroke: col || C.teal, "stroke-width": 1.2 }, cg);
  TX(cg, x + 13, y + 14, txt, { "font-size": "12px", "font-weight": 700, fill: col || C.teal, "text-anchor": "middle" });
  return cg;
}

step("Step 1: the system answers a question - every statement carries inline citations to retrieved passages.", "Given a question, the system generates text while providing citing passages from a large retrieval corpus.", function (g) {
  TX(g, 40, 54, "Answers you can check", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "ALCE: the LLM writes every statement and cites the passages behind it.", { "font-size": "17px", fill: C.sub });
  var qg = S("g", { opacity: 0 }, g);
  S("rect", { x: 46, y: 120, width: 230, height: 92, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, qg);
  TX(qg, 60, 146, "Question", { "font-size": "13px", fill: C.dim });
  TX(qg, 60, 174, "When did the US break", { "font-size": "15px", fill: C.ink });
  TX(qg, 60, 196, "away from England?", { "font-size": "15px", fill: C.ink });
  var a1 = mkArrow(g, 282, 166, 326, 166, C.teal); a1.setAttribute("opacity", 0);
  var lg = S("g", { opacity: 0 }, g);
  S("rect", { x: 330, y: 120, width: 170, height: 92, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, lg);
  TX(lg, 415, 152, "LLM", { "font-size": "16px", "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  TX(lg, 415, 176, "writes the answer", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
  TX(lg, 415, 196, "with inline citations", { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
  var a2 = mkArrow(g, 506, 166, 552, 166, C.teal); a2.setAttribute("opacity", 0);
  var og = S("g", { opacity: 0 }, g);
  S("rect", { x: 558, y: 104, width: 356, height: 136, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, og);
  TX(og, 574, 130, "Model output", { "font-size": "13px", fill: C.dim });
  TX(og, 574, 158, "{statement 1}", { "font-size": "14px", fill: C.ink });
  TX(og, 574, 186, "{statement 2}", { "font-size": "14px", fill: C.ink });
  TX(og, 574, 214, "{statement 3}", { "font-size": "14px", fill: C.ink });
  var ch = [];
  ch.push(chip(g, 690, 144, "[1]")); ch.push(chip(g, 722, 144, "[2]"));
  ch.push(chip(g, 690, 172, "[3]"));
  ch.push(chip(g, 690, 200, "[2]")); ch.push(chip(g, 722, 200, "[4]")); ch.push(chip(g, 754, 200, "[5]"));
  var a3 = mkArrow(g, 415, 214, 415, 250, C.orange); a3.setAttribute("opacity", 0);
  var rg = S("g", { opacity: 0 }, g);
  S("rect", { x: 330, y: 254, width: 170, height: 58, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 1.4 }, rg);
  TX(rg, 415, 278, "Retriever", { "font-size": "14px", "font-weight": 700, fill: C.orange, "text-anchor": "middle" });
  TX(rg, 415, 298, "top-100, rerank, top-5", { "font-size": "12px", fill: C.sub, "text-anchor": "middle" });
  var a4 = mkArrow(g, 415, 314, 415, 360, C.orange); a4.setAttribute("opacity", 0);
  var pgs = [];
  var ptxt = [["Passage [1]", "United States declared", "independence on July 4, 1776"],
              ["Passage [2]", "Declaration of Independence", "adopted by Congress in 1776"],
              ["Passage [3]", "Treaty of Paris ended", "the war, confirming independence"]];
  for (var i = 0; i < 3; i++) {
    var px = 46 + i * 286;
    var pg = S("g", { opacity: 0 }, g);
    S("rect", { x: px, y: 368, width: 272, height: 84, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, pg);
    TX(pg, px + 14, 392, ptxt[i][0], { "font-size": "12px", "font-weight": 700, fill: C.teal });
    TX(pg, px + 14, 414, ptxt[i][1], { "font-size": "13px", fill: C.sub });
    TX(pg, px + 14, 434, ptxt[i][2], { "font-size": "13px", fill: C.sub });
    pgs.push(pg);
  }
  var nt = TX(g, 46, 478, "Each statement may cite several passages; citations point to exact retrieved passage ids.", { "font-size": "14px", fill: C.sub, opacity: 0 });
  return { update: function (t) {
    qg.setAttribute("opacity", ramp(t, 0.02, 3));
    a1.setAttribute("opacity", ramp(t, 0.12, 4));
    lg.setAttribute("opacity", ramp(t, 0.18, 3.4));
    a2.setAttribute("opacity", ramp(t, 0.28, 4));
    og.setAttribute("opacity", ramp(t, 0.34, 3.4));
    ch.forEach(function (c2, k) { c2.setAttribute("opacity", clamp(ramp(t, 0.42 + k * 0.03, 2.6) * 1.5, 0, 1)); });
    a3.setAttribute("opacity", ramp(t, 0.56, 4));
    rg.setAttribute("opacity", ramp(t, 0.6, 3.4));
    a4.setAttribute("opacity", ramp(t, 0.68, 4));
    pgs.forEach(function (p2, k) { p2.setAttribute("opacity", clamp(ramp(t, 0.72 + k * 0.05, 2.6) * 1.5, 0, 1)); });
    nt.setAttribute("opacity", ramp(t, 0.88, 6));
  } };
});

step("Step 2: ALCE scores fluency, correctness, and citation quality - the third axis is the paper's contribution.", "Fluency (MAUVE), correctness (dataset-specific), and citation quality (NLI judge) are scored independently.", function (g) {
  TX(g, 40, 54, "Three things to measure", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Fluency and correctness were standard; citation quality is ALCE's new axis.", { "font-size": "17px", fill: C.sub });
  var cards = [];
  function card(x, title, colr, lines, hot) {
    var cg = S("g", { opacity: 0 }, g);
    S("rect", { x: x, y: 140, width: 270, height: 190, rx: 12, fill: "#141b23", stroke: hot ? C.teal : C.line, "stroke-width": hot ? 2 : 1.4 }, cg);
    TX(cg, x + 20, 176, title, { "font-size": "16px", "font-weight": 700, fill: colr });
    for (var i = 0; i < lines.length; i++) TX(cg, x + 20, 208 + i * 24, lines[i], { "font-size": "14px", fill: C.sub });
    cards.push(cg);
    return cg;
  }
  card(46, "Fluency", C.blue, ["MAUVE distance between the", "generated text and human", "reference answers."]);
  card(345, "Correctness", C.violet, ["dataset-specific judges:", "QA-recall on ASQA and", "QAMPARI; claim recall", "on ELI5."]);
  var c3 = card(644, "Citation quality", C.teal, ["an NLI judge checks whether", "the cited passages entail", "each statement, giving", "recall and precision."], true);
  var nw = S("g", { opacity: 0 }, g);
  S("rect", { x: 856, y: 154, width: 44, height: 22, rx: 6, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.2 }, nw);
  TX(nw, 878, 170, "NEW", { "font-size": "11px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  var band = TX(g, 46, 392, "All three plug into AIS: any system returning text + citations can be scored.", { "font-size": "16px", fill: C.ink, opacity: 0 });
  var st = TX(g, 46, 436, "strategies compared:  VANILLA · RERANK · SUMM · SNIPPET · INLINESEARCH · CLOSEDBOOK + POSTCITE", { "font-size": "14px", fill: C.sub, opacity: 0 });
  return { update: function (t) {
    cards.forEach(function (cg, k) { cg.setAttribute("opacity", clamp(ramp(t, 0.04 + k * 0.1, 2.4) * 1.4, 0, 1)); });
    nw.setAttribute("opacity", ramp(t, 0.4, 4));
    band.setAttribute("opacity", ramp(t, 0.55, 3.4));
    st.setAttribute("opacity", ramp(t, 0.68, 3.4));
  } };
});

step("Step 3: citation recall - an NLI judge checks that the cited passages, together, fully support the statement.", "Recall counts a statement only when its citations together fully support it - 2 of 3 statements pass here.", function (g) {
  TX(g, 40, 54, "Recall: fully supported?", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "An NLI judge asks: do the cited passages, concatenated, entail the statement?", { "font-size": "17px", fill: C.sub });
  var lg = S("g", { opacity: 0 }, g);
  TX(lg, 46, 128, "Model output", { "font-size": "13px", fill: C.dim });
  TX(lg, 46, 160, "{statement 1}  [1][2]", { "font-size": "15px", fill: C.ink });
  TX(lg, 46, 190, "{statement 2}  [3]", { "font-size": "15px", fill: C.ink });
  TX(lg, 46, 220, "{statement 3}  [2][4][5]", { "font-size": "15px", fill: C.ink });
  TX(lg, 300, 160, "supported", { "font-size": "14px", "font-weight": 700, fill: C.teal });
  TX(lg, 300, 190, "fails", { "font-size": "14px", "font-weight": 700, fill: C.red });
  TX(lg, 300, 220, "supported", { "font-size": "14px", "font-weight": 700, fill: C.teal });
  var m1 = TX(g, 264, 160, "✓", { "font-size": "15px", "font-weight": 700, fill: C.teal, opacity: 0 });
  var m2 = TX(g, 264, 190, "✗", { "font-size": "15px", "font-weight": 700, fill: C.red, opacity: 0 });
  var m3 = TX(g, 264, 220, "✓", { "font-size": "15px", "font-weight": 700, fill: C.teal, opacity: 0 });
  var pg = S("g", { opacity: 0 }, g);
  S("rect", { x: 400, y: 110, width: 514, height: 132, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, pg);
  TX(pg, 420, 138, "NLI check for {statement 1}", { "font-size": "13px", fill: C.dim });
  TX(pg, 420, 168, "Premise:  cited passages [1][2]", { "font-size": "14px", fill: C.ink });
  TX(pg, 420, 194, "Hypothesis:  {statement 1}", { "font-size": "14px", fill: C.ink });
  var ar = mkArrow(g, 700, 178, 738, 178, C.teal); ar.setAttribute("opacity", 0);
  var eg = S("g", { opacity: 0 }, g);
  S("rect", { x: 742, y: 160, width: 130, height: 34, rx: 8, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.4 }, eg);
  TX(eg, 807, 183, "entailment", { "font-size": "14px", "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
  var fg = S("g", { opacity: 0 }, g);
  S("rect", { x: 46, y: 272, width: 868, height: 54, rx: 10, fill: "#10161d", stroke: C.line, "stroke-width": 1.2 }, fg);
  TX(fg, 66, 305, "r = 1  iff  C is not empty  and  φ( concat(C), s ) = 1", { "font-size": "16px", fill: C.ink });
  TX(fg, 560, 305, "averaged over all n statements", { "font-size": "14px", fill: C.sub });
  var rb = S("g", { opacity: 0 }, g);
  S("rect", { x: 46, y: 352, width: 330, height: 46, rx: 8, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.6 }, rb);
  TX(rb, 211, 383, "citation recall = 2 / 3 = 66%", { "font-size": "19px", "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  var nt = TX(g, 400, 381, "statement 2 scores 0: its cited passage does not support it.", { "font-size": "14px", fill: C.sub, opacity: 0 });
  var nt2 = TX(g, 46, 438, "φ = an NLI model; recall uses ALL of a statement's citations together.", { "font-size": "14px", fill: C.dim, opacity: 0 });
  return { update: function (t) {
    lg.setAttribute("opacity", ramp(t, 0.02, 3.4));
    m1.setAttribute("opacity", clamp(ramp(t, 0.14, 3) * 1.5, 0, 1));
    m2.setAttribute("opacity", clamp(ramp(t, 0.2, 3) * 1.5, 0, 1));
    m3.setAttribute("opacity", clamp(ramp(t, 0.26, 3) * 1.5, 0, 1));
    pg.setAttribute("opacity", ramp(t, 0.3, 3));
    ar.setAttribute("opacity", ramp(t, 0.42, 4));
    eg.setAttribute("opacity", ramp(t, 0.46, 3.6));
    fg.setAttribute("opacity", ramp(t, 0.54, 3.2));
    rb.setAttribute("opacity", clamp(ramp(t, 0.66, 2.8) * 1.4, 0, 1));
    nt.setAttribute("opacity", ramp(t, 0.72, 3.2));
    nt2.setAttribute("opacity", ramp(t, 0.8, 4));
  } };
});

step("Step 4: citation precision - a citation is irrelevant when it fails alone and removing it changes nothing.", "Precision flags citations that do no work: recall-0 statements and irrelevant citations both score 0.", function (g) {
  TX(g, 40, 54, "Precision: any dead citations?", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "A citation is irrelevant when it adds nothing on its own and removing it changes nothing.", { "font-size": "17px", fill: C.sub });
  var rg = S("g", { opacity: 0 }, g);
  S("rect", { x: 46, y: 112, width: 540, height: 112, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 1.4 }, rg);
  TX(rg, 66, 140, "irrelevant(c)  iff", { "font-size": "15px", "font-weight": 700, fill: C.orange });
  TX(rg, 66, 168, "(a)  c alone fails:   φ(c, s) = 0", { "font-size": "14px", fill: C.ink });
  TX(rg, 66, 192, "(b)  remove c - the rest still supports:   φ(concat(C − c), s) = 1", { "font-size": "14px", fill: C.ink });
  var wg = S("g", { opacity: 0 }, g);
  S("rect", { x: 46, y: 244, width: 540, height: 150, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, wg);
  TX(wg, 66, 274, "Worked example - {statement 3}  [2][4][5]", { "font-size": "14px", "font-weight": 700, fill: C.ink });
  TX(wg, 66, 302, "test [2]:  alone ✗   ·   remove it → [4][5] still ✓", { "font-size": "14px", fill: C.sub });
  TX(wg, 66, 330, "→  [2] is irrelevant", { "font-size": "14px", "font-weight": 700, fill: C.orange });
  TX(wg, 66, 358, "statement 3 precision = 0", { "font-size": "14px", "font-weight": 700, fill: C.red });
  var ag = S("g", { opacity: 0 }, g);
  S("rect", { x: 616, y: 112, width: 298, height: 282, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.4 }, ag);
  TX(ag, 636, 142, "audit - all 6 citations", { "font-size": "13px", fill: C.dim });
  var rows = [["[1]   fine", C.teal], ["[2]   fine", C.teal], ["[3]   statement recall = 0 → 0", C.red], ["[2]   irrelevant → 0", C.red], ["[4]   fine", C.teal], ["[5]   fine", C.teal]];
  var rgs = [];
  for (var i = 0; i < 6; i++) {
    var r2 = S("g", { opacity: 0 }, ag);
    TX(r2, 636, 172 + i * 27, rows[i][0], { "font-size": "13px", "font-weight": 700, fill: rows[i][1] });
    rgs.push(r2);
  }
  var pb = S("g", { opacity: 0 }, ag);
  S("rect", { x: 636, y: 338, width: 258, height: 40, rx: 8, fill: "#0f2b24", stroke: C.teal, "stroke-width": 1.6 }, pb);
  TX(pb, 765, 364, "precision = 4 / 6 = 66%", { "font-size": "17px", "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
  var nt = TX(g, 46, 436, "Precision only counts statements whose recall is 1; dead citations pull it down.", { "font-size": "14px", fill: C.sub, opacity: 0 });
  return { update: function (t) {
    rg.setAttribute("opacity", ramp(t, 0.02, 3.2));
    wg.setAttribute("opacity", ramp(t, 0.14, 3));
    ag.setAttribute("opacity", ramp(t, 0.26, 3.2));
    rgs.forEach(function (r3, k) { r3.setAttribute("opacity", clamp(ramp(t, 0.34 + k * 0.06, 2.4) * 1.5, 0, 1)); });
    pb.setAttribute("opacity", clamp(ramp(t, 0.74, 2.6) * 1.4, 0, 1));
    nt.setAttribute("opacity", ramp(t, 0.84, 5));
  } };
});

// ---------------------------------------------------------------- scene 5
step(
  "Citation recall on ELI5 is a property of the strategy, not the model size.",
  "ELI5 citation recall (Table 6): reranking lifts ChatGPT from 51.1 to 69.3; closed-book drops to 15.5.",
  function (g) {
    TX(g, 46, 66, "Strategy beats model size", { "font-size": "33px", "font-weight": 700, fill: C.ink });
    TX(g, 46, 98, "Citation recall on ELI5 (%), from Table 6", { "font-size": "17px", fill: C.sub });

    var bars = [
      { lab: "VANILLA", val: 51.1, col: C.teal },
      { lab: "w/ RERANK", val: 69.3, col: C.teal },
      { lab: "GPT-4 20-psg", val: 48.5, col: C.blue },
      { lab: "Chat-70B", val: 38.3, col: C.violet },
      { lab: "CLOSEBOOK", val: 15.5, col: C.red },
      { lab: "LLaMA-13B", val: 3.1, col: C.red }
    ];
    var baseY = 420, k = 0;
    S("line", { x1: 52, y1: baseY, x2: 920, y2: baseY, stroke: C.line, "stroke-width": 1 }, g);
    var anims = bars.map(function (b, i) {
      var x = 64 + i * 136 + 36, w = 64;
      var h = b.val * 3.3;
      var bg = S("g", { opacity: 0 }, g);
      var rect = S("rect", { x: x, y: baseY, width: w, height: 0, rx: 4, fill: b.col, opacity: 0.92 }, bg);
      var vt = TX(bg, x + w / 2, baseY - 8, String(b.val), { "font-size": "14px", "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(bg, x + w / 2, baseY + 22, b.lab, { "font-size": "12px", fill: C.dim, "text-anchor": "middle" });
      var d = 0.08 + i * 0.07;
      return function (t) {
        var p = clamp(ramp(t, d, 2.2) * 1.3, 0, 1);
        var ht = h * p;
        bg.setAttribute("opacity", p);
        rect.setAttribute("y", baseY - ht);
        rect.setAttribute("height", Math.max(ht, 0.5));
        vt.setAttribute("y", baseY - ht - 8);
      };
    });
    TX(g, 900, 470, "Table 6", { "font-size": "12px", fill: C.dim, "text-anchor": "end" });
    var take = TX(g, 46, 474, "Rerank: 51.1 → 69.3  ·  closed-book collapses to 15.5  ·  raw LLaMA-13B nearly never cites: 3.1", { "font-size": "14px", fill: C.sub });
    return {
      update: function (t) {
        take.setAttribute("opacity", ramp(t, 0.55, 3));
        anims.forEach(function (fn) { fn(t); });
      }
    };
  }
);

// ---------------------------------------------------------------- scene 6
step(
  "On ELI5, roughly half of the long-form answers are not fully supported by their citations.",
  "On ELI5, about half of generations lack full citation support; the NLI judge matches human raters closely.",
  function (g) {
    TX(g, 46, 66, "Half the citations fail the audit", { "font-size": "33px", "font-weight": 700, fill: C.ink });
    var big = TX(g, 46, 240, "≈ 50%", { "font-size": "76px", "font-weight": 800, fill: C.red });
    var t1 = TX(g, 330, 170, "of long-form answers on ELI5 are not fully", { "font-size": "16px", fill: C.ink });
    var t2 = TX(g, 330, 196, "supported by their cited passages", { "font-size": "16px", fill: C.ink });
    var t3 = TX(g, 330, 222, "(ChatGPT, VANILLA prompting — Table 6)", { "font-size": "14px", fill: C.sub });
    S("line", { x1: 46, y1: 270, x2: 914, y2: 270, stroke: C.line, "stroke-width": 1 }, g);
    var chips = [
      { v: "κ = 0.698", l: "judge–human agreement, recall", col: C.teal },
      { v: "κ = 0.525", l: "judge–human agreement, precision", col: C.teal },
      { v: "85.1% / 77.6%", l: "accuracy against human labels", col: C.blue }
    ];
    var parts = [];
    chips.forEach(function (c, i) {
      var x = 46 + i * 299, w = 270, y = 300;
      var cg = S("g", { opacity: 0 }, g);
      S("rect", { x: x, y: y, width: w, height: 80, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.2 }, cg);
      TX(cg, x + w / 2, y + 36, c.v, { "font-size": "22px", "font-weight": 700, fill: c.col, "text-anchor": "middle" });
      TX(cg, x + w / 2, y + 62, c.l, { "font-size": "13px", fill: C.sub, "text-anchor": "middle" });
      parts.push(cg);
    });
    var take = TX(g, 46, 440, "The automatic judge tracks humans closely enough to replace them at scale.", { "font-size": "15px", fill: C.ink });
    return {
      update: function (t) {
        big.setAttribute("opacity", ramp(t, 0.05, 3));
        [t1, t2, t3].forEach(function (tx, i) { tx.setAttribute("opacity", ramp(t, 0.12 + i * 0.06, 3.2)); });
        parts.forEach(function (cg, i) { cg.setAttribute("opacity", ramp(t, 0.3 + i * 0.1, 3)); });
        take.setAttribute("opacity", ramp(t, 0.62, 3));
      }
    };
  }
);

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