/* PaperAward animation — RAPTOR (ICLR 2024), id: raptor-iclr2024
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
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
  function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function makeCounters(parent, defs) {
    var out = [];
    for (var i = 0; i < defs.length; i++) {
      var d = defs[i];
      var vy = d.y === undefined ? 442 : d.y;
      var ly = d.ly === undefined ? 468 : d.ly;
      var v = TX(parent, d.x, vy, d.v0 || "", { "font-size": 38, "font-weight": 800, fill: d.c || C.ink, "text-anchor": "middle" });
      var l = TX(parent, d.x, ly, d.label, { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      out.push({ v: v, def: d });
    }
    return out;
  }
  function updateCounters(cs, t) {
    for (var i = 0; i < cs.length; i++) {
      var d = cs[i].def;
      if (d.to !== undefined) {
        var p = d.delay ? clamp((t - d.delay) / (1 - d.delay), 0, 1) : ease(t);
        cs[i].v.textContent = d.fmt(d.from + (d.to - d.from) * ease(p));
      }
    }
  }

  /* ---- Scene 1: chunk the corpus into embedded leaves ---- */
  step("RAPTOR starts by cutting the corpus into chunks - the leaves of the tree.",
    "100-token chunks, never split mid-sentence; SBERT embeds every leaf (§3).",
    function (g) {
      TX(g, 40, 128, "Scene 1 · from raw text to leaves", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 60, y: 160, width: 200, height: 150, rx: 6, fill: "#1a222c", stroke: C.line }, g);
      for (var i = 0; i < 8; i++) S("rect", { x: 74, y: 176 + i * 16, width: (i % 3 === 2 ? 120 : 172), height: 6, rx: 3, fill: C.dim, opacity: 0.5 }, g);
      TX(g, 160, 338, "one long document", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("path", { d: "M 268 235 l 44 0 m -8 -6 l 8 6 l -8 6", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      var chunks = [];
      for (var i = 0; i < 6; i++) {
        var cg = S("g", { opacity: 0 }, g);
        var x = 330 + (i % 2) * 140, y = 160 + Math.floor(i / 2) * 56;
        S("rect", { x: x, y: y, width: 124, height: 42, rx: 6, fill: C.blue, opacity: 0.14, stroke: C.blue, "stroke-width": 1.2 }, cg);
        TX(cg, x + 62, y + 25, "chunk " + (i + 1) + " · 100 tok", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        chunks.push(cg);
      }
      S("path", { d: "M 618 235 l 22 0 m -8 -6 l 8 6 l -8 6", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      S("rect", { x: 648, y: 160, width: 130, height: 158, rx: 8, fill: C.teal, opacity: 0.08, stroke: C.teal, "stroke-width": 1.2 }, g);
      TX(g, 713, 224, "SBERT", { "font-size": 20, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 713, 248, "multi-qa-mpnet", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      TX(g, 713, 266, "-base-cos-v1", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var vecs = [];
      for (var i = 0; i < 6; i++) vecs.push(S("rect", { x: 800, y: 172 + i * 24, width: 0, height: 14, rx: 3, fill: C.teal, opacity: 0 }, g));
      return {
        update: function (t) {
          for (var i = 0; i < 6; i++) chunks[i].setAttribute("opacity", String(ease(clamp(t * 2.4 - i * 0.18, 0, 1))));
          var p = ease(clamp((t - 0.45) * 2.2, 0, 1));
          for (var i = 0; i < 6; i++) {
            vecs[i].setAttribute("opacity", String(0.7 * p));
            vecs[i].setAttribute("width", String(20 + 100 * p * (0.6 + 0.4 * hash(i + 3))));
          }
        }
      };
    });

  /* ---- Scene 2: soft clustering + summary node ---- */
  step("Nodes are placed in 2D (UMAP), softly clustered (GMM), and each cluster gets an abstractive summary node.",
    "Soft GMM clusters (BIC picks K); GPT-3.5-turbo writes one summary node per cluster.",
    function (g) {
      TX(g, 40, 128, "Scene 2 · cluster, then summarize", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 158, "leaf nodes after UMAP", { "font-size": 14, fill: C.dim });
      var pts = [];
      var spots = [[130, 230], [170, 280], [110, 320], [180, 360], [300, 210], [350, 260], [310, 320], [370, 370]];
      for (var i = 0; i < 8; i++) pts.push([spots[i][0] + (hash(i) - 0.5) * 24, spots[i][1] + (hash(i + 9) - 0.5) * 20]);
      var ellA = S("ellipse", { cx: 150, cy: 285, rx: 95, ry: 100, fill: C.blue, opacity: 0, stroke: C.blue, "stroke-width": 1.4, "stroke-dasharray": "5 4" }, g);
      var ellB = S("ellipse", { cx: 330, cy: 285, rx: 85, ry: 100, fill: C.orange, opacity: 0, stroke: C.orange, "stroke-width": 1.4, "stroke-dasharray": "5 4" }, g);
      var dots = [];
      for (var i = 0; i < 8; i++) dots.push(S("circle", { cx: pts[i][0], cy: pts[i][1], r: 9, fill: i < 4 ? C.blue : C.orange, opacity: 0.85 }, g));
      S("path", { d: "M 448 285 l 60 0 m -8 -6 l 8 6 l -8 6", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      TX(g, 520, 262, "soft cluster", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var sumA = S("g", { opacity: 0 }, g), sumB = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 200, width: 170, height: 54, rx: 8, fill: C.blue, opacity: 0.16, stroke: C.blue, "stroke-width": 1.4 }, sumA);
      TX(sumA, 645, 222, "summary node", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(sumA, 645, 242, "gpt-3.5-turbo", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 560, y: 300, width: 170, height: 54, rx: 8, fill: C.orange, opacity: 0.16, stroke: C.orange, "stroke-width": 1.4 }, sumB);
      TX(sumB, 645, 322, "summary node", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(sumB, 645, 342, "gpt-3.5-turbo", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      var linkA = [], linkB = [];
      for (var i = 0; i < 4; i++) linkA.push(S("line", { x1: 150 + i * 12, y1: 285, x2: 560, y2: 227, stroke: C.blue, "stroke-width": 1, opacity: 0 }, g));
      for (var i = 4; i < 8; i++) linkB.push(S("line", { x1: 330, y1: 250 + i * 8, x2: 560, y2: 327, stroke: C.orange, "stroke-width": 1, opacity: 0 }, g));
      TX(g, 770, 420, "BIC picks the number", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 770, 440, "of clusters, K", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          var pc = ease(clamp(t * 2 - 0.2, 0, 1));
          ellA.setAttribute("opacity", String(0.10 * pc)); ellB.setAttribute("opacity", String(0.10 * pc));
          for (var i = 0; i < 8; i++) dots[i].setAttribute("opacity", String(0.25 + 0.6 * ease(clamp(t * 3 - i * 0.1, 0, 1))));
          sumA.setAttribute("opacity", String(ease(clamp((t - 0.45) * 3, 0, 1))));
          sumB.setAttribute("opacity", String(ease(clamp((t - 0.55) * 3, 0, 1))));
          for (var i = 0; i < 4; i++) linkA[i].setAttribute("opacity", String(0.35 * ease(clamp((t - 0.5) * 3, 0, 1))));
          for (var i = 0; i < 4; i++) linkB[i].setAttribute("opacity", String(0.35 * ease(clamp((t - 0.6) * 3, 0, 1))));
        }
      };
    });

  /* ---- Scene 3: recursion grows the tree upward ---- */
  step("Each new layer summarizes the layer below it. Recursion repeats until clustering is no longer feasible.",
    "Repeat until clustering is infeasible; ~4% of summaries had minor hallucinations (§3).",
    function (g) {
      TX(g, 40, 128, "Scene 3 · the tree grows upward", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var lvl = [[], [], []];
      var xs0 = [110, 210, 310, 410, 510, 610, 710, 810];
      for (var i = 0; i < 8; i++) lvl[0].push(S("circle", { cx: xs0[i], cy: 400, r: 14, fill: C.blue, opacity: 0 }, g));
      var xs1 = [210, 460, 710];
      for (var i = 0; i < 3; i++) lvl[1].push(S("circle", { cx: xs1[i], cy: 290, r: 18, fill: C.teal, opacity: 0 }, g));
      var r2 = S("circle", { cx: 460, cy: 185, r: 22, fill: C.orange, opacity: 0 }, g);
      lvl[2].push(r2);
      var edges = [];
      var pairs = [[0, 0], [1, 0], [2, 0], [3, 1], [4, 1], [5, 2], [6, 2], [7, 2]];
      for (var i = 0; i < 8; i++) edges.push([S("line", { x1: xs0[pairs[i][0]], y1: 386, x2: xs1[pairs[i][1]], y2: 308, stroke: C.line, "stroke-width": 1.4, opacity: 0 }, g), 0]);
      for (var i = 0; i < 3; i++) edges.push([S("line", { x1: xs1[i], y1: 272, x2: 460, y2: 207, stroke: C.line, "stroke-width": 1.4, opacity: 0 }, g), 1]);
      TX(g, 60, 432, "Layer 0 · leaves", { "font-size": 13, fill: C.dim });
      TX(g, 895, 295, "Layer 2 · root", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var lab = TX(g, 480, 240, "summaries of summaries", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var cs = makeCounters(g, [{ x: 810, v0: "0", from: 0, to: 12, fmt: function (v) { return String(Math.round(v)); }, label: "tree nodes (figure)", c: C.teal, delay: 0.15 }]);
      return {
        update: function (t) {
          var p0 = ease(clamp(t * 3, 0, 1));
          var p1 = ease(clamp((t - 0.35) * 3, 0, 1));
          var p2 = ease(clamp((t - 0.65) * 3.5, 0, 1));
          for (var i = 0; i < 8; i++) lvl[0][i].setAttribute("opacity", String(0.85 * p0));
          for (var i = 0; i < 3; i++) lvl[1][i].setAttribute("opacity", String(0.85 * p1));
          r2.setAttribute("opacity", String(0.85 * p2));
          for (var i = 0; i < edges.length; i++) edges[i][0].setAttribute("opacity", String(edges[i][1] === 0 ? 0.8 * p1 : 0.8 * p2));
          lab.setAttribute("opacity", String(p2));
          updateCounters(cs, t);
        }
      };
    });

  /* ---- Scene 4: query the collapsed tree ---- */
  step("At query time the tree is flattened: every node from every layer competes in one cosine-similarity ranking.",
    "Collapsed tree with a 2000-token budget - roughly the top-20 most similar nodes (§3).",
    function (g) {
      TX(g, 40, 128, "Scene 4 · one pool, ranked by similarity", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var q = S("g", { opacity: 0 }, g);
      S("rect", { x: 60, y: 170, width: 190, height: 64, rx: 10, fill: C.red, opacity: 0.14, stroke: C.red, "stroke-width": 1.4 }, q);
      TX(q, 155, 196, "query", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(q, 155, 218, "embedded with SBERT", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      S("path", { d: "M 258 202 l 50 0 m -8 -6 l 8 6 l -8 6", stroke: C.dim, "stroke-width": 1.5, fill: "none" }, g);
      var rows = [
        ["summary · L2", C.orange, 0.95], ["leaf · L0", C.blue, 0.80], ["summary · L1", C.teal, 0.74],
        ["leaf · L0", C.blue, 0.61], ["summary · L2", C.orange, 0.55], ["leaf · L0", C.blue, 0.42]
      ];
      var bars = [];
      for (var i = 0; i < rows.length; i++) {
        var y = 160 + i * 42;
        TX(g, 330, y + 20, rows[i][0], { "font-size": 13, fill: C.sub });
        var bg = S("rect", { x: 470, y: y + 6, width: 400, height: 18, rx: 4, fill: "#1a222c" }, g);
        var b = S("rect", { x: 470, y: y + 6, width: 0, height: 18, rx: 4, fill: rows[i][2] > 0.7 ? rows[i][1] : C.dim, opacity: 0.85 }, g);
        bars.push({ b: b, w: rows[i][2] * 400 });
      }
      TX(g, 880, 152, "cosine(q, node)", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var cut = S("line", { x1: 470 + 0.72 * 400, y1: 150, x2: 470 + 0.72 * 400, y2: 420, stroke: C.red, "stroke-width": 1.6, "stroke-dasharray": "6 5", opacity: 0 }, g);
      var cutTx = TX(g, 470 + 0.72 * 400 + 8, 440, "budget cut", { "font-size": 13, fill: C.red, opacity: 0 });
      var cs = makeCounters(g, [
        { x: 130, v0: "2000", label: "token budget", c: C.ink },
        { x: 250, v0: "≈20", label: "nodes kept", c: C.teal }
      ]);
      return {
        update: function (t) {
          q.setAttribute("opacity", String(ease(clamp(t * 4, 0, 1))));
          for (var i = 0; i < bars.length; i++) {
            var p = ease(clamp((t - 0.15 - i * 0.09) * 3, 0, 1));
            bars[i].b.setAttribute("width", String(bars[i].w * p));
          }
          var pc = ease(clamp((t - 0.75) * 4, 0, 1));
          cut.setAttribute("opacity", String(pc)); cutTx.setAttribute("opacity", String(pc));
          updateCounters(cs, t);
        }
      };
    });

  /* ---- Scene 5: which layers matter (Table 8) ---- */
  step("Ablation on QuALITY Story 1: restricting retrieval to lower layers loses thematic questions; the full tree wins.",
    "Querying all 3 layers: 73.68% vs leaves only: 57.9% on QuALITY Story 1 (Table 8).",
    function (g) {
      TX(g, 40, 128, "Scene 5 · every layer earns its place", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var base = 400, maxH = 220, maxV = 80;
      var data = [["leaves only\n(L0)", 57.9, C.dim], ["L1 + L2", 63.15, C.blue], ["all 3 layers", 73.68, C.teal]];
      var rects = [], vals = [];
      for (var i = 0; i < 3; i++) {
        var x = 180 + i * 240;
        rects.push(S("rect", { x: x, y: base, width: 120, height: 0, rx: 4, fill: data[i][2], opacity: 0.9 }, g));
        vals.push(TX(g, x + 60, base - 10, "0", { "font-size": 20, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        var lines = data[i][0].split("\n");
        for (var j = 0; j < lines.length; j++) TX(g, x + 60, base + 26 + j * 18, lines[j], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 120, y1: base, x2: 880, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var delta = TX(g, 480, 170, "+15.8 points from the upper layers", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < 3; i++) {
            var p = ease(clamp((t - i * 0.22) * 2.2, 0, 1));
            var h = data[i][1] / maxV * maxH * p;
            rects[i].setAttribute("y", String(base - h));
            rects[i].setAttribute("height", String(h));
            vals[i].setAttribute("y", String(base - h - 10));
            vals[i].setAttribute("opacity", String(p));
            vals[i].textContent = (data[i][1] * p).toFixed(1);
          }
          delta.setAttribute("opacity", String(ease(clamp((t - 0.8) * 5, 0, 1))));
        }
      };
    });

  /* ---- Scene 6: headline result (Table 7) ---- */
  step("On QuALITY, RAPTOR + GPT-4 jumps 20 points over the strongest prior system, on both the test set and the hard subset.",
    "QuALITY test accuracy (Table 7): RAPTOR + GPT-4 82.6 vs CoLISA 62.3 - a 20.3-point gain.",
    function (g) {
      TX(g, 40, 128, "Scene 6 · the headline: QuALITY accuracy", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var base = 400, maxH = 230, maxV = 100;
      var data = [
        ["Longformer-\nbase", 39.5, 35.3, C.dim],
        ["DPR +\nDeBERTaV3", 55.4, 46.1, C.dim],
        ["CoLISA", 62.3, 54.7, C.blue],
        ["RAPTOR +\nGPT-4", 82.6, 76.2, C.teal]
      ];
      var rects = [], vals = [];
      for (var i = 0; i < 4; i++) {
        var x = 120 + i * 200;
        var r1 = S("rect", { x: x, y: base, width: 62, height: 0, rx: 4, fill: data[i][3], opacity: 0.9 }, g);
        var r2 = S("rect", { x: x + 70, y: base, width: 62, height: 0, rx: 4, fill: data[i][3], opacity: 0.45 }, g);
        rects.push(r1, r2);
        var v1 = TX(g, x + 31, base - 10, "", { "font-size": 17, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 });
        var v2 = TX(g, x + 101, base - 10, "", { "font-size": 15, fill: C.sub, "text-anchor": "middle", opacity: 0 });
        vals.push(v1, v2);
        var lines = data[i][0].split("\n");
        for (var j = 0; j < lines.length; j++) TX(g, x + 66, base + 26 + j * 18, lines[j], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 80, y1: base, x2: 900, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 868, 160, "solid = test", { "font-size": 13, fill: C.sub, "text-anchor": "end" });
      TX(g, 868, 180, "faded = HARD", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      var cs = makeCounters(g, [
        { x: 170, y: 170, ly: 196, v0: "0", from: 0, to: 82.6, fmt: function (v) { return v.toFixed(1); }, label: "RAPTOR + GPT-4, test", c: C.teal },
        { x: 470, y: 170, ly: 196, v0: "0", from: 0, to: 20.3, fmt: function (v) { return "+" + v.toFixed(1); }, label: "points over best prior", c: C.orange, delay: 0.3 }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < 4; i++) {
            for (var k = 0; k < 2; k++) {
              var v = data[i][1 + k];
              var p = ease(clamp((t - i * 0.16 - k * 0.05) * 2.4, 0, 1));
              var h = v / maxV * maxH * p;
              var r = rects[i * 2 + k];
              r.setAttribute("y", String(base - h));
              r.setAttribute("height", String(h));
              var vv = vals[i * 2 + k];
              vv.setAttribute("y", String(base - h - 8));
              vv.setAttribute("opacity", String(p));
              vv.textContent = (v * p).toFixed(1);
            }
          }
          updateCounters(cs, t);
        }
      };
    });
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "RAPTOR: text in, retrieval tree out", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Recursive Abstractive Processing for Tree-Organized Retrieval · ICLR 2024 · 82.6% on QuALITY", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    bPrev.className = "pwa-nav"; bPrev.textContent = "◀ Prev"; bPrev.setAttribute("aria-label", "Previous step");
    var bPlay = document.createElement("button");
    bPlay.className = "pwa-play"; bPlay.textContent = "Pause"; bPlay.setAttribute("aria-label", "Play / pause");
    var bNext = document.createElement("button");
    bNext.className = "pwa-nav"; bNext.textContent = "Next ▶"; bNext.setAttribute("aria-label", "Next step");
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da;min-width:0;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "font-size:14px;color:" + C.dim + ";font-variant-numeric:tabular-nums;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = STEPS[idx].footer;
      capTx.textContent = STEPS[idx].caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      bPlay.textContent = playing ? "Pause" : "Play";
    }
    var DUR = 2600, HOLD = 500;
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (last === null) { last = ts; return; }
      var dt = ts - last; last = ts;
      if (!playing) return;
      t += dt / DUR;
      if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      render();
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); };
    bPlay.onclick = function () { playing = !playing; last = null; if (playing && t >= 1) t = 0; render(); };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); el.innerHTML = ""; el._pwaDestroy = null; };
    return { destroy: el._pwaDestroy };
  }

  window.PaperAnim = { mount: mount };
})();
