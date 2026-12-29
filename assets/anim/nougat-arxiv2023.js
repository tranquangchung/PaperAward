/* PaperAward animation — Nougat: OCR-free document understanding.
   id: nougat-arxiv2023 · vanilla JS + inline SVG, no libraries. */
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
  function hbar(parent, x, y, w, h, color) { return S("rect", { x: x, y: y, width: w, height: h, rx: 3, fill: color }, parent); }
  function arrow(parent, x1, y1, x2, y2) { var gA = S("g", {}, parent); var dir = y2 >= y1 ? 1 : -1; S("line", { x1: x1, y1: y1, x2: x2, y2: y2 - 6 * dir, stroke: C.sub, "stroke-width": 2 }, gA); S("path", { d: "M " + (x1 - 4) + " " + (y2 - 7 * dir) + " L " + x2 + " " + y2 + " L " + (x2 + 4) + " " + (y2 - 7 * dir) + " Z", fill: C.sub }, gA); return gA; }


step("Scientific PDFs hide their text inside pixels", "Embedded text loses layout, OCR cannot express math, GROBID skips formulas (Sec. 1).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(S("rect", { x: 40, y: 105, width: 430, height: 330, rx: 12, fill: "#131b24", stroke: C.line }, g), 0);
  F(S("rect", { x: 510, y: 105, width: 410, height: 330, rx: 12, fill: "#131b24", stroke: C.teal }, g), 0.05);
  F(TX(g, 60, 138, "THREE CLASSIC ROUTES", { "font-size": 13, "font-weight": 700, fill: C.dim, "letter-spacing": 1 }), 0.05);
  F(TX(g, 530, 138, "NOUGAT", { "font-size": 13, "font-weight": 700, fill: C.teal, "letter-spacing": 1 }), 0.1);
  var routes = [
    ["Embedded text", "character stream loses layout and columns", "edit 0.255"],
    ["OCR + LaTeX OCR", "cannot represent mathematics at all", "edit 0.727"],
    ["GROBID XML", "equations are often replaced with images", "edit 0.312"]
  ];
  for (var i = 0; i < 3; i++) {
    var y = 180 + i * 70;
    F(TX(g, 60, y, routes[i][0], { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.15 + i * 0.08);
    F(TX(g, 450, y, routes[i][2], { "font-size": 14, fill: C.orange, "text-anchor": "end" }), 0.15 + i * 0.08);
    F(TX(g, 60, y + 24, routes[i][1], { "font-size": 12.5, fill: C.sub }), 0.18 + i * 0.08);
  }
  F(TX(g, 60, 400, "All numbers: Table 1, edit distance (lower is better)", { "font-size": 12, fill: C.dim }), 0.5);
  F(arrow(g, 480, 270, 502, 270), 0.3);
  var nougat = [
    ["See the page", "pixels rendered at 96 DPI, no OCR anywhere"],
    ["Write markup", "markdown-like text, math stays LaTeX"],
    ["One transformer", "350M params, base size, trained end to end"]
  ];
  for (var j = 0; j < 3; j++) {
    var y2 = 180 + j * 70;
    F(TX(g, 530, y2, nougat[j][0], { "font-size": 15, "font-weight": 700, fill: C.teal }), 0.35 + j * 0.08);
    F(TX(g, 530, y2 + 24, nougat[j][1], { "font-size": 12.5, fill: C.sub }), 0.38 + j * 0.08);
  }
  F(TX(g, 530, 400, "one sequence-to-sequence model does the whole job", { "font-size": 12, fill: C.dim }), 0.6);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});

step("Supervision comes free: 8.2M pages paired with clean markup", "LaTeXML turns LaTeX into HTML, then staircase fit splits markup into pages (Table A.1).", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  var boxes = [
    ["arXiv LaTeX", "source files"],
    ["LaTeXML", "LaTeX to HTML5"],
    ["Parse HTML", "to page markup"],
    ["Split into pages", "staircase fit"]
  ];
  for (var i = 0; i < 4; i++) {
    var x = 40 + i * 235;
    F(S("rect", { x: x, y: 125, width: 195, height: 64, rx: 10, fill: "#131b24", stroke: C.line }, g), i * 0.08);
    F(TX(g, x + 97, 152, boxes[i][0], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), i * 0.08 + 0.03);
    F(TX(g, x + 97, 174, boxes[i][1], { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), i * 0.08 + 0.05);
    if (i < 3) F(arrow(g, x + 200, 157, x + 230, 157), i * 0.08 + 0.06);
  }
  F(TX(g, 40, 235, "Table A.1 — pages in the training corpus", { "font-size": 13, "font-weight": 700, fill: C.dim, "letter-spacing": 1 }), 0.35);
  var tiles = [["arXiv", "7,511,745", C.ink], ["PMC", "536,319", C.ink], ["IDL", "446,777", C.ink], ["Total", "8,204,754", C.teal]];
  for (var j = 0; j < 4; j++) {
    var tx = 40 + j * 225;
    F(S("rect", { x: tx, y: 255, width: 210, height: 88, rx: 10, fill: "#131b24", stroke: j === 3 ? C.teal : C.line }, g), 0.4 + j * 0.07);
    F(TX(g, tx + 105, 282, tiles[j][0], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }), 0.42 + j * 0.07);
    F(TX(g, tx + 105, 312, tiles[j][1], { "font-size": 21, "font-weight": 800, fill: tiles[j][2], "text-anchor": "middle" }), 0.44 + j * 0.07);
    F(TX(g, tx + 105, 332, "pages", { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" }), 0.46 + j * 0.07);
  }
  F(TX(g, 40, 390, "arXiv alone is more than 91.5% of the corpus:", { "font-size": 13, fill: C.sub }), 0.7);
  F(TX(g, 40, 414, "digital-born LaTeX beats scanned XML where equations become images.", { "font-size": 13, fill: C.sub }), 0.73);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});

step("A Swin encoder reads the page, an mBART decoder writes markup", "Base: 350M params. Small: 250M with 4 decoder layers, initialized from base.", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(S("rect", { x: 40, y: 140, width: 110, height: 150, rx: 6, fill: "#182029", stroke: C.line }, g), 0);
  var lw = [70, 86, 60, 78, 84, 50, 72];
  for (var i = 0; i < lw.length; i++) {
    F(S("rect", { x: 52, y: 158 + i * 17, width: lw[i], height: 5, rx: 2, fill: C.dim, opacity: 0.6 }, g), 0.02);
  }
  F(TX(g, 95, 316, "page image", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), 0.05);
  F(TX(g, 95, 336, "96 DPI, 896 x 672", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }), 0.07);
  F(arrow(g, 162, 215, 208, 215), 0.1);
  F(S("rect", { x: 213, y: 175, width: 150, height: 80, rx: 12, fill: "#131b24", stroke: C.line }, g), 0.15);
  F(TX(g, 288, 205, "Swin encoder", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.18);
  F(TX(g, 288, 227, "hierarchical vision", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), 0.2);
  F(TX(g, 288, 245, "transformer", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), 0.22);
  F(arrow(g, 368, 215, 410, 215), 0.25);
  for (var c = 0; c < 5; c++) for (var r = 0; r < 3; r++) {
    F(S("rect", { x: 415 + c * 16, y: 192 + r * 16, width: 13, height: 13, rx: 2, fill: C.teal, opacity: 0.35 + r * 0.2 }, g), 0.3 + (c * 3 + r) * 0.008);
  }
  F(TX(g, 455, 262, "patch embeddings z", { "font-size": 12, fill: C.teal, "text-anchor": "middle" }), 0.4);
  F(arrow(g, 500, 215, 543, 215), 0.42);
  F(S("rect", { x: 548, y: 175, width: 150, height: 80, rx: 12, fill: "#131b24", stroke: C.line }, g), 0.45);
  F(TX(g, 623, 205, "mBART decoder", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.48);
  F(TX(g, 623, 227, "writes markup tokens", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), 0.5);
  F(TX(g, 623, 245, "one at a time, greedy", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), 0.52);
  F(arrow(g, 703, 215, 743, 215), 0.55);
  F(S("rect", { x: 748, y: 140, width: 172, height: 150, rx: 8, fill: "#131b24", stroke: C.teal }, g), 0.6);
  F(TX(g, 764, 172, "## Experiments", { "font-size": 13, fill: C.teal }), 0.63);
  F(TX(g, 764, 196, "We compare with", { "font-size": 12.5, fill: C.sub }), 0.65);
  F(TX(g, 764, 220, "| method | edit |", { "font-size": 12.5, fill: C.sub }), 0.67);
  F(TX(g, 764, 244, "| GROBID | 0.312 |", { "font-size": 12.5, fill: C.sub }), 0.69);
  F(TX(g, 764, 268, "| Nougat | 0.071 |", { "font-size": 12.5, fill: C.teal }), 0.71);
  F(TX(g, 834, 316, "markup output", { "font-size": 12, fill: C.sub, "text-anchor": "middle" }), 0.62);
  F(TX(g, 40, 395, "The page becomes one flat sequence of tokens; the decoder never sees the image again.", { "font-size": 13, fill: C.sub }), 0.78);
  F(TX(g, 40, 419, "Training: AdamW, 3 epochs, batch 192, cosine decay from 5e-5 to 7.5e-6.", { "font-size": 13, fill: C.dim }), 0.81);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});

step("One long markup, many pages: where do the splits go?", "An SVM proposes; staircase fit re-fits every boundary; fuzzy match needs 0.9.", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  F(S("rect", { x: 60, y: 120, width: 180, height: 300, rx: 8, fill: "#182029", stroke: C.line }, g), 0);
  var paras = [[140, 60], [215, 45], [275, 70], [360, 40]];
  for (var i = 0; i < paras.length; i++) {
    F(S("rect", { x: 75, y: paras[i][0], width: 150, height: paras[i][1], rx: 4, fill: "#1d2936" }, g), 0.05 + i * 0.05);
  }
  var dots = [[248, 200], [252, 204], [248, 199], [250, 261], [254, 264], [248, 259], [252, 349], [248, 352], [250, 429], [252, 426]];
  for (var j = 0; j < dots.length; j++) {
    F(S("circle", { cx: dots[j][0], cy: dots[j][1], r: 4, fill: C.blue }, g), 0.25 + j * 0.03);
  }
  F(TX(g, 150, 442, "SVM page proposals (blue)", { "font-size": 12, fill: C.blue, "text-anchor": "middle" }), 0.55);
  F(arrow(g, 300, 270, 340, 270), 0.5);
  F(S("rect", { x: 380, y: 120, width: 180, height: 300, rx: 8, fill: "#182029", stroke: C.line }, g), 0.45);
  var splits = [210, 290, 370];
  for (var k = 0; k < splits.length; k++) {
    F(S("line", { x1: 380, y1: splits[k], x2: 560, y2: splits[k], stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 4" }, g), 0.6 + k * 0.05);
  }
  F(TX(g, 470, 442, "after staircase fit", { "font-size": 12, fill: C.teal, "text-anchor": "middle" }), 0.72);
  F(TX(g, 610, 160, "staircase fit", { "font-size": 15, "font-weight": 700, fill: C.ink }), 0.55);
  F(TX(g, 610, 186, "cost counts how often neighbours", { "font-size": 13, fill: C.sub }), 0.6);
  F(TX(g, 610, 210, "disagree about who owns a paragraph", { "font-size": 13, fill: C.sub }), 0.62);
  F(TX(g, 610, 246, "every boundary is re-fitted jointly", { "font-size": 13, fill: C.sub }), 0.66);
  F(TX(g, 610, 270, "inside its interval, not alone", { "font-size": 13, fill: C.sub }), 0.68);
  F(TX(g, 610, 306, "fuzzy search keeps a page only if", { "font-size": 13, fill: C.sub }), 0.72);
  F(TX(g, 610, 330, "both page breaks score at least 0.9", { "font-size": 13, fill: C.sub }), 0.74);
  F(TX(g, 610, 372, "acceptance rate: about 47% of pages", { "font-size": 14, "font-weight": 700, fill: C.teal }), 0.8);
  return { update: function (t) { for (var k2 = 0; k2 < els.length; k2++) els[k2][0].setAttribute("opacity", ease(clamp(2 * t - els[k2][1], 0, 1))); } };
});

step("Greedy decoding can collapse into a repetition loop", "The monitor flags 1.5% of test pages, more often on out-of-domain documents.", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  function poly(parent, pts, color, d) {
    var s = "";
    for (var i = 0; i < pts.length; i++) s += pts[i][0] + "," + pts[i][1] + " ";
    return F(S("polyline", { points: s, fill: "none", stroke: color, "stroke-width": 2.5, "stroke-linejoin": "round" }, parent), d);
  }
  function wavePts(x0, x1, yBase, amp, n, from, to, flat) {
    var pts = [];
    for (var i = from; i <= to; i++) {
      var x = x0 + (x1 - x0) * i / n;
      var v = Math.sin(i * 0.9) * 0.6 + Math.sin(i * 2.3) * 0.4;
      var y = flat ? yBase : yBase - amp * v;
      pts.push([x, y]);
    }
    return pts;
  }
  F(S("rect", { x: 50, y: 115, width: 420, height: 190, rx: 10, fill: "#131b24", stroke: C.line }, g), 0);
  F(S("rect", { x: 500, y: 115, width: 420, height: 190, rx: 10, fill: "#131b24", stroke: C.line }, g), 0.05);
  F(TX(g, 70, 142, "healthy page: logits keep varying", { "font-size": 13, "font-weight": 700, fill: C.teal }), 0.1);
  F(TX(g, 520, 142, "stuck: logits flatten, variance drops", { "font-size": 13, "font-weight": 700, fill: C.red }), 0.15);
  poly(g, wavePts(70, 450, 245, 30, 60, 0, 60, false), C.teal, 0.25);
  poly(g, wavePts(520, 900, 245, 30, 60, 0, 27, false), C.teal, 0.35);
  poly(g, wavePts(520, 900, 245, 30, 60, 27, 60, true), C.red, 0.45);
  F(S("line", { x1: 726, y1: 165, x2: 726, y2: 285, stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 5", opacity: 0.7 }, g), 0.5);
  F(TX(g, 734, 178, "loop detected", { "font-size": 11.5, fill: C.red }), 0.55);
  F(TX(g, 50, 340, "watch the highest logit score of every generated token", { "font-size": 13, fill: C.sub }), 0.55);
  F(TX(g, 50, 364, "VarWin: variance of that score in a sliding window of 15 tokens", { "font-size": 13, fill: C.sub }), 0.6);
  F(TX(g, 50, 388, "VarEnd: variance from the current position to the end of the sequence", { "font-size": 13, fill: C.sub }), 0.65);
  F(TX(g, 50, 412, "flag the page when the signal stays below 6.75 (last 200 tokens: half)", { "font-size": 13, fill: C.sub }), 0.7);
  return { update: function (t) { for (var k = 0; k < els.length; k++) els[k][0].setAttribute("opacity", ease(clamp(2 * t - els[k][1], 0, 1))); } };
});

step("On the same test pages, Nougat beats every classic route", "Edit distance 0.312 to 0.071 (All) and 0.727 to 0.128 (Math) — Table 1.", function (g) {
  var els = [];
  function F(el, d) { els.push([el, d]); el.setAttribute("opacity", 0); return el; }
  function bar(x, y, w, color, d) { return F(hbar(g, x, y, w, 22, color), d); }
  function val(x, y, s, color, d) { return F(TX(g, x, y, s, { "font-size": 13, "font-weight": 700, fill: color }), d); }
  F(S("rect", { x: 40, y: 105, width: 12, height: 12, rx: 2, fill: C.dim }, g), 0);
  F(TX(g, 60, 116, "GROBID / LaTeX-OCR", { "font-size": 12.5, fill: C.sub }), 0.02);
  F(S("rect", { x: 260, y: 105, width: 12, height: 12, rx: 2, fill: C.teal }, g), 0.04);
  F(TX(g, 280, 116, "Nougat base (350M)", { "font-size": 12.5, fill: C.sub }), 0.06);
  F(TX(g, 40, 165, "Edit distance on All (lower is better)", { "font-size": 14, "font-weight": 700, fill: C.ink }), 0.1);
  bar(280, 178, 0.312 * 700, C.dim, 0.15); val(280 + 0.312 * 700 + 8, 194, "0.312", C.sub, 0.2);
  bar(280, 208, 0.071 * 700, C.teal, 0.25); val(280 + 0.071 * 700 + 8, 224, "0.071", C.teal, 0.3);
  F(TX(g, 40, 262, "Edit distance on Math (GROBID + LaTeX-OCR vs Nougat)", { "font-size": 14, "font-weight": 700, fill: C.ink }), 0.35);
  bar(280, 275, 0.727 * 700, C.dim, 0.4); val(280 + 0.727 * 700 + 8, 291, "0.727", C.sub, 0.45);
  bar(280, 305, 0.128 * 700, C.teal, 0.5); val(280 + 0.128 * 700 + 8, 321, "0.128", C.teal, 0.55);
  var tiles = [["F1 on All", "73.0 to 93.1"], ["BLEU on All", "55.6 to 89.1"], ["BLEU on Math", "0.3 to 56.9"]];
  for (var i = 0; i < 3; i++) {
    var tx = 40 + i * 300;
    F(S("rect", { x: tx, y: 358, width: 280, height: 62, rx: 10, fill: "#131b24", stroke: C.line }, g), 0.6 + i * 0.06);
    F(TX(g, tx + 20, 382, tiles[i][0], { "font-size": 12, fill: C.dim }), 0.62 + i * 0.06);
    F(TX(g, tx + 20, 408, tiles[i][1], { "font-size": 18, "font-weight": 800, fill: C.teal }), 0.64 + i * 0.06);
  }
  F(TX(g, 40, 442, "Small model (250M) still reaches 0.073 edit distance on All — the recipe survives shrinking.", { "font-size": 12.5, fill: C.dim }), 0.8);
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
  TX(svg, 40, 54, "Nougat: page image straight to document markup", { "font-size": 26, "font-weight": 800, fill: C.ink });
  TX(svg, 40, 84, "Meta AI (arXiv 2308.13418) · a Swin + mBART transformer that replaces the PDF pipeline", { "font-size": 17, fill: C.sub });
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
