/* gatv2-iclr2022 — animated explainer for Brody, Alon, Yahav,
 * ICLR 2022, "How Attentive are Graph Attention Networks?" (arXiv 2105.14491).
 * Scenes: 1 the GAT score = one shared linear function; 2 static attention
 * heatmap (every query peaks on the same key); 3 GATv2 dynamic heatmap;
 * 4 DICTIONARYLOOKUP synthetic benchmark; 5 robustness to structural noise;
 * 6 headline: GATv2 >= GAT on all 12 benchmarks.
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  function S(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };
  function TX(parent, x, y, str, attrs) {
    var t = S("text", Object.assign({ x: x, y: y, fill: C.sub, "font-size": 16 }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
  function fade(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  function arrow(g, x1, y1, x2, y2, col) {
    var grp = S("g", { opacity: 0 }, g);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col || C.dim, "stroke-width": 2 }, grp);
    var a = Math.atan2(y2 - y1, x2 - x1);
    S("path", {
      d: "M" + x2 + " " + y2 + " L" + (x2 - 8 * Math.cos(a - 0.5)) + " " + (y2 - 8 * Math.sin(a - 0.5)) +
         " L" + (x2 - 8 * Math.cos(a + 0.5)) + " " + (y2 - 8 * Math.sin(a + 0.5)) + " Z",
      fill: col || C.dim
    }, grp);
    return grp;
  }
  function box(g, x, y, w, h, lines, col) {
    S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col || C.line, "stroke-width": 2 }, g);
    var out = [];
    lines.forEach(function (ln, i) {
      out.push(TX(g, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20 + 5, ln,
        { "font-size": 15, fill: C.ink, "text-anchor": "middle" }));
    });
    return out;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* shared: 4x4 attention heatmap. vals[row][col] in [0,1]; returns cell rects */
  function heatGrid(g, x0, y0, cell, vals, rowLab, colLab) {
    var cells = [], r, c;
    for (c = 0; c < 4; c++) {
      TX(g, x0 + c * cell + cell / 2, y0 - 12, colLab[c],
        { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
    }
    for (r = 0; r < 4; r++) {
      TX(g, x0 - 14, y0 + r * cell + cell / 2 + 5, rowLab[r],
        { "font-size": 14, fill: C.sub, "text-anchor": "end" });
      cells.push([]);
      for (c = 0; c < 4; c++) {
        cells[r].push(S("rect", {
          x: x0 + c * cell + 2, y: y0 + r * cell + 2, width: cell - 4, height: cell - 4,
          rx: 4, fill: C.teal, opacity: 0
        }, g));
      }
    }
    return cells;
  }
  function setHeat(cells, t, vals) {
    for (var r = 0; r < 4; r++) {
      var rowOp = fade(t, 0.12 + r * 0.13, 0.3 + r * 0.13);
      for (var c = 0; c < 4; c++) {
        cells[r][c].setAttribute("opacity", (rowOp * (0.1 + vals[r][c] * 0.8)).toFixed(3));
      }
    }
  }

  /* ---- scene 1: the GAT score is one shared linear function ---- */
  step("GAT scores an edge with one shared linear function of the two nodes",
    "Step 1 — score eᵢⱼ = aᵀ[Whᵢ ‖ Whⱼ]: the same weights a rank every edge",
    function (g) {
      TX(g, 480, 128, "GAT attention score", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var f = S("g", { opacity: 0 }, g);
      box(f, 250, 145, 460, 52, [], C.line);
      TX(f, 480, 178, "eᵢⱼ  =  aᵀ [ W hᵢ ‖ W hⱼ ]",
        { "font-size": 21, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });

      var nodes = S("g", { opacity: 0 }, g);
      S("circle", { cx: 140, cy: 330, r: 30, fill: "#141b23", stroke: C.blue, "stroke-width": 3 }, nodes);
      TX(nodes, 140, 337, "hᵢ", { "font-size": 18, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      TX(nodes, 140, 388, "query node i", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("circle", { cx: 820, cy: 330, r: 30, fill: "#141b23", stroke: C.teal, "stroke-width": 3 }, nodes);
      TX(nodes, 820, 337, "hⱼ", { "font-size": 18, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(nodes, 820, 388, "key node j", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });

      var terms = S("g", { opacity: 0 }, g);
      box(terms, 250, 298, 200, 64, ["a₁ᵀ W hᵢ", "query term"], C.blue);
      box(terms, 510, 298, 200, 64, ["a₂ᵀ W hⱼ", "key term"], C.teal);
      TX(terms, 480, 342, "+", { "font-size": 30, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });

      var aL = arrow(g, 172, 330, 244, 330, C.blue);
      var aR = arrow(g, 788, 330, 716, 330, C.teal);
      var plus = arrow(g, 350, 366, 452, 402, C.dim);
      var plus2 = arrow(g, 610, 366, 508, 402, C.dim);
      var res = S("g", { opacity: 0 }, g);
      box(res, 380, 406, 200, 50, ["score eᵢⱼ"], C.orange);

      var note = S("g", { opacity: 0 }, g);
      TX(note, 480, 480, "split a = [a₁ ‖ a₂] — but it is still ONE shared linear score",
        { "font-size": 15, fill: C.dim, "text-anchor": "middle" });

      return {
        update: function (t) {
          nodes.setAttribute("opacity", fade(t, 0, 0.18));
          f.setAttribute("opacity", fade(t, 0.15, 0.35));
          terms.setAttribute("opacity", fade(t, 0.4, 0.6));
          aL.setAttribute("opacity", fade(t, 0.45, 0.6));
          aR.setAttribute("opacity", fade(t, 0.45, 0.6));
          res.setAttribute("opacity", fade(t, 0.62, 0.76));
          plus.setAttribute("opacity", fade(t, 0.62, 0.76));
          plus2.setAttribute("opacity", fade(t, 0.62, 0.76));
          note.setAttribute("opacity", fade(t, 0.78, 0.92));
        }
      };
    });

  /* ---- scene 2: static attention — every query peaks on the same key ---- */
  step("Static attention: every query row peaks on the same key (k8)",
    "Step 2 — GAT (Fig. 1a): the query term is constant per row, so all queries rank keys identically",
    function (g) {
      TX(g, 40, 128, "GAT attention heatmap (all queries q0…q9)",
        { "font-size": 20, "font-weight": 700, fill: C.ink });
      var vals = [
        [0.15, 0.25, 0.92, 0.2],
        [0.15, 0.25, 0.92, 0.2],
        [0.15, 0.25, 0.92, 0.2],
        [0.15, 0.25, 0.92, 0.2]
      ];
      var cells = heatGrid(g, 210, 175, 54, vals, ["q1", "q2", "q3", "q4"], ["k1", "k2", "k3", "k4"]);
      var hi = S("g", { opacity: 0 }, g);
      for (var r = 0; r < 4; r++) {
        S("rect", { x: 210 + 2 * 54, y: 175 + r * 54, width: 54, height: 54, rx: 4,
          fill: "none", stroke: C.orange, "stroke-width": 3 }, hi);
      }
      TX(hi, 210 + 2 * 54 + 27, 152, "k3", { "font-size": 14, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });

      var txt = S("g", { opacity: 0 }, g);
      TX(txt, 520, 185, "with a = [a₁ ‖ a₂]:", { "font-size": 15, fill: C.sub });
      TX(txt, 520, 213, "s(j) = a₂ᵀ W hⱼ  +  const(i)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(txt, 520, 248, "the query term does not change the ranking,", { "font-size": 15, fill: C.sub });
      TX(txt, 520, 272, "so every row peaks on the same key", { "font-size": 15, fill: C.sub });
      TX(txt, 520, 306, "Fig. 1a: all q0…q9 attend mostly to k8", { "font-size": 15, fill: C.sub });
      var verdict = TX(txt, 520, 350, "→ attention is STATIC (node-agnostic)",
        { "font-size": 17, fill: C.red, "font-weight": 700 });
      var rows = S("g", { opacity: 0 }, g);
      TX(rows, 210, 425, "one ranking of keys for every query", { "font-size": 14, fill: C.dim });

      return {
        update: function (t) {
          setHeat(cells, t, vals);
          hi.setAttribute("opacity", fade(t, 0.68, 0.82));
          txt.setAttribute("opacity", fade(t, 0.3, 0.5));
          verdict.setAttribute("opacity", fade(t, 0.72, 0.86));
          rows.setAttribute("opacity", fade(t, 0.8, 0.95));
        }
      };
    });

  /* ---- scene 3: GATv2 — dynamic attention ---- */
  step("GATv2: the nonlinearity inside makes each query peak on its own key",
    "Step 3 — GATv2 (Fig. 1b): LeakyReLU sits INSIDE the score, so eᵢⱼ depends on both i and j",
    function (g) {
      TX(g, 480, 128, "GATv2:  eᵢⱼ  =  aᵀ LeakyReLU( W [hᵢ ‖ hⱼ] )",
        { "font-size": 19, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var vals = [
        [0.9, 0.2, 0.12, 0.15],
        [0.15, 0.85, 0.2, 0.1],
        [0.12, 0.18, 0.9, 0.14],
        [0.13, 0.12, 0.25, 0.88]
      ];
      var cells = heatGrid(g, 210, 175, 54, vals, ["q1", "q2", "q3", "q4"], ["k1", "k2", "k3", "k4"]);
      var hi = S("g", { opacity: 0 }, g);
      for (var d = 0; d < 4; d++) {
        S("rect", { x: 210 + d * 54, y: 175 + d * 54, width: 54, height: 54, rx: 4,
          fill: "none", stroke: C.orange, "stroke-width": 3 }, hi);
      }

      var txt = S("g", { opacity: 0 }, g);
      TX(txt, 520, 185, "the nonlinearity is applied to the", { "font-size": 15, fill: C.sub });
      TX(txt, 520, 209, "SUMMED pair, before the dot with a:", { "font-size": 15, fill: C.sub });
      TX(txt, 520, 244, "score now depends on BOTH i and j", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      TX(txt, 520, 278, "Fig. 1b: each query picks a different key", { "font-size": 15, fill: C.sub });
      var verdict = TX(txt, 520, 322, "→ attention is DYNAMIC",
        { "font-size": 17, fill: C.teal, "font-weight": 700 });
      TX(txt, 520, 356, "GATv2 is strictly more expressive than GAT",
        { "font-size": 15, fill: C.sub });
      var rows = S("g", { opacity: 0 }, g);
      TX(rows, 210, 425, "one peak per query — the diagonal", { "font-size": 14, fill: C.dim });

      return {
        update: function (t) {
          setHeat(cells, t, vals);
          hi.setAttribute("opacity", fade(t, 0.68, 0.82));
          txt.setAttribute("opacity", fade(t, 0.3, 0.5));
          verdict.setAttribute("opacity", fade(t, 0.72, 0.86));
          rows.setAttribute("opacity", fade(t, 0.8, 0.95));
        }
      };
    });

  /* ---- scene 4: DICTIONARYLOOKUP ---- */
  step("DICTIONARYLOOKUP: GAT cannot fit; GATv2 reaches 100% test",
    "Step 4 — Fig. 2–3: predict each query's value from its attribute — a dynamic-attention test",
    function (g) {
      TX(g, 40, 128, "The DICTIONARYLOOKUP problem (k = 4)",
        { "font-size": 20, "font-weight": 700, fill: C.ink });

      /* left: bipartite graph, queries (attribute only) -> keys (attribute + value) */
      var qs = ["A", "C", "B", "D"];
      var ks = ["A → 1", "B → 2", "C → 3", "D → 4"];
      var qx = [70, 150, 230, 310], kx = [70, 150, 230, 310];
      var qrow = S("g", { opacity: 0 }, g);
      var krow = S("g", { opacity: 0 }, g);
      var i;
      for (i = 0; i < 4; i++) {
        box(qrow, qx[i], 160, 66, 40, [qs[i]], C.blue);
        box(krow, kx[i], 330, 66, 40, [ks[i]], C.teal);
      }
      TX(qrow, 30, 148, "queries", { "font-size": 14, fill: C.dim });
      TX(krow, 30, 318, "keys", { "font-size": 14, fill: C.dim });
      TX(g, 30, 400, "query: attribute only", { "font-size": 13, fill: C.dim });
      TX(g, 30, 420, "key: attribute + value", { "font-size": 13, fill: C.dim });
      TX(g, 30, 448, "each graph has its own", { "font-size": 13, fill: C.dim });
      TX(g, 30, 466, "attribute→value mapping", { "font-size": 13, fill: C.dim });

      var arrows = [];
      /* query order A,C,B,D matches keys A,B,C,D at positions 0,2,1,3 */
      var match = [0, 2, 1, 3];
      for (i = 0; i < 4; i++) {
        arrows.push(arrow(g, qx[i] + 33, 204, kx[match[i]] + 33, 326, C.teal));
      }

      /* right: accuracy bars */
      var bars = S("g", { opacity: 0 }, g);
      TX(bars, 630, 148, "train + test accuracy", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 480, y1: 420, x2: 780, y2: 420, stroke: C.line, "stroke-width": 2 }, bars);
      var g1 = S("rect", { x: 510, y: 420, width: 90, height: 0, rx: 4, fill: C.red }, bars);
      var g2 = S("rect", { x: 650, y: 420, width: 90, height: 0, rx: 4, fill: C.teal }, bars);
      TX(bars, 555, 444, "GAT (1h)", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(bars, 695, 444, "GATv2", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(bars, 555, 352, "cannot fit", { "font-size": 14, fill: C.red, "text-anchor": "middle" });
      TX(bars, 695, 242, "100%", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      var note2 = S("g", { opacity: 0 }, g);
      TX(note2, 480, 180, "GATv2: 100% train & test — even k = 100, one head", { "font-size": 14, fill: C.sub });
      TX(note2, 480, 204, "GAT: poor TRAIN accuracy; it cannot express the task", { "font-size": 14, fill: C.sub });

      return {
        update: function (t) {
          qrow.setAttribute("opacity", fade(t, 0, 0.15));
          krow.setAttribute("opacity", fade(t, 0.1, 0.25));
          for (var i = 0; i < 4; i++) {
            arrows[i].setAttribute("opacity", fade(t, 0.22 + i * 0.08, 0.34 + i * 0.08));
          }
          bars.setAttribute("opacity", fade(t, 0.55, 0.7));
          var gr = ease(fade(t, 0.6, 0.85));
          g1.setAttribute("height", (60 * gr).toFixed(1));
          g1.setAttribute("y", (420 - 60 * gr).toFixed(1));
          g2.setAttribute("height", (170 * gr).toFixed(1));
          g2.setAttribute("y", (420 - 170 * gr).toFixed(1));
          note2.setAttribute("opacity", fade(t, 0.75, 0.9));
        }
      };
    });

  /* ---- scene 5: robustness to structural noise ---- */
  step("Structural noise: GATv2 degrades more gently (ogbn-arxiv, ogbn-mag)",
    "Step 5 — Fig. 4: random false edges added; GATv2's dynamic attention decays them, GAT cannot tell",
    function (g) {
      var defs = [
        { x0: 120, xmin: 0, xmax: 0.4, ymin: 64, ymax: 73, title: "(a) ogbn-arxiv",
          gat: [71.9, 70.6, 69.0, 67.3, 65.6], v2: [71.9, 71.2, 70.2, 68.6, 66.5],
          ylab: [64, 68, 72], cid: "clip5a" },
        { x0: 580, xmin: 0, xmax: 0.4, ymin: 27, ymax: 33, title: "(b) ogbn-mag",
          gat: [32.2, 31.3, 30.2, 29.2, 28.3], v2: [32.2, 31.8, 31.3, 30.8, 30.4],
          ylab: [28, 30, 32], cid: "clip5b" }
      ];
      function px(d, p) { return d.x0 + (p - d.xmin) / (d.xmax - d.xmin) * 290; }
      function py(d, v) { return 400 - (v - d.ymin) / (d.ymax - d.ymin) * 220; }
      function linePath(d, ys) {
        var s = "";
        for (var i = 0; i < ys.length; i++) {
          s += (i ? " L" : "M") + px(d, i * 0.1).toFixed(1) + " " + py(d, ys[i]).toFixed(1);
        }
        return s;
      }
      defs.forEach(function (d) {
        var cp = S("clipPath", { id: d.cid }, g);
        var cr = S("rect", { x: d.x0 - 10, y: 150, width: 0, height: 280 }, cp);
        cr._d = d;
        /* axes + ticks */
        S("line", { x1: d.x0, y1: 400, x2: d.x0 + 300, y2: 400, stroke: C.line, "stroke-width": 2 }, g);
        S("line", { x1: d.x0, y1: 160, x2: d.x0, y2: 400, stroke: C.line, "stroke-width": 2 }, g);
        d.ylab.forEach(function (v) {
          S("line", { x1: d.x0 - 5, y1: py(d, v), x2: d.x0, y2: py(d, v), stroke: C.dim, "stroke-width": 1 }, g);
          TX(g, d.x0 - 10, py(d, v) + 5, String(v), { "font-size": 13, fill: C.dim, "text-anchor": "end" });
        });
        [0, 0.2, 0.4].forEach(function (p) {
          TX(g, px(d, p), 422, p.toFixed(1), { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        });
        TX(g, d.x0 + 150, 446, "p — noise ratio", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        TX(g, d.x0 + 150, 152, d.title, { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        /* lines */
        var lg = S("g", { "clip-path": "url(#" + d.cid + ")" }, g);
        S("path", { d: linePath(d, d.gat), fill: "none", stroke: C.red, "stroke-width": 3 }, lg);
        S("path", { d: linePath(d, d.v2), fill: "none", stroke: C.teal, "stroke-width": 3 }, lg);
        d._cr = cr;
      });
      /* legend */
      var lgd = S("g", { opacity: 0 }, g);
      S("rect", { x: 380, y: 112, width: 16, height: 16, rx: 3, fill: C.red }, lgd);
      TX(lgd, 404, 126, "GAT", { "font-size": 15, fill: C.ink });
      S("rect", { x: 480, y: 112, width: 16, height: 16, rx: 3, fill: C.teal }, lgd);
      TX(lgd, 504, 126, "GATv2", { "font-size": 15, fill: C.ink });
      var ends = S("g", { opacity: 0 }, g);
      TX(ends, 415, 196, "71.9 → 66.5", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
      TX(ends, 415, 218, "71.9 → 65.6", { "font-size": 14, fill: C.red, "text-anchor": "end" });
      TX(ends, 875, 196, "32.2 → 30.4", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
      TX(ends, 875, 218, "32.2 → 28.3", { "font-size": 14, fill: C.red, "text-anchor": "end" });

      return {
        update: function (t) {
          lgd.setAttribute("opacity", fade(t, 0.05, 0.2));
          var w = 320 * ease(fade(t, 0.15, 0.75));
          defs.forEach(function (d) { d._cr.setAttribute("width", w.toFixed(1)); });
          ends.setAttribute("opacity", fade(t, 0.78, 0.92));
        }
      };
    });

  /* ---- scene 6: headline results ---- */
  step("Headline: GATv2 ≥ GAT on all 12 benchmarks, same parameters",
    "Step 6 — Table 1 · Fig. 3 · Table 3: one shared score function was all GAT needed to beat",
    function (g) {
      TX(g, 40, 128, "GATv2 beats GAT on all 12 benchmarks",
        { "font-size": 20, "font-weight": 700, fill: C.ink });
      var lgd = S("g", { opacity: 0 }, g);
      S("rect", { x: 660, y: 112, width: 16, height: 16, rx: 3, fill: C.red }, lgd);
      TX(lgd, 684, 126, "GAT", { "font-size": 15, fill: C.ink });
      S("rect", { x: 770, y: 112, width: 16, height: 16, rx: 3, fill: C.teal }, lgd);
      TX(lgd, 794, 126, "GATv2", { "font-size": 15, fill: C.ink });

      var groups = [
        { cx: 200, lab: "ogbn-products", sub: "test accuracy", gat: 79.04, v2: 80.63 },
        { cx: 480, lab: "VarMisuse", sub: "UnseenProj test", gat: 81.2, v2: 82.8 },
        { cx: 760, lab: "citation2", sub: "link pred. MRR", gat: 75.95, v2: 80.33 }
      ];
      S("line", { x1: 80, y1: 420, x2: 900, y2: 420, stroke: C.line, "stroke-width": 2 }, g);
      var bars = [];
      groups.forEach(function (gr) {
        var h1 = (gr.gat - 70) * 14, h2 = (gr.v2 - 70) * 14;
        var r1 = S("rect", { x: gr.cx - 70, y: 420, width: 64, height: 0, rx: 4, fill: C.red }, g);
        var r2 = S("rect", { x: gr.cx + 6, y: 420, width: 64, height: 0, rx: 4, fill: C.teal }, g);
        var t1 = TX(g, gr.cx - 38, 410, gr.gat.toFixed(2), { "font-size": 14, fill: C.red, "text-anchor": "middle", opacity: 0 });
        var t2 = TX(g, gr.cx + 38, 410, gr.v2.toFixed(2), { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 });
        TX(g, gr.cx, 444, gr.lab, { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, gr.cx, 464, gr.sub, { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
        bars.push({ r1: r1, r2: r2, t1: t1, t2: t2, h1: h1, h2: h2, cx: gr.cx });
      });

      return {
        update: function (t) {
          lgd.setAttribute("opacity", fade(t, 0.05, 0.2));
          bars.forEach(function (b, i) {
            var e = ease(fade(t, 0.15 + i * 0.16, 0.5 + i * 0.16));
            b.r1.setAttribute("height", (b.h1 * e).toFixed(1));
            b.r1.setAttribute("y", (420 - b.h1 * e).toFixed(1));
            b.r2.setAttribute("height", (b.h2 * e).toFixed(1));
            b.r2.setAttribute("y", (420 - b.h2 * e).toFixed(1));
            b.t1.setAttribute("y", (412 - b.h1 * e).toFixed(1));
            b.t2.setAttribute("y", (412 - b.h2 * e).toFixed(1));
            b.t1.setAttribute("opacity", fade(t, 0.4 + i * 0.16, 0.55 + i * 0.16));
            b.t2.setAttribute("opacity", fade(t, 0.4 + i * 0.16, 0.55 + i * 0.16));
          });
        }
      };
    });

  /* ============ engine (same as the other paper animations) ============ */
  var DUR = 2800, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "GATv2: dynamic graph attention", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Brody, Alon, Yahav — ICLR 2022, “How Attentive are Graph Attention Networks?” (arXiv 2105.14491)",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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