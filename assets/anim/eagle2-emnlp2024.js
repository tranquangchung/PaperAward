// EAGLE-2: Dynamic Draft Trees - PaperAward explainer animation
// Engine shared with yolov12-arxiv2025.js; scenes describe EAGLE-2 (EMNLP 2024).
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

// Scene 1: static draft tree (EAGLE-1) - every node always expands to k children
step("EAGLE-1 grows a STATIC draft tree: every accepted node always expands to k children, even when the next token is certain.", "EAGLE-1: static tree - same shape every step, wasted drafting", function (g) {
  var title = TX(g, 40, 128, "1. Static draft trees over-generate", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
  var sub = TX(g, 40, 158, "Query 'The capital of France is' -> draft tokens for the next step", { "font-size": 15, fill: C.sub, opacity: 0 });
  var root = S("circle", { cx: 150, cy: 260, r: 26, fill: "#1b2430", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
  var rootTx = TX(g, 150, 266, "root", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
  var kids = [];
  var names = ["Paris", "in", "The", "a", "is", "it"];
  for (var i = 0; i < 6; i++) {
    var ang = (-70 + i * 28) * Math.PI / 180;
    var x = 380 + 90 * Math.cos(ang), y = 260 + 90 * Math.sin(ang);
    var ln = S("line", { x1: 176, y1: 260, x2: x, y2: y, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
    var circ = S("circle", { cx: x, cy: y, r: 24, fill: "#1b2430", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
    var tx = TX(g, x, y + 5, names[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    kids.push({ ln: ln, circ: circ, tx: tx });
  }
  var box = S("rect", { x: 560, y: 200, width: 350, height: 150, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g);
  var b1 = TX(g, 580, 232, "Problem: tokens like 'Paris' are nearly", { "font-size": 15, fill: C.ink, opacity: 0 });
  var b2 = TX(g, 580, 256, "certain (p ~ 0.99) but still get k drafts,", { "font-size": 15, fill: C.ink, opacity: 0 });
  var b3 = TX(g, 580, 280, "and uncertain tokens like 'The' get the", { "font-size": 15, fill: C.ink, opacity: 0 });
  var b4 = TX(g, 580, 304, "same small k - most drafts are wasted.", { "font-size": 15, fill: C.ink, opacity: 0 });
  var note = TX(g, 580, 330, "Draft quality is one-size-fits-all.", { "font-size": 13, fill: C.dim, opacity: 0 });
  return { update: function (t) {
    var e = ease(clamp(t * 2, 0, 1));
    title.setAttribute("opacity", e); sub.setAttribute("opacity", e);
    root.setAttribute("opacity", e); rootTx.setAttribute("opacity", e);
    for (var i = 0; i < kids.length; i++) {
      var f = ease(clamp(t * 3 - 0.3 - i * 0.08, 0, 1));
      kids[i].ln.setAttribute("opacity", f); kids[i].circ.setAttribute("opacity", f); kids[i].tx.setAttribute("opacity", f);
    }
    var b = ease(clamp(t * 2 - 0.5, 0, 1));
    box.setAttribute("opacity", b); b1.setAttribute("opacity", b); b2.setAttribute("opacity", b);
    b3.setAttribute("opacity", b); b4.setAttribute("opacity", b);
    note.setAttribute("opacity", ease(clamp(t * 2.5 - 1.2, 0, 1)));
  } };
});

// Scene 2: EAGLE-2 dynamic tree - confident nodes get 1 child, uncertain nodes get more
step("EAGLE-2 uses the draft model's confidence to grow the tree dynamically: certain nodes expand once, uncertain nodes branch out.", "EAGLE-2: dynamic tree - shape follows confidence", function (g) {
  var title = TX(g, 40, 128, "2. Dynamic draft trees follow confidence", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
  var sub = TX(g, 40, 158, "Node value V = product of confidences along the path from the root", { "font-size": 15, fill: C.sub, opacity: 0 });
  var nodes = [
    { x: 140, y: 300, tx: "root", v: "", p: 0.3 },
    { x: 320, y: 230, tx: "Paris", v: "0.99", p: 0.45 },
    { x: 320, y: 360, tx: "?" , v: "0.20", p: 0.55 }
  ];
  var e1 = S("line", { x1: 166, y1: 300, x2: 294, y2: 230, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
  var e2 = S("line", { x1: 166, y1: 300, x2: 294, y2: 360, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
  var c1 = S("circle", { cx: 140, cy: 300, r: 24, fill: "#1b2430", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
  var t1 = TX(g, 140, 305, "root", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
  var c2 = S("circle", { cx: 320, cy: 230, r: 26, fill: "#12352c", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
  var t2 = TX(g, 320, 227, "Paris", { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 });
  var v2 = TX(g, 320, 245, "V=0.99", { "font-size": 11, fill: C.teal, "text-anchor": "middle", opacity: 0 });
  var c3 = S("circle", { cx: 320, cy: 360, r: 26, fill: "#3a1622", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
  var t3 = TX(g, 320, 357, "maybe", { "font-size": 13, fill: C.ink, "text-anchor": "middle", opacity: 0 });
  var v3 = TX(g, 320, 375, "V=0.20", { "font-size": 11, fill: C.red, "text-anchor": "middle", opacity: 0 });
  // confident node: single child
  var g1 = S("line", { x1: 346, y1: 230, x2: 460, y2: 230, stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
  var cc1 = S("circle", { cx: 486, cy: 230, r: 22, fill: "#12352c", stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
  var tc1 = TX(g, 486, 235, ",", { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
  var n1 = TX(g, 486, 268, "1 child (certain)", { "font-size": 12, fill: C.teal, "text-anchor": "middle", opacity: 0 });
  // uncertain node: many children
  var kids = [];
  var names2 = ["it", "the", "a", "of"];
  for (var i = 0; i < 4; i++) {
    var ang = (20 + i * 30) * Math.PI / 180;
    var x = 320 + 140 * Math.cos(ang), y = 358 + 88 * Math.sin(ang);
    var ln = S("line", { x1: 342, y1: 376, x2: x, y2: y, stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g);
    var ci = S("circle", { cx: x, cy: y, r: 20, fill: "#3a1622", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g);
    var ti = TX(g, x, y + 4, names2[i], { "font-size": 12, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    kids.push({ ln: ln, ci: ci, ti: ti });
  }
  var n2 = TX(g, 505, 478, "4 children (uncertain)", { "font-size": 12, fill: C.red, opacity: 0 });
  var box = S("rect", { x: 620, y: 190, width: 300, height: 170, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g);
  var q1 = TX(g, 640, 222, "Confidence c of next token", { "font-size": 14, fill: C.sub, opacity: 0 });
  var q2 = TX(g, 640, 252, "c high  -> expand once", { "font-size": 15, fill: C.teal, opacity: 0 });
  var q3 = TX(g, 640, 282, "c low   -> expand wide", { "font-size": 15, fill: C.red, opacity: 0 });
  var q4 = TX(g, 640, 318, "Value V approximates", { "font-size": 13, fill: C.dim, opacity: 0 });
  var q5 = TX(g, 640, 340, "the chance this node is accepted.", { "font-size": 13, fill: C.dim, opacity: 0 });
  return { update: function (t) {
    var e = ease(clamp(t * 2, 0, 1));
    title.setAttribute("opacity", e); sub.setAttribute("opacity", e);
    var fe = ease(clamp(t * 3 - 0.2, 0, 1));
    e1.setAttribute("opacity", fe); e2.setAttribute("opacity", fe);
    c1.setAttribute("opacity", fe); t1.setAttribute("opacity", fe);
    var f2 = ease(clamp(t * 3 - 0.5, 0, 1));
    c2.setAttribute("opacity", f2); t2.setAttribute("opacity", f2); v2.setAttribute("opacity", f2);
    c3.setAttribute("opacity", f2); t3.setAttribute("opacity", f2); v3.setAttribute("opacity", f2);
    var f3 = ease(clamp(t * 3 - 0.8, 0, 1));
    g1.setAttribute("opacity", f3); cc1.setAttribute("opacity", f3); tc1.setAttribute("opacity", f3); n1.setAttribute("opacity", f3);
    for (var i = 0; i < kids.length; i++) {
      var fk = ease(clamp(t * 3 - 0.9 - i * 0.1, 0, 1));
      kids[i].ln.setAttribute("opacity", fk); kids[i].ci.setAttribute("opacity", fk); kids[i].ti.setAttribute("opacity", fk);
    }
    n2.setAttribute("opacity", ease(clamp(t * 3 - 1.5, 0, 1)));
    var b = ease(clamp(t * 2 - 0.6, 0, 1));
    box.setAttribute("opacity", b); q1.setAttribute("opacity", b); q2.setAttribute("opacity", b); q3.setAttribute("opacity", b);
    q4.setAttribute("opacity", ease(clamp(t * 2 - 1.0, 0, 1))); q5.setAttribute("opacity", ease(clamp(t * 2.5 - 1.1, 0, 1)));
  } };
});

// Scene 3: rerank + flatten + tree attention
step("EAGLE-2 reranks nodes by value, keeps the top-k as a budget, flattens them into one sequence, and verifies with a tree attention mask.", "Rerank -> flatten -> tree attention: one forward pass verifies many drafts", function (g) {
  var title = TX(g, 40, 128, "3. Rerank, flatten, verify in one pass", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
  var sub = TX(g, 40, 158, "All draft tokens are verified by the target model in a single forward pass", { "font-size": 15, fill: C.sub, opacity: 0 });
  // left: tree
  var rN = S("circle", { cx: 120, cy: 300, r: 20, fill: "#1b2430", stroke: C.line, opacity: 0 }, g);
  var kids = [];
  var names = ["A", "B", "C", "D"];
  for (var i = 0; i < 4; i++) {
    var y = 210 + i * 60;
    var ln = S("line", { x1: 140, y1: 300, x2: 240, y2: y, stroke: C.line, opacity: 0 }, g);
    var ci = S("circle", { cx: 260, cy: y, r: 20, fill: "#1b2430", stroke: C.line, opacity: 0 }, g);
    var ti = TX(g, 260, y + 5, names[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    kids.push({ ln: ln, ci: ci, ti: ti, y: y });
  }
  var lab = TX(g, 120, 470, "draft tree", { "font-size": 13, fill: C.dim, opacity: 0 });
  // middle: sorted list
  var rows = [];
  var vals = ["0.41", "0.35", "0.12", "0.03"];
  var cols = [C.teal, C.teal, C.orange, C.dim];
  for (var j = 0; j < 4; j++) {
    var y = 210 + j * 60;
    var rc = S("rect", { x: 400, y: y - 20, width: 150, height: 40, rx: 8, fill: "#131a22", stroke: cols[j], opacity: 0 }, g);
    var rt = TX(g, 415, y + 6, names[j] + "  V=" + vals[j], { "font-size": 14, fill: C.ink, opacity: 0 });
    rows.push({ rc: rc, rt: rt });
  }
  var lab2 = TX(g, 400, 470, "ranked by value", { "font-size": 13, fill: C.dim, opacity: 0 });
  var keep = TX(g, 400, 490, "keep top-k (budget)", { "font-size": 12, fill: C.teal, opacity: 0 });
  // right: flat sequence + mask grid
  var toks = ["A", "B", "C", "D"];
  var chips = [];
  for (var m = 0; m < 4; m++) {
    var x = 620 + m * 70;
    var ch = S("rect", { x: x, y: 220, width: 56, height: 44, rx: 8, fill: "#1b2430", stroke: C.line, opacity: 0 }, g);
    var ct = TX(g, x + 28, 248, toks[m], { "font-size": 16, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    chips.push({ ch: ch, ct: ct });
  }
  var mask = [];
  for (var a = 0; a < 4; a++) {
    for (var b2 = 0; b2 < 4; b2++) {
      var allowed = b2 <= a;
      var mc = S("rect", { x: 620 + b2 * 34, y: 300 + a * 34, width: 30, height: 30, rx: 4, fill: allowed ? "#12352c" : "#151a20", stroke: allowed ? C.teal : C.line, opacity: 0 }, g);
      mask.push(mc);
    }
  }
  var lab3 = TX(g, 620, 470, "flat sequence + tree attention mask", { "font-size": 13, fill: C.dim, opacity: 0 });
  var arrow1 = TX(g, 330, 300, "->", { "font-size": 22, fill: C.dim, opacity: 0 });
  var arrow2 = TX(g, 560, 300, "->", { "font-size": 22, fill: C.dim, opacity: 0 });
  return { update: function (t) {
    var e = ease(clamp(t * 2, 0, 1));
    title.setAttribute("opacity", e); sub.setAttribute("opacity", e);
    rN.setAttribute("opacity", e); lab.setAttribute("opacity", e); arrow1.setAttribute("opacity", e);
    for (var i = 0; i < kids.length; i++) {
      var f = ease(clamp(t * 3 - 0.2 - i * 0.06, 0, 1));
      kids[i].ln.setAttribute("opacity", f); kids[i].ci.setAttribute("opacity", f); kids[i].ti.setAttribute("opacity", f);
    }
    var f2 = ease(clamp(t * 3 - 0.6, 0, 1));
    lab2.setAttribute("opacity", f2); arrow2.setAttribute("opacity", f2);
    for (var j = 0; j < rows.length; j++) {
      var fr = ease(clamp(t * 3 - 0.6 - j * 0.08, 0, 1));
      rows[j].rc.setAttribute("opacity", fr); rows[j].rt.setAttribute("opacity", fr);
    }
    keep.setAttribute("opacity", ease(clamp(t * 3 - 1.2, 0, 1)));
    var f3 = ease(clamp(t * 3 - 1.0, 0, 1));
    lab3.setAttribute("opacity", f3);
    for (var m = 0; m < chips.length; m++) {
      var fc = ease(clamp(t * 3 - 1.0 - m * 0.07, 0, 1));
      chips[m].ch.setAttribute("opacity", fc); chips[m].ct.setAttribute("opacity", fc);
    }
    for (var q = 0; q < mask.length; q++) {
      mask[q].setAttribute("opacity", ease(clamp(t * 3 - 1.4 - q * 0.03, 0, 1)));
    }
  } };
});

// Scene 4: accept rule - draft token is accepted with prob min(1, p/p_hat)
step("Acceptance: a draft token is kept with probability min(1, p/q) - if the target model likes it at least as much, it is accepted.", "Accept rule: min(1, p/q) keeps the output distribution unchanged", function (g) {
  var title = TX(g, 40, 128, "4. Speculative acceptance keeps it lossless", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
  var sub = TX(g, 40, 158, "p = target-model prob, q = draft-model prob of the same token", { "font-size": 15, fill: C.sub, opacity: 0 });
  // equation box
  var box = S("rect", { x: 60, y: 190, width: 400, height: 90, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g);
  var eq = TX(g, 80, 235, "accept t' w.p.  min(1, p(t')/q(t'))", { "font-size": 17, fill: C.teal, opacity: 0 });
  var eqn = TX(g, 80, 262, "if p >= q: always accept; if p < q: accept w.p. p/q", { "font-size": 13, fill: C.dim, opacity: 0 });
  // two cases
  var c1 = S("rect", { x: 60, y: 310, width: 400, height: 80, rx: 10, fill: "#12352c", stroke: C.teal, opacity: 0 }, g);
  var c1t = TX(g, 80, 342, "Case 1: p = 0.7, q = 0.4  ->  accept", { "font-size": 16, fill: C.ink, opacity: 0 });
  var c1s = TX(g, 80, 368, "min(1, 0.7/0.4) = 1  (target likes it more)", { "font-size": 13, fill: C.teal, opacity: 0 });
  var c2 = S("rect", { x: 60, y: 400, width: 400, height: 80, rx: 10, fill: "#3a1622", stroke: C.red, opacity: 0 }, g);
  var c2t = TX(g, 80, 432, "Case 2: p = 0.2, q = 0.5  ->  maybe", { "font-size": 16, fill: C.ink, opacity: 0 });
  var c2s = TX(g, 80, 458, "accept w.p. 0.4, else reject and resample", { "font-size": 13, fill: C.red, opacity: 0 });
  // right: flow diagram
  var f0 = S("rect", { x: 540, y: 200, width: 360, height: 60, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g);
  var f0t = TX(g, 560, 228, "1. draft model proposes t'", { "font-size": 15, fill: C.ink, opacity: 0 });
  var f0s = TX(g, 560, 250, "q(t') from the draft model", { "font-size": 12, fill: C.dim, opacity: 0 });
  var f1 = S("rect", { x: 540, y: 290, width: 360, height: 60, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g);
  var f1t = TX(g, 560, 318, "2. target model scores t'", { "font-size": 15, fill: C.ink, opacity: 0 });
  var f1s = TX(g, 560, 340, "p(t') from one target forward pass", { "font-size": 12, fill: C.dim, opacity: 0 });
  var f2 = S("rect", { x: 540, y: 380, width: 360, height: 60, rx: 10, fill: "#131a22", stroke: C.line, opacity: 0 }, g);
  var f2t = TX(g, 560, 408, "3. accept w.p. min(1, p/q) else resample", { "font-size": 15, fill: C.ink, opacity: 0 });
  var f2s = TX(g, 560, 430, "guarantees the target distribution", { "font-size": 12, fill: C.dim, opacity: 0 });
  var ar = TX(g, 700, 280, "|", { "font-size": 16, fill: C.dim, opacity: 0 });
  var ar2 = TX(g, 700, 370, "|", { "font-size": 16, fill: C.dim, opacity: 0 });
  return { update: function (t) {
    var e = ease(clamp(t * 2, 0, 1));
    title.setAttribute("opacity", e); sub.setAttribute("opacity", e);
    box.setAttribute("opacity", e); eq.setAttribute("opacity", e); eqn.setAttribute("opacity", e);
    var f = ease(clamp(t * 2 - 0.3, 0, 1));
    c1.setAttribute("opacity", f); c1t.setAttribute("opacity", f); c1s.setAttribute("opacity", f);
    var f2 = ease(clamp(t * 2 - 0.6, 0, 1));
    c2.setAttribute("opacity", f2); c2t.setAttribute("opacity", f2); c2s.setAttribute("opacity", f2);
    var g1 = ease(clamp(t * 2 - 0.2, 0, 1));
    f0.setAttribute("opacity", g1); f0t.setAttribute("opacity", g1); f0s.setAttribute("opacity", g1);
    var g2 = ease(clamp(t * 2 - 0.5, 0, 1));
    f1.setAttribute("opacity", g2); f1t.setAttribute("opacity", g2); f1s.setAttribute("opacity", g2);
    var g3 = ease(clamp(t * 2 - 0.8, 0, 1));
    f2.setAttribute("opacity", g3); f2t.setAttribute("opacity", g3); f2s.setAttribute("opacity", g3);
    ar.setAttribute("opacity", g2); ar2.setAttribute("opacity", g3);
  } };
});

// Scene 5: calibration - why confidence works as a value
step("Calibration: the draft model's confidence tracks the real acceptance rate, so confidence is a reliable node value.", "Confidence ~ acceptance: measured on Vicuna-7B (Figure 6)", function (g) {
  var title = TX(g, 40, 128, "5. Confidence predicts acceptance", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
  var sub = TX(g, 40, 158, "Bins of draft confidence vs the measured acceptance rate of those tokens", { "font-size": 15, fill: C.sub, opacity: 0 });
  // axes
  var ox = 120, oy = 430, w = 420, h = 220;
  var ax = S("line", { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.line, opacity: 0 }, g);
  var ay = S("line", { x1: ox, y1: oy, x2: ox, y2: oy - h, stroke: C.line, opacity: 0 }, g);
  var xl = TX(g, ox + w / 2, oy + 40, "draft confidence", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
  var yl = TX(g, ox - 40, oy - h / 2, "acceptance", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0, transform: "rotate(-90 " + (ox - 40) + " " + (oy - h / 2) + ")" });
  var t0 = TX(g, ox, oy + 20, "0", { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });
  var t1 = TX(g, ox + w, oy + 20, "1", { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });
  var t2 = TX(g, ox - 14, oy + 4, "0", { "font-size": 11, fill: C.dim, "text-anchor": "end", opacity: 0 });
  var t3 = TX(g, ox - 14, oy - h + 4, "1", { "font-size": 11, fill: C.dim, "text-anchor": "end", opacity: 0 });
  // diagonal (ideal calibration)
  var diag = S("line", { x1: ox, y1: oy, x2: ox + w, y2: oy - h, stroke: C.dim, "stroke-dasharray": "5 5", opacity: 0 }, g);
  var diagL = TX(g, ox + w - 60, oy - h + 18, "ideal", { "font-size": 11, fill: C.dim, opacity: 0 });
  // measured points near diagonal
  var pts = [[0.05, 0.04], [0.2, 0.19], [0.4, 0.38], [0.6, 0.58], [0.8, 0.79], [0.95, 0.98]];
  var dots = [];
  for (var i = 0; i < pts.length; i++) {
    var px = ox + pts[i][0] * w, py = oy - pts[i][1] * h;
    var dc = S("circle", { cx: px, cy: py, r: 7, fill: C.teal, opacity: 0 }, g);
    dots.push(dc);
  }
  // callouts
  var k1 = S("rect", { x: 600, y: 220, width: 310, height: 70, rx: 10, fill: "#3a1622", stroke: C.red, opacity: 0 }, g);
  var k1t = TX(g, 620, 248, "confidence 0.05 -> acceptance 0.04", { "font-size": 15, fill: C.ink, opacity: 0 });
  var k1s = TX(g, 620, 272, "low-conf tokens almost never accepted", { "font-size": 12, fill: C.red, opacity: 0 });
  var k2 = S("rect", { x: 600, y: 310, width: 310, height: 70, rx: 10, fill: "#12352c", stroke: C.teal, opacity: 0 }, g);
  var k2t = TX(g, 620, 338, "confidence 0.95 -> acceptance 0.98", { "font-size": 15, fill: C.ink, opacity: 0 });
  var k2s = TX(g, 620, 362, "high-conf tokens almost always accepted", { "font-size": 12, fill: C.teal, opacity: 0 });
  var concl = TX(g, 600, 420, "So confidence is a good proxy for value.", { "font-size": 14, fill: C.ink, opacity: 0 });
  return { update: function (t) {
    var e = ease(clamp(t * 2, 0, 1));
    title.setAttribute("opacity", e); sub.setAttribute("opacity", e);
    ax.setAttribute("opacity", e); ay.setAttribute("opacity", e);
    xl.setAttribute("opacity", e); yl.setAttribute("opacity", e);
    t0.setAttribute("opacity", e); t1.setAttribute("opacity", e); t2.setAttribute("opacity", e); t3.setAttribute("opacity", e);
    diag.setAttribute("opacity", ease(clamp(t * 2 - 0.3, 0, 1)));
    diagL.setAttribute("opacity", ease(clamp(t * 2 - 0.4, 0, 1)));
    for (var i = 0; i < dots.length; i++) {
      dots[i].setAttribute("opacity", ease(clamp(t * 3 - 0.5 - i * 0.1, 0, 1)));
    }
    var f = ease(clamp(t * 2 - 0.6, 0, 1));
    k1.setAttribute("opacity", f); k1t.setAttribute("opacity", f); k1s.setAttribute("opacity", f);
    var f2 = ease(clamp(t * 2 - 0.9, 0, 1));
    k2.setAttribute("opacity", f2); k2t.setAttribute("opacity", f2); k2s.setAttribute("opacity", f2);
    concl.setAttribute("opacity", ease(clamp(t * 2.5 - 1.3, 0, 1)));
  } };
});

// Scene 6: headline results - speedup bars
step("Result: EAGLE-2 reaches 3.05x-4.26x speedup across Vicuna and LLaMA2/Llama-3 models, 20%-40% faster than EAGLE-1, with identical output.", "Headline: 3.05x-4.26x speedup, 20%-40% faster than EAGLE-1 (Figure 2, MT-bench, temperature=0)", function (g) {
  var title = TX(g, 40, 128, "6. Result: up to 4.26x faster decoding", { "font-size": 20, "font-weight": 700, fill: C.ink, opacity: 0 });
  var sub = TX(g, 40, 158, "Wall-clock speedup over standard decoding (Figure 2, temperature=0, MT-bench)", { "font-size": 15, fill: C.sub, opacity: 0 });
  var ox = 140, oy = 430, w = 720, h = 240;
  var ax = S("line", { x1: ox, y1: oy, x2: ox + w, y2: oy, stroke: C.line, opacity: 0 }, g);
  var models = ["V-7B", "V-13B", "L2-7B", "L2-13B", "L2-70B", "L3-70B"];
  var e1v = [2.90, 3.07, 2.78, 3.03, 3.01, 2.83];
  var e2v = [3.62, 4.26, 3.43, 4.21, 3.51, 3.29];
  var maxv = 4.5;
  var bw = 46, gap = (w - 6 * bw * 2) / 7;
  var bars = [];
  for (var i = 0; i < 6; i++) {
    var gx = ox + gap + i * (bw * 2 + gap);
    var h1 = e1v[i] / maxv * h, h2 = e2v[i] / maxv * h;
    var b1 = S("rect", { x: gx, y: oy - h1, width: bw, height: h1, rx: 4, fill: "#3b82f6", opacity: 0 }, g);
    var b2 = S("rect", { x: gx + bw + 6, y: oy - h2, width: bw, height: h2, rx: 4, fill: C.teal, opacity: 0 }, g);
    var v1 = TX(g, gx + bw / 2, oy - h1 - 8, e1v[i].toFixed(2) + "x", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var v2 = TX(g, gx + bw + 6 + bw / 2, oy - h2 - 8, e2v[i].toFixed(2) + "x", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var ml = TX(g, gx + bw + 3, oy + 22, models[i], { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    bars.push({ b1: b1, b2: b2, v1: v1, v2: v2, ml: ml });
  }
  var l1 = S("rect", { x: ox + w - 210, y: 168, width: 14, height: 14, rx: 3, fill: C.teal, opacity: 0 }, g);
  var l1t = TX(g, ox + w - 190, 180, "EAGLE-2", { "font-size": 13, fill: C.ink, opacity: 0 });
  var l2 = S("rect", { x: ox + w - 210, y: 192, width: 14, height: 14, rx: 3, fill: "#3b82f6", opacity: 0 }, g);
  var l2t = TX(g, ox + w - 190, 204, "EAGLE-1", { "font-size": 13, fill: C.ink, opacity: 0 });
  var hl = TX(g, ox, 490, "V = Vicuna, L2 = LLaMA2-Chat, L3 = Llama-3.  EAGLE-2 is 20%-40% faster than EAGLE-1.", { "font-size": 13, fill: C.dim, opacity: 0 });
  return { update: function (t) {
    var e = ease(clamp(t * 2, 0, 1));
    title.setAttribute("opacity", e); sub.setAttribute("opacity", e); ax.setAttribute("opacity", e);
    for (var i = 0; i < bars.length; i++) {
      var f = ease(clamp(t * 2 - 0.3 - i * 0.08, 0, 1));
      var b = bars[i];
      b.b1.setAttribute("opacity", f); b.v1.setAttribute("opacity", f); b.ml.setAttribute("opacity", f);
      var f2 = ease(clamp(t * 2 - 0.5 - i * 0.08, 0, 1));
      b.b2.setAttribute("opacity", f2); b.v2.setAttribute("opacity", f2);
    }
    var lf = ease(clamp(t * 2 - 1.0, 0, 1));
    l1.setAttribute("opacity", lf); l1t.setAttribute("opacity", lf); l2.setAttribute("opacity", lf); l2t.setAttribute("opacity", lf);
    hl.setAttribute("opacity", ease(clamp(t * 2.5 - 1.3, 0, 1)));
  } };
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
  TX(svg, 40, 54, "EAGLE-2: Dynamic Draft Trees", { "font-size": 33, "font-weight": 800, fill: C.ink });
  TX(svg, 40, 84, "EAGLE-2 (EMNLP 2024) - Li, Wei, Zhang, Zhang - confidence grows the draft tree, 3.05x-4.26x speedup", { "font-size": 17, fill: C.sub });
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
