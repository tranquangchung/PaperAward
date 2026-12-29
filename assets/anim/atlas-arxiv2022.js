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
  for (var i = 0; i < els.length; i++) els[i].setAttribute("opacity", typeof t === "number" ? t : 1);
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

var STEPS = [
  {
    cap: "Build the library",
    foot: "387M passages: 37M Wikipedia + 350M CCNet - every one becomes a single dense vector",
    build: function (g, t) {
      var els = [];
      var p1 = panel(g, 50, 120, 260, 200, "corpus: 387M passages", C.orange);
      TX(p1, 180, 168, "37M Wikipedia passages", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(p1, 180, 190, "(avg 78 words each)", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(p1, 180, 222, "350M CCNet web text", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(p1, 180, 244, "(Gopher-filtered)", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(p1, 180, 282, "passages < 200 words", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(p1);
      arrow(g, 318, 220, 368, 220, C.dim, "arrS");
      var p2 = panel(g, 376, 120, 240, 200, "retriever: Contriever", C.blue);
      TX(p2, 496, 168, "BERT-base, dual encoder", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(p2, 496, 192, "average pooling ->", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p2, 496, 210, "one 768-d vector / passage", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p2, 496, 244, "dot product s(d, q)", {fill: C.teal, fs: 13, anchor: "middle"});
      TX(p2, 496, 282, "MoCo contrastive pretraining", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(p2);
      arrow(g, 624, 220, 674, 220, C.dim, "arrS");
      var p3 = panel(g, 682, 120, 238, 200, "ANN index", C.teal);
      TX(p3, 801, 168, "387M vectors", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(p3, 801, 196, "587 GB in fp16 on GPU", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p3, 801, 224, "-> 50 GB with product quant.", {fill: C.teal, fs: 12, anchor: "middle"});
      TX(p3, 801, 252, "(negligible accuracy drop)", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(p3, 801, 288, "fits one 80 GB GPU", {fill: C.ink, fs: 12, anchor: "middle"});
      els.push(p3);
      var pg = S("g", {}, g);
      panel(pg, 50, 348, 870, 86, null, C.dim);
      TX(pg, 485, 378, "index refresh = one extra pass of the retriever over the whole corpus:", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(pg, 485, 400, "overhead = N * P_retr / (4 B K P_lm R)  ~ 30% of T5-XL reader training", {fill: C.teal, fs: 13, anchor: "middle"});
      TX(pg, 485, 422, "retriever is ~25x cheaper per pass than the reader - that is the trick", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(pg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Retrieve the top 20",
    foot: "One query, one dot-product sweep over 387M vectors; the best 20 passages go to the reader",
    build: function (g, t) {
      var els = [];
      var q = panel(g, 50, 120, 300, 130, "query", C.purple);
      TX(q, 200, 168, "\"What is the capital", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(q, 200, 188, "of Australia?\"", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(q, 200, 222, "encoded by the same BERT", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(q);
      arrow(g, 358, 185, 408, 185, C.dim, "arrS");
      var mid = panel(g, 416, 120, 200, 130, "ANN sweep", C.blue);
      TX(mid, 516, 168, "nearest neighbours", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(mid, 516, 192, "of the query vector", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(mid, 516, 226, "top-100 -> re-rank -> K=20", {fill: C.teal, fs: 12, anchor: "middle"});
      els.push(mid);
      arrow(g, 624, 185, 674, 185, C.dim, "arrS");
      var docs = panel(g, 682, 120, 238, 130, "candidates kept", C.teal);
      TX(docs, 801, 162, "s(d,q) scores:", {fill: C.sub, fs: 11, anchor: "middle"});
      TX(docs, 698, 186, "0.91  Canberra is the capital...", {fill: C.teal, fs: 11});
      TX(docs, 698, 206, "0.72  Australian states...", {fill: C.sub, fs: 11});
      TX(docs, 698, 226, "0.55  Oceania geography...", {fill: C.dim, fs: 11});
      TX(docs, 698, 244, "... 17 more below the cut", {fill: C.dim, fs: 11});
      els.push(docs);
      var pg = S("g", {}, g);
      panel(pg, 50, 284, 870, 84, null, C.dim);
      TX(pg, 485, 314, "the reader never sees the other 387M - 20 passages; it only has to fuse what retrieval returns", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(pg, 485, 338, "analysis: for 30% of MMLU questions the answer appears in at least one of the top-25 passages,", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(pg, 485, 356, "and accuracy climbs from 55% (no passage contains it) to 77% (it appears >15 times)", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(pg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Read with Fusion-in-Decoder",
    foot: "Fusion-in-Decoder: encode q+passage pairs separately, fuse all 20 in a single decoder pass",
    build: function (g, t) {
      var els = [];
      var p1 = panel(g, 50, 120, 220, 150, "20 pairs, encoded apart", C.blue);
      for (var i = 0; i < 5; i++) {
        TX(p1, 160, 162 + i * 22, "enc(q + d_" + (i + 1) + ")", {fill: i === 0 ? C.teal : C.sub, fs: 12, anchor: "middle"});
      }
      TX(p1, 160, 262, "T5-XL encoder, x20", {fill: C.ink, fs: 12, anchor: "middle"});
      els.push(p1);
      arrow(g, 278, 195, 338, 195, C.dim, "arrS");
      var p2 = panel(g, 346, 120, 220, 150, "concatenate encodings", C.purple);
      TX(p2, 456, 170, "e_1 | e_2 | ... | e_20", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(p2, 456, 200, "no self-attention", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p2, 456, 218, "across passages ->", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p2, 456, 236, "linear, not quadratic", {fill: C.teal, fs: 12, anchor: "middle"});
      els.push(p2);
      arrow(g, 574, 195, 634, 195, C.dim, "arrS");
      var p3 = panel(g, 642, 120, 278, 150, "one decoder pass", C.teal);
      TX(p3, 781, 166, "T5 decoder cross-attends", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(p3, 781, 188, "over ALL 20 encodings at once", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p3, 781, 226, "answer:", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p3, 781, 252, "\"Canberra\"", {fill: C.teal, fs: 18, w: 700, anchor: "middle"});
      els.push(p3);
      var pg = S("g", {}, g);
      panel(pg, 50, 304, 870, 80, null, C.dim);
      TX(pg, 485, 334, "the fusion happens in the decoder: a token can attend to any passage, so the answer", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(pg, 485, 356, "may draw on several of them - one big encoder pass over all 20 would cost O((20n)^2) memory", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(pg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Train retriever and reader jointly",
    foot: "PDist targets come from the reader itself: KL(p_target || p_tr) trains the retriever online",
    build: function (g, t) {
      var els = [];
      var p1 = panel(g, 50, 120, 250, 160, "reader scores each passage", C.teal);
      TX(p1, 175, 162, "p_LM(a | d_k, q) for all", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(p1, 175, 180, "K = 20 retrieved passages", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p1, 175, 214, "softmax ->", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p1, 175, 232, "p_target (uniform prior)", {fill: C.teal, fs: 12, anchor: "middle"});
      TX(p1, 175, 262, "one LM pass per doc", {fill: C.dim, fs: 11, anchor: "middle"});
      els.push(p1);
      arrow(g, 308, 200, 358, 200, C.dim, "arrS");
      var p2 = panel(g, 366, 120, 250, 160, "retriever matches it", C.blue);
      TX(p2, 491, 162, "min KL(p_target || p_tr)", {fill: C.teal, fs: 13, anchor: "middle"});
      TX(p2, 491, 194, "reader: lr 1e-4", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(p2, 491, 214, "retriever: lr 1e-5", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(p2, 491, 246, "MLM pretext: mask 15%", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p2, 491, 264, "of tokens (spans ~3)", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(p2);
      arrow(g, 624, 200, 674, 200, C.dim, "arrS", "5 5");
      var p3 = panel(g, 682, 120, 238, 160, "refresh every 2500", C.orange);
      TX(p3, 801, 162, "index is rebuilt as", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p3, 801, 180, "both models improve", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p3, 801, 214, "fixed index: 42.2", {fill: C.dim, fs: 12, anchor: "middle"});
      TX(p3, 801, 236, "PDist: 45.7  (64-shot)", {fill: C.teal, fs: 12, anchor: "middle"});
      TX(p3, 801, 262, "vs LOOP 43.7, EMDR2 43.3", {fill: C.sub, fs: 11, anchor: "middle"});
      els.push(p3);
      var pg = S("g", {}, g);
      panel(pg, 50, 316, 870, 78, null, C.dim);
      TX(pg, 485, 346, "the retriever is not frozen trivia: it learns from what the reader actually finds useful,", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(pg, 485, 368, "and query-side finetuning after pretraining costs ZERO extra index overhead", {fill: C.teal, fs: 13, anchor: "middle"});
      els.push(pg);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Swap the library, update the facts",
    foot: "TempLAMA: swap the index year, no retraining - accuracy swings 60.5 to 10.2 with the dump",
    build: function (g, t) {
      var els = [];
      var bx = panel(g, 50, 120, 620, 268, "TempLAMA: model trained on 2020 facts, index swapped", C.purple);
      var rows = [
        {lab: "index 2020 (fresh)", val: 60.5, col: C.teal},
        {lab: "index 2017 (stale)", val: 10.2, col: C.red},
        {lab: "closed-book T5-11B", val: 4.8, col: C.dim}
      ];
      var maxW = 400;
      for (var i = 0; i < rows.length; i++) {
        var y = 180 + i * 62;
        TX(bx, 70, y, rows[i].lab, {fill: C.sub, fs: 12});
        var w = Math.max(2, maxW * rows[i].val / 65 * ease(t * 1.4));
        S("rect", {x: 70, y: y + 8, width: w, height: 20, rx: 4, fill: rows[i].col, opacity: 0.85}, bx);
        TX(bx, 78 + w, y + 24, rows[i].val.toFixed(1), {fill: rows[i].col, fs: 14, w: 700});
      }
      TX(bx, 70, 372, "same weights - only the 387M passages change", {fill: C.ink, fs: 12});
      els.push(bx);
      var p2 = panel(g, 700, 120, 220, 268, "what it shows", C.teal);
      TX(p2, 810, 162, "knowledge lives in", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(p2, 810, 180, "the library,", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(p2, 810, 198, "not the weights", {fill: C.ink, fs: 12, anchor: "middle"});
      TX(p2, 810, 232, "facts update by", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p2, 810, 250, "rebuilding the index", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p2, 810, 268, "- no retraining", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(p2, 810, 302, "stale index is worse", {fill: C.red, fs: 12, anchor: "middle"});
      TX(p2, 810, 320, "than nothing: 10.2", {fill: C.red, fs: 12, anchor: "middle"});
      TX(p2, 810, 338, "vs 4.8 closed-book", {fill: C.red, fs: 12, anchor: "middle"});
      els.push(p2);
      fade(els, ease(t * 1.6));
    }
  },
  {
    cap: "Atlas: 11B parameters, SOTA-grade knowledge",
    foot: "64-shot NQ: Atlas-11B 42.4 EM beats PaLM-540B 39.6 with ~50x less pre-training compute",
    build: function (g, t) {
      var els = [];
      var bx = panel(g, 50, 120, 870, 220, "Natural Questions, 64-shot exact match", C.teal);
      var rows = [
        {lab: "Atlas-11B", val: 42.4, col: C.teal, hi: true},
        {lab: "PaLM-540B", val: 39.6, col: C.sub},
        {lab: "Chinchilla", val: 35.5, col: C.sub},
        {lab: "GPT-3", val: 29.9, col: C.dim},
        {lab: "Gopher", val: 28.2, col: C.dim}
      ];
      var maxW = 460, x0 = 220;
      for (var i = 0; i < rows.length; i++) {
        var y = 156 + i * 34;
        TX(bx, x0 - 12, y + 14, rows[i].lab, {fill: rows[i].col, fs: 12, anchor: "end", w: rows[i].hi ? 700 : 400});
        var w = Math.max(2, maxW * rows[i].val / 45 * ease(t * 1.4));
        S("rect", {x: x0, y: y, width: w, height: 20, rx: 4, fill: rows[i].col, opacity: rows[i].hi ? 0.95 : 0.55}, bx);
        TX(bx, x0 + w + 8, y + 15, rows[i].val.toFixed(1), {fill: rows[i].col, fs: 13, w: 700});
      }
      els.push(bx);
      var pg = S("g", {}, g);
      panel(pg, 50, 364, 425, 78, null, C.dim);
      TX(pg, 262, 394, "65x-15x fewer params, ~50x less", {fill: C.ink, fs: 13, anchor: "middle"});
      TX(pg, 262, 416, "pre-training compute vs the", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(pg, 262, 434, "big closed-book models", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(pg);
      var pg2 = S("g", {}, g);
      panel(pg2, 495, 364, 425, 78, null, C.dim);
      TX(pg2, 707, 394, "full-data NQ 60.4 EM = SOTA;", {fill: C.teal, fs: 13, anchor: "middle"});
      TX(pg2, 707, 416, "MMLU 5-shot 38.9 beats T5-11B", {fill: C.sub, fs: 12, anchor: "middle"});
      TX(pg2, 707, 434, "29.2 by 9.7 points at 770M", {fill: C.sub, fs: 12, anchor: "middle"});
      els.push(pg2);
      fade(els, ease(t * 1.6));
    }
  }
];

var DUR = 2600, HOLD = 500;
var idx = 0, playing = true, t0 = 0, raf = 0, stage = null, titleTx = null, footerTx = null, timer = 0;

function draw() {
  if (!stage) return;
  while (stage.firstChild) stage.removeChild(stage.firstChild);
  var s = STEPS[idx];
  titleTx.textContent = s.cap;
  footerTx.textContent = s.foot;
  var fl = 0;
  try { fl = footerTx.getComputedTextLength(); } catch (e) {}
  if (fl > 872) footerTx.setAttribute("font-size", (14 * 872 / fl).toFixed(1));
  else if (!fl) footerTx.setAttribute("font-size", Math.min(14, 872 / (s.foot.length * 0.63)).toFixed(1));
  var g = S("g", {}, stage);
  s.build(g, playing ? clamp((performance.now() - t0) / DUR) : 1);
}
function frame() {
  draw();
  raf = requestAnimationFrame(frame);
  if (!playing) return;
  var el = performance.now() - t0;
  if (el > DUR + HOLD) go((idx + 1) % STEPS.length);
}
function go(i) {
  idx = (i + STEPS.length) % STEPS.length;
  t0 = performance.now();
  draw();
}
function mount(root) {
  var wrap = document.createElement("div");
  wrap.style.cssText = "background:" + C.bg + ";border-radius:10px;overflow:hidden;";
  root.appendChild(wrap);
  var svg = S("svg", {viewBox: "0 0 960 540", width: "100%"}, wrap);
  var defs = S("defs", {}, svg);
  var mk = [["arrS", C.sub], ["arrT", C.teal], ["arrR", C.red], ["arrP", C.purple], ["arrB", C.blue], ["arrO", C.orange]];
  for (var m = 0; m < mk.length; m++) {
    var mkEl = S("marker", {id: mk[m][0], viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    S("path", {d: "M 0 0 L 10 5 L 0 10 z", fill: mk[m][1]}, mkEl);
  }
  S("rect", {x: 0, y: 0, width: 960, height: 540, fill: C.bg}, svg);
  titleTx = TX(svg, 40, 54, "", {fs: 26, w: 800});
  TX(svg, 40, 84, "Izacard et al., arXiv 2022 - Atlas", {fill: C.dim, fs: 15});
  S("line", {x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1}, svg);
  footerTx = TX(svg, 40, 522, "", {fill: C.sub, fs: 14});
  stage = S("g", {}, svg);
  try {
    var qs = new URLSearchParams(window.location.search);
    var st = parseInt(qs.get("step"), 10);
    if (st >= 1 && st <= STEPS.length) { idx = st - 1; playing = false; }
  } catch (e) {}
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  if (mq && mq.matches) playing = false;
  draw();
  frame();
  root._pwaDestroy = function () { cancelAnimationFrame(raf); };
}
window.PaperAnim = {mount: mount};
})();