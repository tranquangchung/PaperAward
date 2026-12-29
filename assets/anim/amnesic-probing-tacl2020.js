/* AMNESIC PROBING WITH AMNESIC COUNTERFACTUALS - animation.





 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

  /* ---------- tiny DOM/SVG helpers ---------- */
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var a = { x: x, y: y, fill: C.sub, "font-size": 16 };
    if (attrs) for (var k in attrs) a[k] = attrs[k];
    var n = S("text", a, parent);
    n.textContent = str;
    return n;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }
  function poly(g, pts, col, w) {
    return S("polyline", { points: pts, fill: "none", stroke: col, "stroke-width": w || 2.4 }, g);
  }

  /* ---------- scene 1: decodable is not used ---------- */
  step("Probing asks: can POS be decoded from the representation? Usually yes. But usage is a different question.",
    "Elazar et al., TACL 2020: probe accuracy vs LM-Acc drop across 6 properties - Spearman 8.5 (p = 0.871).", function (g) {
    var lb = box(g, 40, 124, 380, 190, C.teal);
    txt(g, 60, 152, "Standard probing", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    box(g, 60, 168, 160, 44, C.line);
    txt(g, 140, 195, "representation h(x)", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
    arrow(g, 220, 190, 262, 190, C.dim);
    box(g, 262, 168, 138, 44, C.line);
    txt(g, 331, 188, "linear probe", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
    txt(g, 331, 204, "(SVM on h)", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 331, 212, 331, 236, C.dim);
    box(g, 200, 236, 200, 48, C.teal);
    txt(g, 300, 256, "POS decodable: 92.3%", { "font-size": 12.5, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 300, 274, "-> \"POS is encoded\"", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    txt(g, 480, 226, "\u2260", { "font-size": 34, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
    var rb = box(g, 540, 124, 380, 190, C.red);
    txt(g, 560, 152, "What we actually want to know", { "font-size": 14, fill: C.red, "font-weight": 700 });
    txt(g, 560, 186, "Does BERT USE POS information", { "font-size": 13, fill: C.ink });
    txt(g, 560, 208, "to predict the next word?", { "font-size": 13, fill: C.ink });
    txt(g, 560, 246, "A probe cannot answer this: it only", { "font-size": 11.5, fill: C.sub });
    txt(g, 560, 264, "measures what is extractable, never", { "font-size": 11.5, fill: C.sub });
    txt(g, 560, 282, "what the model leans on.", { "font-size": 11.5, fill: C.sub });
    var cb = box(g, 40, 340, 880, 84, C.blue);
    txt(g, 60, 368, "Amnesic probing: turn the question into an intervention.", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
    txt(g, 60, 392, "Remove the property from the representations, keep the model frozen, and measure", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 410, "how much the word prediction changes. Whatever is lost is the property's real influence.", { "font-size": 12.5, fill: C.sub });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Across six linguistic properties, the two rankings disagree: probe accuracy correlates", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "with behavioral importance at Spearman 8.5 (p = 0.871) - essentially not at all.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 2: the amnesic intervention (Figure 1) ---------- */
  step("The intervention: transform h of a word so the property is gone, feed the cleaned version to the frozen LM head.",
    "Figure 1: schematic of the amnesic intervention on the word \"ran\" (POS removed).", function (g) {
    var words = ["the", "dog", "ran"], wx = 250;
    for (var i = 0; i < 3; i++) {
      box(g, wx + i * 110, 402, 90, 34, i === 2 ? C.teal : C.line);
      txt(g, wx + i * 110 + 45, 424, words[i], { "font-size": 12.5, fill: i === 2 ? C.teal : C.sub, "text-anchor": "middle", "font-weight": 700 });
      arrow(g, wx + i * 110 + 45, 402, wx + i * 110 + 45, 372, C.dim);
      box(g, wx + i * 110 + 12, 330, 66, 34, i === 2 ? C.teal : C.line);
      txt(g, wx + i * 110 + 45, 352, i === 2 ? "h_ran" : "h_" + words[i], { "font-size": 11, fill: i === 2 ? C.teal : C.dim, "text-anchor": "middle" });
    }
    arrow(g, wx + 2 * 110 + 45, 330, 480, 296, C.dim);
    var op = box(g, 380, 242, 200, 54, C.orange);
    txt(g, 480, 264, "Amnesic Operation", { "font-size": 12.5, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 480, 284, "(remove POS)", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 480, 242, 480, 208, C.dim);
    var hn = box(g, 400, 160, 160, 42, C.teal);
    txt(g, 480, 178, "h_ran without POS", { "font-size": 11.5, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 480, 194, "the counterfactual", { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 560, 181, 636, 168, C.dim);
    var lm = box(g, 636, 138, 160, 52, C.blue);
    txt(g, 716, 160, "frozen LM head", { "font-size": 12.5, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 716, 178, "word prediction", { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
    var sp = box(g, 60, 210, 250, 84, C.line);
    txt(g, 80, 236, "standard probing (before)", { "font-size": 11.5, fill: C.sub, "font-weight": 700 });
    txt(g, 80, 258, "probe reads POS off h_ran:", { "font-size": 11.5, fill: C.sub });
    txt(g, 80, 276, "92% - but says nothing about use", { "font-size": 11.5, fill: C.sub });
    arrow(g, 310, 252, 380, 262, C.dim);
    var ab = box(g, 620, 240, 300, 130, C.teal);
    txt(g, 640, 268, "amnesic probing (after)", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
    txt(g, 640, 292, "Compare LM-Acc on h_ran vs the", { "font-size": 11.5, fill: C.ink });
    txt(g, 640, 310, "cleaned h_ran. A collapse = BERT was", { "font-size": 11.5, fill: C.ink });
    txt(g, 640, 328, "using POS. No change = decodable", { "font-size": 11.5, fill: C.ink });
    txt(g, 640, 346, "but unused. Only the model is frozen;", { "font-size": 11.5, fill: C.sub });
    txt(g, 640, 362, "the representation is the intervention.", { "font-size": 11.5, fill: C.sub });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 480, "Same idea as a counterfactual in causal inference: change one input, keep everything else fixed, read the effect off the output.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 3: INLP, the erasure engine ---------- */
  step("INLP does the erasing: train a linear probe, project its directions out, repeat until the probe is at majority level.",
    "INLP (Ravfogel et al., 2020): P = I - W^+W projects onto the null space of the probe's hyperplane normals.", function (g) {
    var steps = [
      ["1. Train linear multi-class SVM for Z", "on the current representations -> normals W", C.blue],
      ["2. Project:  H <- (I - W^+W) H", "W P H = 0: every probe direction dies at once", C.orange],
      ["3. Retrain the probe on projected H", "the model compensates - one pass is not enough", C.blue],
      ["4. Stop when probe acc <= majority + 1", "then the representation is amnesic about Z", C.teal]
    ];
    for (var i = 0; i < 4; i++) {
      var y = 128 + i * 80, st = steps[i];
      box(g, 60, y, 420, 60, st[2]);
      txt(g, 80, y + 25, st[0], { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
      txt(g, 80, y + 45, st[1], { "font-size": 11, fill: C.sub });
      if (i < 3) arrow(g, 270, y + 60, 270, y + 80, C.dim);
    }
    arrow(g, 60, 318, 30, 318, C.dim);
    arrow(g, 30, 318, 30, 158, C.dim);
    arrow(g, 30, 158, 60, 158, C.dim);
    txt(g, 30, 340, "loop", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
    var px = 560, base = 420, accs = [92, 64, 46, 37, 32.8];
    txt(g, 560, 136, "probe accuracy per iteration", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    S("line", { x1: px - 10, y1: base - 31.8 * 2.0, x2: 900, y2: base - 31.8 * 2.0, stroke: C.dim, "stroke-width": 1.4, "stroke-dasharray": "6 5" }, g);
    for (var k = 0; k < accs.length; k++) {
      var h = accs[k] * 2.0;
      bar(g, px + k * 66, base, 42, h, k === accs.length - 1 ? C.teal : C.blue);
      txt(g, px + k * 66 + 21, base - h - 8, String(accs[k]), { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      txt(g, px + k * 66 + 21, base + 18, "it." + (k + 1), { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    }
    txt(g, 560, 158, "each pass removes as many directions", { "font-size": 11.5, fill: C.sub });
    txt(g, 560, 174, "as Z has classes: 41 for dep,", { "font-size": 11.5, fill: C.sub });
    txt(g, 560, 190, "12 for coarse POS, 2 for phrases", { "font-size": 11.5, fill: C.sub });
    txt(g, 560, 206, "dashed line = majority baseline 31.8", { "font-size": 11.5, fill: C.dim });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "The stopping rule is behavioral, not a fixed budget: amnesia is declared only when a freshly trained", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "linear probe cannot beat always-guessing-the-commonest-tag by more than one point.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 4: amnesic vs Rand, iteration curves ---------- */
  step("The controls matter: erasing the same number of random directions hurts far less than erasing POS itself.",
    "Figure 2 (dependency, masked LM): the amnesic curve is steep from the first iteration; Rand only collapses late.", function (g) {
    var x0 = 110, x1 = 570, yb = 408, sc = 4.4;
    txt(g, 60, 128, "LM accuracy vs iteration", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    function X(i) { return x0 + i / 20 * (x1 - x0); }
    function Y(a) { return yb - a * sc; }
    var ticks = [0, 10, 20, 30, 40, 50, 60];
    for (var t = 0; t < ticks.length; t++) {
      S("line", { x1: x0, y1: Y(ticks[t]), x2: x1, y2: Y(ticks[t]), stroke: C.line, "stroke-width": 1 }, g);
      txt(g, x0 - 10, Y(ticks[t]) + 4, String(ticks[t]), { "font-size": 10.5, fill: C.dim, "text-anchor": "end" });
    }
    var xt = [0, 4, 8, 12, 16, 20];
    for (var t2 = 0; t2 < xt.length; t2++) {
      txt(g, X(xt[t2]), yb + 20, String(xt[t2]), { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
    }
    txt(g, (x0 + x1) / 2, yb + 40, "INLP iteration", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    poly(g, X(0) + "," + Y(57) + " " + x1 + "," + Y(57), C.blue, 2);
    var amn = [[0, 57], [2, 53], [4, 45], [6, 38], [8, 31], [10, 25], [12, 20], [14, 17], [16, 11], [18, 7], [20, 4.7]];
    var rnd = [[0, 57], [6, 56.5], [10, 55], [12, 52], [14, 44], [16, 24], [18, 8], [20, 4.7]];
    var ptsA = "", ptsR = "";
    for (var a = 0; a < amn.length; a++) ptsA += X(amn[a][0]) + "," + Y(amn[a][1]) + " ";
    for (var r2 = 0; r2 < rnd.length; r2++) ptsR += X(rnd[r2][0]) + "," + Y(rnd[r2][1]) + " ";
    poly(g, ptsA, C.teal, 2.6);
    poly(g, ptsR, C.orange, 2.6);
    var ly = 160;
    S("line", { x1: 620, y1: ly, x2: 656, y2: ly, stroke: C.blue, "stroke-width": 2 }, g);
    txt(g, 664, ly + 4, "Vanilla (no erasure, 57.0)", { "font-size": 11.5, fill: C.sub });
    S("line", { x1: 620, y1: ly + 26, x2: 656, y2: ly + 26, stroke: C.teal, "stroke-width": 2.6 }, g);
    txt(g, 664, ly + 30, "Amnesic (POS erased)", { "font-size": 11.5, fill: C.sub });
    S("line", { x1: 620, y1: ly + 52, x2: 656, y2: ly + 52, stroke: C.orange, "stroke-width": 2.6 }, g);
    txt(g, 664, ly + 56, "Rand (random dirs, same count)", { "font-size": 11.5, fill: C.sub });
    var nb = box(g, 610, 260, 310, 160, C.line);
    txt(g, 630, 288, "Same total dimensions removed -", { "font-size": 11.5, fill: C.ink });
    txt(g, 630, 306, "yet accuracy falls immediately for", { "font-size": 11.5, fill: C.ink });
    txt(g, 630, 324, "Amnesic: the damage tracks the", { "font-size": 11.5, fill: C.ink });
    txt(g, 630, 342, "property, not the dimension count.", { "font-size": 11.5, fill: C.ink });
    txt(g, 630, 368, "Selectivity control: put the gold", { "font-size": 11, fill: C.sub });
    txt(g, 630, 386, "POS vector back and fine-tune only", { "font-size": 11, fill: C.sub });
    txt(g, 630, 402, "late layers - partial recovery.", { "font-size": 11, fill: C.sub });
    var nb2 = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "D_KL tells the same story from the distribution side: 7.77 for dep under Rand and Amnesic alike at", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "full erasure - but the trajectory, and the other five properties, separate them clearly.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 5: drops per property (Table 1) ---------- */
  step("The headline result: the properties BERT leans on hardest are not the ones probes find easiest.",
    "Table 1 (non-masked): LM-Acc drop from Vanilla; grey numbers are vanilla probe accuracy.", function (g) {
    var props = [["dep", 87.0, "76.0"], ["f-pos", 81.8, "89.5"], ["c-pos", 32.2, "92.3"],
      ["ner", 10.8, "93.5"], ["phr-start", 0.21, "85.1"], ["phr-end", 0.32, "83.1"]];
    txt(g, 60, 126, "LM-Acc drop after full amnesic erasure", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    var base = 408;
    for (var i = 0; i < props.length; i++) {
      var x = 90 + i * 140, d = props[i][1];
      var h = Math.max(3, d * 2.6);
      var col = d > 60 ? C.red : (d > 20 ? C.orange : C.teal);
      bar(g, x, base, 74, h, col);
      txt(g, x + 37, base - h - 26, "-" + (d >= 1 ? d.toFixed(1) : d), { "font-size": 13, fill: col, "text-anchor": "middle", "font-weight": 700 });
      txt(g, x + 37, base - h - 10, "probe " + props[i][2], { "font-size": 10.5, fill: C.dim, "text-anchor": "middle" });
      txt(g, x + 37, base + 20, props[i][0], { "font-size": 12, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    }
    S("line", { x1: 70, y1: base, x2: 920, y2: base, stroke: C.dim, "stroke-width": 1.4 }, g);
    var nb = box(g, 40, 452, 880, 48, C.orange);
    txt(g, 60, 472, "Phrase markers are the most decodable (probe 83-85) yet cost only ~0.2 points; dep is the least", { "font-size": 12.5, fill: C.ink });
    txt(g, 60, 490, "decodable (76.0) yet costs -87.0. Decodability and importance point in opposite directions (Spearman 8.5).", { "font-size": 12.5, fill: C.ink });
  });

  /* ---------- scene 6: which labels, which layers ---------- */
  step("Zooming in: erasing closed-class tag information is what wrecks word prediction, and specific layers carry it.",
    "Table 3 and Figures 3-4: per-label erasure and per-layer influence for the masked LM.", function (g) {
    txt(g, 60, 128, "Delta LM-Acc, erasing ONE tag (masked)", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    var rows = [["particle", 77.7], ["conjunction", 73.7], ["determiner", 65.7], ["pronoun", 37.1],
      ["adposition", 35.9], ["verb", 11.7], ["noun", 8.7], ["numeral", 6.9]];
    for (var i = 0; i < rows.length; i++) {
      var y = 150 + i * 33, closed = rows[i][1] > 30;
      txt(g, 190, y + 15, rows[i][0], { "font-size": 11.5, fill: C.sub, "text-anchor": "end" });
      bar(g, 200, y + 20, rows[i][1] * 2.6, 18, closed ? C.red : C.dim);
      txt(g, 206 + rows[i][1] * 2.6, y + 14, "-" + rows[i][1], { "font-size": 11, fill: closed ? C.red : C.dim });
    }
    txt(g, 60, 430, "closed-class tags (red) dominate; content-class tags barely matter", { "font-size": 11, fill: C.sub });
    txt(g, 540, 128, "pos-c influence by layer (masked, Fig 4b)", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    txt(g, 540, 148, "schematic - bars are the LM-Acc drop", { "font-size": 10.5, fill: C.dim });
    var vals = [17, 22, 24, 3, 14, 16, 14, 8, 4, 8, 13, 23], cb = 400;
    for (var L = 0; L < 12; L++) {
      var x = 548 + L * 30, hot = (L === 2 || L === 11);
      bar(g, x, cb, 22, vals[L] * 8, hot ? C.red : C.blue);
      txt(g, x + 11, cb + 18, String(L + 1), { "font-size": 10, fill: C.dim, "text-anchor": "middle" });
    }
    txt(g, 548, 440, "peaks at layers 3 and 12 - not the earliest layers", { "font-size": 11, fill: C.sub });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Erase determiners and conjunctions and function words turn into content words: \"and\" becomes", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "\"rotate\", \"of\" becomes \"say\" - noun/verb mispredictions on det/conj/punct go from 200 to 3,982.", { "font-size": 12.5, fill: C.sub });
  });

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "AMNESIC PROBING WITH AMNESIC COUNTERFACTUALS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "TACL 2020: erase a property from BERT's representations - the LM-Acc drop is its real influence", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, api: api, caption: st.caption, footer: st.footer };
    });

    /* controls */
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;" +
      "border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    root.appendChild(bar);
    function btn(label, cls, title) {
      var b = document.createElement("button");
      b.textContent = label; b.title = title; b.className = cls;
      bar.appendChild(b);
      return b;
    }
    var bPrev = btn("◀ Prev", "pwa-nav", "Previous step");
    var bPlay = btn("Pause", "pwa-play", "Play / pause");
    var bNext = btn("Next ▶", "pwa-nav", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    bar.appendChild(indTx);

    /* state */
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qs = new URLSearchParams(location.search);
    var qStep = parseInt(qs.get("step"), 10);
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isNaN(qStep) && qStep >= 1) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (reduced) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.footer;
      capTx.textContent = sc.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      bPlay.title = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last == null) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();