/* PARAREL animation - TACL 2021 - generated; numbers from .cache/texts/consistency-tacl2021.txt */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0" };
  function S(tag, attrs, parent) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function TX(parent, x, y, str, attrs) {
    var t = S("text", { x: x, y: y }, parent);
    t.textContent = str;
    var a = { fill: C.sub, "font-size": 16 };
    for (var k in (attrs || {})) a[k] = attrs[k];
    for (var k2 in a) t.setAttribute(k2, a[k2]);
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var lines = String(label).split("\n");
    var lh = (fs || 12.5) + 4;
    var y0 = y + h / 2 + 5 - (lines.length - 1) * lh / 2;
    var ts = [];
    for (var i = 0; i < lines.length; i++) {
      ts.push(TX(g, x + w / 2, y0 + i * lh, lines[i], { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 }));
    }
    return [r, ts];
  }
  function arrow(g, x1, y1, x2, y2, col) {
    var c = col || C.dim;
    var p = S("path", { d: "M" + x1 + " " + y1 + " L" + x2 + " " + y2, stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    var a = Math.atan2(y2 - y1, x2 - x1);
    var q = S("path", { d: "M" + (x2 - 8 * Math.cos(a - 0.45)) + " " + (y2 - 8 * Math.sin(a - 0.45)) + " L" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a + 0.45)) + " " + (y2 - 8 * Math.sin(a + 0.45)), stroke: c, "stroke-width": 1.5, fill: "none", opacity: 0 }, g);
    return [p, q];
  }
  function show(nodes, v) {
    if (!Array.isArray(nodes)) nodes = [nodes];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (Array.isArray(n)) show(n, v); else n.setAttribute("opacity", v);
    }
  }
  /* one bar in a bar chart; grows from baseline */
  function bar(g, x, baseY, w, col, val, maxV, maxH, txt) {
    var r = S("rect", { x: x, y: baseY, width: w, height: 0, fill: col, rx: 2, opacity: 0 }, g);
    var vt = TX(g, x + w / 2, baseY - 6, txt != null ? txt : String(val), { "font-size": 12, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    var h = val / maxV * maxH;
    function set(e) {
      var hh = h * ease(e);
      r.setAttribute("height", hh);
      r.setAttribute("y", baseY - hh);
      vt.setAttribute("y", baseY - hh - 6);
    }
    return { rect: r, val: vt, set: set };
  }
/* PARAREL scenes - TACL 2021 - all numbers from .cache/texts/consistency-tacl2021.txt */

/* Scene 1: the motivating example (Figure 1) */
step(
  "Same fact, two phrasings - BERT flips its answer on Homeland but agrees on Seinfeld.",
  "Figure 1, Section 1",
  function (g) {
    function col(x0, name, ncol, patTop, patBot, predTop, predBot, verdict, vcol) {
      var cx = x0 + 190;
      var out = [];
      out.push(TX(g, cx, 128, name, { "font-size": 15, "font-weight": 800, fill: ncol, "text-anchor": "middle", opacity: 0 }));
      out.push(box(g, x0, 145, 380, 34, patTop, C.blue, 12));
      out.push(box(g, cx - 65, 205, 130, 38, predTop, C.sub, 13));
      out.push(box(g, cx - 65, 285, 130, 38, predBot, C.sub, 13));
      out.push(box(g, x0, 345, 380, 34, patBot, C.blue, 12));
      out.push(arrow(g, cx, 179, cx, 203, C.dim));
      out.push(arrow(g, cx, 278, cx, 250, vcol));
      out.push(arrow(g, cx, 250, cx, 278, vcol));
      out.push(arrow(g, cx, 325, cx, 343, C.dim));
      out.push(TX(g, cx - 16, 268, verdict, { "font-size": 12.5, "font-weight": 700, fill: vcol, "text-anchor": "end", opacity: 0 }));
      return out;
    }
    var L = col(60, "Homeland", C.red, "Homeland originally aired on [MASK]", "Homeland premiered on [MASK]", "Showtime", "ABC", "Inconsistent", C.red);
    var R = col(520, "Seinfeld", C.teal, "Seinfeld originally aired on [MASK]", "Seinfeld premiered on [MASK]", "NBC", "NBC", "Consistent", C.teal);
    var note = TX(g, 480, 428, "One disagreeing pair fails the query - and only accuracy says which answer was right.", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show(L.slice(0, 2), e > 0.05 ? 1 : 0);
        show(R.slice(0, 2), e > 0.1 ? 1 : 0);
        show([L[2], L[3], R[2], R[3]], e > 0.3 ? 1 : 0);
        show(L.slice(4, 6).concat(R.slice(4, 6)), e > 0.45 ? 1 : 0);
        show([L[7], L[6], R[6]], e > 0.6 ? 1 : 0);
        show([L[8], R[7], R[8], L[9], R[9]], e > 0.7 ? 1 : 0);
        show(note, e > 0.85 ? 1 : 0);
      }
    };
  }
);

/* Scene 2: building the PARAREL suite */
step(
  "PARAREL couples KB triplets with quasi-paraphrase cloze patterns for 38 relations.",
  "Section 3, Table 1",
  function (g) {
    var head = TX(g, 480, 118, "Data pairs (D)  x  paraphrase patterns (P), hand-checked by two annotators", { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    function stat(x, y, num, desc, col) {
      var r = S("rect", { x: x, y: y, width: 270, height: 100, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var t1 = TX(g, x + 135, y + 44, num, { "font-size": 21, "font-weight": 800, fill: col, "text-anchor": "middle", opacity: 0 });
      var t2 = TX(g, x + 135, y + 72, desc, { "font-size": 10.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return [r, t1, t2];
    }
    var c1 = stat(55, 145, "38", "relations from T-REx, aligned to Wikipedia", C.teal);
    var c2 = stat(345, 145, "328", "quasi-paraphrase cloze patterns", C.blue);
    var c3 = stat(635, 145, "8.63", "mean patterns per relation (2 to 20)", C.orange);
    var c4 = stat(55, 265, "156 + 61", "candidate + control patterns", C.blue);
    var c5 = stat(345, 265, "95.5% / 98.3%", "agreement: candidate / control set", C.teal);
    var c6 = stat(635, 265, "4.74 / 6.03", "syntactic / lexical pattern variation", C.orange);
    var note = TX(g, 480, 410, "Patterns never mention the answer's type, so agreement tests knowledge, not surface form.", { "font-size": 12, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show(head, e > 0.05 ? 1 : 0);
        show([c1, c2, c3], e > 0.15 ? 1 : 0);
        show([c4, c5, c6], e > 0.45 ? 1 : 0);
        show(note, e > 0.75 ? 1 : 0);
      }
    };
  }
);

/* Scene 3: scoring consistency over pattern pairs */
step(
  "Fill each pattern with the subject, then check every pair of predictions agrees.",
  "Section 4",
  function (g) {
    var b1 = box(g, 35, 175, 190, 84, "1 - Data pairs\nD_i: (subject, object)", C.blue, 12);
    var b2 = box(g, 275, 175, 190, 84, "2 - Patterns\nP_i: cloze paraphrases", C.blue, 12);
    var b3 = box(g, 515, 175, 190, 84, "3 - Fill in\nsubject + [MASK]", C.teal, 12);
    var b4 = box(g, 755, 175, 190, 84, "4 - Score pairs\nn(n-1)/2 predictions", C.teal, 12);
    var a1 = arrow(g, 225, 217, 273, 217, C.dim);
    var a2 = arrow(g, 465, 217, 513, 217, C.dim);
    var a3 = arrow(g, 705, 217, 753, 217, C.dim);
    var f = TX(g, 480, 320, "Consistency = agreeing pairs / total pairs, averaged over relations", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var n1 = TX(g, 480, 358, "majority baseline: copy the most common object per query - 100.0 by construction", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var n2 = TX(g, 480, 384, "accuracy separately says whether the agreed answer is correct", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show([b1, a1], e > 0.05 ? 1 : 0);
        show([b2, a2], e > 0.2 ? 1 : 0);
        show([b3, a3], e > 0.35 ? 1 : 0);
        show(b4, e > 0.5 ? 1 : 0);
        show(f, e > 0.65 ? 1 : 0);
        show(n1, e > 0.8 ? 1 : 0);
        show(n2, e > 0.9 ? 1 : 0);
      }
    };
  }
);

/* Scene 4: Table 3 - consistency across models */
step(
  "Every model agrees with itself on far less than half of its paraphrase pairs.",
  "Table 3: consistency = fraction of agreeing pattern pairs (%)",
  function (g) {
    var head = TX(g, 480, 124, "Consistency by model - majority 'wins' only by predicting one answer always", { "font-size": 13.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var names = ["Majority", "B-base", "B-large", "B-wwm", "R-base", "R-large", "A-base", "A-xxl"];
    var vals = [100.0, 58.5, 61.1, 60.9, 52.1, 56.3, 49.8, 52.1];
    var cols = [C.dim, C.blue, C.blue, C.blue, C.teal, C.teal, C.orange, C.orange];
    var bars = [], labs = [], th = [];
    for (var i = 0; i < 8; i++) {
      var x = 105 + i * 100, w = 56;
      var b = bar(g, x, 400, w, cols[i], vals[i], 100, 225, vals[i].toFixed(1));
      bars.push(b);
      th.push(0.04 + i * 0.085);
      labs.push(TX(g, x + w / 2, 420, names[i], { "font-size": 9.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    var legend = TX(g, 480, 452, "B = BERT   R = RoBERTa   A = ALBERT   (majority is 100.0 by construction)", { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show(head, e > 0.02 ? 1 : 0);
        for (var i = 0; i < 8; i++) {
          var t = th[i];
          show(bars[i].rect, e > t ? 1 : 0);
          bars[i].set(clamp((e - t) / 0.3, 0, 1));
          show(bars[i].val, e > t + 0.2 ? 1 : 0);
          show(labs[i], e > t + 0.2 ? 1 : 0);
        }
        show(legend, e > 0.8 ? 1 : 0);
      }
    };
  }
);

/* Scene 5: Table 4 - more training data does not buy consistency */
step(
  "Scaling RoBERTa from 1M to 1B tokens lifts accuracy - consistency stays flat.",
  "Table 4: RoBERTa trained on increasing amounts of data (%)",
  function (g) {
    var head = TX(g, 480, 124, "Accuracy vs consistency as training data grows", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var labels = ["1M", "10M", "100M", "1B"];
    var acc = [11.2, 17.3, 22.1, 38.0];
    var cons = [37.1, 29.8, 31.5, 50.6];
    var centers = [210, 390, 570, 750];
    var bars = [], labs = [], th = [];
    for (var i = 0; i < 4; i++) {
      var cx = centers[i];
      var b1 = bar(g, cx - 38, 400, 34, C.blue, acc[i], 55, 225, acc[i].toFixed(1));
      var b2 = bar(g, cx + 4, 400, 34, C.teal, cons[i], 55, 225, cons[i].toFixed(1));
      bars.push([b1, b2]);
      th.push(0.05 + i * 0.14);
      labs.push(TX(g, cx, 420, labels[i], { "font-size": 11, "font-weight": 600, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    var lg1 = TX(g, 340, 452, "\u25A0 accuracy", { "font-size": 11.5, fill: C.blue, "text-anchor": "middle", opacity: 0 });
    var lg2 = TX(g, 560, 452, "\u25A0 consistency", { "font-size": 11.5, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var note = TX(g, 480, 478, "10M-token RoBERTa is less consistent than the 1M one - data alone does not fix it", { "font-size": 11, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show(head, e > 0.02 ? 1 : 0);
        for (var i = 0; i < 4; i++) {
          var t = th[i];
          show(bars[i][0].rect, e > t ? 1 : 0);
          bars[i][0].set(clamp((e - t) / 0.3, 0, 1));
          show(bars[i][0].val, e > t + 0.2 ? 1 : 0);
          show(labs[i], e > t + 0.2 ? 1 : 0);
          show(bars[i][1].rect, e > t + 0.07 ? 1 : 0);
          bars[i][1].set(clamp((e - t - 0.07) / 0.3, 0, 1));
          show(bars[i][1].val, e > t + 0.27 ? 1 : 0);
        }
        show([lg1, lg2], e > 0.65 ? 1 : 0);
        show(note, e > 0.85 ? 1 : 0);
      }
    };
  }
);

/* Scene 6: the consistency training loss */
step(
  "Train with a loss that punishes disagreement between paraphrase patterns.",
  "Section 5: consistency loss + standard masked-LM objective",
  function (g) {
    var head = TX(g, 480, 124, "Consistency as an auxiliary training loss", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    function eq(y, w, str) {
      var r = S("rect", { x: 480 - w / 2, y: y, width: w, height: 52, rx: 10, fill: "#131a22", stroke: C.line, "stroke-width": 1, opacity: 0 });
      g.appendChild(r);
      var tx = TX(g, 480, y + 32, str, { "font-size": 14.5, "font-weight": 600, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      return [r, tx];
    }
    var e1 = eq(150, 560, "Q_n = softmax( f_\u03B8(pattern_n) )");
    var e2 = eq(224, 720, "L_c = \u03A3 over pattern pairs  [ D_KL(Q, Q\u2032) + D_KL(Q\u2032, Q) ]");
    var e3 = eq(298, 560, "L = \u03BB \u00B7 L_c + L_MLM,   \u03BB \u2208 {0.1, 0.5, 1}");
    var a1 = arrow(g, 480, 202, 480, 222, C.dim);
    var a2 = arrow(g, 480, 276, 480, 296, C.dim);
    var n1 = TX(g, 480, 388, "Each pattern pair contributes a two-sided KL over its predicted answer distributions.", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var n2 = TX(g, 480, 412, "The masked-LM term L_MLM is kept, so the model still learns ordinary language structure.", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
    var n3 = TX(g, 480, 448, "Fine-tuned on only 3 relations \u2192 tested on 25 unseen relations", { "font-size": 12.5, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show(head, e > 0.02 ? 1 : 0);
        show(e1, e > 0.1 ? 1 : 0);
        show([a1, e2], e > 0.3 ? 1 : 0);
        show([a2, e3], e > 0.5 ? 1 : 0);
        show(n1, e > 0.7 ? 1 : 0);
        show(n2, e > 0.8 ? 1 : 0);
        show(n3, e > 0.9 ? 1 : 0);
      }
    };
  }
);

/* Scene 7: headline - Table 7 */
step(
  "After consistency fine-tuning, BERT gains on BOTH accuracy and consistency.",
  "Table 7: before vs after, averaged over 25 unseen relations (%)",
  function (g) {
    var head = TX(g, 480, 124, "Consistency fine-tuning improves knowledge AND agreement", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
    var names = ["Accuracy", "Consistency", "Consistent-Acc"];
    var before = [45.6, 58.2, 27.3];
    var after = [47.4, 64.0, 33.2];
    var centers = [200, 480, 760];
    var bars = [], labs = [], th = [];
    for (var i = 0; i < 3; i++) {
      var cx = centers[i];
      var b1 = bar(g, cx - 52, 400, 48, C.blue, before[i], 70, 225, before[i].toFixed(1));
      var b2 = bar(g, cx + 4, 400, 48, C.teal, after[i], 70, 225, after[i].toFixed(1));
      bars.push([b1, b2]);
      th.push(0.06 + i * 0.18);
      labs.push(TX(g, cx, 420, names[i], { "font-size": 11.5, "font-weight": 600, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
    }
    var lg1 = TX(g, 350, 452, "\u25A0 BERT-base", { "font-size": 11.5, fill: C.blue, "text-anchor": "middle", opacity: 0 });
    var lg2 = TX(g, 560, 452, "\u25A0 BERT-ft", { "font-size": 11.5, fill: C.teal, "text-anchor": "middle", opacity: 0 });
    var note = TX(g, 480, 478, "Consistency 58.2 \u2192 64.0, and accuracy rises too: 45.6 \u2192 47.4", { "font-size": 11.5, "font-weight": 600, fill: C.dim, "text-anchor": "middle", opacity: 0 });
    return {
      update: function (e) {
        show(head, e > 0.02 ? 1 : 0);
        for (var i = 0; i < 3; i++) {
          var t = th[i];
          show(bars[i][0].rect, e > t ? 1 : 0);
          bars[i][0].set(clamp((e - t) / 0.3, 0, 1));
          show(bars[i][0].val, e > t + 0.2 ? 1 : 0);
          show(labs[i], e > t + 0.2 ? 1 : 0);
          show(bars[i][1].rect, e > t + 0.09 ? 1 : 0);
          bars[i][1].set(clamp((e - t - 0.09) / 0.3, 0, 1));
          show(bars[i][1].val, e > t + 0.29 ? 1 : 0);
        }
        show([lg1, lg2], e > 0.7 ? 1 : 0);
        show(note, e > 0.85 ? 1 : 0);
      }
    };
  }
);
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "PARAREL: Measuring PLM Consistency", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "328 paraphrase patterns expose factual flips · TACL 2021 · Elazar et al.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var grp = S("g", { display: "none" }, svg);
      return { def: st, grp: grp, api: st.build(grp) };
    });

    var ctl = document.createElement("style");
    ctl.textContent = ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 4px;font:14px/1.4 system-ui,sans-serif;color:#9aa8b6;}" +
      ".pwa-ctl button{background:#1a222c;color:#eef3f8;border:1px solid #27313d;border-radius:8px;padding:6px 14px;cursor:pointer;font:inherit;}" +
      ".pwa-ctl button:hover{border-color:#2dd4a7;}" +
      ".pwa-ctl .pwa-cap{flex:1;text-align:center;color:#eef3f8;}" +
      ".pwa-ctl .pwa-ind{font-variant-numeric:tabular-nums;color:#66737f;}";
    document.head.appendChild(ctl);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    var bPrev = document.createElement("button"); bPrev.textContent = "\u25c0 Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next \u25b6";
    var capTx = document.createElement("span"); capTx.className = "pwa-cap";
    var indTx = document.createElement("span"); indTx.className = "pwa-ind";
    bar.appendChild(bPrev); bar.appendChild(bPlay); bar.appendChild(bNext);
    bar.appendChild(capTx); bar.appendChild(indTx);
    root.appendChild(bar);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    try {
      var q = new URLSearchParams(window.location.search).get("step");
      if (q) { idx = clamp(parseInt(q, 10) - 1 || 0, 0, scenes.length - 1); t = 1; playing = false; }
    } catch (e) { /* ignore */ }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { playing = false; t = 1; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].grp.setAttribute("display", i === idx ? "inline" : "none");
      footerTx.textContent = scenes[idx].def.footer;
      capTx.textContent = scenes[idx].def.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
      scenes[idx].api.update(t);
    }
    function tick(ts) {
      if (last == null) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
        scenes[idx].api.update(clamp(t, 0, 1));
      }
      raf = requestAnimationFrame(tick);
    }
    bPrev.addEventListener("click", function () { idx = (idx + scenes.length - 1) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 0; playing = true; render(); });
    bPlay.addEventListener("click", function () { playing = !playing; last = null; render(); });
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (ctl.parentNode) ctl.parentNode.removeChild(ctl);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    render();
    raf = requestAnimationFrame(tick);
  }

  window.PaperAnim = { mount: mount };
})();