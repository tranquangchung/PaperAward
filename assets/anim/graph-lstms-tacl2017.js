// Graph LSTMs (Peng et al., TACL 2017) -- cross-sentence n-ary relation extraction
// Shared engine from the animation template; the scenes below tell the paper's story.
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

step("Problem: cross-sentence evidence", "One relation, two sentences: the drug is named far from its mutation evidence", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(S("rect", { x: 40, y: 130, width: 430, height: 100, rx: 12, fill: "#141b23", stroke: C.line }, g), 0);
  F(TX(g, 60, 162, "Sentence 1", { "font-size": 14, fill: C.dim }), 0);
  F(TX(g, 52, 195, "Patients with ", { "font-size": 15, fill: C.ink }), 0.05);
  F(TX(g, 176, 195, "L858E", { "font-size": 15, "font-weight": 700, fill: C.orange }), 0.05);
  F(TX(g, 239, 195, " mutation in ", { "font-size": 15, fill: C.ink }), 0.05);
  F(TX(g, 354, 195, "EGFR", { "font-size": 15, "font-weight": 700, fill: C.orange }), 0.1);
  F(TX(g, 417, 195, " gene", { "font-size": 15, fill: C.ink }), 0.1);
  F(S("rect", { x: 500, y: 130, width: 420, height: 100, rx: 12, fill: "#141b23", stroke: C.line }, g), 0.1);
  F(TX(g, 520, 162, "Sentence 2", { "font-size": 14, fill: C.dim }), 0.1);
  F(TX(g, 520, 195, "Tumors respond to ", { "font-size": 16, fill: C.ink }), 0.15);
  F(TX(g, 678, 195, "gefitinib", { "font-size": 16, "font-weight": 700, fill: C.teal }), 0.15);
  F(TX(g, 760, 195, " treatment", { "font-size": 16, fill: C.ink }), 0.15);
  F(S("path", { d: "M 360 172 C 470 96 620 96 719 172", fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "7 5" }, g), 0.3);
  F(TX(g, 540, 110, "one ternary relation across sentences", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.35);
  var chips = [["Drug", "gefitinib", C.teal, 120], ["Gene", "EGFR", C.orange, 380], ["Mutation", "L858E", C.orange, 640]];
  for (var i = 0; i < chips.length; i++) {
    var c = chips[i];
    F(S("rect", { x: c[3], y: 268, width: 200, height: 56, rx: 10, fill: "#141b23", stroke: c[2], "stroke-width": 1.5 }, g), 0.45 + 0.05 * i);
    F(TX(g, c[3] + 100, 290, c[0], { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), 0.45 + 0.05 * i);
    F(TX(g, c[3] + 100, 314, c[1], { "font-size": 17, "font-weight": 700, fill: c[2], "text-anchor": "middle" }), 0.45 + 0.05 * i);
  }
  F(TX(g, 480, 380, "A relation extractor must link all three mentions from the whole paper", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.7);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("The document graph", "Document graph: nodes are words, edges carry adjacency and syntax", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  var r1 = [[120, 180], [240, 180], [360, 180], [480, 180]];
  var r2 = [[240, 310], [360, 310], [480, 310], [600, 310]];
  var chain = [[r1[0], r1[1]], [r1[1], r1[2]], [r1[2], r1[3]], [r2[0], r2[1]], [r2[1], r2[2]], [r2[2], r2[3]]];
  for (var i = 0; i < chain.length; i++) F(S("line", { x1: chain[i][0][0], y1: chain[i][0][1], x2: chain[i][1][0], y2: chain[i][1][1], stroke: C.line, "stroke-width": 2 }, g), 0.1 + 0.04 * i);
  F(S("path", { d: "M 240 180 Q 180 128 120 180", fill: "none", stroke: C.teal, "stroke-width": 2 }, g), 0.4);
  F(S("path", { d: "M 360 180 Q 300 128 240 180", fill: "none", stroke: C.teal, "stroke-width": 2 }, g), 0.44);
  F(S("path", { d: "M 480 310 Q 420 258 360 310", fill: "none", stroke: C.teal, "stroke-width": 2 }, g), 0.48);
  F(S("path", { d: "M 600 310 Q 540 258 480 310", fill: "none", stroke: C.teal, "stroke-width": 2 }, g), 0.52);
  F(S("path", { d: "M 360 180 C 380 235 440 250 480 310", fill: "none", stroke: C.red, "stroke-width": 2.5, "stroke-dasharray": "6 5" }, g), 0.56);
  var words = ["w1", "w2", "w3", "w4", "w5", "w6", "w7", "w8"];
  var pos = r1.concat(r2);
  for (var j = 0; j < 8; j++) {
    F(S("circle", { cx: pos[j][0], cy: pos[j][1], r: 24, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g), 0.2 + 0.03 * j);
    F(TX(g, pos[j][0], pos[j][1] + 5, words[j], { "font-size": 13, fill: C.ink, "text-anchor": "middle" }), 0.2 + 0.03 * j);
  }
  F(TX(g, 640, 140, "sentence 1", { "font-size": 13, fill: C.dim }), 0.6);
  F(TX(g, 660, 360, "sentence 2", { "font-size": 13, fill: C.dim }), 0.6);
  var leg = [["dependency edge", C.teal, 210], ["adjacent words", C.line, 440], ["cross-sentence edge", C.red, 680]];
  for (var k = 0; k < leg.length; k++) {
    F(S("line", { x1: leg[k][2], y1: 430, x2: leg[k][2] + 30, y2: 430, stroke: leg[k][1], "stroke-width": 2.5, "stroke-dasharray": k === 2 ? "6 5" : "none" }, g), 0.7);
    F(TX(g, leg[k][2] + 38, 435, leg[k][0], { "font-size": 13, fill: C.sub }), 0.7);
  }
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("Partition into two DAGs", "Two acyclic sweeps give exact gradients at BiLSTM cost", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 480, 112, "document graph", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }), 0);
  var top = [[330, 150], [430, 150], [530, 150], [630, 150]];
  F(S("line", { x1: 330, y1: 150, x2: 430, y2: 150, stroke: C.line, "stroke-width": 2 }, g), 0.05);
  F(S("line", { x1: 430, y1: 150, x2: 530, y2: 150, stroke: C.line, "stroke-width": 2 }, g), 0.05);
  F(S("line", { x1: 530, y1: 150, x2: 630, y2: 150, stroke: C.line, "stroke-width": 2 }, g), 0.05);
  F(S("path", { d: "M 530 150 Q 430 100 330 150", fill: "none", stroke: C.teal, "stroke-width": 2 }, g), 0.05);
  for (var i = 0; i < 4; i++) {
    F(S("circle", { cx: top[i][0], cy: top[i][1], r: 17, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g), 0.05);
    F(TX(g, top[i][0], top[i][1] + 4, "w" + (i + 1), { "font-size": 11, fill: C.ink, "text-anchor": "middle" }), 0.05);
  }
  F(S("line", { x1: 420, y1: 185, x2: 300, y2: 290, stroke: C.sub, "stroke-width": 2 }, g), 0.2);
  F(S("line", { x1: 540, y1: 185, x2: 660, y2: 290, stroke: C.sub, "stroke-width": 2 }, g), 0.2);
  F(S("rect", { x: 120, y: 300, width: 340, height: 115, rx: 12, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g), 0.3);
  F(TX(g, 290, 330, "Forward DAG: left to right", { "font-size": 16, "font-weight": 700, fill: C.teal, "text-anchor": "middle" }), 0.3);
  F(S("line", { x1: 206, y1: 372, x2: 274, y2: 372, stroke: C.teal, "stroke-width": 2 }, g), 0.4);
  F(S("line", { x1: 306, y1: 372, x2: 374, y2: 372, stroke: C.teal, "stroke-width": 2 }, g), 0.4);
  for (var a = 0; a < 3; a++) {
    F(S("circle", { cx: 190 + a * 100, cy: 372, r: 15, fill: "#0e1217", stroke: C.teal, "stroke-width": 1.5 }, g), 0.4);
    F(TX(g, 190 + a * 100, 376, "w" + (a + 1), { "font-size": 11, fill: C.ink, "text-anchor": "middle" }), 0.4);
  }
  F(S("rect", { x: 500, y: 300, width: 340, height: 115, rx: 12, fill: "#141b23", stroke: C.orange, "stroke-width": 1.5 }, g), 0.3);
  F(TX(g, 670, 330, "Backward DAG: right to left", { "font-size": 16, "font-weight": 700, fill: C.orange, "text-anchor": "middle" }), 0.3);
  F(S("line", { x1: 794, y1: 372, x2: 726, y2: 372, stroke: C.orange, "stroke-width": 2 }, g), 0.5);
  F(S("line", { x1: 694, y1: 372, x2: 626, y2: 372, stroke: C.orange, "stroke-width": 2 }, g), 0.5);
  for (var b = 0; b < 3; b++) {
    F(S("circle", { cx: 790 - b * 100, cy: 372, r: 15, fill: "#0e1217", stroke: C.orange, "stroke-width": 1.5 }, g), 0.5);
    F(TX(g, 790 - b * 100, 376, "w" + (b + 1), { "font-size": 11, fill: C.ink, "text-anchor": "middle" }), 0.5);
  }
  F(TX(g, 480, 458, "Two sweeps = exact gradients, same cost as a BiLSTM", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.7);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("The graph LSTM unit", "One forget gate per predecessor edge; gates read every incoming edge", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 480, 118, "input and output gates sum over all edges", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0);
  var preds = [[230, 160, "adjacent word", 0.1], [220, 255, "dependency parent", 0.15], [230, 350, "coreference word", 0.2]];
  var edges = [[[254, 160], [445, 240]], [[244, 255], [440, 252]], [[254, 350], [445, 262]]];
  for (var i = 0; i < 3; i++) {
    F(S("line", { x1: edges[i][0][0], y1: edges[i][0][1], x2: edges[i][1][0], y2: edges[i][1][1], stroke: C.line, "stroke-width": 2 }, g), preds[i][3]);
    F(S("circle", { cx: preds[i][0], cy: preds[i][1], r: 24, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g), preds[i][3]);
    F(TX(g, preds[i][0], preds[i][1] + 42, preds[i][2], { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), preds[i][3] + 0.05);
    var mx = (edges[i][0][0] + edges[i][1][0]) / 2 - 11, my = (edges[i][0][1] + edges[i][1][1]) / 2 - 9;
    F(S("rect", { x: mx, y: my, width: 22, height: 18, rx: 4, fill: "#0e1217", stroke: C.teal, "stroke-width": 1.5 }, g), preds[i][3] + 0.1);
    F(TX(g, mx + 11, my + 13, "f" + (i + 1), { "font-size": 11, fill: C.teal, "text-anchor": "middle" }), preds[i][3] + 0.1);
  }
  F(S("circle", { cx: 480, cy: 250, r: 40, fill: "#141b23", stroke: C.teal, "stroke-width": 2.5 }, g), 0.1);
  F(TX(g, 480, 256, "word t", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.1);
  F(S("line", { x1: 520, y1: 250, x2: 650, y2: 250, stroke: C.sub, "stroke-width": 2 }, g), 0.5);
  F(S("rect", { x: 650, y: 222, width: 180, height: 56, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g), 0.5);
  F(TX(g, 740, 256, "classifiers", { "font-size": 16, fill: C.ink, "text-anchor": "middle" }), 0.55);
  F(TX(g, 480, 440, "each incoming edge also gets its own forget gate f1, f2, f3", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.7);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("FULL vs EMBED edge typing", "FULL learns a matrix per edge type; EMBED shares tensors via 3-dim edge embeddings", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(S("rect", { x: 40, y: 130, width: 420, height: 250, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g), 0);
  F(S("rect", { x: 500, y: 130, width: 420, height: 250, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 1.5 }, g), 0);
  F(TX(g, 60, 168, "FULL: one matrix per edge type", { "font-size": 17, "font-weight": 700, fill: C.ink }), 0.05);
  F(TX(g, 520, 168, "EMBED: shared tensor + edge vectors", { "font-size": 17, "font-weight": 700, fill: C.ink }), 0.05);
  var fl = ["label nsubj  uses matrix 1", "label amod  uses matrix 2", "label prep  uses matrix 3", "... dozens of labels", "no sharing between labels"];
  for (var i = 0; i < fl.length; i++) F(TX(g, 60, 205 + 30 * i, fl[i], { "font-size": 14, fill: C.sub }), 0.15 + 0.08 * i);
  var el2 = ["label nsubj  to vector e1 (dim 3)", "outer product of e and hidden state", "contract with one shared tensor", "similar labels share strength", "same gates, far fewer parameters"];
  for (var j = 0; j < el2.length; j++) F(TX(g, 520, 205 + 30 * j, el2[j], { "font-size": 14, fill: C.sub }), 0.15 + 0.08 * j);
  F(S("circle", { cx: 480, cy: 255, r: 20, fill: "#0e1217", stroke: C.line, "stroke-width": 1.5 }, g), 0.3);
  F(TX(g, 480, 261, "vs", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), 0.3);
  F(TX(g, 480, 425, "Both keep every gate; only the edge weighting differs", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0.7);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("Results: accuracy (%)", "Cross-sentence accuracy on tumor-board abstracts (Tables 1 and 3)", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 480, 120, "Cross-sentence accuracy (%) - Tables 1 and 3", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0);
  F(S("line", { x1: 100, y1: 410, x2: 880, y2: 410, stroke: C.line, "stroke-width": 2 }, g), 0);
  var bars = [["BiLSTM", 80.1, C.blue, 180], ["Graph EMBED", 80.6, C.blue, 360], ["Graph FULL", 80.7, C.blue, 540], ["+ Multi-task", 82.4, C.teal, 750]];
  for (var i = 0; i < bars.length; i++) {
    var b = bars[i], h = (b[1] - 74) * 26, x = b[3] - 45, ytop = 410 - h;
    F(S("rect", { x: x, y: ytop, width: 90, height: h, rx: 4, fill: b[2] }, g), 0.1 + 0.12 * i);
    F(TX(g, b[3], ytop - 10, b[1].toFixed(1), { "font-size": 16, "font-weight": 700, fill: b[2], "text-anchor": "middle" }), 0.2 + 0.12 * i);
    F(TX(g, b[3], 434, b[0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" }), 0.15 + 0.12 * i);
  }
  F(TX(g, 480, 465, "Multi-task sharing of the graph stack lifts BiLSTM from 80.1 to 82.4", { "font-size": 14, fill: C.dim, "text-anchor": "middle" }), 0.75);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
});
step("Headline: coverage at scale", "From 59 curated triples to 1,461 mined interactions at 75% manual precision", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(TX(g, 480, 130, "Distant supervision: 59 known facts teach the reader to mine new ones", { "font-size": 15, fill: C.sub, "text-anchor": "middle" }), 0);
  F(TX(g, 250, 258, "59", { "font-size": 56, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }), 0.1);
  F(TX(g, 250, 292, "curated KB triples", { "font-size": 15, fill: C.dim, "text-anchor": "middle" }), 0.15);
  F(S("line", { x1: 360, y1: 235, x2: 556, y2: 235, stroke: C.sub, "stroke-width": 3 }, g), 0.3);
  F(S("polygon", { points: "556,226 576,235 556,244", fill: C.sub }, g), 0.3);
  F(TX(g, 468, 215, "reads ~1M full-text articles", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }), 0.35);
  F(TX(g, 700, 258, "1,461", { "font-size": 56, "font-weight": 800, fill: C.teal, "text-anchor": "middle" }), 0.45);
  F(TX(g, 700, 292, "mined cross-sentence", { "font-size": 15, fill: C.dim, "text-anchor": "middle" }), 0.5);
  F(TX(g, 700, 314, "interactions", { "font-size": 15, fill: C.dim, "text-anchor": "middle" }), 0.5);
  F(S("rect", { x: 180, y: 360, width: 600, height: 76, rx: 12, fill: "#141b23", stroke: C.teal, "stroke-width": 1.5 }, g), 0.65);
  F(TX(g, 480, 392, "75% manual precision at score ≥ 0.9", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.7);
  F(TX(g, 480, 418, "only 1% relation errors -- 3-5x more coverage than single-sentence reading", { "font-size": 14, fill: C.sub, "text-anchor": "middle" }), 0.75);
  return { update: function (t) { for (var i = 0; i < els.length; i++) els[i][0].setAttribute("opacity", ease(clamp(2 * t - els[i][1], 0, 1))); } };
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
    TX(svg, 40, 54, "Graph LSTMs for Cross-Sentence Relations", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "One LSTM over the document graph of the whole paper -- TACL 2017", { "font-size": 17, fill: C.sub });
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
