/* PaperAward animation — Inductive Representation Learning on Large Graphs (NIPS 2017), id: graphsage-nips2017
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
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* small graph used in scene 1 */
  function miniGraph(g, ox, nodesCol) {
    var pts = [[70, 265], [150, 235], [235, 270], [320, 240], [110, 330], [200, 345], [300, 330], [385, 295]];
    var edges = [[0, 1], [1, 2], [2, 3], [0, 4], [1, 5], [2, 5], [2, 6], [3, 7], [6, 7], [4, 5]];
    var els = [], i;
    for (i = 0; i < edges.length; i++) {
      els.push(S("line", { x1: ox + pts[edges[i][0]][0], y1: pts[edges[i][0]][1], x2: ox + pts[edges[i][1]][0], y2: pts[edges[i][1]][1], stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g));
    }
    for (i = 0; i < pts.length; i++) {
      els.push(S("circle", { cx: ox + pts[i][0], cy: pts[i][1], r: 9, fill: "#33414f", stroke: nodesCol, "stroke-width": 1.5, opacity: 0 }, g));
    }
    return els;
  }

  /* ---- Scene 1: transductive vs inductive ---- */
  step("Graphs grow: new nodes appear every day. Memorizing embeddings cannot handle them; a learned function can.",
    "DeepWalk takes about 100x longer on unseen nodes (paper text, Reddit timing); GraphSAGE needs no retraining.",
    function (g) {
      TX(g, 40, 128, "Scene 1 · the problem: graphs keep growing", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 40, y: 150, width: 420, height: 310, rx: 12, fill: "#141a22", stroke: C.line }, g);
      S("rect", { x: 500, y: 150, width: 420, height: 310, rx: 12, fill: "#141a22", stroke: C.line }, g);
      TX(g, 60, 182, "TRANSDUCTIVE: memorize every node", { "font-size": 15, "font-weight": 700, fill: C.red });
      TX(g, 60, 205, "DeepWalk / node2vec: one vector per node", { "font-size": 13.5, fill: C.sub });
      TX(g, 520, 182, "INDUCTIVE: learn the function", { "font-size": 15, "font-weight": 700, fill: C.teal });
      TX(g, 520, 205, "GraphSAGE: learn how to aggregate", { "font-size": 13.5, fill: C.sub });
      var gL = miniGraph(g, 40, C.dim);
      var gR = miniGraph(g, 500, C.dim);
      var newL = S("circle", { cx: 275, cy: 405, r: 11, fill: "none", stroke: C.red, "stroke-width": 2, "stroke-dasharray": "4 3", opacity: 0 }, g);
      var newLt = TX(g, 275, 435, "NEW node", { "font-size": 13, fill: C.red, "text-anchor": "middle", opacity: 0 });
      var arrL = S("line", { x1: 275, y1: 392, x2: 245, y2: 358, stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
      var newR = S("circle", { cx: 735, cy: 405, r: 11, fill: "#12312a", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var newRt = TX(g, 735, 435, "NEW node", { "font-size": 13, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var arrR = S("line", { x1: 735, y1: 392, x2: 705, y2: 358, stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g);
      var noteL = TX(g, 250, 486, "re-run random walks on the graph", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var noteR = TX(g, 710, 486, "sample neighbors + aggregate. done.", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          for (var i = 0; i < gL.length; i++) gL[i].setAttribute("opacity", clamp(t * 4 - i * 0.06, 0, 1));
          for (var j = 0; j < gR.length; j++) gR[j].setAttribute("opacity", clamp(t * 4 - j * 0.06, 0, 1));
          var p = ease(clamp((t - 0.45) * 3, 0, 1));
          newL.setAttribute("opacity", p); newLt.setAttribute("opacity", p); arrL.setAttribute("opacity", p);
          newR.setAttribute("opacity", p); newRt.setAttribute("opacity", p); arrR.setAttribute("opacity", p);
          noteL.setAttribute("opacity", clamp((t - 0.75) * 4, 0, 1));
          noteR.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
        }
      };
    });

  /* ---- Scene 2: fixed-size neighborhood sampling ---- */
  step("Instead of all neighbors, sample a fixed number per layer - cost stays constant no matter the degree.",
    "Fixed sample sizes (S1 = 25, S2 = 10) decouple cost from degree: Reddit avg degree is 492.",
    function (g) {
      TX(g, 40, 128, "Scene 2 · sample a small neighborhood", { "font-size": 20, "font-weight": 700, fill: C.ink });
      TX(g, 60, 162, "Target node v (Reddit: average degree 492)", { "font-size": 15, fill: C.sub });
      var cx = 250, cy = 310, R = 118, i;
      var dots = [], target = S("circle", { cx: cx, cy: cy, r: 13, fill: C.orange, opacity: 0 }, g);
      TX(g, cx, cy + 5, "v", { "font-size": 14, "font-weight": 800, fill: "#0e1217", "text-anchor": "middle", opacity: 0 });
      var vlab = g.lastChild;
      for (i = 0; i < 25; i++) {
        var a = i * Math.PI * 2 / 25 - Math.PI / 2;
        var d = S("circle", { cx: cx + R * Math.cos(a), cy: cy + R * Math.sin(a), r: 6, fill: "#33414f", stroke: C.dim, "stroke-width": 1, opacity: 0 }, g);
        dots.push(d);
        var ln = S("line", { x1: cx, y1: cy, x2: cx + R * Math.cos(a), y2: cy + R * Math.sin(a), stroke: C.line, "stroke-width": 1, opacity: 0 }, g);
        dots.push(ln);
      }
      var s1 = TX(g, cx, cy + R + 42, "layer 1: sample 25 of 492", { "font-size": 14.5, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var cl = [];
      var picks = [3, 12, 21];
      for (i = 0; i < picks.length; i++) {
        var pa = picks[i] * Math.PI * 2 / 25 - Math.PI / 2;
        cl.push(S("line", { x1: cx + R * Math.cos(pa), y1: cy + R * Math.sin(pa), x2: 640, y2: 300, stroke: C.teal, "stroke-width": 1.5, opacity: 0 }, g));
      }
      var cx2 = 740, cy2 = 300, R2 = 62;
      var dots2 = [];
      for (i = 0; i < 10; i++) {
        var a2 = i * Math.PI * 2 / 10;
        dots2.push(S("circle", { cx: cx2 + R2 * Math.cos(a2), cy: cy2 + R2 * Math.sin(a2), r: 5.5, fill: "#33414f", stroke: C.blue, "stroke-width": 1, opacity: 0 }, g));
      }
      var s2 = TX(g, cx2, cy2 + R2 + 36, "layer 2: sample 10 per node", { "font-size": 14.5, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 486, "K = 2 layers: 1 target + 25 (depth 1) + up to 25x10 (depth 2) nodes per prediction", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          target.setAttribute("opacity", clamp(t * 5, 0, 1));
          vlab.setAttribute("opacity", clamp(t * 5, 0, 1));
          for (var i = 0; i < dots.length; i++) dots[i].setAttribute("opacity", clamp(t * 4 - i * 0.02, 0, 1));
          var lit = clamp((t - 0.3) * 2.5, 0, 1);
          for (var j = 0; j < 25; j++) {
            var d = dots[j * 2];
            var on = clamp(lit * 25 - j, 0, 1);
            d.setAttribute("fill", on > 0.5 ? "#12312a" : "#33414f");
            d.setAttribute("stroke", on > 0.5 ? C.teal : C.dim);
          }
          s1.setAttribute("opacity", clamp((t - 0.55) * 4, 0, 1));
          for (var k = 0; k < cl.length; k++) cl[k].setAttribute("opacity", clamp((t - 0.62) * 4 - k * 0.2, 0, 1));
          for (var m = 0; m < dots2.length; m++) dots2[m].setAttribute("opacity", clamp((t - 0.7) * 4 - m * 0.05, 0, 1));
          s2.setAttribute("opacity", clamp((t - 0.8) * 4, 0, 1));
          note.setAttribute("opacity", clamp((t - 0.85) * 5, 0, 1));
        }
      };
    });
  /* ---- Scene 3: one-layer pipeline ---- */
  step("One layer: aggregate the neighbors, concatenate with the node itself, weight, ReLU, L2-normalize.",
    "h_v^k = ReLU(W^k . CONCAT(h_v^(k-1), AGG(h_u^(k-1)))) then L2-normalize; K = 2 layers.",
    function (g) {
      TX(g, 40, 128, "Scene 3 · one layer: aggregate, concat, learn", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var stages = [
        ["sample N(v)", 60, 130, "neighbors of v"],
        ["AGGREGATE", 220, 150, "mean / pool / LSTM"],
        ["CONCAT h_v", 400, 150, "keep own state"],
        ["x W^k", 580, 100, "256-dim"],
        ["ReLU", 710, 90, "nonlinear"],
        ["L2 norm", 830, 90, "unit scale"]
      ];
      var boxes = [], i;
      for (i = 0; i < stages.length; i++) {
        var s = stages[i];
        boxes.push(S("rect", { x: s[1], y: 250, width: s[2], height: 52, rx: 9, fill: "#141a22", stroke: C.line, "stroke-width": 1.5 }, g));
        TX(g, s[1] + s[2] / 2, 276, s[0], { "font-size": 14.5, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        TX(g, s[1] + s[2] / 2, 294, s[3], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle" });
        if (i > 0) {
          var x1 = stages[i - 1][1] + stages[i - 1][2];
          S("line", { x1: x1 + 4, y1: 276, x2: s[1] - 6, y2: 276, stroke: C.dim, "stroke-width": 1.5 }, g);
          S("path", { d: "M " + (s[1] - 12) + " 271 L " + (s[1] - 4) + " 276 L " + (s[1] - 12) + " 281 Z", fill: C.dim }, g);
        }
      }
      var loopG = S("g", { opacity: 0 }, g);
      S("path", { d: "M 875 244 C 875 185 125 185 125 242", fill: "none", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, loopG);
      S("path", { d: "M 120 236 L 125 246 L 130 236 Z", fill: C.teal }, loopG);
      TX(loopG, 500, 175, "repeat for k = 1..K   (K = 2)", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle" });
      TX(g, 60, 356, "inputs: node features x_v and graph G = (V, E)", { "font-size": 14.5, fill: C.sub });
      TX(g, 60, 384, "output: embedding z_v = h_v^K   (256-dim, L2-normalized)", { "font-size": 14.5, fill: C.sub });
      TX(g, 480, 444, "h_v^k = ReLU( W^k . CONCAT( h_v^(k-1), AGG( { h_u^(k-1) : u in N(v)} ) ) )", { "font-size": 16, "font-weight": 600, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < boxes.length; i++) {
            var on = clamp(t * 7 - i, 0, 1);
            boxes[i].setAttribute("stroke", on > 0.5 ? C.teal : C.line);
            boxes[i].setAttribute("fill", on > 0.5 ? "#122b25" : "#141a22");
          }
          loopG.setAttribute("opacity", ease(clamp((t - 0.75) * 4, 0, 1)));
        }
      };
    });

  /* ---- Scene 4: aggregator comparison ---- */
  step("Aggregator choice matters: pooling beats the GCN-style variant; all four beat memorized embeddings.",
    "Table 1, citation unsupervised F1: every GraphSAGE variant beats the best baseline (0.701).",
    function (g) {
      TX(g, 40, 128, "Scene 4 · aggregator matters (citation, unsup. F1)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var base = 440;
      var data = [
        ["Raw feat.", 0.575, "#33414f"],
        ["DW+feat.", 0.701, "#33414f"],
        ["GCN", 0.742, C.blue],
        ["mean", 0.778, C.blue],
        ["LSTM", 0.788, C.blue],
        ["pool", 0.798, C.teal]
      ];
      var xs = [87, 225, 363, 501, 639, 777], w = 96, i;
      var bars = [], vls = [];
      S("line", { x1: 60, y1: base, x2: 900, y2: base, stroke: C.line }, g);
      var bl = S("line", { x1: 70, y1: base - 201, x2: 890, y2: base - 201, stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "5 4", opacity: 0 }, g);
      var blt = TX(g, 76, base - 209, "best baseline 0.701", { "font-size": 12.5, "font-weight": 700, fill: C.orange, opacity: 0 });
      for (i = 0; i < data.length; i++) {
        var h = (data[i][1] - 0.45) * 800;
        bars.push(S("rect", { x: xs[i], y: base, width: w, height: 0, fill: data[i][2], rx: 3 }, g));
        vls.push(TX(g, xs[i] + w / 2, base - h - 10, data[i][1].toFixed(3), { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, xs[i] + w / 2, base + 24, data[i][0], { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 480, 488, "DW = DeepWalk. Micro-averaged F1 on citation data (Table 1).", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var p = ease(clamp(t * 2.2 - i * 0.12, 0, 1));
            var h = (data[i][1] - 0.45) * 800 * p;
            bars[i].setAttribute("y", base - h);
            bars[i].setAttribute("height", h);
            vls[i].setAttribute("opacity", p);
          }
          bl.setAttribute("opacity", clamp((t - 0.8) * 5, 0, 1));
          blt.setAttribute("opacity", clamp((t - 0.85) * 5, 0, 1));
        }
      };
    });
  // Scene 5: % gains over raw features (grouped bars)
  step("Scene 5 · how much better than raw features?",
    "Table 1 bottom row: % F1 gain of GraphSAGE over the raw-features baseline, unsupervised / supervised.",
    function (g) {
      TX(g, 480, 128, "% F1 gain over the raw-features baseline", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var groups = [
        { cx: 190, uns: 39, sup: 46, name: "Citation", sub: "302,424 nodes" },
        { cx: 480, uns: 55, sup: 63, name: "Reddit", sub: "232,965 posts" },
        { cx: 770, uns: 19, sup: 45, name: "PPI", sub: "26 graphs" }
      ];
      var bars = [], base = 430;
      S("line", { x1: 70, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      for (var i = 0; i < groups.length; i++) {
        var gr = groups[i];
        var hu = gr.uns * 3.4, hs = gr.sup * 3.4;
        var bu = S("rect", { x: gr.cx - 62, y: base, width: 58, height: 0, rx: 5, fill: C.teal }, g);
        var bs = S("rect", { x: gr.cx + 4, y: base, width: 58, height: 0, rx: 5, fill: C.blue }, g);
        var lu = TX(g, gr.cx - 33, base - hu - 8, gr.uns + "%", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        var ls = TX(g, gr.cx + 33, base - hs - 8, gr.sup + "%", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
        bars.push([bu, lu, hu], [bs, ls, hs]);
        TX(g, gr.cx, 458, gr.name, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        TX(g, gr.cx, 478, gr.sub, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      }
      S("rect", { x: 330, y: 148, width: 16, height: 16, rx: 4, fill: C.teal }, g);
      TX(g, 352, 161, "unsupervised", { "font-size": 14, fill: C.sub });
      S("rect", { x: 500, y: 148, width: 16, height: 16, rx: 4, fill: C.blue }, g);
      TX(g, 522, 161, "supervised", { "font-size": 14, fill: C.sub });
      TX(g, 480, 186, "GraphSAGE-pool / -mean vs raw features", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var p = ease(clamp(t * 2.4 - i * 0.13, 0, 1));
            var b = bars[i][0], h = bars[i][2] * p;
            b.setAttribute("y", base - h);
            b.setAttribute("height", Math.max(h, 0));
            bars[i][1].setAttribute("opacity", p);
          }
        }
      };
    });

  // Scene 6: headline unsup vs sup
  step("Scene 6 · headline: unsupervised vs supervised (F1)",
    "Table 1: best GraphSAGE variant per dataset - unsupervised vs fully supervised micro-F1.",
    function (g) {
      TX(g, 480, 128, "Best GraphSAGE variant per dataset · micro-F1", { "font-size": 20, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      var groups = [
        { cx: 190, uns: 0.798, sup: 0.839, name: "Citation", sub: "(pool)" },
        { cx: 480, uns: 0.907, sup: 0.954, name: "Reddit", sub: "(LSTM)" },
        { cx: 770, uns: 0.482, sup: 0.612, name: "PPI", sub: "(LSTM)" }
      ];
      var bars = [], base = 430;
      S("line", { x1: 70, y1: base, x2: 890, y2: base, stroke: C.line, "stroke-width": 2 }, g);
      for (var i = 0; i < groups.length; i++) {
        var gr = groups[i];
        var hu = (gr.uns - 0.3) * 300, hs = (gr.sup - 0.3) * 300;
        var bu = S("rect", { x: gr.cx - 62, y: base, width: 58, height: 0, rx: 5, fill: C.blue }, g);
        var bs = S("rect", { x: gr.cx + 4, y: base, width: 58, height: 0, rx: 5, fill: C.teal }, g);
        var lu = TX(g, gr.cx - 33, base - hu - 8, gr.uns.toFixed(3), { "font-size": 14, "font-weight": 700, fill: C.blue, "text-anchor": "middle" });
        var ls = TX(g, gr.cx + 33, base - hs - 8, gr.sup.toFixed(3), { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
        bars.push([bu, lu, hu], [bs, ls, hs]);
        TX(g, gr.cx, 458, gr.name, { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
        TX(g, gr.cx, 478, gr.sub, { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" });
      }
      S("rect", { x: 330, y: 148, width: 16, height: 16, rx: 4, fill: C.blue }, g);
      TX(g, 352, 161, "unsupervised", { "font-size": 14, fill: C.sub });
      S("rect", { x: 500, y: 148, width: 16, height: 16, rx: 4, fill: C.teal }, g);
      TX(g, 522, 161, "supervised", { "font-size": 14, fill: C.sub });
      TX(g, 480, 186, "same trained network, labels or none", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var p = ease(clamp(t * 2.4 - i * 0.13, 0, 1));
            var b = bars[i][0], h = bars[i][2] * p;
            b.setAttribute("y", base - h);
            b.setAttribute("height", Math.max(h, 0));
            bars[i][1].setAttribute("opacity", p);
          }
        }
      };
    });

  // ---- mount ----
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.background = C.bg;
    root.style.border = "1px solid #232c37";
    root.style.borderRadius = "14px";
    root.style.padding = "14px 16px 12px";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "GraphSAGE: learn to aggregate, not memorize", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Inductive Representation Learning on Large Graphs · NIPS 2017 · Hamilton, Ying, Leskovec", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { st: st, g: g, api: st.build(g) };
    });

    var style = document.createElement("style");
    style.textContent =
      ".pwa-ctl button{min-height:44px;border:0;border-radius:10px;padding:0 18px;" +
      "font:600 15px/1 system-ui,sans-serif;cursor:pointer;color:#eef3f8;background:#232c37}" +
      ".pwa-nav{background:#3b82f6!important}" +
      ".pwa-play{background:#2dd4bf!important;color:#04231c!important}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #fff}";
    root.appendChild(style);

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;gap:10px;align-items:center;margin-top:10px;flex-wrap:wrap";
    var prevB = document.createElement("button"); prevB.className = "pwa-nav"; prevB.textContent = "◀ Prev";
    var playB = document.createElement("button"); playB.className = "pwa-play"; playB.textContent = "Pause";
    var nextB = document.createElement("button"); nextB.className = "pwa-nav"; nextB.textContent = "Next ▶";
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1 1 240px;font:15px/1.4 system-ui,sans-serif;color:#c6d0da";
    var indTx = document.createElement("div");
    indTx.style.cssText = "min-width:90px;text-align:right;font:14px system-ui,sans-serif;color:#66737f";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB);
    ctl.appendChild(capTx); ctl.appendChild(indTx);
    root.appendChild(ctl);

    var idx = 0, t = 0, playing = true, last = null, raf = 0;
    var DUR = 2600, HOLD = 500;
    var qStep = parseInt(new URLSearchParams(location.search).get("step"), 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    else if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.setAttribute("display", i === idx ? "inline" : "none");
      var st = scenes[idx].st;
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = st.footer;
      capTx.textContent = st.caption;
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
      playB.textContent = playing ? "Pause" : "Play";
    }
    function tick(ts) {
      if (last === null) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    prevB.addEventListener("click", function () { idx = (idx - 1 + scenes.length) % scenes.length; t = playing ? 0 : 1; render(); });
    nextB.addEventListener("click", function () { idx = (idx + 1) % scenes.length; t = playing ? 0 : 1; render(); });
    playB.addEventListener("click", function () {
      playing = !playing;
      if (playing && t >= 1) { t = 0; }
      last = null;
      render();
    });
    render();
    raf = requestAnimationFrame(tick);

    el._pwaDestroy = function () {
      cancelAnimationFrame(raf);
      el.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();