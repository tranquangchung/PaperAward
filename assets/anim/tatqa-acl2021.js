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

step("TAT-QA answers questions over hybrid contexts: a financial table plus its surrounding paragraphs.", "One annual report can hold ~2,700 hybrid contexts and 16,552 QA pairs in TAT-QA.", function (g) {
  TX(g, 40, 54, "Hybrid context: table + text", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Both sides matter: the numbers live in the table, the explanation in the paragraphs.", { "font-size": "17px", fill: C.sub });
  var q = S("rect", { x: 60, y: 112, width: 840, height: 52, rx: 8, fill: "#1b2430", stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
  var qt = TX(g, 80, 145, "Q: What is the difference of \"net increase in cash and cash equivalents\" between 2019 and 2018?", { "font-size": "16px", fill: C.ink, opacity: 0 });
  var cols = ["Item", "2019", "2018"], cw = [310, 130, 130], rows = [["Net increase in cash and cash equivalents", "110,360", "5,134"]], rh = 38, ch = 34;
  var cells = [], x, y, i, j;
  var tx0 = 60, ty0 = 196;
  for (i = 0; i <= rows.length; i++) {
    x = tx0;
    for (j = 0; j < 3; j++) {
      var isHead = i === 0, str = isHead ? cols[j] : rows[i - 1][j];
      var r0 = S("rect", { x: x, y: ty0 + i * rh, width: cw[j], height: rh, fill: isHead ? "#182029" : "none", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var t0 = TX(g, x + 12, ty0 + i * rh + 24, str, { "font-size": isHead ? "15px" : "14px", "font-weight": isHead ? 700 : 400, fill: isHead ? C.sub : C.ink, opacity: 0 });
      cells.push(r0); cells.push(t0);
      x += cw[j];
    }
  }
  TX(g, 60, 186, "table (in million RMB)", { "font-size": "14px", fill: C.dim });
  var p1 = S("rect", { x: 60, y: 380, width: 840, height: 44, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
  var p1t = TX(g, 76, 407, "P1: ...net increase in cash and cash equivalents was RMB110,360 million...", { "font-size": "14px", fill: C.sub, opacity: 0 });
  var p2 = S("rect", { x: 60, y: 432, width: 840, height: 44, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
  var p2t = TX(g, 76, 459, "P2: ...as of 31 December 2018, the Group had cash and cash equivalents of RMB...", { "font-size": "14px", fill: C.sub, opacity: 0 });
  var all = [q, qt].concat(cells, [p1, p1t, p2, p2t]);
  return { update: function (t) {
    var p = ramp(t, 0.05, 2.2);
    all.forEach(function (e, j) { e.setAttribute("opacity", clamp(p * 1.35 - j * 0.02, 0, 1)); });
  } };
});

step("Question, table and paragraphs are flattened into one sequence and encoded by RoBERTa.", "TAGOP input: [question] [table row by row] [paragraphs] — one RoBERTa encoder for everything.", function (g) {
  TX(g, 40, 54, "One sequence, one encoder", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "The table is read row by row; tokens keep their position in the flattened stream.", { "font-size": "17px", fill: C.sub });
  var toks = ["[Q]", "what", "is", "difference", "?", "[T]", "Item", "2019", "2018", "Increase", "110,360", "5,134", "[P]", "net", "increase", "was", "110,360", "million"];
  var kind = ["q", "q", "q", "q", "q", "tab", "tab", "tab", "tab", "tab", "tab", "tab", "p", "p", "p", "p", "p", "p"];
  var col = { q: C.blue, tab: C.teal, p: C.violet };
  var boxes = [], labels = [], x = 48, y0 = 150, i;
  for (i = 0; i < toks.length; i++) {
    var bw = Math.max(44, toks[i].length * 9.5 + 14);
    var bx = x;
    if (x + bw > 916) { x = 48; y0 += 56; }
    var b = S("rect", { x: x, y: y0, width: bw, height: 40, rx: 6, fill: "#1b2430", stroke: col[kind[i]], "stroke-width": 2, opacity: 0 }, g);
    var l = TX(g, x + bw / 2, y0 + 26, toks[i], { "font-size": "14px", fill: C.ink, "text-anchor": "middle", opacity: 0 });
    boxes.push(b); labels.push(l);
    x += bw + 8;
  }
  var enc = S("rect", { x: 48, y: 290, width: 864, height: 56, rx: 8, fill: "#12352c", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
  var enct = TX(g, 480, 325, "RoBERTa encoder  →  hidden states h_t for every token", { "font-size": "18px", "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var lg = TX(g, 48, 400, "legend:  blue = question    teal = table (row-flattened)    violet = paragraphs", { "font-size": "15px", fill: C.sub, opacity: 0 });
  var note = TX(g, 48, 434, "avg. table 9.4 rows x 4.0 cols, 4.8 paragraphs of ~44 words per context", { "font-size": "14px", fill: C.dim, opacity: 0 });
  return { update: function (t) {
    var p = ramp(t, 0.05, 2.6), e = ramp(t, 0.62, 2.7), l = ramp(t, 0.8, 5);
    boxes.forEach(function (b, j) { var o = clamp(p * 1.3 - j * 0.03, 0, 1); b.setAttribute("opacity", o); labels[j].setAttribute("opacity", o); });
    enc.setAttribute("opacity", e); enct.setAttribute("opacity", e);
    lg.setAttribute("opacity", l); note.setAttribute("opacity", l);
  } };
});
step("Every token gets an input/output tag: in, out, I-in, O-in, I-out, O-out — evidence is tagged on the spot.", "Evidence comes from the table first; only if the table lacks the span do paragraphs supply it.", function (g) {
  TX(g, 40, 54, "Evidence tagging on tokens", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "A softmax FFN over each token's hidden state picks its role; tagged spans become evidence.", { "font-size": "17px", fill: C.sub });
  var row1 = ["[T]", "Item", "2019", "2018", "Increase", "in", "cash", "110,360", "5,134"];
  var tag1 = ["O", "O", "O", "O", "O", "O", "I-out", "O-out", "I-in"];
  var tag2 = ["O", "O", "O", "O", "I-out", "O-out", "O", "O-out", "O"];
  var role = { "O": C.dim, "I-in": C.teal, "O-in": C.blue, "I-out": C.orange, "O-out": C.violet };
  function drawRow(y, toks, tags) {
    var x = 60, els = [], i;
    for (i = 0; i < toks.length; i++) {
      var bw = Math.max(52, toks[i].length * 9.5 + 16);
      var r = S("rect", { x: x, y: y, width: bw, height: 42, rx: 6, fill: "#1b2430", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var l = TX(g, x + bw / 2, y + 27, toks[i], { "font-size": "14px", fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var tg = TX(g, x + bw / 2, y + 66, tags[i], { "font-size": "13px", "font-weight": 700, fill: role[tags[i]], "text-anchor": "middle", opacity: 0 });
      els.push(r, l, tg);
      x += bw + 10;
    }
    return els;
  }
  var els1 = drawRow(150, row1, tag1);
  TX(g, 860, 177, "row 1", { "font-size": "14px", fill: C.dim });
  var row3 = ["Increase", "of", "net", "cash", "was", "110,360", "million", "in", "2019"];
  var tag3 = ["O", "O", "I-in", "O-in", "O", "I-out", "O-out", "O", "O"];
  var els3 = drawRow(310, row3, tag3);
  TX(g, 860, 337, "para", { "font-size": "14px", fill: C.dim });
  var lgd = [["I-in", "start of input span"], ["O-in", "inside input"], ["I-out", "start of output span"], ["O-out", "inside output"]];
  var i, lxs = [];
  for (i = 0; i < 4; i++) {
    var lx = 60 + i * 220;
    lxs.push(S("rect", { x: lx, y: 420, width: 18, height: 18, rx: 4, fill: role[lgd[i][0]], opacity: 0 }, g));
    lxs.push(TX(g, lx + 26, 435, lgd[i][0] + "  " + lgd[i][1], { "font-size": "13px", fill: C.sub, opacity: 0 }));
  }
  var note = TX(g, 60, 470, "order head: for each (in, out) pair a binary label fixes the subtraction direction", { "font-size": "14px", fill: C.dim, opacity: 0 });
  var all = els1.concat(els3);
  return { update: function (t) {
    var p = ramp(t, 0.05, 2.4), l = ramp(t, 0.75, 4), n = ramp(t, 0.85, 6.5);
    all.forEach(function (e, j) {
      var o = clamp(p * 1.6 - (j % 3) * 0.08 - Math.floor(j / 3) * 0.02, 0, 1);
      e.setAttribute("opacity", o);
    });
    lxs.forEach(function (e) { e.setAttribute("opacity", l); });
    note.setAttribute("opacity", n);
  } };
});

step("A [CLS] head classifies one of ten operators; the scale head reads the table header for units.", "Operators: Span, Spans, Count, Sum, Average, Multiplication, Division, Difference, Change ratio.", function (g) {
  TX(g, 40, 54, "Operator + scale heads", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "Both are small softmax FFNs trained jointly with the tagging loss.", { "font-size": "17px", fill: C.sub });
  var ops = ["Span-in-text", "Cell-in-table", "Spans", "Sum", "Count", "Average", "Multiplication", "Division", "Difference", "Change ratio"];
  var pick = 8, i, chips = [];
  for (i = 0; i < 10; i++) {
    var cx = 60 + (i % 5) * 176, cy = 130 + Math.floor(i / 5) * 58;
    var r = S("rect", { x: cx, y: cy, width: 164, height: 44, rx: 8, fill: "#1b2430", stroke: C.line, "stroke-width": 2, opacity: 0 }, g);
    var l = TX(g, cx + 82, cy + 28, ops[i], { "font-size": "14px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
    chips.push(r, l);
  }
  var cls = S("rect", { x: 380, y: 260, width: 200, height: 44, rx: 8, fill: "#12352c", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
  var clst = TX(g, 480, 288, "[CLS] → op head", { "font-size": "16px", "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var a1 = mkArrow(g, 480, 258, 480, 246, C.teal); a1.setAttribute("opacity", 0);
  var scales = ["None", "Thousand", "Million", "Billion", "Percent"], sx = [], sl = [];
  TX(g, 60, 340, "scale head  (reads [CLS]; table + paragraph summaries):", { "font-size": "15px", fill: C.sub, opacity: 0 });
  for (i = 0; i < 5; i++) {
    var px = 60 + i * 176;
    sx.push(S("rect", { x: px, y: 356, width: 164, height: 40, rx: 8, fill: "#1b2430", stroke: C.line, "stroke-width": 2, opacity: 0 }, g));
    sl.push(TX(g, px + 82, 382, scales[i], { "font-size": "14px", fill: C.sub, "text-anchor": "middle", opacity: 0 }));
  }
  var hint = TX(g, 60, 432, "header hint: table title says \"... in million RMB\"  →  scale = Million", { "font-size": "15px", fill: C.orange, opacity: 0 });
  var out = TX(g, 60, 466, "predicted: Difference(110,360 ; 5,134) x 1  =  105,226 million", { "font-size": "17px", "font-weight": 700, fill: C.ink, opacity: 0 });
  var chipsAll = chips.concat([cls, clst, hint, out]);
  var scalesAll = sx.concat(sl);
  return { update: function (t) {
    var p = ramp(t, 0.05, 2.2), c = ramp(t, 0.45, 2.6), s = ramp(t, 0.6, 2.5), h = ramp(t, 0.78, 4.8), o = ramp(t, 0.88, 8);
    chips.forEach(function (e, j) {
      var op = clamp(p * 2 - Math.floor(j / 2) * 0.08, 0, 1);
      e.setAttribute("opacity", op);
      if (op > 0.5 && Math.floor(j / 2) === pick) { e.setAttribute("stroke", C.teal); e.setAttribute("fill", "#12352c"); if (j % 2 === 1) { e.setAttribute("fill", C.teal); e.setAttribute("font-weight", 700); } }
    });
    cls.setAttribute("opacity", c); clst.setAttribute("opacity", c); a1.setAttribute("opacity", c);
    scalesAll.forEach(function (e, j) {
      var k = j < 5 ? j : j - 5;
      var op = clamp(s * 2 - k * 0.06, 0, 1);
      e.setAttribute("opacity", op);
      if (op > 0.5 && k === 2) { e.setAttribute("stroke", C.orange); if (j >= 5) { e.setAttribute("fill", C.orange); } else { e.setAttribute("fill", "#352612"); } }
    });
    hint.setAttribute("opacity", h); out.setAttribute("opacity", o);
  } };
});

step("Training sums four negative log-likelihoods: tag, operator, order and scale — all from one encoder.", "Loss = NLL(tag) + NLL(op) + NLL(order) + NLL(scale); no separate modules, no external calculator.", function (g) {
  TX(g, 40, 54, "Joint training: four NLL terms", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "One RoBERTa backbone, four lightweight softmax heads, one summed loss.", { "font-size": "17px", fill: C.sub });
  var back = S("rect", { x: 60, y: 140, width: 240, height: 200, rx: 10, fill: "#12352c", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
  var backt = TX(g, 180, 230, "RoBERTa", { "font-size": "20px", "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var backt2 = TX(g, 180, 258, "single encoder", { "font-size": "14px", fill: C.sub, "text-anchor": "middle", opacity: 0 });
  var heads = [["tag", "per-token roles", C.blue], ["operator", "1-way of 10", C.teal], ["order", "direction of pair", C.orange], ["scale", "unit of the answer", C.violet]];
  var i, hs = [], hl = [];
  for (i = 0; i < 4; i++) {
    var hy = 140 + i * 52;
    var ar = mkArrow(g, 302, 240, 380, hy + 20, C.teal); ar.setAttribute("opacity", 0);
    hs.push(S("rect", { x: 382, y: hy, width: 210, height: 40, rx: 8, fill: "#1b2430", stroke: heads[i][2], "stroke-width": 2, opacity: 0 }, g));
    hl.push(TX(g, 396, hy + 26, heads[i][0] + "  head — " + heads[i][1], { "font-size": "14px", fill: C.ink, opacity: 0 }));
  }
  var plus = TX(g, 640, 240, "+", { "font-size": "26px", "font-weight": 800, fill: C.sub, "text-anchor": "middle", opacity: 0 });
  var loss = S("rect", { x: 680, y: 200, width: 230, height: 80, rx: 10, fill: "#352612", stroke: C.orange, "stroke-width": 2, opacity: 0 }, g);
  var losst = TX(g, 795, 234, "L = NLL_tag", { "font-size": "18px", "font-weight": 700, fill: C.orange, "text-anchor": "middle", opacity: 0 });
  var losst2 = TX(g, 795, 260, "+ NLL_op + NLL_order + NLL_scale", { "font-size": "13px", fill: C.orange, "text-anchor": "middle", opacity: 0 });
  var note = TX(g, 60, 420, "ablation: each added operator grows dev F1 — Average 41.3→50.6, Difference 52.5→58.7, full 62.7", { "font-size": "15px", fill: C.sub, opacity: 0 });
  var note2 = TX(g, 60, 452, "errors on 100 sampled test cases: ~84% are evidence errors (55% wrong + 29% missing), only 9% arithmetic", { "font-size": "14px", fill: C.dim, opacity: 0 });
  var all = [back, backt, backt2].concat(hs, hl, [plus, loss, losst, losst2, note, note2]);
  return { update: function (t) {
    var p = ramp(t, 0.05, 2.2), h = ramp(t, 0.4, 2.2), l = ramp(t, 0.68, 3.2), n = ramp(t, 0.82, 5.5);
    back.setAttribute("opacity", p); backt.setAttribute("opacity", p); backt2.setAttribute("opacity", p);
    hs.forEach(function (e, j) { var o = clamp(h * 1.6 - j * 0.15, 0, 1); e.setAttribute("opacity", o); hl[j].setAttribute("opacity", o); });
    plus.setAttribute("opacity", l); loss.setAttribute("opacity", l); losst.setAttribute("opacity", l); losst2.setAttribute("opacity", l);
    note.setAttribute("opacity", n); note2.setAttribute("opacity", n);
  } };
});

step("Result: TAGOP reaches 50.1 EM / 58.0 F1 on test — +11.1 F1 over the best baseline, still far from human 84.1.", "Human ceiling on sampled contexts: 84.1 EM / 90.8 F1 — numeric reasoning over tables remains the bottleneck.", function (g) {
  TX(g, 40, 54, "Headline: TAT-QA test split", { "font-size": "33px", "font-weight": 800, fill: C.ink });
  TX(g, 40, 84, "EM / numeracy-focused F1 (a number scores 0 unless value and scale both match).", { "font-size": "17px", fill: C.sub });
  var data = [["BERT-RC", 18.7, C.dim], ["NumNet+ V2", 46.9, C.blue], ["TAGOP", 58.0, C.teal], ["Human", 90.8, C.orange]];
  var baseY = 400, maxH = 250, i, bars = [], labs = [], vals = [];
  S("line", { x1: 130, y1: baseY, x2: 850, y2: baseY, stroke: C.line, "stroke-width": 2 }, g);
  for (i = 0; i < 4; i++) {
    var bx = 180 + i * 180;
    bars.push(S("rect", { x: bx, y: baseY, width: 110, height: 0, rx: 6, fill: data[i][2], opacity: 0 }, g));
    labs.push(TX(g, bx + 55, baseY + 30, data[i][0], { "font-size": "16px", fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    vals.push(TX(g, bx + 55, baseY - 12, "", { "font-size": "22px", "font-weight": 800, fill: data[i][2], "text-anchor": "middle", opacity: 0 }));
  }
  var em = TX(g, 180, 462, "EM on test:  TAGOP 50.1  vs  NumNet+ V2 37.0  vs  HyBrider 6.3", { "font-size": "15px", fill: C.sub, opacity: 0 });
  var gain = TX(g, 430, 140, "+11.1 F1", { "font-size": "24px", "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var gainT = TX(g, 430, 164, "over best baseline", { "font-size": "13px", fill: C.dim, "text-anchor": "middle", opacity: 0 });
  return { update: function (t) {
    bars.forEach(function (b, j) {
      var o = clamp(ramp(t, 0.05 + j * 0.16, 2.4) * 2, 0, 1);
      b.setAttribute("opacity", o);
      var h = data[j][1] / 100 * maxH * o;
      b.setAttribute("y", baseY - h); b.setAttribute("height", h);
      labs[j].setAttribute("opacity", o);
      vals[j].setAttribute("opacity", o);
      vals[j].setAttribute("y", baseY - h - 12);
      vals[j].textContent = o > 0.95 ? data[j][1].toFixed(1) : "";
    });
    em.setAttribute("opacity", ramp(t, 0.75, 4));
    var gg = ramp(t, 0.85, 6.5);
    gain.setAttribute("opacity", gg); gainT.setAttribute("opacity", gg);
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
    var dt = last ? Math.min(ts - last, 100) : 16; last = ts;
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