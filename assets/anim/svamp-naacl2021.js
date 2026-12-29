/* SVAMP: ARE NLP MODELS ABLE TO SOLVE MATH WORD PROBLEMS? - animation.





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

  /* ---------- scene 1: the claim ---------- */
  step("Elementary math word problems were declared solved - execution accuracy above 80 percent.",
    "MAWPS: 2,373 problems, 39 templates. ASDiv-A: 1,218 problems. Best: Graph2Tree + RoBERTa.", function (g) {
    var d1 = box(g, 40, 96, 300, 84, C.line);
    txt(g, 58, 122, "MAWPS", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    txt(g, 58, 146, "2,373 MWPs - 39 equation templates", { "font-size": 12.5, fill: C.sub });
    txt(g, 58, 166, "avg 1.78 operators, grade <= 4", { "font-size": 12.5, fill: C.sub });
    var d2 = box(g, 360, 96, 300, 84, C.line);
    txt(g, 378, 122, "ASDiv-A", { "font-size": 14, fill: C.teal, "font-weight": 700 });
    txt(g, 378, 146, "1,218 MWPs - 19 templates", { "font-size": 12.5, fill: C.sub });
    txt(g, 378, 166, "type + grade annotated", { "font-size": 12.5, fill: C.sub });
    var task = box(g, 680, 96, 240, 84, C.orange);
    txt(g, 698, 122, "THE TASK", { "font-size": 13, fill: C.orange, "font-weight": 700 });
    txt(g, 698, 146, "story + question ->", { "font-size": 12.5, fill: C.sub });
    txt(g, 698, 166, "expression  8 - 3 = 5", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    var models = [["Graph2Tree (R)", 88.7], ["GTS (R)", 88.5], ["Seq2Seq (R)", 86.7], ["Seq2Seq (S)", 79.7]];
    var bx = 90, bw = 150, base = 440, sc = 2.1;
    var bars = [], labs = [];
    for (var i = 0; i < models.length; i++) {
      var v = models[i][1];
      bars.push(bar(g, bx + i * 200, base, bw, v * sc, i === 0 ? C.teal : C.gray));
      labs.push(txt(g, bx + i * 200 + 30, base - v * sc - 10, v.toFixed(1), { "font-size": 15,
        fill: i === 0 ? C.teal : C.ink, "font-weight": 700 }));
      txt(g, bx + i * 200, base + 20, models[i][0], { "font-size": 12, fill: C.sub });
    }
    txt(g, 90, base + 42, "5-fold cross-validation, execution accuracy (%)", { "font-size": 12.5, fill: C.dim });
    var st = txt(g, 540, 206, "\"Solved.\" The field moved on to harder problems.", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    var st2 = txt(g, 540, 230, "But nobody audited the benchmarks.", { "font-size": 14, fill: C.orange });
    return { update: function (t) {
      O(d1, F(t, 0.02, 0.12)); O(d2, F(t, 0.08, 0.18)); O(task, F(t, 0.14, 0.24));
      for (var i = 0; i < bars.length; i++) {
        var f = F(t, 0.25 + i * 0.06, 0.35 + i * 0.06);
        O(bars[i], f); O(labs[i], f);
      }
      O(st, F(t, 0.6, 0.72)); O(st2, F(t, 0.7, 0.82));
    } };
  });

  /* ---------- scene 2: delete the question ---------- */
  step("Diagnostic 1: keep the model, delete the question from every test problem.",
    "Train sets unchanged; test problems lose their question text. RoBERTa embeddings.", function (g) {
    var nb = box(g, 40, 96, 430, 110, C.line);
    txt(g, 58, 120, "TEST PROBLEM", { "font-size": 12, fill: C.sub, "font-weight": 700 });
    txt(g, 58, 146, "Jack has 8 pens. He gave 3 pens", { "font-size": 13.5, fill: C.ink });
    txt(g, 58, 168, "to Mary.", { "font-size": 13.5, fill: C.ink });
    var q = txt(g, 58, 190, "How many pens does Jack have left?", { "font-size": 13.5, fill: C.red, "font-weight": 700 });
    var strike = S("line", { x1: 58, y1: 185, x2: 300, y2: 185, stroke: C.red, "stroke-width": 2 }, g);
    var gone = txt(g, 58, 190, "[ question removed ]", { "font-size": 13, fill: C.dim, "font-style": "italic" });
    var rows = [["Graph2Tree (R)", 88.7, 77.7, 82.2, 64.4], ["GTS (R)", 88.5, 76.2, 81.2, 60.7], ["Seq2Seq (R)", 86.7, 77.4, 76.9, 58.7]];
    var x0 = 70, base = 440, sc = 2.3;
    var gs = [];
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      gs.push(bar(g, x0 + i * 280, base, 40, r[1] * sc, C.gray));
      gs.push(bar(g, x0 + i * 280 + 46, base, 40, r[2] * sc, C.teal));
      gs.push(bar(g, x0 + i * 280 + 104, base, 40, r[3] * sc, C.gray));
      gs.push(bar(g, x0 + i * 280 + 150, base, 40, r[4] * sc, C.teal));
      gs.push(txt(g, x0 + i * 280 + 4, base - r[1] * sc - 8, r[1].toFixed(1), { "font-size": 12.5, fill: C.sub }));
      gs.push(txt(g, x0 + i * 280 + 48, base - r[2] * sc - 8, r[2].toFixed(1), { "font-size": 13, fill: C.teal, "font-weight": 700 }));
      gs.push(txt(g, x0 + i * 280 + 106, base - r[3] * sc - 8, r[3].toFixed(1), { "font-size": 12.5, fill: C.sub }));
      gs.push(txt(g, x0 + i * 280 + 152, base - r[4] * sc - 8, r[4].toFixed(1), { "font-size": 13, fill: C.teal, "font-weight": 700 }));
      txt(g, x0 + i * 280 + 30, base + 22, r[0], { "font-size": 12, fill: C.sub });
    }
    txt(g, x0, base + 42, "gray = with question    teal = question removed    left pair MAWPS, right pair ASDiv-A",
      { "font-size": 12, fill: C.dim });
    var st = txt(g, 500, 110, "77.7 on MAWPS with no question at all:", { "font-size": 14.5, fill: C.ink, "font-weight": 700 });
    var st2 = txt(g, 500, 134, "the narrative body alone gives the answer.", { "font-size": 13.5, fill: C.sub });
    var st3 = txt(g, 500, 162, "Easy/Hard split (Graph2Tree, MAWPS):", { "font-size": 13.5, fill: C.sub });
    var st4 = txt(g, 500, 186, "Easy 93.4   vs   Hard 71.0", { "font-size": 15, fill: C.orange, "font-weight": 700 });
    var st5 = txt(g, 500, 214, "Most of the score rides on Easy problems.", { "font-size": 13, fill: C.sub });
    return { update: function (t) {
      O(q, 1 - F(t, 0.05, 0.15)); O(strike, F(t, 0.1, 0.2)); O(gone, F(t, 0.15, 0.25));
      for (var i = 0; i < gs.length; i++) O(gs[i], F(t, 0.25 + (i % 8) * 0.02, 0.4 + (i % 8) * 0.02));
      O(st, F(t, 0.55, 0.65)); O(st2, F(t, 0.6, 0.7));
      O(st3, F(t, 0.68, 0.76)); O(st4, F(t, 0.74, 0.82)); O(st5, F(t, 0.8, 0.9));
    } };
  });

  /* ---------- scene 3: delete word order ---------- */
  step("Diagnostic 2: a model that cannot see word order still scores like SOTA.",
    "LSTM encoder replaced by a feed-forward net: every hidden state depends on one token only.", function (g) {
    var words = ["pencils", "8", "every", "boxes", "3", "with", "each", "has", "packs"];
    var x0 = 60, cw = 96, y0 = 110;
    for (var i = 0; i < words.length; i++)
      txt(g, x0 + i * cw + 8, y0 + 16, words[i], { "font-size": 13, fill: C.ink });
    txt(g, x0, y0 - 14, "SHUFFLED - the model sees no order:", { "font-size": 12, fill: C.dim, "font-weight": 700 });
    var ff = box(g, 60, 160, 840, 56, C.line);
    txt(g, 80, 194, "FFN:  h_i = f(embedding of word i)   - no cross-token mixing, no syntax",
      { "font-size": 14, fill: C.sub });
    var mean = box(g, 60, 240, 840, 44, C.line);
    txt(g, 80, 268, "decoder initial state = mean(h_1 ... h_n)   ->   a bag-of-words solver",
      { "font-size": 14, fill: C.sub });
    var res = txt(g, 60, 330, "MAWPS:  77.9 with RoBERTa embeddings   (vs 88.7 for the full model)",
      { "font-size": 16, fill: C.teal, "font-weight": 700 });
    var res2 = txt(g, 60, 360, "A model with zero word order beats the question-removed full models.",
      { "font-size": 14, fill: C.ink });
    var att = box(g, 60, 390, 840, 86, C.orange);
    txt(g, 80, 416, "Why it works - attention reveals the shortcut: weight 1.00 on the word \"every\"", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
    txt(g, 80, 442, "\"3 boxes with 8 pencils every...\"  -> multiply. Change the story so \"every\" no", { "font-size": 12.5, fill: C.sub });
    txt(g, 80, 462, "longer means multiply, and it still multiplies. Division and subtraction: same reflex.",
      { "font-size": 12.5, fill: C.sub });
    return { update: function (t) {
      O(ff, F(t, 0.05, 0.16)); O(mean, F(t, 0.15, 0.26));
      O(res, F(t, 0.32, 0.44)); O(res2, F(t, 0.4, 0.52));
      O(att, F(t, 0.58, 0.72));
    } };
  });

  /* ---------- scene 4: build SVAMP ---------- */
  step("The fix: 100 sampled seeds, hand-written minimal variations, 1,000 new problems.",
    "Seeds from ASDiv-A: 28 addition, 33 subtraction, 19 multiplication, 20 division - K-Means de-duplicated.", function (g) {
    var p1 = box(g, 40, 96, 260, 70, C.line);
    txt(g, 58, 122, "100 SEEDS", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
    txt(g, 58, 146, "ASDiv-A, single operator,", { "font-size": 12, fill: C.sub });
    txt(g, 58, 162, "<= 40 words, K-Means picks", { "font-size": 12, fill: C.sub });
    var p2 = box(g, 340, 96, 280, 70, C.line);
    txt(g, 358, 122, "3 VARIATION FAMILIES", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
    txt(g, 358, 144, "question sensitivity | reasoning", { "font-size": 12, fill: C.sub });
    txt(g, 358, 160, "ability | structural invariance", { "font-size": 12, fill: C.sub });
    var p3 = box(g, 660, 96, 260, 70, C.line);
    txt(g, 678, 122, "1,000 PROBLEMS", { "font-size": 13.5, fill: C.teal, "font-weight": 700 });
    txt(g, 678, 146, "1,098 written, 98 dropped", { "font-size": 12, fill: C.sub });
    txt(g, 678, 162, "(> 2 operators), all proofread", { "font-size": 12, fill: C.sub });
    arrow(g, 305, 130, 335, 130, C.sub);
    arrow(g, 625, 130, 655, 130, C.sub);
    var ex = box(g, 40, 196, 880, 150, C.orange);
    txt(g, 58, 222, "ONE SEED, THREE EDITS", { "font-size": 12.5, fill: C.orange, "font-weight": 700 });
    txt(g, 58, 250, "seed:   Jack has 8 pens. He gave 3 to Mary. How many left?          8 - 3 = 5",
      { "font-size": 13.5, fill: C.ink });
    txt(g, 58, 278, "edit 1: ...How many do Jack and Mary have together?                8 + 3 = 11   (question changed)",
      { "font-size": 13, fill: C.sub });
    txt(g, 58, 304, "edit 2: Jack had some pens, gave 3 away, now has 5. Start with how many?   5 + 3 = 8   (inverted)",
      { "font-size": 13, fill: C.sub });
    txt(g, 58, 330, "edit 3: same story, reordered phrases + an irrelevant sentence      8 - 3 = 5   (answer unchanged)",
      { "font-size": 13, fill: C.sub });
    var st = txt(g, 60, 396, "Each edit is tiny for a human - each one breaks a learned heuristic.", { "font-size": 15, fill: C.ink, "font-weight": 700 });
    var st2 = txt(g, 60, 426, "SVAMP: 1,000 problems, 26 templates, avg 1.24 operators, lowest CLD of the three datasets.",
      { "font-size": 13, fill: C.sub });
    var st3 = txt(g, 60, 450, "Low lexical diversity, yet by far the hardest - CLD is not a difficulty measure.",
      { "font-size": 13, fill: C.sub });
    return { update: function (t) {
      O(p1, F(t, 0.02, 0.12)); O(p2, F(t, 0.1, 0.2)); O(p3, F(t, 0.18, 0.28));
      O(ex, F(t, 0.3, 0.42));
      O(st, F(t, 0.55, 0.66)); O(st2, F(t, 0.64, 0.75)); O(st3, F(t, 0.72, 0.84));
    } };
  });

  /* ---------- scene 5: the collapse ---------- */
  step("Re-test everything on SVAMP: the benchmarks were measuring the body, not the problem.",
    "All models trained on MAWPS + ASDiv-A; Graph2Tree (R) is the best of the three.", function (g) {
    var base = 420, sc = 2.8;
    var data = [
      ["Graph2Tree (R)\nMAWPS", 88.7, C.gray],
      ["Graph2Tree (R)\nSVAMP", 43.8, C.teal],
      ["question\nremoved", 30.8, C.orange],
      ["bag-of-words\nmodel", 18.3, C.red],
      ["majority\ntemplate", 11.7, C.dim],
    ];
    var gs = [];
    for (var i = 0; i < data.length; i++) {
      var x = 80 + i * 170, h = data[i][1] * sc;
      gs.push(bar(g, x, base, 96, h, data[i][2]));
      gs.push(txt(g, x + 26, base - h - 10, data[i][1].toFixed(1), { "font-size": 15,
        fill: data[i][2] === C.gray ? C.sub : data[i][2], "font-weight": 700 }));
      var lines = data[i][0].split("\n");
      for (var j = 0; j < lines.length; j++)
        gs.push(txt(g, x + 8, base + 22 + j * 16, lines[j], { "font-size": 11.5, fill: C.sub }));
    }
    txt(g, 80, base + 58, "execution accuracy (%)", { "font-size": 12, fill: C.dim });
    var st = txt(g, 560, 120, "88.7  ->  43.8", { "font-size": 22, fill: C.teal, "font-weight": 700 });
    var st2 = txt(g, 560, 152, "best model on SVAMP", { "font-size": 13.5, fill: C.sub });
    var st3 = txt(g, 560, 200, "The order-blind model lands at 18.3 - barely above the 11.7",
      { "font-size": 13.5, fill: C.ink });
    var st4 = txt(g, 560, 222, "majority-template baseline: SVAMP defeats both heuristics.",
      { "font-size": 13.5, fill: C.ink });
    var st5 = txt(g, 560, 270, "Transformer appendix: 38.9. Training ON SVAMP: caps ~65.",
      { "font-size": 13.5, fill: C.orange });
    return { update: function (t) {
      for (var i = 0; i < gs.length; i++) O(gs[i], F(t, 0.05 + Math.floor(i / 2) * 0.08, 0.18 + Math.floor(i / 2) * 0.08));
      O(st, F(t, 0.55, 0.66)); O(st2, F(t, 0.6, 0.7));
      O(st3, F(t, 0.68, 0.78)); O(st4, F(t, 0.72, 0.82)); O(st5, F(t, 0.8, 0.9));
    } };
  });

  /* ---------- scene 6: ablation + headline ---------- */
  step("Which variations carry the difficulty? Remove each family from training and re-measure.",
    "Delta = accuracy(Full - category) - accuracy(Full), on SVAMP. Positive means the family taught a harmful shortcut.", function (g) {
    var cats = [["Question sensitivity", 13.7, C.teal], ["Add irrelevant info", 6.9, C.teal],
      ["Structural invariance", 4.5, C.teal], ["Reasoning ability", -3.3, C.red],
      ["Invert operation", -10.2, C.red]];
    var zero = 310, sc = 14;
    var ax = S("line", { x1: 150, y1: zero, x2: 560, y2: zero, stroke: C.line, "stroke-width": 2 }, g);
    var gs = [ax];
    for (var i = 0; i < cats.length; i++) {
      var y = 116 + i * 56, v = cats[i][1], w = Math.abs(v) * sc;
      var x = v >= 0 ? zero : zero - w;
      gs.push(S("rect", { x: x, y: y - 15, width: w, height: 26, rx: 4, fill: cats[i][2] }, g));
      gs.push(txt(g, 60, y + 3, cats[i][0], { "font-size": 13, fill: C.ink }));
      gs.push(txt(g, v >= 0 ? zero + w + 10 : zero + 10, y + 4, (v > 0 ? "+" : "") + v.toFixed(1),
        { "font-size": 14, fill: cats[i][2], "font-weight": 700 }));
    }
    txt(g, 60, 420, "Removing question-sensitivity examples HELPS +13.7: they retrain the body-only shortcut.",
      { "font-size": 13.5, fill: C.sub });
    txt(g, 60, 446, "Inverting operations HURTS -10.2: those examples look like ordinary training data.",
      { "font-size": 13.5, fill: C.sub });
    var st = box(g, 600, 120, 320, 200, C.teal);
    var st1 = txt(g, 622, 156, "THE HEADLINE", { "font-size": 13, fill: C.teal, "font-weight": 700 });
    var st2 = txt(g, 622, 188, "88.7  ->  43.8", { "font-size": 24, fill: C.ink, "font-weight": 700 });
    var st3 = txt(g, 622, 220, "Same models. Same task family.", { "font-size": 13, fill: C.sub });
    var st4 = txt(g, 622, 242, "The benchmark was hollow -", { "font-size": 13, fill: C.sub });
    var st5 = txt(g, 622, 262, "audit before you believe a score.", { "font-size": 13.5, fill: C.ink, "font-weight": 700 });
    return { update: function (t) {
      for (var i = 0; i < gs.length; i++) O(gs[i], F(t, 0.04 + i * 0.03, 0.16 + i * 0.03));
      O(st, F(t, 0.6, 0.72)); O(st1, F(t, 0.64, 0.74)); O(st2, F(t, 0.7, 0.8));
      O(st3, F(t, 0.76, 0.84)); O(st4, F(t, 0.8, 0.88)); O(st5, F(t, 0.84, 0.92));
    } };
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
    TX(svg, 40, 54, "SVAMP: ARE NLP MODELS ABLE TO SOLVE MATH WORD PROBLEMS?", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Patel et al. (NAACL 2021): delete the question, delete word order - best model falls 88.7 to 43.8", { "font-size": 16, fill: C.sub });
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