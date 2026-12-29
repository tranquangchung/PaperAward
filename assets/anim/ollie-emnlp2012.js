/* assets/anim/ollie-emnlp2012.js — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Engine shared with assets/anim/dpr-emnlp2020.js (dpr/word2vec/glove lineage).
 * Usage: <script src="assets/anim/ollie-emnlp2012.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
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
  function chip(g, x, y, w, txt, col, dashed) {
    var r = S("rect", { x: x, y: y, width: w, height: 34, rx: 8, fill: "#121a24", stroke: col, "stroke-width": 2 }, g);
    if (dashed) r.setAttribute("stroke-dasharray", "5 4");
    var t = TX(g, x + w / 2, y + 22, txt, { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    return { r: r, t: t };
  }

  /* ================= scene 1 — the verb-only problem ================= */
  step(
    "REVERB only accepts a verb phrase as the relation, so it reads 'Obama is the president of the US' but misses 'Obama, the US president' — noun-mediated relations travel in noun phrases. WOEparse bans nouns in relations outright: zero extractions.",
    "yield of 'is president of' over 100M ClueWeb sentences: OLLIE 21,306 vs REVERB 1,970 vs WOEparse 0",
    function (g) {
      TX(g, 60, 118, "VERB-MEDIATED — REVERB CAN READ IT", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 60, 146, "“Obama is the president of the US.”", { "font-size": 17, fill: C.ink });
      var t1 = chip(g, 60, 162, 420, "(Obama; is president of; the US)", C.teal);
      TX(g, 60, 226, "NOUN-MEDIATED — THE WEB PREFERS THIS", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      TX(g, 60, 254, "“Obama, the US president, hailed the deal.”", { "font-size": 17, fill: C.ink });
      var m1 = TX(g, 60, 286, "REVERB: relation must be a verb phrase → miss", { "font-size": 15, fill: C.red });
      var m2 = TX(g, 60, 310, "WOEparse: nouns banned in relations → 0 extractions", { "font-size": 15, fill: C.red });
      var note = TX(g, 60, 352, "73% of OLLIE's extractions are noun-mediated —", { "font-size": 15, fill: C.sub });
      var note2 = TX(g, 60, 374, "relations are mentioned in passing, not as the sentence's main verb", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "OLLIE yield, 'is president of'" },
        { x: 500, c: C.red, label: "REVERB yield" },
        { x: 780, c: C.gray, label: "WOEparse yield" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          t1.r.setAttribute("opacity", clamp(e * 3, 0, 1));
          t1.t.setAttribute("opacity", clamp(e * 3, 0, 1));
          m1.setAttribute("opacity", clamp(e * 2 - 0.3, 0, 1));
          m2.setAttribute("opacity", clamp(e * 2 - 0.6, 0, 1));
          note.setAttribute("opacity", clamp(e * 2 - 0.9, 0, 1));
          note2.setAttribute("opacity", clamp(e * 2 - 1.2, 0, 1));
          ctr.set([
            e > 0.3 ? Math.round(21306 * clamp(e * 1.6 - 0.4, 0, 1)).toLocaleString("en-US") : "—",
            e > 0.5 ? Math.round(1970 * clamp(e * 2 - 1, 0, 1)).toLocaleString("en-US") : "—",
            e > 0.7 ? "0" : "—"
          ]);
        }
      };
    });

  /* ================= scene 2 — bootstrapping the training set ================= */
  step(
    "Zero hand-labeled data: over 110,000 REVERB seed tuples (relation seen twice, proper-noun arguments) query ClueWeb by headword. Of 18 million retrieved sentences, only pairs whose dependency path from headword to argument is at most 4 edges survive — 4 million training pairs.",
    "manual check of 100 extracted paths: 90 correct with the 4-edge constraint, only 64 without it",
    function (g) {
      var boxes = [
        { x: 40, w: 170, t1: "110,000+", t2: "REVERB seed tuples", c: C.teal },
        { x: 250, w: 170, t1: "headword", t2: "search on ClueWeb", c: C.blue },
        { x: 460, w: 170, t1: "18M", t2: "sentences retrieved", c: C.blue },
        { x: 670, w: 250, t1: "dep path ≤ 4 edges", t2: "Malt parser filter", c: C.orange }
      ];
      var i, j, groups = [];
      for (i = 0; i < boxes.length; i++) {
        var b = boxes[i];
        var r = S("rect", { x: b.x, y: 150, width: b.w, height: 76, rx: 10, fill: "#121a24", stroke: b.c, "stroke-width": 2 }, g);
        var a = TX(g, b.x + b.w / 2, 182, b.t1, { "font-size": 22, "font-weight": 800, fill: b.c, "text-anchor": "middle" });
        var z = TX(g, b.x + b.w / 2, 208, b.t2, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        var els = [r, a, z];
        if (i < boxes.length - 1)
          els = els.concat(arrow(g, b.x + b.w + 6, 188, boxes[i + 1].x - 6, 188, C.gray));
        groups.push(els);
      }
      var out = chip(g, 300, 268, 360, "→ 4M (seed, argument) training pairs", C.teal);
      var chk = TX(g, 60, 340, "manual audit: 90 of 100 extracted paths correct", { "font-size": 16, fill: C.ink });
      var chk2 = TX(g, 60, 364, "(only 64 of 100 pass without the 4-edge constraint)", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "seed tuples" },
        { x: 500, c: C.blue, label: "sentences retrieved" },
        { x: 780, c: C.orange, label: "training pairs kept" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), i, j, op;
          for (i = 0; i < groups.length; i++) {
            op = clamp(e * 4 - i * 0.25, 0, 1);
            for (j = 0; j < groups[i].length; j++)
              groups[i][j].setAttribute("opacity", op);
          }
          out.r.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          out.t.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          chk.setAttribute("opacity", clamp(e * 3 - 1.6, 0, 1));
          chk2.setAttribute("opacity", clamp(e * 3 - 1.9, 0, 1));
          ctr.set([
            e > 0.2 ? Math.round(110000 * clamp(e * 2, 0, 1)).toLocaleString("en-US") + "+" : "—",
            e > 0.4 ? (18 * clamp(e * 2 - 0.8, 0, 1)).toFixed(0) + "M" : "—",
            e > 0.6 ? (4 * clamp(e * 2.5 - 1.5, 0, 1)).toFixed(0) + "M" : "—"
          ]);
        }
      };
    });

  /* ================= scene 3 — learning and generalizing a path ================= */
  step(
    "For each surviving pair OLLIE cuts the dependency path and annotates it: here festival ←nsubjpass— scheduled ←prep— 25th. Generalization replaces words with WordNet tags, drops optional edges (amod, nn, det, aux, cop), and merges types whose hyponym lists overlap more than 75%.",
    "one learned skeleton then matches every sentence that realizes the same grammar path",
    function (g) {
      TX(g, 60, 118, "EXTRACTED PATH (Figure 4)", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var a1 = chip(g, 30, 134, 300, "the 2012 Sasquatch music festival", C.teal);
      var rl = chip(g, 368, 134, 170, "is scheduled for", C.orange);
      var a2 = chip(g, 576, 134, 140, "May 25th", C.blue);
      arrow(g, 336, 151, 362, 151, C.gray);
      arrow(g, 544, 151, 570, 151, C.gray);
      TX(g, 330, 186, "nsubjpass", { "font-size": 13, fill: C.dim });
      TX(g, 542, 186, "prep", { "font-size": 13, fill: C.dim });
      TX(g, 60, 236, "GENERALIZED SKELETON", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      var s1 = chip(g, 40, 252, 250, "{arg1 : NOUN}", C.teal, true);
      var s2 = chip(g, 330, 252, 170, "{rel : postag=VBN}", C.orange, true);
      var s3 = chip(g, 540, 252, 130, "{arg2 : DATE}", C.blue, true);
      arrow(g, 296, 269, 324, 269, C.dim, "5 4");
      arrow(g, 506, 269, 534, 269, C.dim, "5 4");
      var d1 = TX(g, 60, 320, "words → WordNet tags · optional edges dropped (amod, nn, det, aux, cop, prt)", { "font-size": 15, fill: C.sub });
      var d2 = TX(g, 60, 344, "types merged when hyponym overlap > 75% (Person ∪ Location)", { "font-size": 15, fill: C.sub });
      var d3 = TX(g, 60, 368, "prep* lets prepositions differ across sentences", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "paths correct (manual, of 100)" },
        { x: 500, c: C.orange, label: "type-merge threshold" },
        { x: 780, c: C.blue, label: "max dependency edges" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var show = clamp(e * 3, 0, 1);
          a1.r.setAttribute("opacity", show); a1.t.setAttribute("opacity", show);
          rl.r.setAttribute("opacity", show); rl.t.setAttribute("opacity", show);
          a2.r.setAttribute("opacity", show); a2.t.setAttribute("opacity", show);
          var show2 = clamp(e * 3 - 1.2, 0, 1);
          s1.r.setAttribute("opacity", show2); s1.t.setAttribute("opacity", show2);
          s2.r.setAttribute("opacity", show2); s2.t.setAttribute("opacity", show2);
          s3.r.setAttribute("opacity", show2); s3.t.setAttribute("opacity", show2);
          d1.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          d2.setAttribute("opacity", clamp(e * 3 - 1.7, 0, 1));
          d3.setAttribute("opacity", clamp(e * 3 - 2.0, 0, 1));
          ctr.set([
            e > 0.3 ? "90" : "—",
            e > 0.5 ? ">75%" : "—",
            e > 0.7 ? "≤4" : "—"
          ]);
        }
      };
    });

  /* ================= scene 4 — extraction on a real sentence ================= */
  step(
    "At extraction time the skeleton is matched against a fresh dependency parse. Base nodes (festival / scheduled / 25th) are expanded along optional edges, so the tuple carries the full phrases: (the 2012 Sasquatch Music Festival; is scheduled for; May 25th).",
    "Figure 4: the colored chain is one dependency path; its words become the tuple",
    function (g) {
      var words = ["I", "learned", "that", "the", "2012", "Sasquatch", "music", "festival",
        "is", "scheduled", "for", "May", "25th", "until", "May", "28th"];
      var i, x = 40, spans = [];
      for (i = 0; i < words.length; i++) {
        var w = words[i] * 1;
        var col = (i >= 3 && i <= 7) ? C.teal : (i >= 8 && i <= 10) ? C.orange : (i === 11 || i === 12) ? C.blue : null;
        var t = TX(g, x, 140, words[i], { "font-size": 15, fill: col || C.sub });
        spans.push(t);
        x += words[i].length * 8.6 + 12;
      }
      var b1 = S("rect", { x: 150, y: 150, width: 330, height: 26, rx: 6, fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var b2 = S("rect", { x: 492, y: 150, width: 130, height: 26, rx: 6, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      var b3 = S("rect", { x: 634, y: 150, width: 78, height: 26, rx: 6, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 40, 206, "arg1 (teal) ←nsubjpass— rel (orange) —prep→ arg2 (blue)", { "font-size": 14, fill: C.dim });
      var tup = chip(g, 180, 240, 600, "(the 2012 Sasquatch Music Festival; is scheduled for; May 25th)", C.teal);
      var ex1 = TX(g, 60, 310, "expansion rules widen the bare match (festival, scheduled, 25th):", { "font-size": 15, fill: C.sub });
      var ex2 = TX(g, 60, 334, "arguments along amod, nn, det, neg, prep of, num, quantmod;", { "font-size": 15, fill: C.sub });
      var ex3 = TX(g, 60, 358, "relations along advmod, mod, aux, auxpass, cop, prt", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "words in arg1 span" },
        { x: 500, c: C.orange, label: "words in rel span" },
        { x: 780, c: C.blue, label: "words in arg2 span" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          b1.setAttribute("opacity", clamp(e * 3, 0, 1));
          b2.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          b3.setAttribute("opacity", clamp(e * 3 - 1.0, 0, 1));
          tup.r.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          tup.t.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          ex1.setAttribute("opacity", clamp(e * 3 - 1.7, 0, 1));
          ex2.setAttribute("opacity", clamp(e * 3 - 2.0, 0, 1));
          ex3.setAttribute("opacity", clamp(e * 4 - 2.6, 0, 1));
          ctr.set([
            e > 0.3 ? "5" : "—",
            e > 0.5 ? "3" : "—",
            e > 0.7 ? "2" : "—"
          ]);
        }
      };
    });

  /* ================= scene 5 — context fields ================= */
  step(
    "Context analysis stops OLLIE from asserting opinions: a ccomp edge whose verb is a VerbNet communication/cognition verb fills AttributedTo; an advcl clause starting with one of 16 terms fills ClausalModifier. Both fields reach nearly 98% precision on a dev set.",
    "context analysis raises AUC by 19%; ClausalModifier fixes 21% of errors, none new; AttributedTo 55% with 3% new",
    function (g) {
      TX(g, 60, 118, "ATTRIBUTION — ccomp EDGE + VERBNET VERB", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      var c1 = TX(g, 60, 146, "“I learned that the festival is scheduled…”  →  ccomp(learned → clause)", { "font-size": 15, fill: C.ink });
      var c2 = TX(g, 60, 170, "“learned” ∈ VerbNet cognition verbs  →  AttributedTo = “I learned”", { "font-size": 15, fill: C.teal });
      TX(g, 60, 216, "CONDITION — advcl EDGE + 16-TERM LIST", { "font-size": 14, fill: C.orange, "font-weight": 700 });
      var d1 = TX(g, 60, 244, "“… if the budget passes”  →  advcl clause  →  ClausalModifier = “if the budget passes”", { "font-size": 15, fill: C.ink });
      var d2 = TX(g, 60, 268, "list: {if, when, although, because, …} — 16 terms from a training set", { "font-size": 15, fill: C.orange });
      var tup = chip(g, 180, 300, 600, "(festival; is scheduled for; May 25th) + AttributedTo + ClausalModifier", C.teal, true);
      var f1 = TX(g, 60, 360, "a logistic regression over 1000 hand-checked extractions then lowers", { "font-size": 15, fill: C.sub });
      var f2 = TX(g, 60, 382, "confidence of tuples whose context says “not asserted as fact”", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "field precision (dev)" },
        { x: 500, c: C.orange, label: "extra AUC with context" },
        { x: 780, c: C.blue, label: "condition terms" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          c1.setAttribute("opacity", clamp(e * 3, 0, 1));
          c2.setAttribute("opacity", clamp(e * 3 - 0.5, 0, 1));
          d1.setAttribute("opacity", clamp(e * 3 - 1.0, 0, 1));
          d2.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          tup.r.setAttribute("opacity", clamp(e * 3 - 1.7, 0, 1));
          tup.t.setAttribute("opacity", clamp(e * 3 - 1.7, 0, 1));
          f1.setAttribute("opacity", clamp(e * 3 - 2.0, 0, 1));
          f2.setAttribute("opacity", clamp(e * 4 - 2.6, 0, 1));
          ctr.set([
            e > 0.3 ? "≈98%" : "—",
            e > 0.5 ? "+19%" : "—",
            e > 0.7 ? "16" : "—"
          ]);
        }
      };
    });

  /* ================= scene 6 — the headline win ================= */
  step(
    "On 300 hand-checked sentences (1,945 extractions, agreement 0.96) OLLIE's precision-yield curve dominates: 4.4× REVERB and 4.8× WOEparse correct extractions at precision ≈0.75, with 2.7× and 1.9× the area under the curve.",
    "Figure 5: green OLLIE curve has the largest area under the curve",
    function (g) {
      var px = 90, py = 120, pw = 380, ph = 250;
      S("rect", { x: px, y: py, width: pw, height: ph, rx: 8, fill: "#121a24", stroke: C.line }, g);
      TX(g, px + 10, py + 22, "precision-yield (300 sentences)", { "font-size": 14, fill: C.sub });
      arrow(g, px + 30, py + ph - 30, px + pw - 20, py + ph - 30, C.dim);
      arrow(g, px + 30, py + ph - 30, px + 30, py + 40, C.dim);
      TX(g, px + pw - 60, py + ph - 12, "yield", { "font-size": 13, fill: C.dim });
      TX(g, px + 8, py + 44, "precision", { "font-size": 13, fill: C.dim });
      function curve(pts, col) {
        var d = "", i;
        for (i = 0; i < pts.length; i++)
          d += (i ? " L " : "M ") + (px + 30 + pts[i][0] * (pw - 70)) + " " + (py + ph - 30 - pts[i][1] * (ph - 80));
        var p = S("path", { d: d, fill: "none", stroke: col, "stroke-width": 3 }, g);
        return p;
      }
      var po = curve([[0, 0.15], [0.2, 0.5], [0.45, 0.78], [0.7, 0.9], [1, 0.97]], C.teal);
      var pr = curve([[0, 0.1], [0.2, 0.28], [0.45, 0.42], [0.7, 0.5], [1, 0.55]], C.red);
      var pw2 = curve([[0, 0.06], [0.2, 0.16], [0.45, 0.24], [0.7, 0.3], [1, 0.34]], C.blue);
      var lg = TX(g, 130, 186, "OLLIE", { "font-size": 14, fill: C.teal, "font-weight": 700 });
      TX(g, 130, 206, "REVERB", { "font-size": 14, fill: C.red, "font-weight": 700 });
      TX(g, 130, 226, "WOEparse", { "font-size": 14, fill: C.blue, "font-weight": 700 });
      var mx = px + 30 + 0.62 * (pw - 70);
      var mk = S("line", { x1: mx, y1: py + 40, x2: mx, y2: py + ph - 30, stroke: C.orange, "stroke-width": 2, "stroke-dasharray": "4 4" }, g);
      var mkl = TX(g, mx + 8, py + 56, "precision ≈ 0.75", { "font-size": 13, fill: C.orange });
      var r1 = TX(g, 540, 150, "4.4× more correct extractions than REVERB", { "font-size": 17, fill: C.ink });
      var r2 = TX(g, 540, 180, "4.8× more than WOEparse", { "font-size": 17, fill: C.ink });
      var r3 = TX(g, 540, 226, "2.7× / 1.9× the area under the curve", { "font-size": 17, fill: C.teal });
      var r4 = TX(g, 540, 272, "up to 146× on noun-mediated relations", { "font-size": 17, fill: C.orange });
      var r5 = TX(g, 540, 318, "“is scientist of”: 730 vs REVERB's 5", { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 200, c: C.teal, label: "vs REVERB @ p≈0.75" },
        { x: 500, c: C.orange, label: "AUC vs REVERB" },
        { x: 780, c: C.blue, label: "best noun-mediated ratio" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          po.setAttribute("opacity", clamp(e * 2, 0, 1));
          pr.setAttribute("opacity", clamp(e * 2 - 0.4, 0, 1));
          pw2.setAttribute("opacity", clamp(e * 2 - 0.8, 0, 1));
          lg.setAttribute("opacity", clamp(e * 2 - 0.4, 0, 1));
          mk.setAttribute("opacity", clamp(e * 3 - 1.2, 0, 1));
          mkl.setAttribute("opacity", clamp(e * 3 - 1.4, 0, 1));
          r1.setAttribute("opacity", clamp(e * 3 - 1.5, 0, 1));
          r2.setAttribute("opacity", clamp(e * 3 - 1.8, 0, 1));
          r3.setAttribute("opacity", clamp(e * 3 - 2.1, 0, 1));
          r4.setAttribute("opacity", clamp(e * 4 - 2.8, 0, 1));
          r5.setAttribute("opacity", clamp(e * 4 - 3.0, 0, 1));
          ctr.set([
            e > 0.4 ? "4.4×" : "—",
            e > 0.6 ? "2.7×" : "—",
            e > 0.8 ? "146×" : "—"
          ]);
        }
      };
    });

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
    TX(svg, 40, 54, "OLLIE: OPEN LANGUAGE LEARNING FOR INFORMATION EXTRACTION", { "font-size": 24, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Bootstrapped dependency-path patterns + context fields: 4.4× REVERB's correct extractions at precision 0.75", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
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