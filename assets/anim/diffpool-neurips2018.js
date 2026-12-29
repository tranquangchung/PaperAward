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
  function lerp(a, b, t) { return t < a ? a : t > b ? b : a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  var DUR = 2600, HOLD = 500;
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function heading(g, str) { TX(g, 480, 118, str, { fill: C.ink, "font-size": 17, "font-weight": "600", "text-anchor": "middle", "font-family": "system-ui, sans-serif" }); }

  /* horizontal bar with label above + value at end */
  function hbar(g, x, y, w, h, col, label, valueText) {
    var grp = S("g", null, g);
    TX(grp, x, y - 7, label, { "font-size": 15, fill: C.sub });
    S("rect", { x: x, y: y, width: w, height: h, rx: 5, fill: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: h, rx: 5, fill: col }, grp);
    var val = TX(grp, x + w + 10, y + h - 6, valueText, { "font-size": 15, "font-weight": 700, fill: col });
    val.setAttribute("opacity", 0);
    return {
      set: function (frac, showVal) {
        fill.setAttribute("width", Math.max(0, w * frac));
        if (showVal) val.setAttribute("opacity", 1);
      }
    };
  }

  /* ---------- Scene 1: flat pooling loses hierarchy ---------- */
  step(
    "Flat readouts average all node embeddings into one vector, ignoring communities and motifs.",
    "Graph classification needs one vector per graph; mean pooling treats the graph as a bag of nodes.",
    function (g) {
      heading(g, "The problem: every GNN pools flat");
      var teal = [[180, 210], [235, 185], [205, 260]];
      var orange = [[400, 270], [455, 245], [425, 320]];
      var edges = [[0, 1], [1, 2], [0, 2]];
      edges.forEach(function (e) {
        S("line", { x1: teal[e[0]][0], y1: teal[e[0]][1], x2: teal[e[1]][0], y2: teal[e[1]][1], stroke: C.line, "stroke-width": 2 }, g);
        S("line", { x1: orange[e[0]][0], y1: orange[e[0]][1], x2: orange[e[1]][0], y2: orange[e[1]][1], stroke: C.line, "stroke-width": 2 }, g);
      });
      var dots = [];
      teal.forEach(function (p) { dots.push(S("circle", { cx: p[0], cy: p[1], r: 9, fill: C.teal }, g)); });
      orange.forEach(function (p) { dots.push(S("circle", { cx: p[0], cy: p[1], r: 9, fill: C.orange }, g)); });
      var ar = S("line", { x1: 500, y1: 260, x2: 620, y2: 260, stroke: C.sub, "stroke-width": 2 }, g);
      var read = S("circle", { cx: 645, cy: 260, r: 14, fill: C.dim }, g);
      var rl = TX(g, 645, 300, "global mean readout", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var cls = S("rect", { x: 730, y: 230, width: 130, height: 60, rx: 8, fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
      var clt = TX(g, 795, 266, "classifier", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      [ar, read, rl, cls, clt].forEach(function (n) { n.setAttribute("opacity", 0); });
      var note = TX(g, 480, 440, "one vector per graph, but communities and motifs vanish in the average", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          dots.forEach(function (d, i) { d.setAttribute("opacity", ease(t * 3 - i * 0.08)); });
          ar.setAttribute("opacity", ease(t * 2.4 - 1.0));
          read.setAttribute("opacity", ease(t * 2.4 - 1.1));
          rl.setAttribute("opacity", ease(t * 2.4 - 1.2));
          cls.setAttribute("opacity", ease(t * 2.4 - 1.3));
          clt.setAttribute("opacity", ease(t * 2.4 - 1.4));
          note.setAttribute("opacity", ease(t * 2.4 - 1.6));
        }
      };
    }
  );

  /* ---------- Scene 2: soft assignment matrix ---------- */
  step(
    "A second GNN turns cluster logits into a row-stochastic soft assignment S.",
    "S = softmax(GNN_pool(A, X)); row i is node i's probability over the next layer's clusters.",
    function (g) {
      heading(g, "A GNN votes on which cluster each node joins");
      var f1 = TX(g, 100, 200, "S(l) = softmax(GNN_pool(A(l), X(l)))", { "font-size": 17, fill: C.ink, "font-weight": 600 });
      var f2 = TX(g, 100, 235, "row i = node i's probabilities over clusters", { "font-size": 14, fill: C.sub });
      var f3 = TX(g, 100, 262, "rows sum to 1: membership stays soft", { "font-size": 14, fill: C.sub });
      TX(g, 560, 145, "cluster 1", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      TX(g, 665, 145, "cluster 2", { "font-size": 15, fill: C.orange, "text-anchor": "middle" });
      var probs = [[0.9, 0.1], [0.7, 0.3], [0.8, 0.2], [0.15, 0.85], [0.2, 0.8], [0.1, 0.9]];
      var cells = [];
      probs.forEach(function (p, i) {
        var y = 160 + i * 46;
        TX(g, 480, y + 20, "n" + (i + 1), { "font-size": 14, fill: C.dim });
        var c1 = S("rect", { x: 515, y: y, width: 90, height: 30, rx: 4, fill: C.teal }, g);
        var c2 = S("rect", { x: 615, y: y, width: 90, height: 30, rx: 4, fill: C.orange }, g);
        c1.setAttribute("opacity", 0.15 + 0.85 * p[0]);
        c2.setAttribute("opacity", 0.15 + 0.85 * p[1]);
        cells.push(c1, c2);
      });
      cells.forEach(function (c) { c.setAttribute("opacity", 0); });
      return {
        update: function (t) {
          var a = ease(t * 2.4);
          [f1, f2, f3].forEach(function (n) { n.setAttribute("opacity", a); });
          cells.forEach(function (c, i) {
            var base = i % 2 === 0 ? 0.15 + 0.85 * probs[i >> 1][0] : 0.15 + 0.85 * probs[i >> 1][1];
            c.setAttribute("opacity", base * ease(t * 2.4 - (i >> 1) * 0.12));
          });
        }
      };
    }
  );

  /* ---------- Scene 3: the two pooling equations ---------- */
  step(
    "S pools embeddings and rewrites the adjacency in cluster coordinates.",
    "X' = SᵀZ gives cluster embeddings; A' = SᵀAS gives the weighted cluster adjacency.",
    function (g) {
      heading(g, "One assignment, two pooling equations");
      var f1 = TX(g, 120, 170, "X(l+1) = S(l)ᵀ Z(l)", { "font-size": 19, fill: C.ink, "font-weight": 600 });
      var f2 = TX(g, 120, 202, "A(l+1) = S(l)ᵀ A(l) S(l)", { "font-size": 19, fill: C.ink, "font-weight": 600 });
      var tl = [[190, 260], [240, 240], [210, 300]];
      var or_ = [[190, 360], [240, 340], [210, 400]];
      tl.forEach(function (p) { S("circle", { cx: p[0], cy: p[1], r: 8, fill: C.teal }, g); });
      or_.forEach(function (p) { S("circle", { cx: p[0], cy: p[1], r: 8, fill: C.orange }, g); });
      var b1 = S("circle", { cx: 470, cy: 270, r: 24, fill: C.teal, opacity: 0.85 }, g);
      var b2 = S("circle", { cx: 470, cy: 370, r: 24, fill: C.orange, opacity: 0.85 }, g);
      var eb = S("line", { x1: 470, y1: 294, x2: 470, y2: 346, stroke: C.red, "stroke-width": 3 }, g);
      var ebl = TX(g, 486, 325, "A'₁₂ = 0.09", { "font-size": 14, fill: C.red });
      var self = TX(g, 506, 262, "A'₁₁ = 0.81", { "font-size": 14, fill: C.sub });
      var m1 = TX(g, 600, 280, "cluster embedding =", { "font-size": 15, fill: C.sub });
      var m2 = TX(g, 600, 302, "mean of member nodes (SᵀZ)", { "font-size": 15, fill: C.sub });
      var m3 = TX(g, 600, 350, "edge weight = summed", { "font-size": 15, fill: C.sub });
      var m4 = TX(g, 600, 372, "memberships (SᵀAS)", { "font-size": 15, fill: C.sub });
      var note = TX(g, 480, 460, "the next GNN layer now runs on this 2-node cluster graph", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      [f1, f2, b1, b2, eb, ebl, self, m1, m2, m3, m4, note].forEach(function (n) { n.setAttribute("opacity", 0); });
      return {
        update: function (t) {
          var a = ease(t * 2.4 - 0.2);
          [f1, f2].forEach(function (n) { n.setAttribute("opacity", a); });
          var b = ease(t * 2.4 - 0.7);
          [b1, b2, eb, ebl, self].forEach(function (n) { n.setAttribute("opacity", b); });
          var c = ease(t * 2.4 - 1.2);
          [m1, m2, m3, m4].forEach(function (n) { n.setAttribute("opacity", c); });
          note.setAttribute("opacity", ease(t * 2.4 - 1.6));
        }
      };
    }
  );

  /* ---------- Scene 4: hierarchy across layers ---------- */
  step(
    "Each layer shrinks the graph: 8 nodes, then 2 clusters, then 1 graph vector.",
    "Two DiffPool layers use a 25% cluster budget; the final layer's S is a vector of ones.",
    function (g) {
      heading(g, "Hierarchy: the graph shrinks layer by layer");
      var l0 = [];
      for (var i = 0; i < 8; i++) {
        l0.push(S("circle", { cx: 160 + (i % 4) * 40, cy: 230 + Math.floor(i / 4) * 50, r: 9, fill: i < 4 ? C.teal : C.orange }, g));
      }
      var a1 = S("line", { x1: 270, y1: 280, x2: 420, y2: 280, stroke: C.sub, "stroke-width": 2 }, g);
      var b1 = S("circle", { cx: 470, cy: 255, r: 22, fill: C.teal, opacity: 0.85 }, g);
      var b2 = S("circle", { cx: 470, cy: 320, r: 22, fill: C.orange, opacity: 0.85 }, g);
      var a2 = S("line", { x1: 510, y1: 288, x2: 660, y2: 288, stroke: C.sub, "stroke-width": 2 }, g);
      var b3 = S("circle", { cx: 700, cy: 288, r: 16, fill: C.ink }, g);
      var t0 = TX(g, 220, 350, "layer 0: 8 nodes", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var t1 = TX(g, 470, 370, "layer 1: 2 clusters (25%)", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var t2 = TX(g, 700, 340, "final layer: 1 vector", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var cls = S("rect", { x: 770, y: 258, width: 120, height: 60, rx: 8, fill: "none", stroke: C.sub, "stroke-width": 2 }, g);
      var clt = TX(g, 830, 294, "classifier", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      var note = TX(g, 480, 450, "smaller graphs make every later convolution cheaper", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      [a1, b1, b2, a2, b3, t0, t1, t2, cls, clt, note].forEach(function (n) { n.setAttribute("opacity", 0); });
      return {
        update: function (t) {
          l0.forEach(function (d, i) { d.setAttribute("opacity", ease(t * 3 - i * 0.06)); });
          t0.setAttribute("opacity", ease(t * 2.4 - 0.4));
          var a = ease(t * 2.4 - 0.8);
          [a1, b1, b2].forEach(function (n) { n.setAttribute("opacity", a); });
          t1.setAttribute("opacity", a);
          var b = ease(t * 2.4 - 1.3);
          [a2, b3].forEach(function (n) { n.setAttribute("opacity", b); });
          t2.setAttribute("opacity", b);
          cls.setAttribute("opacity", b); clt.setAttribute("opacity", b);
          note.setAttribute("opacity", ease(t * 2.4 - 1.7));
        }
      };
    }
  );

  /* ---------- Scene 5: the two auxiliary losses ---------- */
  step(
    "Link prediction keeps pooling local; entropy pushes assignments toward one-hot.",
    "L_LP = ‖A − S Sᵀ‖_F and L_E = (1/n) Σ H(S_i) are added to the classification loss at every layer.",
    function (g) {
      heading(g, "Two auxiliaries that make S useful");
      TX(g, 250, 160, "link prediction", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 250, 190, "L_LP = ‖A − S Sᵀ‖_F", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      var tri = [[190, 250], [250, 230], [220, 290]];
      [[0, 1], [1, 2], [0, 2]].forEach(function (e) {
        S("line", { x1: tri[e[0]][0], y1: tri[e[0]][1], x2: tri[e[1]][0], y2: tri[e[1]][1], stroke: C.teal, "stroke-width": 3 }, g);
      });
      tri.forEach(function (p) { S("circle", { cx: p[0], cy: p[1], r: 8, fill: C.ink }, g); });
      var lp1 = TX(g, 250, 340, "connected nodes should", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var lp2 = TX(g, 250, 360, "share a cluster (S Sᵀ ≈ A)", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      TX(g, 700, 160, "entropy", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 700, 190, "L_E = (1/n) Σ H(S_i)", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      var rowA = [[0.5, C.dim], [0.3, C.teal], [0.2, C.orange]];
      var rowB = [[0.95, C.teal], [0.03, C.dim], [0.02, C.dim]];
      var bars = [];
      [rowA, rowB].forEach(function (row, ri) {
        var x = 580;
        row.forEach(function (seg) {
          var w = seg[0] * 240;
          bars.push(S("rect", { x: x, y: 230 + ri * 70, width: w, height: 26, fill: seg[1] }, g));
          x += w;
        });
      });
      var e1 = TX(g, 560, 248, "early:", { "font-size": 14, fill: C.sub, "text-anchor": "end" });
      var e2 = TX(g, 560, 318, "trained:", { "font-size": 14, fill: C.sub, "text-anchor": "end" });
      var e3 = TX(g, 700, 360, "rows drift from smeared to one-hot", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var note = TX(g, 480, 450, "slower to converge, but more accurate and more interpretable clusters", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      [e1, e2, e3, note].forEach(function (n) { n.setAttribute("opacity", 0); });
      return {
        update: function (t) {
          var a = ease(t * 2.4 - 0.3);
          bars.forEach(function (b) { b.setAttribute("opacity", a); });
          e1.setAttribute("opacity", a); e2.setAttribute("opacity", a);
          e3.setAttribute("opacity", ease(t * 2.4 - 1.0));
          note.setAttribute("opacity", ease(t * 2.4 - 1.5));
          lp1.setAttribute("opacity", ease(t * 2.4 - 0.6));
          lp2.setAttribute("opacity", ease(t * 2.4 - 0.7));
        }
      };
    }
  );

  /* ---------- Scene 6: Table 1 leaderboard (ENZYMES) ---------- */
  step(
    "On ENZYMES, learned soft pooling beats every prior pooling method.",
    "Table 1 (ENZYMES): DiffPool 62.53 vs Set2Set 60.15, SortPool 57.12, GraphSAGE 54.25.",
    function (g) {
      heading(g, "Graph classification, ENZYMES (Table 1)");
      var rows = [
        ["DiffPool (soft + LP + E)", 62.53, C.teal],
        ["DiffPool-NOLP", 61.95, C.dim],
        ["Set2Set", 60.15, C.dim],
        ["WL-OA (kernel)", 60.13, C.dim],
        ["DiffPool-DET", 58.33, C.dim],
        ["GraphSAGE", 54.25, C.dim]
      ];
      var bars = rows.map(function (r, i) {
        return hbar(g, 300, 150 + i * 48, (r[1] - 50) * 9, 18, r[2], r[0], r[1].toFixed(2));
      });
      var note = TX(g, 300, 460, "same ordering on D&D, REDDIT-MULTI-12K and PROTEINS; WL-OA keeps COLLAB.", { "font-size": 14, fill: C.orange });
      note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          bars.forEach(function (b, i) { b.set(ease(t * 2 - i * 0.1), ease(t * 2 - i * 0.1) > 0.9); });
          note.setAttribute("opacity", ease(t * 2 - 1.3));
        }
      };
    }
  );

  /* ---------- Scene 7: headline ---------- */
  step(
    "Headline: +6.27 average gain, state of the art on 4 of 5 benchmarks, 12x faster.",
    "Table 1 and the running-time note: coarsened graphs make deeper convolutions cheaper.",
    function (g) {
      heading(g, "The headline numbers");
      var stats = [
        ["avg gain vs GraphSAGE", "+6.27", "relative accuracy, five benchmarks"],
        ["benchmarks at SOTA", "4 / 5", "ENZYMES, D&D, REDDIT, PROTEINS"],
        ["speed vs Set2Set pooling", "12x", "faster, and more accurate"]
      ];
      var groups = stats.map(function (s, i) {
        var x = 200 + i * 280;
        var lab = TX(g, x, 190, s[0], { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
        var num = TX(g, x, 268, s[1], { "font-size": 52, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
        var sub = TX(g, x, 306, s[2], { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
        [lab, num, sub].forEach(function (n) { n.setAttribute("opacity", 0); });
        return [lab, num, sub];
      });
      var line = TX(g, 480, 400, "Learned hierarchical pooling becomes the default for graph-level GNNs.", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 600 });
      line.setAttribute("opacity", 0);
      return {
        update: function (t) {
          groups.forEach(function (pr, i) {
            var a = ease(t * 2.4 - 0.4 - i * 0.3);
            pr.forEach(function (n) { n.setAttribute("opacity", a); });
          });
          line.setAttribute("opacity", ease(t * 2 - 1.6));
        }
      };
    }
  );

  /* ---------- mount ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "DiffPool in seven scenes", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Ying et al., NeurIPS 2018 — a GNN that pools graphs by learning soft clusters.",
      { "font-size": 17, fill: C.sub });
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
      footerTx.setAttribute("font-size", sc.footer.length > 100 ? 14 : 16);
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