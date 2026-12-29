/* GraphRAG: From Local to Global
 * (Edge, Trinh, Cheng, Bradley, Chao, Mody, Truitt, Metropolitansky, Ness, Larson -
 * arXiv 2024): an LLM extracts entities, relationships and claims from every chunk into
 * a knowledge graph; Leiden community detection partitions it; each community is
 * summarized bottom-up to an 8k-token budget; queries map-reduce partial answers over
 * those summaries. Global answers win comprehensiveness and diversity comparisons
 * against source-text and vector RAG, and root-level summaries answer from 2.6% of the
 * source-text token budget on the podcast corpus.

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/graphrag-arxiv2024.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  function cl01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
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
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: why local retrieval fails globally ---------- */
  step("Vector RAG sees a slice; whole-corpus questions need the whole corpus",
    "top-k similar chunks reach the model - themes living in the rest never do",
    function (g) {
      var frac = function (x) { return x - Math.floor(x); };
      TX(g, 245, 118, "corpus as chunks", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var tiles = [], hit = [3, 9, 14, 21, 27, 33, 36, 41];
      for (var r = 0; r < 5; r++) for (var c = 0; c < 8; c++) {
        tiles.push(S("rect", { x: 70 + c * 44, y: 136 + r * 44, width: 34, height: 34, rx: 5,
          fill: "#141b23", stroke: C.line, "stroke-width": 1 }, g));
      }
      S("rect", { x: 560, y: 170, width: 300, height: 120, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 710, 215, "LLM", { "font-size": 22, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 710, 245, "answers from retrieved chunks only", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("line", { x1: 430, y1: 230, x2: 552, y2: 230, stroke: C.sub, "stroke-width": 1.6 }, g);
      S("polygon", { points: "558,230 544,223 544,237", fill: C.sub }, g);
      TX(g, 494, 214, "top-k", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 710, 330, "\"what are the top-level themes?\"", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 710, 360, "needs the whole corpus in view", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var scan = S("rect", { x: 70, y: 136, width: 34, height: 218, rx: 5, fill: "none", stroke: C.orange, "stroke-width": 1.4 }, g);
      var ct = makeCounters(g, [
        { x: 300, c: C.teal, label: "chunks in the podcast corpus" },
        { x: 660, c: C.orange, label: "chunks vector RAG sees" }
      ]);
      ct.set(["1,669", "top-k"]);
      return { update: function (t) {
        var p = frac(t * 0.25);
        scan.setAttribute("x", 70 + p * 308);
        for (var k = 0; k < 40; k++) {
          var on = hit.indexOf(k) >= 0 && p > (k % 8 + 1) / 9;
          tiles[k].setAttribute("fill", on ? C.teal : "#141b23");
        }
      } };
    });

  /* ---------- scene 2: indexing into graph material ---------- */
  step("Indexing: domain-tailored prompts turn chunks into graph material",
    "per chunk the LLM reports entities with types, relationships, and claims",
    function (g) {
      var frac = function (x) { return x - Math.floor(x); };
      for (var i = 0; i < 4; i++) {
        S("rect", { x: 60, y: 140 + i * 62, width: 150, height: 46, rx: 6, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g);
        TX(g, 135, 168 + i * 62, "chunk " + (i + 1), { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 135, 408, "600-token windows, 100 overlap", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("rect", { x: 330, y: 180, width: 180, height: 120, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.6 }, g);
      TX(g, 420, 225, "LLM", { "font-size": 22, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 420, 255, "domain-tailored prompts", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var lists = [
        { y: 130, t: "entities + types + descriptions", c: C.teal },
        { y: 220, t: "relationships between entities", c: C.orange },
        { y: 310, t: "claims the text makes", c: C.blue }
      ];
      var lgs = [];
      for (var j = 0; j < 3; j++) {
        var lg = S("rect", { x: 620, y: lists[j].y, width: 280, height: 62, rx: 8, fill: "#141b23", stroke: lists[j].c, "stroke-width": 1.4 }, g);
        var lt = TX(g, 640, lists[j].y + 36, lists[j].t, { "font-size": 13, fill: C.ink });
        lgs.push(lg); lgs.push(lt);
        S("line", { x1: 514, y1: 240, x2: 616, y2: lists[j].y + 31, stroke: C.sub, "stroke-width": 1.2 }, g);
      }
      var dot = S("circle", { cx: 214, cy: 240, r: 4, fill: C.blue }, g);
      var ct = makeCounters(g, [
        { x: 300, c: C.teal, label: "podcast chunks indexed" },
        { x: 660, c: C.orange, label: "news chunks indexed" }
      ]);
      ct.set(["1,669", "3,197"]);
      return { update: function (t) {
        dot.setAttribute("cy", lerp(150, 330, ease(frac(t * 0.4))));
        for (var k = 0; k < 3; k++) {
          var o = ease(clamp(t * 1.2 - k * 0.3, 0, 1));
          lgs[k * 2].setAttribute("opacity", o);
          lgs[k * 2 + 1].setAttribute("opacity", o);
        }
      } };
    });

  /* ---------- scene 3: the graph and its communities ---------- */
  step("Reconciled graph, then Leiden splits it into communities",
    "hierarchical levels C0 (root) to C3 (finest) become four query conditions",
    function (g) {
      var frac = function (x) { return x - Math.floor(x); };
      var cl = [
        { c: C.teal, cx: 170, cy: 200, pts: [[120, 170], [180, 150], [210, 200], [160, 240], [110, 220]] },
        { c: C.orange, cx: 400, cy: 170, pts: [[360, 140], [420, 130], [450, 180], [390, 210], [350, 190]] },
        { c: C.blue, cx: 300, cy: 320, pts: [[250, 300], [310, 290], [340, 340], [280, 370], [240, 350]] },
        { c: C.red, cx: 530, cy: 300, pts: [[490, 270], [550, 260], [580, 310], [520, 340], [480, 320]] }
      ];
      var hulls = [], nodes = [];
      for (var i = 0; i < 4; i++) {
        hulls.push(S("circle", { cx: cl[i].cx, cy: cl[i].cy, r: 78, fill: cl[i].c, opacity: 0, "fill-opacity": 0.14, stroke: cl[i].c, "stroke-width": 1.4 }, g));
        for (var j = 0; j < cl[i].pts.length; j++) {
          nodes.push({ el: S("circle", { cx: cl[i].pts[j][0], cy: cl[i].pts[j][1], r: 6, fill: cl[i].c }, g),
            d: i * 0.12 + j * 0.04 });
        }
      }
      var eL = [];
      var pairs = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [5, 6], [6, 7], [7, 8], [8, 9], [9, 5],
                   [10, 11], [11, 12], [12, 13], [13, 14], [14, 10], [15, 16], [16, 17], [17, 18], [18, 19], [19, 15],
                   [2, 6], [7, 11], [12, 16]];
      for (var p = 0; p < pairs.length; p++) {
        var a = nodes[pairs[p][0]], b = nodes[pairs[p][1]];
        eL.push(S("line", { x1: a.el.getAttribute("cx"), y1: a.el.getAttribute("cy"),
          x2: b.el.getAttribute("cx"), y2: b.el.getAttribute("cy"),
          stroke: C.dim, "stroke-width": 1.1, opacity: 0 }, g));
      }
      TX(g, 760, 160, "exact string matching", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 760, 182, "merges duplicate entities;", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 760, 200, "repeated relations =", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 760, 218, "weighted edges", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 760, 260, "claims hang on as covariates", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var ct = makeCounters(g, [
        { x: 300, c: C.teal, label: "community levels evaluated" },
        { x: 660, c: C.orange, label: "indexing the podcast corpus took" }
      ]);
      ct.set(["4 (C0-C3)", "281 min"]);
      return { update: function (t) {
        for (var k = 0; k < nodes.length; k++) {
          nodes[k].el.setAttribute("opacity", ease(clamp(t * 1.6 - nodes[k].d, 0, 1)));
        }
        var eo = ease(clamp(t * 1.4 - 0.5, 0, 1));
        for (var e = 0; e < eL.length; e++) eL[e].setAttribute("opacity", eo);
        for (var h = 0; h < hulls.length; h++) {
          hulls[h].setAttribute("opacity", ease(clamp(t * 1.2 - 0.9 - h * 0.15, 0, 1)));
        }
      } };
    });

  /* ---------- scene 4: hierarchical community summaries ---------- */
  step("Community summaries packed bottom-up to the 8k-token window",
    "leaf summaries lead with edges ordered by combined endpoint degree; claims come last",
    function (g) {
      var rowsA = ["node desc: high degree first", "edge desc: high degree first", "edge desc: next degree", "claims (covariates)"];
      var rowsB = ["node desc: high degree first", "edge desc: high degree first", "claims (covariates)"];
      var la = [], lb = [];
      for (var i = 0; i < 4; i++) {
        la.push(TX(g, 70, 172 + i * 34, rowsA[i], { "font-size": 12, fill: C.ink, opacity: 0 }));
      }
      for (var j = 0; j < 3; j++) {
        lb.push(TX(g, 70, 332 + j * 32, rowsB[j], { "font-size": 12, fill: C.ink, opacity: 0 }));
      }
      S("rect", { x: 50, y: 120, width: 320, height: 160, rx: 10, fill: "none", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 60, 140, "leaf community A", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      S("rect", { x: 50, y: 286, width: 320, height: 116, rx: 10, fill: "none", stroke: C.orange, "stroke-width": 1.4 }, g);
      TX(g, 60, 306, "leaf community B", { "font-size": 13, fill: C.orange, "font-weight": 700 });
      S("rect", { x: 450, y: 120, width: 200, height: 284, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g);
      TX(g, 550, 108, "8k-token budget", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      var bar = S("rect", { x: 462, y: 132, width: 176, height: 260, rx: 6, fill: C.blue, opacity: 0.35 }, g);
      S("line", { x1: 450, y1: 150, x2: 650, y2: 150, stroke: C.red, "stroke-width": 1.4 }, g);
      TX(g, 668, 154, "limit", { "font-size": 11, fill: C.red });
      S("rect", { x: 720, y: 180, width: 190, height: 150, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 815, 225, "parent level", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 815, 252, "child summaries", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 815, 272, "substituted upward", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 815, 300, "until the pack fits", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 374, y1: 200, x2: 712, y2: 240, stroke: C.sub, "stroke-width": 1.4 }, g);
      S("polygon", { points: "718,241 704,236 708,249", fill: C.sub }, g);
      S("line", { x1: 374, y1: 356, x2: 712, y2: 280, stroke: C.sub, "stroke-width": 1.4 }, g);
      S("polygon", { points: "718,279 704,284 708,271", fill: C.sub }, g);
      var ct = makeCounters(g, [
        { x: 300, c: C.teal, label: "C0 summary units (podcast)" },
        { x: 660, c: C.orange, label: "source chunks (podcast)" }
      ]);
      ct.set(["34", "1,669"]);
      return { update: function (t) {
        for (var k = 0; k < 4; k++) la[k].setAttribute("opacity", ease(clamp(t * 1.3 - k * 0.22, 0, 1)));
        for (var m = 0; m < 3; m++) lb[m].setAttribute("opacity", ease(clamp(t * 1.3 - 0.9 - m * 0.22, 0, 1)));
        bar.setAttribute("height", 260 * ease(clamp(t * 0.8, 0, 0.86)));
        bar.setAttribute("y", 132 + 260 - 260 * ease(clamp(t * 0.8, 0, 0.86)));
      } };
    });

  /* ---------- scene 5: map-reduce query answering ---------- */
  step("Query time: map partial answers, score them 0-100, reduce",
    "score-0 partials drop out; survivors sorted by score fill the context window",
    function (g) {
      var scores = [82, 0, 64, 91, 37];
      var cards = [], notes = [];
      for (var i = 0; i < 5; i++) {
        var x = 60 + i * 150;
        cards.push(S("rect", { x: x, y: 140, width: 130, height: 86, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.3 }, g));
        notes.push(TX(g, x + 65, 176, "partial " + (i + 1), { "font-size": 12, fill: C.sub, "text-anchor": "middle" }));
        notes.push(TX(g, x + 65, 208, "", { "font-size": 20, fill: C.ink, "text-anchor": "middle", "font-weight": 800 }));
      }
      TX(g, 480, 122, "shuffled community summaries, batched to the context window",
        { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 250, "helpfulness score per partial answer (illustrative values)",
        { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var sorted = [91, 82, 64, 37];
      var scards = [];
      for (var s = 0; s < 4; s++) {
        scards.push(S("rect", { x: 90 + s * 120, y: 330, width: 100, height: 44, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
        scards.push(TX(g, 140 + s * 120, 358, String(sorted[s]), { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 800, opacity: 0 }));
      }
      TX(g, 606, 338, "sorted desc, packed", { "font-size": 12, fill: C.sub });
      S("rect", { x: 760, y: 320, width: 150, height: 64, rx: 8, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 835, 348, "global", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 835, 370, "answer", { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      S("line", { x1: 600, y1: 352, x2: 752, y2: 352, stroke: C.sub, "stroke-width": 1.4 }, g);
      S("polygon", { points: "758,352 744,345 744,359", fill: C.sub }, g);
      var ct = makeCounters(g, [
        { x: 300, c: C.blue, label: "helpfulness score range" },
        { x: 660, c: C.teal, label: "context window everywhere" }
      ]);
      ct.set(["0-100", "8k tokens"]);
      return { update: function (t) {
        for (var k = 0; k < 5; k++) {
          var o = ease(clamp(t * 1.4 - k * 0.15, 0, 1));
          notes[k * 2 + 1].textContent = String(Math.round(scores[k] * ease(clamp(t * 1.2 - k * 0.15, 0, 1))));
          if (scores[k] === 0) {
            cards[k].setAttribute("opacity", 1 - ease(clamp(t - 1.2, 0, 1)));
            notes[k * 2].setAttribute("opacity", 1 - ease(clamp(t - 1.2, 0, 1)));
            notes[k * 2 + 1].setAttribute("opacity", 1 - ease(clamp(t - 1.2, 0, 1)));
            notes[k * 2 + 1].textContent = "0";
          }
          cards[k].setAttribute("stroke", scores[k] === 0 ? C.red : C.teal);
        }
        for (var s = 0; s < 4; s++) {
          var so = ease(clamp(t * 1.1 - 1.4 - s * 0.12, 0, 1));
          scards[s * 2].setAttribute("opacity", so);
          scards[s * 2 + 1].setAttribute("opacity", so);
        }
      } };
    });

  /* ---------- scene 6: headline results ---------- */
  step("Headline: whole-corpus answers at a fraction of the tokens",
    "comprehensiveness win rates over TS, and C0 query tokens against source-text map-reduce",
    function (g) {
      var bars = [
        { x: 90, lab: "Podcast C2 vs TS", v: 57, c: C.teal },
        { x: 210, lab: "News C3 vs TS", v: 64, c: C.teal },
        { x: 330, lab: "Podcast C0 vs SS", v: 72, c: C.blue },
        { x: 450, lab: "News C0 vs SS", v: 72, c: C.blue }
      ];
      TX(g, 330, 118, "comprehensiveness win rate (%)", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      S("line", { x1: 70, y1: 360, x2: 510, y2: 360, stroke: C.dim, "stroke-width": 1.2 }, g);
      var rects = [], vals = [];
      for (var i = 0; i < bars.length; i++) {
        rects.push(S("rect", { x: bars[i].x, y: 360, width: 60, height: 0, fill: bars[i].c }, g));
        vals.push(TX(g, bars[i].x + 30, 350, "", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 800 }));
        TX(g, bars[i].x + 30, 382, bars[i].lab, { "font-size": 10, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 70, y1: 360 - 2.2 * 50, x2: 510, y2: 360 - 2.2 * 50, stroke: C.red, "stroke-width": 1.2, "stroke-dasharray": "4 4" }, g);
      TX(g, 520, 360 - 2.2 * 50 + 4, "50% = tie", { "font-size": 11, fill: C.red });
      TX(g, 760, 118, "query tokens as % of max (podcast)", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var tA = S("rect", { x: 640, y: 360, width: 70, height: 0, fill: C.dim }, g);
      var tB = S("rect", { x: 790, y: 360, width: 70, height: 0, fill: C.orange }, g);
      TX(g, 675, 382, "TS (map-reduce)", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      TX(g, 825, 382, "C0 root summaries", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      var vA = TX(g, 675, 350, "100%", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      var vB = TX(g, 825, 350, "2.6%", { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      S("line", { x1: 620, y1: 360, x2: 880, y2: 360, stroke: C.dim, "stroke-width": 1.2 }, g);
      var ct = makeCounters(g, [
        { x: 300, c: C.teal, label: "C0 win rate over vector RAG, news" },
        { x: 660, c: C.orange, label: "C0 share of TS query tokens" }
      ]);
      ct.set(["72 / 62 %", "2.6 %"]);
      return { update: function (t) {
        for (var k = 0; k < bars.length; k++) {
          var h = 2.2 * bars[k].v * ease(clamp(t * 1.1 - k * 0.15, 0, 1));
          rects[k].setAttribute("height", h);
          rects[k].setAttribute("y", 360 - h);
          vals[k].setAttribute("y", 360 - h - 8);
          vals[k].textContent = Math.round(bars[k].v * ease(clamp(t * 1.1 - k * 0.15, 0, 1))) + "%";
        }
        var hA = 220 * ease(clamp(t * 1.1 - 0.6, 0, 1));
        tA.setAttribute("height", hA); tA.setAttribute("y", 360 - hA);
        vA.setAttribute("y", 360 - hA - 8);
        var hB = Math.max(3, 220 * 0.026) * ease(clamp(t * 1.1 - 0.8, 0, 1));
        tB.setAttribute("height", hB); tB.setAttribute("y", 360 - hB);
        vB.setAttribute("y", 360 - hB - 8);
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
TX(svg, 40, 54, "GraphRAG: From Local to Global", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Edge et al. - arXiv 2024 - a graph index of the whole corpus answers whole-corpus questions", { "font-size": 15, fill: C.sub });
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
