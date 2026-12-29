/* subgraph-qa-emnlp2014 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/subgraph-qa-emnlp2014.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) opens paused on that step.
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
  /* staggered window: 0 before a, 0..1 inside, 1 after b */
  function win(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- scene registry ---------- */
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function head(g, str) { TX(g, 40, 148, str, { "font-size": 22, "font-weight": 700, fill: C.ink }); }
  function mono(str) { return { "font-family": "ui-monospace,SFMono-Regular,Menlo,monospace", fill: C.ink }; }

  /* ================================================================
   * Scene 1 — task: entity linking + KB statistics
   * ============================================================== */
  step(
    "Question answering over a knowledge base: link the question's entity in Freebase, then pick the answer entity out of 2.15M candidates — no query language, no retrieval step.",
    "Goal: score every candidate answer entity and pick the best one.",
    function (g) {
      head(g, "One question in, one Freebase entity out");

      /* question card */
      var q = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 180, width: 380, height: 130, rx: 12, fill: "#151b23", stroke: C.line }, q);
      TX(q, 70, 210, "question q", { "font-size": 13.5, fill: C.dim });
      TX(q, 70, 244, "\u201cWhere is Madonna buried?\u201d", Object.assign({}, mono(""), { "font-size": 19, fill: C.ink }));
      var link = S("g", { opacity: 0 }, q);
      S("line", { x1: 105, y1: 254, x2: 105, y2: 322, stroke: C.orange, "stroke-width": 2 }, link);

      /* entity chip */
      var e = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 330, width: 380, height: 52, rx: 10, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, e);
      TX(e, 70, 362, "entity: /people/person/Madonna", Object.assign({}, mono(""), { "font-size": 15.5, fill: C.teal }));

      /* stats panel */
      var st = S("g", { opacity: 0 }, g);
      S("rect", { x: 480, y: 180, width: 430, height: 202, rx: 12, fill: "#151b23", stroke: C.line }, st);
      TX(st, 500, 212, "Freebase subset — the knowledge base", { "font-size": 14, fill: C.dim });
      var r1 = S("g", { opacity: 0 }, st);
      TX(r1, 500, 248, "14,790,259", Object.assign({}, mono(""), { "font-size": 20, fill: C.blue }));
      TX(r1, 650, 248, "triples (subject, relation, object)", { "font-size": 14.5 });
      var r2 = S("g", { opacity: 0 }, st);
      TX(r2, 500, 286, "2,154,345", Object.assign({}, mono(""), { "font-size": 20, fill: C.blue }));
      TX(r2, 650, 286, "entities — the answer pool", { "font-size": 14.5 });
      var r3 = S("g", { opacity: 0 }, st);
      TX(r3, 500, 324, "7,210", Object.assign({}, mono(""), { "font-size": 20, fill: C.blue }));
      TX(r3, 650, 324, "relations linking them", { "font-size": 14.5 });
      TX(st, 500, 362, "benchmark: WebQuestions — 5,810 natural QA pairs", { "font-size": 14 });

      /* goal strip */
      var goal = S("g", { opacity: 0 }, g);
      S("rect", { x: 480, y: 402, width: 430, height: 72, rx: 10, fill: "#151b23", stroke: C.orange }, goal);
      TX(goal, 500, 432, "No SPARQL, no search ranking.", { "font-size": 15.5, fill: C.ink });
      TX(goal, 500, 456, "Just a similarity score between q and candidate a.", { "font-size": 14.5 });

      return { update: function (t) {
        q.setAttribute("opacity", win(t, 0.04, 0.2));
        link.setAttribute("opacity", win(t, 0.2, 0.32));
        e.setAttribute("opacity", win(t, 0.28, 0.42));
        st.setAttribute("opacity", win(t, 0.34, 0.48));
        r1.setAttribute("opacity", win(t, 0.42, 0.54));
        r2.setAttribute("opacity", win(t, 0.52, 0.64));
        r3.setAttribute("opacity", win(t, 0.6, 0.72));
        goal.setAttribute("opacity", win(t, 0.74, 0.88));
      } };
    }
  );

  /* ================================================================
   * Scene 2 — three answer representations
   * ============================================================== */
  step(
    "The same answer can be encoded three ways: the single entity, the path from question entity to answer, or the subgraph — the path plus every fact touching the answer.",
    "Richer answers carry more signal — the subgraph wins.",
    function (g) {
      head(g, "Three ways to encode one answer");

      var panel = function (x, w, color, name, note) {
        var grp = S("g", { opacity: 0 }, g);
        S("rect", { x: x, y: 176, width: w, height: 260, rx: 12, fill: "#12161d", stroke: color, "stroke-width": color === C.teal ? 2 : 1 }, grp);
        TX(grp, x + w / 2, 206, name, { x: x + w / 2, fill: color, "font-size": 16.5, "font-weight": 700, "text-anchor": "middle" });
        TX(grp, x + w / 2, 418, note, { x: x + w / 2, "font-size": 13, "text-anchor": "middle" });
        return grp;
      };
      var node = function (p, x, y, label, color, r) {
        S("circle", { cx: x, cy: y, r: r || 16, fill: "#151b23", stroke: color, "stroke-width": 2 }, p);
        TX(p, x, y + 4.5, label, { x: x, "text-anchor": "middle", fill: C.ink, "font-size": 12.5, "font-weight": 700 });
      };

      /* P1 — single entity */
      var p1 = panel(50, 270, C.grey, "Single entity", "just the answer entity e_a");
      node(p1, 185, 300, "e_a", C.blue, 20);
      TX(p1, 185, 352, "answer only — context ignored", { x: 185, "font-size": 12.5, "text-anchor": "middle", fill: C.dim });

      /* P2 — path */
      var p2 = panel(350, 260, C.blue, "Path", "relation chain e_q \u2192 e_a");
      S("line", { x1: 431, y1: 300, x2: 529, y2: 300, stroke: C.dim, "stroke-width": 2 }, p2);
      TX(p2, 480, 286, "/place_of_birth", { x: 480, "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      node(p2, 415, 300, "e_q", C.orange);
      node(p2, 545, 300, "e_a", C.blue);

      /* P3 — subgraph */
      var p3 = panel(640, 270, C.teal, "Subgraph (ours)", "path + everything touching e_a");
      S("line", { x1: 762, y1: 248, x2: 786, y2: 288, stroke: C.dim, "stroke-width": 2 }, p3);
      S("line", { x1: 798, y1: 312, x2: 850, y2: 348, stroke: C.teal, "stroke-width": 2 }, p3);
      S("line", { x1: 776, y1: 318, x2: 730, y2: 356, stroke: C.teal, "stroke-width": 2 }, p3);
      S("line", { x1: 802, y1: 296, x2: 862, y2: 262, stroke: C.teal, "stroke-width": 2 }, p3);
      node(p3, 750, 236, "e_q", C.orange, 15);
      node(p3, 790, 302, "e_a", C.teal, 17);
      node(p3, 866, 356, "x", C.teal, 12);
      node(p3, 718, 364, "x", C.teal, 12);
      node(p3, 872, 254, "x", C.teal, 12);
      TX(p3, 862, 332, "facts about e_a", { "font-size": 11.5, fill: C.dim });

      /* dictionary strip */
      var dic = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 448, width: 860, height: 36, rx: 8, fill: "#151b23", stroke: C.line }, dic);
      TX(dic, 480, 472, "entity dictionary doubled: N = N_W + 2\u00b7N_S  (words + entities on question side and answer side)",
        { x: 480, "text-anchor": "middle", "font-size": 14.5, fill: C.ink });

      var cols = [p1, p2, p3];
      return { update: function (t) {
        for (var i = 0; i < 3; i++) cols[i].setAttribute("opacity", win(t, 0.05 + i * 0.17, 0.25 + i * 0.17));
        dic.setAttribute("opacity", win(t, 0.62, 0.78));
      } };
    }
  );
  /* ================================================================
   * Scene 3 — shared embedding + dot-product scoring
   * ============================================================== */
  step(
    "Question and answer subgraph each become a bag of n-grams, both pass through ONE shared embedding matrix W, and the match is a single dot product.",
    "S(q, a) = f(q)\u1d40 g(a) — one dot product decides the answer.",
    function (g) {
      head(g, "Embed both sides, compare with a dot product");

      var vbars = function (p, x, y, color) {
        var hs = [14, 26, 8, 30, 18, 24, 10, 20];
        for (var i = 0; i < 8; i++)
          S("rect", { x: x + i * 12, y: y + 30 - hs[i], width: 8, height: hs[i], rx: 2, fill: color }, p);
      };

      /* inputs */
      var qf = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 196, width: 250, height: 76, rx: 10, fill: "#151b23", stroke: C.orange }, qf);
      TX(qf, 175, 226, "\u03c6(q) — bag of n-grams", { x: 175, "text-anchor": "middle", fill: C.orange, "font-size": 15, "font-weight": 700 });
      TX(qf, 175, 252, "sparse word features", { x: 175, "text-anchor": "middle", "font-size": 12.5 });
      var af = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 352, width: 250, height: 76, rx: 10, fill: "#151b23", stroke: C.teal }, af);
      TX(af, 175, 382, "\u03c8(a) — bag of subgraph", { x: 175, "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700 });
      TX(af, 175, 408, "path words + relation ids", { x: 175, "text-anchor": "middle", "font-size": 12.5 });

      /* shared W */
      var w = S("g", { opacity: 0 }, g);
      S("rect", { x: 370, y: 252, width: 140, height: 120, rx: 12, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, w);
      TX(w, 440, 300, "W", { x: 440, "text-anchor": "middle", fill: C.teal, "font-size": 30, "font-weight": 800 });
      TX(w, 440, 328, "shared matrix", { x: 440, "text-anchor": "middle", "font-size": 12.5 });
      TX(w, 440, 348, "k = 64\u2013256 dims", { x: 440, "text-anchor": "middle", "font-size": 12.5, fill: C.dim });
      S("line", { x1: 300, y1: 234, x2: 370, y2: 278, stroke: C.dim, "stroke-width": 2 }, w);
      S("line", { x1: 300, y1: 390, x2: 370, y2: 346, stroke: C.dim, "stroke-width": 2 }, w);

      /* outputs */
      var fq = S("g", { opacity: 0 }, g);
      vbars(fq, 572, 226, C.orange);
      TX(fq, 612, 288, "f(q)", { x: 612, "text-anchor": "middle", fill: C.orange, "font-size": 15, "font-weight": 700 });
      S("line", { x1: 510, y1: 278, x2: 566, y2: 252, stroke: C.dim, "stroke-width": 2 }, fq);
      var ga = S("g", { opacity: 0 }, g);
      vbars(ga, 572, 382, C.teal);
      TX(ga, 612, 444, "g(a)", { x: 612, "text-anchor": "middle", fill: C.teal, "font-size": 15, "font-weight": 700 });
      S("line", { x1: 510, y1: 346, x2: 566, y2: 408, stroke: C.dim, "stroke-width": 2 }, ga);

      /* dot badge */
      var dot = S("g", { opacity: 0 }, g);
      S("rect", { x: 720, y: 288, width: 190, height: 76, rx: 12, fill: "#151b23", stroke: C.purple, "stroke-width": 2 }, dot);
      TX(dot, 815, 322, "S(q,a) = f(q)\u1d40g(a)", { x: 815, "text-anchor": "middle", fill: C.purple, "font-size": 18, "font-weight": 700 });
      TX(dot, 815, 348, "same space, one multiply", { x: 815, "text-anchor": "middle", "font-size": 12.5 });
      S("line", { x1: 672, y1: 250, x2: 738, y2: 300, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "4 4" }, dot);
      S("line", { x1: 672, y1: 404, x2: 738, y2: 352, stroke: C.dim, "stroke-width": 2, "stroke-dasharray": "4 4" }, dot);

      return { update: function (t) {
        qf.setAttribute("opacity", win(t, 0.04, 0.18));
        af.setAttribute("opacity", win(t, 0.14, 0.28));
        w.setAttribute("opacity", win(t, 0.3, 0.44));
        fq.setAttribute("opacity", win(t, 0.46, 0.6));
        ga.setAttribute("opacity", win(t, 0.54, 0.68));
        dot.setAttribute("opacity", win(t, 0.72, 0.86));
      } };
    }
  );

  /* ================================================================
   * Scene 4 — training: margin loss, negatives, Hogwild!
   * ============================================================== */
  step(
    "Training pairs each correct answer with negatives — half graph-neighbors, half random entities — and pushes them apart by a margin. Parallel Hogwild! SGD keeps it fast.",
    "Margin loss: the answer must beat its negatives by m = 0.1.",
    function (g) {
      head(g, "Learn the space with a margin, not just a label");

      /* left: loss */
      var L = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 180, width: 430, height: 290, rx: 12, fill: "#12161d", stroke: C.line }, L);
      TX(L, 70, 212, "margin loss (per pair)", { "font-size": 14, fill: C.dim });
      TX(L, 70, 246, "max(0, m \u2212 S(q,a\u207a) + S(q,a\u207b))", Object.assign({}, mono(""), { "font-size": 19 }));
      TX(L, 70, 274, "m = 0.1 — the gap that must be beaten", { "font-size": 13.5 });
      /* number line: neg score, margin, pos score */
      var base = 360;
      S("line", { x1: 90, y1: base, x2: 440, y2: base, stroke: C.line, "stroke-width": 2 }, L);
      S("circle", { cx: 170, cy: base, r: 7, fill: C.grey }, L);
      TX(L, 170, base + 26, "S(q,a\u207b)", { x: 170, "text-anchor": "middle", "font-size": 13 });
      S("circle", { cx: 330, cy: base, r: 7, fill: C.teal }, L);
      TX(L, 330, base + 26, "S(q,a\u207a)", { x: 330, "text-anchor": "middle", "font-size": 13 });
      var gap = S("g", { opacity: 0 }, L);
      S("line", { x1: 170, y1: base - 24, x2: 330, y2: base - 24, stroke: C.teal, "stroke-width": 2 }, gap);
      TX(gap, 250, base - 34, "gap \u2265 m = 0.1  \u2192  loss 0", { x: 250, "text-anchor": "middle", "font-size": 13.5, fill: C.teal });
      TX(L, 70, 432, "once the gap clears m, gradients switch off — no overfitting", { "font-size": 13, fill: C.dim });

      /* right: negatives */
      var R = S("g", { opacity: 0 }, g);
      S("rect", { x: 510, y: 180, width: 400, height: 290, rx: 12, fill: "#12161d", stroke: C.line }, R);
      TX(R, 530, 212, "sampling negatives a\u207b", { "font-size": 14, fill: C.dim });
      S("circle", { cx: 620, cy: 290, r: 15, fill: "#12241f", stroke: C.teal, "stroke-width": 2 }, R);
      TX(R, 620, 295, "a\u207a", { x: 620, "text-anchor": "middle", fill: C.teal, "font-size": 13.5, "font-weight": 700 });
      S("circle", { cx: 700, cy: 240, r: 11, fill: "#151b23", stroke: C.grey, "stroke-width": 2 }, R);
      S("circle", { cx: 710, cy: 340, r: 11, fill: "#151b23", stroke: C.grey, "stroke-width": 2 }, R);
      S("line", { x1: 634, y1: 282, x2: 690, y2: 248, stroke: C.grey, "stroke-width": 2 }, R);
      S("line", { x1: 634, y1: 300, x2: 700, y2: 334, stroke: C.grey, "stroke-width": 2 }, R);
      TX(R, 760, 262, "50% neighbors", { "font-size": 13.5 });
      TX(R, 760, 282, "(hard, informative)", { "font-size": 12, fill: C.dim });
      S("circle", { cx: 850, cy: 350, r: 11, fill: "#151b23", stroke: C.red, "stroke-width": 2 }, R);
      S("line", { x1: 636, y1: 298, x2: 838, y2: 346, stroke: C.red, "stroke-width": 2, "stroke-dasharray": "4 4" }, R);
      TX(R, 700, 402, "50% random KB entities", { "font-size": 13.5 });
      TX(R, 530, 432, "near misses early in training keep gradients alive", { "font-size": 13, fill: C.dim });

      /* hogwild strip */
      var B = S("g", { opacity: 0 }, g);
      S("rect", { x: 50, y: 486, width: 860, height: 0 }, B);
      TX(B, 70, 458, "Hogwild! SGD — parallel, lock-free", { "font-size": 13, fill: C.dim });
      return { update: function (t) {
        L.setAttribute("opacity", win(t, 0.05, 0.22));
        gap.setAttribute("opacity", win(t, 0.34, 0.5));
        R.setAttribute("opacity", win(t, 0.44, 0.62));
        B.setAttribute("opacity", win(t, 0.66, 0.8));
      } };
    }
  );
  step(
    "Pruning keeps scoring tractable; subgraph embeddings then reach 39.2 F1 — close to the ensemble, with the best P@1 (40.4).",
    "Table 3 — WebQuestions test set (F1, Berant).",
    function (g) {
      head(g, "Prune first, then score — and win");

      /* left: pruning rules */
      S("rect", { x: 50, y: 180, width: 300, height: 290, rx: 12, fill: "#141b23", stroke: C.line }, g);
      TX(g, 70, 216, "Scoring all 2.15M entities is", { "font-size": 15, "font-weight": 700, fill: C.ink });
      TX(g, 70, 238, "impossible — so prune first:", { "font-size": 15, "font-weight": 700, fill: C.ink });
      var rows = [
        ["1", "keep only the top-10 relations"],
        ["2", "\u2264 100 candidate subgraph paths"],
        ["3", "\u00d71.5 boost on 1-hop answers"]
      ];
      var rowGs = rows.map(function (r, i) {
        var rg = S("g", { opacity: 0 }, g);
        S("circle", { cx: 82, cy: 288 + i * 52, r: 14, fill: C.teal }, rg);
        TX(rg, 82, 293 + i * 52, r[0], { "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: "#04211a" });
        TX(rg, 106, 293 + i * 52, r[1], { "font-size": 14, fill: C.sub });
        return rg;
      });
      var noteL = TX(g, 70, 446, "\u2192 search space small enough to train", { "font-size": 13, fill: C.dim, opacity: 0 });

      /* right: Table 3 bars */
      TX(g, 652, 196, "F1 (Berant) — WebQuestions test (Table 3)", { "text-anchor": "middle", "font-size": 15, "font-weight": 700, fill: C.ink });
      var data = [
        ["Berant'13", 31.4, C.grey],
        ["Yao'14", 33.0, C.grey],
        ["B&L'14", 39.9, C.grey],
        ["Subgraph+C2", 39.2, C.teal],
        ["Ensemble", 41.8, C.grey]
      ];
      S("line", { x1: 420, y1: 450, x2: 900, y2: 450, stroke: C.line }, g);
      var bars = data.map(function (d, i) {
        var x = 436 + i * 96;
        var h = (d[1] - 25) * 13;
        var rect = S("rect", { x: x, y: 450, width: 64, height: 0, rx: 4, fill: d[2] }, g);
        var val = TX(g, x + 32, 450 - h - 8, d[1].toFixed(1), { "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: d[2] === C.teal ? C.teal : C.sub, opacity: 0 });
        TX(g, x + 32, 472, d[0], { "text-anchor": "middle", "font-size": 12, fill: d[2] === C.teal ? C.ink : C.dim });
        return { rect: rect, val: val, h: h };
      });
      TX(g, 756, 490, "P@1 40.4 — best single model", { "text-anchor": "middle", "font-size": 11, fill: C.teal });

      return { update: function (t) {
        rowGs.forEach(function (rg, i) { rg.setAttribute("opacity", win(t, 0.08 + i * 0.1, 0.22 + i * 0.1)); });
        noteL.setAttribute("opacity", win(t, 0.4, 0.55));
        bars.forEach(function (b, i) {
          var w = win(t, 0.18 + i * 0.09, 0.5 + i * 0.09);
          var h = b.h * w;
          b.rect.setAttribute("height", h);
          b.rect.setAttribute("y", 450 - h);
          b.val.setAttribute("opacity", w > 0.85 ? 1 : 0);
        });
      } };
    }
  );

  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) { try { el._pwaDestroy(); } catch (e) {} }
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.borderRadius = "14px";
    root.style.overflow = "hidden";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Question Answering with Subgraph Embeddings", { fill: C.ink, "font-size": 27, "font-weight": 800 });
    TX(svg, 40, 84, "Bordes · Chopra · Weston — EMNLP 2014 · embedding subgraphs to answer KB questions", { "font-size": 17 });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var api = st.build(g);
      return { g: g, st: st, api: api };
    });

    /* controls */
    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#11161d;border-top:1px solid " + C.line + ";font:14px/1.4 system-ui,sans-serif;color:" + C.sub + "}" +
      ".pwa-ctl button{min-height:44px;padding:8px 16px;border-radius:8px;border:1px solid " + C.line + ";background:#1a222c;color:" + C.ink + ";font-size:14px;cursor:pointer}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;border-color:#3b82f6;color:#fff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;border-color:#2dd4bf;color:#04211a}" +
      ".pwa-ctl .pwa-cap{flex:1 1 240px;min-width:0}" +
      ".pwa-ctl .pwa-ind{white-space:nowrap;color:" + C.dim + "}";
    document.head.appendChild(style);
    var bar = document.createElement("div");
    bar.className = "pwa-ctl";
    bar.innerHTML =
      '<button class="pwa-nav" type="button">◀ Prev</button>' +
      '<button class="pwa-play" type="button">Pause</button>' +
      '<button class="pwa-nav" type="button">Next ▶</button>' +
      '<div class="pwa-cap"></div><div class="pwa-ind"></div>';
    root.appendChild(bar);
    var bPrev = bar.children[0], bPlay = bar.children[1], bNext = bar.children[2];
    var capTx = bar.querySelector(".pwa-cap"), indTx = bar.querySelector(".pwa-ind");

    var qs = new URLSearchParams(location.search);
    var q = parseInt(qs.get("step"), 10);
    var idx = (!isNaN(q) && q >= 1 && q <= scenes.length) ? q - 1 : 0;
    var t = 1, playing = false, last = 0, raf = 0;
    if (!isNaN(q)) playing = false;
    else if (!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? null : "none");
      var sc = scenes[idx];
      sc.api.update(clamp(t, 0, 1));
      footerTx.textContent = sc.st.footer;
      capTx.textContent = sc.st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPlay.addEventListener("click", function () {
      playing = !playing; last = 0;
      bPlay.textContent = playing ? "Pause" : "Play";
    });
    bPrev.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); });
    bNext.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = 1; render(); });

    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      if (style.parentNode) style.parentNode.removeChild(style);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();