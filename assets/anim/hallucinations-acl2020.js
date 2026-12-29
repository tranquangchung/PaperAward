/* On Faithfulness and Factuality in Abstractive Summarization (ACL 2020, Maynez et al.).
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/hallucinations-acl2020.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#c084fc", pink: "#f472b6"
  };

  function arrow(g, x1, y1, x2, y2, color, w) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": w || 2 }, g);
    var ang = Math.atan2(y2 - y1, x2 - x1), ah = 9;
    S("path", {
      d: "M" + x2 + " " + y2 +
         "L" + (x2 - ah * Math.cos(ang - 0.42)) + " " + (y2 - ah * Math.sin(ang - 0.42)) +
         "L" + (x2 - ah * Math.cos(ang + 0.42)) + " " + (y2 - ah * Math.sin(ang + 0.42)) + "Z",
      fill: color || C.dim, stroke: "none"
    }, g);
    return ln;
  }
  function box(g, x, y, w, h, stroke, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: fill || "#151c25", stroke: stroke || C.line, "stroke-width": 1.5 }, g);
  }
  /* draw colored text segments in a row; returns end x */
  function seg(parent, x, y, parts, size) {
    var cx = x, i, el, w, txt;
    for (i = 0; i < parts.length; i++) {
      txt = parts[i][0];
      if (txt.charAt(0) === " ") txt = "\u00a0" + txt.slice(1);
      if (txt.charAt(txt.length - 1) === " ") txt = txt.slice(0, -1) + "\u00a0";
      el = TX(parent, cx, y, txt, { "font-size": size || 15, fill: parts[i][1] });
      w = 0;
      try { w = el.getComputedTextLength(); } catch (e) { w = 0; }
      cx += (w || txt.length * (size || 15) * 0.5);
    }
    return cx;
  }

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — a real hallucination, red vs blue ============ */
  step("A real XSum example: the article says Zac Goldsmith won the Tory primary — models add names and facts the article never contains.",
    "red = hallucinated span (not supported by the document) · blue = faithful — Figure 1, Maynez et al. 2020",
    function (g) {
      S("rect", { x: 620, y: 98, width: 13, height: 13, rx: 3, fill: C.red }, g);
      TX(g, 639, 109, "hallucinated", { "font-size": 13, fill: C.sub });
      S("rect", { x: 762, y: 98, width: 13, height: 13, rx: 3, fill: C.blue }, g);
      TX(g, 781, 109, "faithful", { "font-size": 13, fill: C.sub });

      /* document card */
      var doc = box(g, 40, 126, 350, 244, C.line);
      TX(g, 56, 154, "BBC article (XSum source)", { "font-size": 14, "font-weight": 700, fill: C.ink });
      var lines = [
        "The Richmond Park and North Kingston MP said",
        "he was \u201chonoured\u201d after winning 70% of the",
        "9,227 votes cast using an online primary system.",
        "",
        "Mr Goldsmith\u2019s main rival is likely to be",
        "Labour\u2019s Sadiq Khan.",
        "",
        "(hundreds of words omitted here)"
      ];
      for (var i = 0; i < lines.length; i++) {
        TX(g, 56, 180 + i * 23, lines[i], { "font-size": 13, fill: i === 7 ? C.dim : C.sub });
      }

      /* summary cards: gold / BertS2S / PtGen */
      function sumCard(y, name, nameC, rougeTxt, rows) {
        var card = box(g, 420, y, 500, 88, C.line);
        TX(g, 436, y + 22, name, { "font-size": 14, "font-weight": 700, fill: nameC });
        seg(g, 436, y + 46, rows[0], 15);
        seg(g, 436, y + 66, rows[1], 15);
        TX(g, 436, y + 84, rougeTxt, { "font-size": 12, fill: C.dim });
        return card;
      }
      var cGold = sumCard(118, "Gold (human reference)", C.orange,
        "reference — note \u201c2016\u201d is extrinsic: not in the article",
        [[["Zac Goldsmith will contest the ", C.blue], ["2016", C.red], [" London mayoral", C.blue]],
         [["election for the Conservatives, it has been", C.blue], [" announced.", C.blue]]]);
      var cBert = sumCard(216, "BertS2S (pretrained)", C.teal,
        "rouge [66.7, 40.0, 51.9] — best of all five systems",
        [[["Zac Goldsmith has been chosen to contest the", C.blue]],
         [["London mayoral election.", C.blue]]]);
      var cPt = sumCard(314, "PtGen (RNN + copy)", C.pink,
        "rouge [45.7, 6.1, 28.6] — fluent, yet full of inventions",
        [[["UKIP leader ", C.red], ["Nigel ", C.red], ["Goldsmith has been elected as the", C.blue]],
         [["new mayor of London ", C.blue], ["to elect a new Conservative MP.", C.red]]]);

      var arrows = [
        arrow(g, 392, 210, 418, 162, C.dim),
        arrow(g, 392, 248, 418, 260, C.dim),
        arrow(g, 392, 286, 418, 358, C.dim)
      ];

      var counters = makeCounters(g, [
        { x: 240, c: C.teal, label: "BertS2S rouge-1 F1" },
        { x: 480, c: C.blue, label: "PtGen rouge-1 F1" },
        { x: 720, c: C.red, label: "of XSum summaries hallucinate" }
      ]);
      counters.set(["0", "0", "0%"]);

      return {
        update: function (t) {
          var v = ease(clamp((t - 0.45) * 2, 0, 1));
          doc.setAttribute("opacity", clamp(t * 3, 0, 1));
          cGold.setAttribute("opacity", clamp(t * 3 - 0.4, 0, 1));
          cBert.setAttribute("opacity", clamp(t * 3 - 0.8, 0, 1));
          cPt.setAttribute("opacity", clamp(t * 3 - 1.2, 0, 1));
          for (var i = 0; i < arrows.length; i++) arrows[i].setAttribute("opacity", clamp(t * 3 - 1, 0, 1));
          counters.set([(66.7 * v).toFixed(1), (45.7 * v).toFixed(1), v >= 1 ? ">70%" : Math.round(70 * v) + "%"]);
        }
      };
    });

  /* ============ scene 2 — intrinsic vs extrinsic vs factual ============ */
  step("Two failure modes and one twist: intrinsic hallucinations distort the document, extrinsic ones ignore it — and over 90% of extrinsic ones are just wrong.",
    "intrinsic = misrepresents the source · extrinsic = ignores the source · factual = unsupported by the source, yet true",
    function (g) {
      var cards = [
        { x: 40, c: C.purple, t: "Intrinsic", s: "distorts the document", ex: "Example — TConvS2S:", l1: "\u201cFormer London mayoral candidate\u201d", l2: "The article never says Zac was a", l3: "former mayoral candidate." },
        { x: 340, c: C.red, t: "Extrinsic", s: "ignores the document", ex: "Example — PtGen:", l1: "\u201cNigel\u201d", l2: "A first name invented from nothing;", l3: "the article has no Nigel." },
        { x: 640, c: C.teal, t: "Factual hallucination", s: "unsupported — yet true", ex: "Example — Gold & GPT-Tuned:", l1: "\u201c2016\u201d", l2: "Not in the article, but the election", l3: "really was in 2016." }
      ];
      var gs = [];
      for (var i = 0; i < cards.length; i++) {
        var cd = cards[i], cg = S("g", {}, g);
        box(cg, cd.x, 122, 280, 190, cd.c);
        TX(cg, cd.x + 16, 154, cd.t, { "font-size": 17, "font-weight": 800, fill: cd.c });
        TX(cg, cd.x + 16, 176, cd.s, { "font-size": 13, fill: C.sub });
        TX(cg, cd.x + 16, 206, cd.ex, { "font-size": 12, fill: C.dim });
        TX(cg, cd.x + 16, 230, cd.l1, { "font-size": 13, fill: cd.c });
        TX(cg, cd.x + 16, 256, cd.l2, { "font-size": 13, fill: C.sub });
        TX(cg, cd.x + 16, 276, cd.l3, { "font-size": 13, fill: C.sub });
        gs.push(cg);
      }

      TX(g, 40, 356, "extrinsic hallucinations that were erroneous", { "font-size": 14, fill: C.sub });
      box(g, 40, 366, 620, 20, C.line);
      var fill = S("rect", { x: 40, y: 366, width: 0, height: 20, rx: 6, fill: C.red }, g);
      var pctTx = TX(g, 672, 381, "", { "font-size": 14, "font-weight": 700, fill: C.red });

      var counters = makeCounters(g, [{ x: 820, c: C.red, label: "of extrinsic hallucinations" }]);
      counters.set(["0%"]);

      return {
        update: function (t) {
          for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", clamp(t * 2.6 - i * 0.55, 0, 1));
          var v = ease(clamp((t - 0.55) * 2.2, 0, 1));
          fill.setAttribute("width", 620 * 0.92 * v);
          pctTx.textContent = v > 0.02 ? ">90%" : "";
          counters.set([v >= 1 ? ">90%" : Math.round(90 * v) + "%"]);
        }
      };
    });

  /* ============ scene 3 — the annotation pipeline ============ */
  step("The audit itself: 500 XSum articles × 5 systems = 2,500 summary pairs, each judged by 3 annotators at span level; a factuality pass re-checks 1,869 of them.",
    "span-level intrinsic/extrinsic labels · Fleiss κ 0.61–0.80 (hallucination) · κ 0.81–1.0 (factuality)",
    function (g) {
      var boxes = [
        { x: 40, t: "500 articles", s: "BBC news (XSum)", s2: "one-sentence gold summary" },
        { x: 265, t: "× 5 systems", s: "RNN · CNN · 2 Transformers", s2: "+ the human gold summary" },
        { x: 490, t: "2,500 pairs", s: "summary vs its source", s2: "span-level annotation" },
        { x: 715, t: "× 3 annotators", s: "intrinsic / extrinsic", s2: "Fleiss κ 0.61–0.80" }
      ];
      var gs = [], i;
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i], bg = S("g", {}, g);
        box(bg, b.x, 140, 195, 96, i === 2 ? C.teal : C.line);
        TX(bg, b.x + 14, 168, b.t, { "font-size": 16, "font-weight": 700, fill: i === 2 ? C.teal : C.ink });
        TX(bg, b.x + 14, 192, b.s, { "font-size": 12.5, fill: C.sub });
        TX(bg, b.x + 14, 212, b.s2, { "font-size": 12.5, fill: C.dim });
        gs.push(bg);
      }
      var arrows = [
        arrow(g, 237, 188, 261, 188, C.dim),
        arrow(g, 462, 188, 486, 188, C.dim),
        arrow(g, 687, 188, 711, 188, C.dim),
        arrow(g, 560, 238, 490, 292, C.purple)
      ];
      var fg = S("g", {}, g);
      box(fg, 265, 294, 430, 88, C.purple);
      TX(fg, 281, 322, "factuality pass — 1,869 pairs", { "font-size": 16, "font-weight": 700, fill: C.purple });
      TX(fg, 281, 346, "claims verified against Wikipedia & Google", { "font-size": 12.5, fill: C.sub });
      TX(fg, 281, 366, "Fleiss κ 0.81–1.0", { "font-size": 12.5, fill: C.dim });

      var counters = makeCounters(g, [
        { x: 240, c: C.blue, label: "XSum articles audited" },
        { x: 480, c: C.teal, label: "summary pairs labeled" },
        { x: 720, c: C.purple, label: "pairs fact-checked" }
      ]);
      counters.set(["0", "0", "0"]);

      return {
        update: function (t) {
          for (var i = 0; i < gs.length; i++) gs[i].setAttribute("opacity", clamp(t * 3 - i * 0.5, 0, 1));
          for (var j = 0; j < arrows.length; j++) arrows[j].setAttribute("opacity", clamp(t * 3 - 1.2 - j * 0.2, 0, 1));
          fg.setAttribute("opacity", clamp(t * 3 - 2.2, 0, 1));
          var v = ease(clamp((t - 0.3) * 1.8, 0, 1));
          counters.set([fmt(500 * v), fmt(2500 * v), fmt(1869 * v)]);
        }
      };
    });

  /* ============ scene 4 — per-system faithfulness bars (Table 2) ============ */
  step("Human verdicts: even the best system, pretrained BertS2S, leaves 3 summaries in 4 with hallucinations — and the human gold summary is no saint.",
    "Table 2 — % of XSum summaries with hallucinations: Faith. = fully faithful · +Fact. = also factually-correct hallucinations",
    function (g) {
      var data = [
        { n: "PtGen", f: 24.7, x: 27.3 },
        { n: "TConvS2S", f: 21.5, x: 26.9 },
        { n: "TranS2S", f: 20.7, x: 25.3 },
        { n: "BertS2S", f: 26.9, x: 34.7 },
        { n: "Gold", f: 23.1, x: null }
      ];
      var base = 400, px = 6.25, i; /* 0–40% over 250px */
      var ticks = [0, 10, 20, 30, 40];
      for (i = 0; i < ticks.length; i++) {
        S("line", { x1: 70, y1: base - ticks[i] * px, x2: 920, y2: base - ticks[i] * px, stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 60, base - ticks[i] * px + 4, ticks[i] + "%", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      }
      S("rect", { x: 640, y: 100, width: 13, height: 13, rx: 3, fill: C.teal }, g);
      TX(g, 659, 111, "Faith.", { "font-size": 13, fill: C.sub });
      S("rect", { x: 730, y: 100, width: 13, height: 13, rx: 3, fill: C.orange }, g);
      TX(g, 749, 111, "+ Fact.", { "font-size": 13, fill: C.sub });

      var bars = [], vTxs = [], names = [];
      for (i = 0; i < data.length; i++) {
        var d = data[i], x0 = 100 + i * 165, best = d.n === "BertS2S";
        names.push(TX(g, x0 + 51, 422, d.n, { "font-size": 13, fill: best ? C.teal : C.sub, "text-anchor": "middle", "font-weight": best ? 700 : 400 }));
        var bf = S("rect", { x: x0, y: base, width: 48, height: 0, rx: 4, fill: C.teal }, g);
        var bx = null, bvx = null;
        if (d.x !== null) bx = S("rect", { x: x0 + 54, y: base, width: 48, height: 0, rx: 4, fill: C.orange }, g);
        var vtf = TX(g, x0 + 24, base - 8, "", { "font-size": 12, fill: C.teal, "text-anchor": "middle" });
        var vtx = null;
        if (d.x !== null) vtx = TX(g, x0 + 78, base - 8, "", { "font-size": 12, fill: C.orange, "text-anchor": "middle" });
        bars.push([bf, bx]); vTxs.push([vtf, vtx]);
      }

      return {
        update: function (t) {
          for (var i = 0; i < data.length; i++) {
            var st = ease(clamp(t * 2.4 - i * 0.35, 0, 1));
            var hf = data[i].f * px * st;
            bars[i][0].setAttribute("height", hf);
            bars[i][0].setAttribute("y", base - hf);
            vTxs[i][0].setAttribute("y", base - hf - 8);
            vTxs[i][0].textContent = st > 0.02 ? data[i].f.toFixed(1) : "";
            if (bars[i][1]) {
              var hx = data[i].x * px * st;
              bars[i][1].setAttribute("height", hx);
              bars[i][1].setAttribute("y", base - hx);
              vTxs[i][1].setAttribute("y", base - hx - 8);
              vTxs[i][1].textContent = st > 0.02 ? data[i].x.toFixed(1) : "";
            }
          }
        }
      };
    });

  /* ============ scene 5 — which metric sees hallucinations? (Table 4) ============ */
  step("Which automatic metric sees hallucinations? NLI entailment beats ROUGE and QA round-trips by a wide margin in correlation with humans.",
    "Table 4 — Spearman |rs| between automatic metric and human faithfulness judgments, averaged over systems",
    function (g) {
      var rows = [
        { n: "Entailment (NLI)", v: 0.431, c: C.teal },
        { n: "ROUGE-1", v: 0.197, c: C.blue },
        { n: "BERTScore", v: 0.190, c: C.blue },
        { n: "ROUGE-2", v: 0.162, c: C.sub },
        { n: "ROUGE-L", v: 0.162, c: C.sub },
        { n: "QA round-trip", v: 0.044, c: C.red }
      ];
      var x0 = 250, scale = 1120, y0 = 148, dy = 44, i;
      S("line", { x1: x0, y1: 128, x2: x0, y2: y0 + 5 * dy + 14, stroke: C.line, "stroke-width": 1 }, g);
      var bars = [], vTxs = [];
      for (i = 0; i < rows.length; i++) {
        var r = rows[i], y = y0 + i * dy;
        TX(g, x0 - 12, y + 5, r.n, { "font-size": 14, fill: i === 0 ? C.ink : C.sub, "text-anchor": "end", "font-weight": i === 0 ? 700 : 400 });
        var b = S("rect", { x: x0, y: y - 11, width: 0, height: 22, rx: 4, fill: r.c }, g);
        var vt = TX(g, x0 + 10, y + 5, "", { "font-size": 13, fill: r.c });
        bars.push(b); vTxs.push(vt);
      }
      var note = TX(g, 40, 414, "", { "font-size": 14, fill: C.dim });

      return {
        update: function (t) {
          for (var i = 0; i < rows.length; i++) {
            var st = ease(clamp(t * 2.6 - i * 0.3, 0, 1));
            var w = rows[i].v * scale * st;
            bars[i].setAttribute("width", w);
            vTxs[i].setAttribute("x", x0 + w + 10);
            vTxs[i].textContent = st > 0.02 ? rows[i].v.toFixed(3) : "";
          }
          note.textContent = t > 0.6 ? "on factuality: entailment 0.264 vs ROUGE-1 0.125 · QA \u2248 0.03 \u2014 overlap metrics mostly miss hallucinations" : "";
        }
      };
    });

  /* ============ scene 6 — the fix: entailment reranking (Table 5) ============ */
  step("The fix that follows: rerank candidate summaries by NLI entailment — faithfulness jumps at a small ROUGE cost. Best of both worlds.",
    "Table 5 — BertS2S reranked by NLI entailment (\u201centail\u201d) or faithfulness-first (\u201centail \u2192 faith\u201d)",
    function (g) {
      var data = [
        { n: "BertS2S", f: 26.9, x: 34.7 },
        { n: "+ entail rerank", f: 31.5, x: 38.6 },
        { n: "+ entail \u2192 faith", f: 31.7, x: 38.8 }
      ];
      var base = 378, px = 5.2, i; /* 0–45% over 234px */
      var legend = S("g", {}, g);
      S("rect", { x: 40, y: 112, width: 13, height: 13, rx: 3, fill: C.teal }, legend);
      TX(legend, 59, 123, "Faith.", { "font-size": 13, fill: C.sub });
      S("rect", { x: 128, y: 112, width: 13, height: 13, rx: 3, fill: C.orange }, legend);
      TX(legend, 147, 123, "+ Fact.", { "font-size": 13, fill: C.sub });
      var costTx = TX(g, 480, 123, "", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });

      var bars = [], vTxs = [], names = [];
      for (i = 0; i < data.length; i++) {
        var d = data[i], cx = 220 + i * 260, x0 = cx - 58;
        names.push(TX(g, cx, 400, d.n, { "font-size": 13, fill: i === 2 ? C.ink : C.sub, "text-anchor": "middle", "font-weight": i === 2 ? 700 : 400 }));
        var bf = S("rect", { x: x0, y: base, width: 52, height: 0, rx: 4, fill: C.teal }, g);
        var bx = S("rect", { x: x0 + 60, y: base, width: 52, height: 0, rx: 4, fill: C.orange }, g);
        var vtf = TX(g, x0 + 26, base - 8, "", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
        var vtx = TX(g, x0 + 86, base - 8, "", { "font-size": 13, fill: C.orange, "text-anchor": "middle" });
        bars.push([bf, bx]); vTxs.push([vtf, vtx]);
      }
      var d1 = TX(g, 350, 165, "", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var d2 = TX(g, 610, 165, "", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });

      var counters = makeCounters(g, [
        { x: 240, c: C.teal, label: "faithful % (was 26.9)" },
        { x: 480, c: C.orange, label: "+ fact % (was 34.7)" },
        { x: 720, c: C.red, label: "rouge-1 cost" }
      ]);
      counters.set(["0", "0", "0"]);

      return {
        update: function (t) {
          for (var i = 0; i < data.length; i++) {
            var st = ease(clamp(t * 2.4 - i * 0.4, 0, 1));
            var hf = data[i].f * px * st, hx = data[i].x * px * st;
            bars[i][0].setAttribute("height", hf); bars[i][0].setAttribute("y", base - hf);
            bars[i][1].setAttribute("height", hx); bars[i][1].setAttribute("y", base - hx);
            vTxs[i][0].setAttribute("y", base - hf - 8);
            vTxs[i][1].setAttribute("y", base - hx - 8);
            vTxs[i][0].textContent = st > 0.02 ? data[i].f.toFixed(1) : "";
            vTxs[i][1].textContent = st > 0.02 ? data[i].x.toFixed(1) : "";
          }
          var v = ease(clamp((t - 0.55) * 2.2, 0, 1));
          d1.textContent = v > 0.1 ? "Faith. +4.8" : "";
          d2.textContent = v > 0.1 ? "+Fact. +4.1" : "";
          costTx.textContent = v > 0.1 ? "cost: rouge-1 38.4 \u2192 37.3 (\u22121.1) \u2014 less overlap, more truth" : "";
          counters.set([(31.7 * v).toFixed(1), (38.8 * v).toFixed(1), v >= 1 ? "\u22121.1" : "\u2212" + (1.1 * v).toFixed(1)]);
        }
      };
    });
  /* ---------- engine ---------- */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (!el) return null;
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;background:" + C.bg + ";border-radius:14px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,.35)";
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", preserveAspectRatio: "xMidYMid meet" }, null);
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);

    var titleTx = TX(svg, 40, 54, "Hallucinations in Abstractive Summarization", { "font-size": 33, "font-weight": 800, fill: C.ink });
    var subTx = TX(svg, 40, 84, "Maynez, Narayan, Bohnet & McDonald \u00b7 ACL 2020 \u2014 2,500 human-annotated summary pairs on XSum", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

    var scenes = [], i;
    for (i = 0; i < STEPS.length; i++) {
      var g = S("g", { display: "none" }, svg);
      scenes.push(g);
    }

    /* control bar */
    var bar = document.createElement("div");
    bar.style.cssText = "display:flex;gap:10px;align-items:center;padding:10px 14px;background:#0a0e13;border-top:1px solid " + C.line;
    function btn(txt) {
      var b = document.createElement("button");
      b.textContent = txt;
      b.style.cssText = "min-height:44px;padding:8px 18px;border-radius:8px;border:1px solid " + C.line + ";background:#151c25;color:" + C.ink + ";font-size:15px;cursor:pointer";
      bar.appendChild(b);
      return b;
    }
    var prevB = btn("Prev"), playB = btn("Pause"), nextB = btn("Next");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    bar.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.style.cssText = "margin-left:auto;color:" + C.dim + ";font-size:14px;white-space:nowrap";
    bar.appendChild(indTx);
    root.appendChild(bar);
    el.appendChild(root);

    var idx = 0, t = 1, playing = false, last = 0, raf = 0, cur = null;
    var qs = new URLSearchParams(location.search);
    var stepN = parseInt(qs.get("step") || "0", 10);
    if (stepN >= 1 && stepN <= STEPS.length) { idx = stepN - 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      t = 1; playing = false;
    } else if (!stepN) playing = true;

    function show(i) {
      for (var j = 0; j < scenes.length; j++) scenes[j].setAttribute("display", j === i ? "inline" : "none");
      if (cur && cur.destroy) cur.destroy();
      var g = scenes[i];
      while (g.firstChild) g.removeChild(g.firstChild);
      var built = STEPS[i].build(g);
      cur = built;
      footTx.textContent = STEPS[i].footer;
      capTx.textContent = STEPS[i].caption;
      indTx.textContent = "step " + (i + 1) + " / " + STEPS.length;
      built.update(t);
    }

    function frame(ts) {
      raf = requestAnimationFrame(frame);
      if (!playing) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (dt > 200) dt = 16;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % STEPS.length; show(idx); }
      cur.update(Math.min(t, 1));
    }

    prevB.onclick = function () { playing = false; playB.textContent = "Play"; idx = (idx + STEPS.length - 1) % STEPS.length; t = 0; show(idx); };
    nextB.onclick = function () { playing = false; playB.textContent = "Play"; idx = (idx + 1) % STEPS.length; t = 0; show(idx); };
    playB.onclick = function () {
      playing = !playing;
      playB.textContent = playing ? "Pause" : "Play";
      if (playing && t >= 1) { t = 0; idx = (idx + 1) % STEPS.length; show(idx); }
    };

    show(idx);
    last = 0;
    raf = requestAnimationFrame(frame);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      root.remove();
    };
    return root;
  }

  window.PaperAnim = { mount: mount };
})();
