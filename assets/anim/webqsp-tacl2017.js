(function () {
  'use strict';
  var STEPS = [];
  var C = { bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", gray: "#8b98a5" };

  function S(tag, attrs, parent) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  function TX(parent, x, y, str, attrs) {
    var a = attrs || {};
    a.x = x; a.y = y;
    if (!a.fill) a.fill = C.ink;
    if (!a["font-size"]) a["font-size"] = 15;
    var el = S("text", a, parent);
    el.textContent = str;
    el.setAttribute("font-family", "system-ui, -apple-system, 'Segoe UI', sans-serif");
    return el;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function seg(t, a, b) { return clamp((t - a) / (b - a), 0, 1); }
  function A(el, a, b) { el._fa = a; el._fb = b; return el; }
  function fadeAll(list, t) {
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      el.setAttribute("opacity", ease(seg(t, el._fa == null ? 0 : el._fa, el._fb == null ? 1 : el._fb)));
    }
  }
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function chrome(g, title, subtitle) {
    TX(g, 40, 54, title, { "font-size": 28, "font-weight": 800, fill: C.ink });
    TX(g, 40, 84, subtitle, { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, g);
  }

  /* Scene 1: the task - chain documents to answer */
  step(
    "A WIKIHOP query chains documents: doc 1 links the subject to a new entity, doc 2 links that entity to the answer. Doc 3 is a decoy full of wrong candidates.",
    "Only 9% of WIKIHOP samples are solvable from a single document.",
    function (g) {
      chrome(g, "Multi-hop QA = chaining documents", "WIKIHOP: answer (subject, relation, ?) over a set of Wikipedia articles");
      var early = [];
      early.push(A(S("rect", { x: 40, y: 106, width: 440, height: 38, rx: 8, fill: "#131a22", stroke: C.line }, g), 0, 0.12));
      early.push(A(TX(g, 56, 131, "(Hanging Gardens of Mumbai, country, ?)", { "font-size": 16, "font-weight": 700, fill: C.teal }), 0, 0.12));
      early.push(A(TX(g, 500, 131, "candidates: Iran · India✓ · Pakistan · Somalia · …", { "font-size": 14, fill: C.sub }), 0.05, 0.2));

      var docs = [
        { x: 40, tag: "doc 1", col: C.teal, lines: ["The Hanging Gardens, in [Mumbai],", "also known as Pherozeshah Mehta", "Gardens, are terraced gardens ...", "sunset views over the [Arabian Sea]"] },
        { x: 335, tag: "doc 2", col: C.teal, lines: ["Mumbai ... is the capital city of", "the Indian state of Maharashtra. It", "is the most populous city in India"] },
        { x: 630, tag: "doc 3 (decoy)", col: C.red, lines: ["The Arabian Sea ... bounded on the", "north by Pakistan and Iran, on the", "west by northeastern Somalia ...", "on the east by India"] }
      ];
      var panels = [], li;
      for (var d = 0; d < docs.length; d++) {
        var dd = docs[d], pg = S("g", {}, g);
        S("rect", { x: dd.x, y: 168, width: 290, height: 112, rx: 8, fill: "#131a22", stroke: dd.col, "stroke-width": d === 2 ? 1.6 : 1 }, pg);
        TX(pg, dd.x + 12, 190, dd.tag, { "font-size": 12, "font-weight": 800, fill: dd.col });
        for (li = 0; li < dd.lines.length; li++) {
          TX(pg, dd.x + 12, 210 + li * 17, dd.lines[li], { "font-size": 12, fill: C.sub });
        }
        panels.push(A(pg, 0.15 + d * 0.12, 0.3 + d * 0.12));
      }

      var chain = [];
      function chip(x, w, str, col, fs) {
        chain.push(A(S("rect", { x: x, y: 320, width: w, height: 36, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.4 }, g), 0.55, 0.75));
        chain.push(A(TX(g, x + w / 2, 343, str, { "font-size": fs || 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }), 0.55, 0.75));
      }
      function arrow(x1, x2, lab) {
        chain.push(A(S("line", { x1: x1, y1: 338, x2: x2 - 8, y2: 338, stroke: C.orange, "stroke-width": 2 }, g), 0.6, 0.8));
        chain.push(A(S("path", { d: "M " + (x2 - 10) + " 332 L " + (x2 - 2) + " 338 L " + (x2 - 10) + " 344 Z", fill: C.orange }, g), 0.6, 0.8));
        chain.push(A(TX(g, (x1 + x2) / 2, 312, lab, { "font-size": 11, fill: C.orange, "text-anchor": "middle" }), 0.6, 0.8));
      }
      chip(40, 190, "Hanging Gardens of Mumbai", C.line, 12);
      arrow(230, 282, "doc 1");
      chip(282, 88, "Mumbai", C.line);
      arrow(370, 424, "doc 2");
      chip(424, 104, "India ✓", C.teal);

      var stats = [];
      stats.push(A(TX(g, 40, 408, "avg per question: 13.7 documents, 19.8 candidate answers", { "font-size": 14, fill: C.sub }), 0.65, 0.85));
      stats.push(A(TX(g, 40, 436, "audit of 100 dev samples: 36% unique multi-step chains, 20% distant-supervision errors", { "font-size": 13, fill: C.dim }), 0.72, 0.92));
      return {
        update: function (t) {
          fadeAll(early, t); fadeAll(panels, t); fadeAll(chain, t); fadeAll(stats, t);
        }
      };
    }
  );

  /* Scene 2: graph construction by distant supervision */
  step(
    "Distant supervision: every Wikipedia article is a node; each query is mined as a two-hop path s - doc - entity - doc - answer over the entity/document graph.",
    "WIKIHOP mines 277 relation types; MEDHOP keeps just one: \"interacts with\".",
    function (g) {
      chrome(g, "Building the graph", "nodes = entities (circles) and documents (rects); edges = \"entity mentioned in document\"");
      var legend = [];
      legend.push(A(S("circle", { cx: 48, cy: 118, r: 8, fill: "none", stroke: C.teal, "stroke-width": 1.6 }, g), 0, 0.15));
      legend.push(A(TX(g, 64, 123, "entity", { "font-size": 13, fill: C.sub }), 0, 0.15));
      legend.push(A(S("rect", { x: 140, y: 110, width: 26, height: 16, rx: 3, fill: "none", stroke: C.blue, "stroke-width": 1.6 }, g), 0, 0.15));
      legend.push(A(TX(g, 174, 123, "document", { "font-size": 13, fill: C.sub }), 0, 0.15));

      var edges = [];
      function edge(x1, y1, x2, y2, dashed) {
        var a = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: C.line, "stroke-width": 2 };
        if (dashed) { a["stroke-dasharray"] = "5 5"; a.stroke = C.red; }
        edges.push(S("line", a, g));
        return edges[edges.length - 1];
      }
      var e1 = edge(122, 250, 228, 250), e2 = edge(296, 250, 372, 250), e3 = edge(430, 250, 536, 250), e4 = edge(604, 250, 678, 250);
      edge(262, 270, 372, 352, true);

      var nodes = [];
      function ent(cx, cy, r, l1, l2) {
        var c = S("circle", { cx: cx, cy: cy, r: r, fill: "#131a22", stroke: C.line, "stroke-width": 1.6 }, g);
        nodes.push({ el: c, cx: cx, cy: cy, r: r });
        TX(g, cx, cy - 4, l1, { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        if (l2) TX(g, cx, cy + 11, l2, { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        return c;
      }
      function doc(cx, cy, lab) {
        var rc = S("rect", { x: cx - 34, y: cy - 18, width: 68, height: 36, rx: 6, fill: "#131a22", stroke: C.line, "stroke-width": 1.6 }, g);
        nodes.push({ el: rc, cx: cx, cy: cy, r: 24 });
        TX(g, cx, cy + 5, lab, { "font-size": 12, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        return rc;
      }
      ent(90, 250, 32, "Hanging", "Gardens");
      doc(262, 250, "doc 1");
      ent(400, 250, 28, "Mumbai", "");
      doc(570, 250, "doc 2");
      ent(710, 250, 32, "India", "");
      ent(400, 372, 28, "Arabian", "Sea");

      var note = [];
      note.push(A(TX(g, 40, 440, "mined gold chain: Hanging Gardens -doc 1- Mumbai -doc 2- India, found automatically, no humans", { "font-size": 13.5, fill: C.sub }), 0.7, 0.9));
      note.push(A(TX(g, 40, 466, "dashed = decoy mention: doc 1 also names the Arabian Sea, pulling in wrong candidates", { "font-size": 12.5, fill: C.dim }), 0.78, 0.95));
      var main = [e1, e2, e3, e4];
      return {
        update: function (t) {
          fadeAll(legend, t); fadeAll(note, t);
          var prog = [seg(t, 0.12, 0.3), seg(t, 0.32, 0.5), seg(t, 0.52, 0.7), seg(t, 0.72, 0.9)];
          for (var i = 0; i < 4; i++) {
            var p = ease(prog[i]);
            main[i].setAttribute("stroke", p > 0.02 ? C.teal : C.line);
            main[i].setAttribute("stroke-width", 2 + 1.6 * p);
            main[i].setAttribute("opacity", 0.35 + 0.65 * p);
          }
          var act = [prog[0], prog[0] > 0.9 || prog[1] > 0.5, prog[1] > 0.9 || prog[2] > 0.5, prog[2] > 0.9 || prog[3] > 0.5, prog[3] > 0.9];
          for (var j = 0; j < nodes.length; j++) {
            var on = act[j] || 0;
            nodes[j].el.setAttribute("stroke", on > 0.5 ? C.teal : C.line);
            nodes[j].el.setAttribute("stroke-width", 1.6 + 1.2 * on);
          }
        }
      };
    }
  );

  /* Scene 3: WIKIHOP vs MEDHOP */
  step(
    "Two datasets from the same pipeline: WIKIHOP is broad (277 relations, short articles, many candidates); MEDHOP is deep (one relation, long articles, up to 64 documents per sample).",
    "WIKIHOP: 51,318 samples. MEDHOP: 2,508 samples, harder per question.",
    function (g) {
      chrome(g, "Same pipeline, two datasets", "Table 2: per-sample statistics of the two collections");
      var head = [];
      head.push(A(S("rect", { x: 40, y: 116, width: 14, height: 14, rx: 3, fill: C.teal }, g), 0, 0.12));
      head.push(A(TX(g, 62, 128, "WIKIHOP - 51,318 samples (43,738 train / 5,129 dev / 2,451 test)", { "font-size": 13.5, fill: C.sub }), 0, 0.12));
      head.push(A(S("rect", { x: 40, y: 140, width: 14, height: 14, rx: 3, fill: C.orange }, g), 0, 0.12));
      head.push(A(TX(g, 62, 152, "MEDHOP - 2,508 samples (1,620 / 342 / 546)", { "font-size": 13.5, fill: C.sub }), 0, 0.12));

      var rows = [
        { label: "documents / sample", a: 13.7, b: 36.4, sa: "13.7", sb: "36.4 (max 64)", max: 40 },
        { label: "candidates / sample", a: 19.8, b: 8.9, sa: "19.8 (max 79)", sb: "8.9", max: 24 },
        { label: "tokens / document", a: 100, b: 254, sa: "100", sb: "254", max: 280 },
        { label: "relation types", a: 277, b: 1, sa: "277", sb: "1", max: 300 }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], y = 190 + i * 74;
        TX(g, 40, y + 12, r.label, { "font-size": 14, "font-weight": 600, fill: C.ink });
        var wa = S("rect", { x: 280, y: y, width: 0, height: 16, rx: 4, fill: C.teal }, g);
        var wb = S("rect", { x: 280, y: y + 22, width: 0, height: 16, rx: 4, fill: C.orange }, g);
        var va = TX(g, 288, y + 13, r.sa, { "font-size": 12, "font-weight": 700, fill: C.teal });
        var vb = TX(g, 288, y + 35, r.sb, { "font-size": 12, "font-weight": 700, fill: C.orange });
        bars.push({ wa: wa, wb: wb, va: va, vb: vb, r: r, y: y });
      }
      return {
        update: function (t) {
          fadeAll(head, t);
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i], p = ease(seg(t, 0.15 + i * 0.14, 0.55 + i * 0.14));
            var wax = 460 * p * b.r.a / b.r.max, wbx = 460 * p * b.r.b / b.r.max;
            b.wa.setAttribute("width", Math.max(0, wax));
            b.wb.setAttribute("width", Math.max(0, wbx));
            b.va.setAttribute("x", 280 + wax + 8);
            b.vb.setAttribute("x", 280 + wbx + 8);
            b.va.setAttribute("opacity", p);
            b.vb.setAttribute("opacity", p);
          }
        }
      };
    }
  );

  /* Scene 4: filtering shortcuts (Table 4) */
  step(
    "Shortcut removal: candidates solvable without reading the full document set are filtered out, collapsing document-cue accuracy by half and the training set by 92%.",
    "Filtering: document-cue accuracy drops 74.6 to 36.7; train set 527,773 to 43,738.",
    function (g) {
      chrome(g, "Removing shortcuts", "Table 4: baseline accuracy on WIKIHOP before vs after filtering shortcut-solvable samples");
      var rows = [
        { label: "Document-cue", a: 74.6, b: 36.7, d: "-37.9" },
        { label: "Maj. candidate", a: 41.2, b: 38.8, d: "-2.4" },
        { label: "TF-IDF", a: 43.8, b: 25.6, d: "-18.2" }
      ];
      var items = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], y = 150 + i * 84;
        TX(g, 40, y + 14, r.label, { "font-size": 14, "font-weight": 600, fill: C.ink });
        var ba = S("rect", { x: 240, y: y, width: 0, height: 16, rx: 4, fill: C.gray }, g);
        var bb = S("rect", { x: 240, y: y + 22, width: 0, height: 16, rx: 4, fill: C.teal }, g);
        var va = TX(g, 248, y + 13, "unfiltered " + r.a + "%", { "font-size": 12, "font-weight": 700, fill: C.gray });
        var vb = TX(g, 248, y + 35, "filtered " + r.b + "%", { "font-size": 12, "font-weight": 700, fill: C.teal });
        var vd = TX(g, 700, y + 28, r.d, { "font-size": 16, "font-weight": 800, fill: C.red });
        items.push({ ba: ba, bb: bb, va: va, vb: vb, vd: vd, r: r });
      }
      var panel = [];
      panel.push(A(S("rect", { x: 40, y: 408, width: 880, height: 56, rx: 8, fill: "#131a22", stroke: C.line }, g), 0.7, 0.9));
      panel.push(A(TX(g, 56, 432, "train set after filtering: 527,773 samples become 43,738 - about 92% were solvable by shortcuts", { "font-size": 14, "font-weight": 600, fill: C.ink }), 0.7, 0.9));
      panel.push(A(TX(g, 56, 452, "(unfiltered, the data leaks: document-level cues give the answer without reading)", { "font-size": 12.5, fill: C.dim }), 0.75, 0.95));
      return {
        update: function (t) {
          for (var i = 0; i < items.length; i++) {
            var it = items[i];
            var pa = ease(seg(t, 0.08 + i * 0.1, 0.35 + i * 0.1));
            var pb = ease(seg(t, 0.3 + i * 0.1, 0.6 + i * 0.1));
            var wax = 4.6 * pa * it.r.a, wbx = 4.6 * pb * it.r.b;
            it.ba.setAttribute("width", wax);
            it.bb.setAttribute("width", wbx);
            it.va.setAttribute("x", 240 + wax + 8);
            it.vb.setAttribute("x", 240 + wbx + 8);
            it.va.setAttribute("opacity", pa);
            it.vb.setAttribute("opacity", pb);
            it.vd.setAttribute("opacity", pb);
          }
          fadeAll(panel, t);
        }
      };
    }
  );

  /* Scene 5: masking kills lexical shortcuts */
  step(
    "Masking replaces every candidate with one of 100 placeholder tokens (consistent within a sample), so models can no longer spot the answer by surface form. Lexical baselines collapse; BiDAF survives and even improves.",
    "Masked WIKIHOP: Majority 38.8 to 12.0; BiDAF 42.9 to 54.5 - it actually reads now.",
    function (g) {
      chrome(g, "Masking: force models to read", "each candidate becomes MASK1...MASK100, e.g. \"Mumbai is the most populous city in MASK7.\"");
      var rows = [
        { label: "Majority · WIKIHOP", a: 38.8, b: 12.0 },
        { label: "Majority · MEDHOP", a: 58.4, b: 10.4 },
        { label: "Doc-cue · MEDHOP", a: 44.9, b: 15.2 },
        { label: "FastQA · WIKIHOP", a: 25.7, b: 35.8 },
        { label: "BiDAF · WIKIHOP", a: 42.9, b: 54.5 }
      ];
      var items = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], y = 138 + i * 48;
        TX(g, 40, y + 20, r.label, { "font-size": 13.5, "font-weight": 600, fill: C.ink });
        var ba = S("rect", { x: 260, y: y, width: 0, height: 14, rx: 4, fill: C.gray }, g);
        var bb = S("rect", { x: 260, y: y + 18, width: 0, height: 14, rx: 4, fill: r.b < r.a ? C.red : C.teal }, g);
        var va = TX(g, 268, y + 11, "", { "font-size": 11.5, "font-weight": 700, fill: C.gray });
        var vb = TX(g, 268, y + 29, "", { "font-size": 11.5, "font-weight": 700, fill: r.b < r.a ? C.red : C.teal });
        items.push({ ba: ba, bb: bb, va: va, vb: vb, r: r });
      }
      var panel = [];
      panel.push(A(S("rect", { x: 40, y: 396, width: 880, height: 66, rx: 8, fill: "#131a22", stroke: C.line }, g), 0.72, 0.92));
      panel.push(A(TX(g, 56, 422, "100 unique placeholder tokens, consistent within a sample: the gold entity never appears verbatim.", { "font-size": 14, "font-weight": 600, fill: C.ink }), 0.72, 0.92));
      panel.push(A(TX(g, 56, 446, "Scoring is lowercased exact match on the predicted span; BiDAF reads the whole superdocument (max 8,192 tokens).", { "font-size": 12.5, fill: C.dim }), 0.78, 0.95));
      return {
        update: function (t) {
          for (var i = 0; i < items.length; i++) {
            var it = items[i];
            var pa = ease(seg(t, 0.06 + i * 0.1, 0.32 + i * 0.1));
            var pb = ease(seg(t, 0.24 + i * 0.1, 0.55 + i * 0.1));
            var wax = 6.4 * pa * it.r.a, wbx = 6.4 * pb * it.r.b;
            it.ba.setAttribute("width", wax);
            it.bb.setAttribute("width", wbx);
            it.va.setAttribute("x", 260 + wax + 8);
            it.vb.setAttribute("x", 260 + wbx + 8);
            it.va.textContent = pa > 0.05 ? it.r.a + "" : "";
            it.vb.textContent = pb > 0.05 ? it.r.b + "" : "";
            it.va.setAttribute("opacity", pa);
            it.vb.setAttribute("opacity", pb);
          }
          fadeAll(panel, t);
        }
      };
    }
  );

  /* Scene 6: headline - humans vs best model, gold-chain proof */
  step(
    "Headline: the best model reaches 54.5% against 85.0% for humans. But hand BiDAF the gold document chain and MEDHOP jumps from 33.7% to 99.3% - the gap is retrieval, not reading.",
    "Headline: best model 54.5% vs humans 85.0% - the bottleneck is retrieval, not reading.",
    function (g) {
      chrome(g, "The 30-point gap", "exact-match accuracy on WIKIHOP test, masked setting, vs human performance");
      var rows = [
        { label: "humans (validated dev)", v: 85.0, col: C.orange, s: "85.0%" },
        { label: "best model: BiDAF", v: 54.5, col: C.blue, s: "54.5%" }
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i], y = 140 + i * 66;
        TX(g, 40, y + 20, r.label, { "font-size": 14.5, "font-weight": 700, fill: C.ink });
        var bb = S("rect", { x: 280, y: y, width: 0, height: 28, rx: 5, fill: r.col }, g);
        var vt = TX(g, 288, y + 20, r.s, { "font-size": 17, "font-weight": 800, fill: r.col });
        bars.push({ bb: bb, vt: vt, r: r });
      }
      var gap = [];
      gap.push(A(TX(g, 690, 208, "-30.5 points", { "font-size": 18, "font-weight": 800, fill: C.red }), 0.55, 0.75));
      var panel = [];
      panel.push(A(S("rect", { x: 40, y: 300, width: 880, height: 128, rx: 10, fill: "#131a22", stroke: C.teal, "stroke-width": 1.4 }, g), 0.5, 0.72));
      panel.push(A(TX(g, 60, 330, "Give BiDAF the gold document chain instead of the full candidate set:", { "font-size": 15.5, "font-weight": 700, fill: C.teal }), 0.5, 0.72));
      panel.push(A(TX(g, 60, 362, "WIKIHOP:  54.5  ->  81.2", { "font-size": 15, "font-weight": 600, fill: C.ink }), 0.58, 0.8));
      panel.push(A(TX(g, 60, 388, "MEDHOP:  33.7  ->  99.3   (on the gold-path test set: 100.0)", { "font-size": 15, "font-weight": 600, fill: C.ink }), 0.64, 0.86));
      panel.push(A(TX(g, 60, 414, "Reading comprehension is essentially solved; finding the right documents is not.", { "font-size": 13, fill: C.sub }), 0.7, 0.92));
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var b = bars[i], p = ease(seg(t, 0.08 + i * 0.14, 0.45 + i * 0.14));
            var w = 7 * p * b.r.v;
            b.bb.setAttribute("width", w);
            b.vt.setAttribute("x", 280 + w + 10);
            b.vt.setAttribute("opacity", p);
          }
          fadeAll(gap, t); fadeAll(panel, t);
        }
      };
    }
  );

  var DUR = 2600, HOLD = 500;
  function mount(el) {
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%" });
    svg.style.background = C.bg;
    svg.style.display = "block";
    el.appendChild(svg);
    var cap = document.createElement("div");
    cap.style.cssText = "font-size:16px;min-height:44px;margin-top:10px;color:#c7d2dc;";
    el.appendChild(cap);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:10px;margin-top:10px;";
    el.appendChild(ctl);
    var btnCss = "min-width:44px;min-height:44px;border-radius:8px;border:none;font-size:15px;font-weight:700;cursor:pointer;";
    var prev = document.createElement("button");
    prev.textContent = "Prev";
    prev.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    var play = document.createElement("button");
    play.textContent = "Play";
    play.style.cssText = btnCss + "background:#2dd4bf;color:#04231c;";
    var next = document.createElement("button");
    next.textContent = "Next";
    next.style.cssText = btnCss + "background:#3b82f6;color:#ffffff;";
    ctl.appendChild(prev); ctl.appendChild(play); ctl.appendChild(next);

    var idx = 0, t = 0, playing = false, raf = 0, last = 0, hold = 0;
    var m = /[?&]step=(\d+)/.exec(location.search);
    if (m) { idx = clamp(parseInt(m[1], 10) || 0, 0, STEPS.length - 1); t = 1; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) t = 1;

    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      var st = STEPS[idx];
      var g = S("g", {}, svg);
      var handle = st.build(g);
      TX(svg, 40, 522, st.footer || "", { "font-size": 16, fill: C.dim });
      cap.textContent = st.caption;
      if (handle && handle.update) handle.update(t);
    }
    function tick(ts) {
      if (!playing) return;
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (t < 1) {
        t = clamp(t + dt / DUR, 0, 1);
        draw();
      } else {
        hold += dt;
        if (hold > HOLD) {
          hold = 0;
          if (idx < STEPS.length - 1) { idx++; t = 0; draw(); }
          else { playing = false; play.textContent = "Play"; }
        }
      }
      raf = requestAnimationFrame(tick);
    }
    function stopPlay() { playing = false; play.textContent = "Play"; }
    function onPrev() { stopPlay(); idx = (idx + STEPS.length - 1) % STEPS.length; t = 0; draw(); }
    function onNext() { stopPlay(); idx = (idx + 1) % STEPS.length; t = 0; draw(); }
    function onPlay() {
      playing = !playing;
      play.textContent = playing ? "Pause" : "Play";
      last = 0;
      if (playing) { if (t >= 1 && idx === STEPS.length - 1) { idx = 0; t = 0; } raf = requestAnimationFrame(tick); }
      else cancelAnimationFrame(raf);
    }
    prev.addEventListener("click", onPrev);
    next.addEventListener("click", onNext);
    play.addEventListener("click", onPlay);
    draw();
    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      prev.removeEventListener("click", onPrev);
      next.removeEventListener("click", onNext);
      play.removeEventListener("click", onPlay);
    };
  }
  window.PaperAnim = { mount: mount };
})();