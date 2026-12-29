/* Graph Attention Networks (ICLR 2018, arXiv 1710.10903) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/gat-iclr2018.js"></script>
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

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ---------- local helpers ---------- */
  function box(g, x, y, w, h, label, col, fs) {
    var r = S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x + w / 2, y + h / 2 + 5, label, { "font-size": fs || 12.5, "font-weight": 700, fill: col === C.dim ? C.sub : col, "text-anchor": "middle", opacity: 0 });
    return [r, t];
  }
  function node(g, x, y, r, label, col) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: "#131a22", stroke: col, "stroke-width": 1.5, opacity: 0 }, g);
    var t = TX(g, x, y + 5, label, { "font-size": 13, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 });
    return [c, t];
  }
  function edge(g, x1, y1, x2, y2, col, w, dash) {
    return S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": w || 1.5, "stroke-dasharray": dash || "none", opacity: 0 }, g);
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

  /* ============ scene 1 — GCN averages, GAT attends ============ */
  step("GCN gives every neighbour a fixed share set by the graph's degree. GAT learns a different weight per pair — the same graph, but relevant neighbours dominate.",
    "Section 2.1: GCN's normalisation is fixed; GAT's attention is learned.",
    function (g) {
      TX(g, 60, 116, "GCN averages — GAT learns who matters", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* panel A: GCN */
      var ta = TX(g, 250, 150, "GCN (fixed weights)", { "font-size": 15, "font-weight": 700, fill: C.blue, "text-anchor": "middle", opacity: 0 });
      var ca = node(g, 250, 280, 20, "i", C.blue);
      var a1 = node(g, 150, 190, 15, "j1", C.sub), a2 = node(g, 350, 190, 15, "j2", C.sub), a3 = node(g, 250, 385, 15, "j3", C.sub);
      var ea1 = edge(g, 250, 280, 150, 190, C.dim), ea2 = edge(g, 250, 280, 350, 190, C.dim), ea3 = edge(g, 250, 280, 250, 385, C.dim);
      var la1 = TX(g, 158, 228, "1/3", { "font-size": 13, fill: C.dim, opacity: 0 });
      var la2 = TX(g, 322, 228, "1/3", { "font-size": 13, fill: C.dim, opacity: 0 });
      var la3 = TX(g, 262, 336, "1/3", { "font-size": 13, fill: C.dim, opacity: 0 });
      /* panel B: GAT */
      var tb = TX(g, 710, 150, "GAT (learned per pair)", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var cb = node(g, 710, 280, 20, "i", C.teal);
      var b1 = node(g, 610, 190, 15, "j1", C.sub), b2 = node(g, 810, 190, 15, "j2", C.sub), b3 = node(g, 710, 385, 15, "j3", C.sub);
      var eb1 = edge(g, 710, 280, 610, 190, C.teal, 5), eb2 = edge(g, 710, 280, 810, 190, C.teal, 2.5), eb3 = edge(g, 710, 280, 710, 385, C.teal, 1.5);
      var lb1 = TX(g, 552, 248, "α1 = .79", { "font-size": 13, fill: C.teal, "font-weight": 700, opacity: 0 });
      var lb2 = TX(g, 782, 240, "α2 = .18", { "font-size": 13, fill: C.sub, opacity: 0 });
      var lb3 = TX(g, 722, 336, "α3 = .04", { "font-size": 13, fill: C.dim, opacity: 0 });
      var note = TX(g, 480, 432, "Same graph, same features — only who gets heard changes.", { "font-size": 14, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.3, 0, 1));
          var e2 = ease(clamp((t - 0.32) / 0.3, 0, 1));
          var e3 = ease(clamp((t - 0.62) / 0.3, 0, 1));
          show([ta, ca, a1, a2, a3, ea1, ea2, ea3, la1, la2, la3], e1);
          show([tb, cb, b1, b2, b3], e2);
          show([eb1, eb2, eb3], e2 * 0.9);
          show([lb1, lb2, lb3], e3);
          show(note, ease(clamp((t - 0.85) / 0.15, 0, 1)));
        }
      };
    });

  /* ============ scene 2 — one shared scorer ============ */
  step("Every edge is scored the same way: transformed features of the pair go through one shared network with LeakyReLU(0.2). No per-node parameters, cost linear in edges.",
    "Equation (1): e_ij = a(W h_i, W h_j).",
    function (g) {
      TX(g, 60, 116, "One shared scorer rates every neighbour pair", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var bi = box(g, 60, 180, 140, 52, "node i  (h_i)", C.blue);
      var bj = box(g, 240, 180, 140, 52, "node j  (h_j)", C.blue);
      var bw = box(g, 150, 320, 180, 52, "shared linear  W", C.orange);
      var bc = box(g, 460, 180, 180, 52, "[W h_i ‖ W h_j]", C.sub);
      var ba = box(g, 680, 180, 170, 52, "scorer a, LeakyReLU", C.teal);
      var ar1 = arrow(g, 130, 232, 200, 320, C.dim), ar2 = arrow(g, 310, 232, 270, 320, C.dim);
      var ar3 = arrow(g, 330, 340, 500, 232, C.dim);
      var ar4 = arrow(g, 640, 206, 680, 206, C.dim);
      var eij = TX(g, 888, 213, "e_ij", { "font-size": 20, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      var ar5 = arrow(g, 850, 206, 868, 206, C.dim);
      var n1 = TX(g, 60, 402, "The same W and a score EVERY edge — parameters never depend on the node.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 428, "Cost: one pass over the edges, like any graph network.", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.25, 0, 1));
          var e2 = ease(clamp((t - 0.25) / 0.25, 0, 1));
          var e3 = ease(clamp((t - 0.5) / 0.25, 0, 1));
          var e4 = ease(clamp((t - 0.78) / 0.22, 0, 1));
          show([bi, bj, bw, ar1, ar2], e1);
          show([ar3, bc], e2);
          show([ar4, ba, ar5, eij], e3);
          show([n1, n2], e4);
        }
      };
    });

  /* ============ scene 3 — mask to neighbours, softmax ============ */
  step("Scores exist only for real edges: everything else is masked out. A softmax over the neighbourhood turns raw scores into weights that sum to 1 — at any degree.",
    "Equation (2): α_ij = softmax_j(e_ij) over j in N_i.",
    function (g) {
      TX(g, 60, 116, "Mask to the neighbourhood, then softmax", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var h1 = TX(g, 170, 142, "neighbours j in N_i", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var h2 = TX(g, 400, 142, "raw score e_ij", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var h3 = TX(g, 590, 142, "weight α after softmax", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var rows = [170, 215, 260, 305, 350];
      var names = ["j1", "j2", "j3", "j4", "j5"];
      var scores = ["2.0", "1.0", "0.5", "0.0", "-0.5"];
      var alphas = [".56", ".20", ".12", ".07", ".05"];
      var widths = [6, 3, 2.2, 1.6, 1.4];
      var circles = [], scoreT = [], alphaT = [], arrows = [], bgS = [], bgA = [], links = [], i;
      for (i = 0; i < 5; i++) {
        circles.push(node(g, 170, rows[i], 14, names[i], C.sub));
        links.push(edge(g, 184, rows[i], 368, rows[i], C.dim, 1.2));
        links.push(edge(g, 432, rows[i], 556, rows[i], C.dim, 1.2));
        arrows.push(edge(g, 624, rows[i], 764, 285, C.teal, widths[i]));
      }
      for (i = 0; i < 5; i++) {
        bgS.push(S("rect", { x: 372, y: rows[i] - 13, width: 56, height: 20, rx: 3, fill: C.bg, opacity: 0 }, g));
        scoreT.push(TX(g, 400, rows[i] + 5, scores[i], { "font-size": 14, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        bgA.push(S("rect", { x: 560, y: rows[i] - 13, width: 60, height: 20, rx: 3, fill: C.bg, opacity: 0 }, g));
        alphaT.push(TX(g, 590, rows[i] + 5, alphas[i], { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      }
      var ci = node(g, 790, 285, 24, "i", C.teal);
      var ck = node(g, 170, 398, 14, "k", C.dim);
      var ek = edge(g, 184, 398, 368, 398, C.dim, 1.2, "4 4");
      var sk = TX(g, 380, 403, "masked — never scored", { "font-size": 13, fill: C.dim, opacity: 0 });
      var bgT = S("rect", { x: 540, y: 390, width: 100, height: 22, rx: 3, fill: C.bg, opacity: 0 }, g);
      var total = TX(g, 590, 406, "Σ α = 1.00", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 });
      var note = TX(g, 480, 436, "Masking injects the graph structure; the softmax makes weights comparable across degrees.", { "font-size": 13.5, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.22, 0, 1));
          var e2 = ease(clamp((t - 0.22) / 0.22, 0, 1));
          var e3 = ease(clamp((t - 0.44) / 0.2, 0, 1));
          var e4 = ease(clamp((t - 0.64) / 0.24, 0, 1));
          show([h1, h2, h3], e1);
          show(circles, e1);
          show(ci, e1);
          show(links, e2);
          show(arrows, e2);
          show(bgS, e2);
          show(scoreT, e2);
          show(ck, e3);
          show(sk, e3);
          show(ek, e3);
          show(bgA, e4);
          show(alphaT, e4);
          show([bgT, total], e4);
          show(note, ease(clamp((t - 0.88) / 0.12, 0, 1)));
        }
      };
    });

  /* ============ scene 4 — multi-head ============ */
  step("K independent heads each learn their own notion of relevance. Hidden layers concatenate the K views; the final layer averages them into a single decision.",
    "Equations (5)-(6): concat in hidden layers, average in the prediction layer.",
    function (g) {
      TX(g, 60, 116, "K heads attend in parallel", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var lanes = [], i;
      for (i = 0; i < 3; i++) lanes.push(box(g, 60, 175 + i * 60, 220, 44, "head " + (i + 1) + ":  W" + "¹²³"[i] + ", a" + "¹²³"[i], C.blue));
      var bc = box(g, 620, 170, 280, 64, "hidden layer: concat", C.teal, 14);
      var bc2 = TX(g, 760, 252, "K × F′ features out", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ba = box(g, 620, 296, 280, 64, "final layer: average", C.orange, 14);
      var ba2 = TX(g, 760, 378, "one decision out", { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 });
      var ac = [], aa = [];
      for (i = 0; i < 3; i++) ac.push(arrow(g, 280, 197 + i * 60, 620, 202, C.teal));
      aa.push(arrow(g, 280, 317, 620, 328, C.orange));
      var n1 = TX(g, 60, 402, "Each head keeps its own attention — it can follow a different relation.", { "font-size": 14, fill: C.sub, opacity: 0 });
      var n2 = TX(g, 60, 428, "Hidden: concat (keep every view). Final: average (fuse into one).", { "font-size": 14, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.25, 0, 1));
          var e2 = ease(clamp((t - 0.25) / 0.25, 0, 1));
          var e3 = ease(clamp((t - 0.5) / 0.25, 0, 1));
          var e4 = ease(clamp((t - 0.78) / 0.22, 0, 1));
          show(lanes, e1);
          show([bc, bc2], e2);
          show(ac, e2);
          show([ba, ba2], e3);
          show(aa, e3);
          show([n1, n2], e4);
        }
      };
    });

  /* ============ scene 5 — inductive + attention ablation ============ */
  step("Two evaluation modes: transductive on the citation graphs, and inductive on PPI — train on 20 graphs, test on 2 completely unseen ones. The Const-GAT ablation isolates the gain.",
    "Tables 2-3: 0.973 vs 0.768 (GraphSAGE*); 0.973 vs 0.934 (Const-GAT).",
    function (g) {
      TX(g, 60, 116, "Generalises to unseen graphs — and attention is the gain", { "font-size": 17, "font-weight": 700, fill: C.ink });
      /* left: transductive mini graph */
      var tg = node(g, 170, 205, 12, "", C.blue), tg2 = node(g, 265, 228, 12, "", C.blue), tg3 = node(g, 215, 292, 12, "", C.blue);
      var te = [edge(g, 170, 205, 265, 228, C.dim), edge(g, 170, 205, 215, 292, C.dim), edge(g, 265, 228, 215, 292, C.dim)];
      var tl1 = TX(g, 60, 332, "Transductive: train & test on the SAME graph", { "font-size": 14, fill: C.sub, opacity: 0 });
      var tl2 = TX(g, 60, 354, "Cora / Citeseer / Pubmed — 20 labels per class", { "font-size": 13, fill: C.dim, opacity: 0 });
      /* right: inductive */
      var tr1 = TX(g, 520, 200, "train: 20 PPI graphs", { "font-size": 14, fill: C.sub, opacity: 0 });
      var tr2 = TX(g, 520, 226, "validate: 2 graphs", { "font-size": 13, fill: C.dim, opacity: 0 });
      var tr3 = TX(g, 520, 252, "test: 2 UNSEEN graphs", { "font-size": 14, "font-weight": 700, fill: C.red, opacity: 0 });
      var tr4 = TX(g, 520, 296, "GAT never sees the test graphs at training time.", { "font-size": 13, fill: C.dim, opacity: 0 });
      /* ablation bars */
      var lab1 = TX(g, 190, 386, "Const-GAT", { "font-size": 13, fill: C.dim, "text-anchor": "end", opacity: 0 });
      var lab2 = TX(g, 190, 420, "GAT", { "font-size": 13, fill: C.teal, "text-anchor": "end", "font-weight": 700, opacity: 0 });
      var r1 = S("rect", { x: 200, y: 370, width: 0, height: 22, rx: 4, fill: C.dim }, g);
      var r2 = S("rect", { x: 200, y: 404, width: 0, height: 22, rx: 4, fill: C.teal }, g);
      var v1 = TX(g, 380, 386, "0.934", { "font-size": 13, fill: C.sub, opacity: 0 });
      var v2 = TX(g, 575, 420, "0.973", { "font-size": 13, "font-weight": 700, fill: C.teal, opacity: 0 });
      var nt = TX(g, 640, 396, "identical architecture —", { "font-size": 13, fill: C.dim, opacity: 0 });
      var nt2 = TX(g, 640, 416, "only learned attention differs", { "font-size": 13, fill: C.dim, opacity: 0 });
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.22, 0, 1));
          var e2 = ease(clamp((t - 0.22) / 0.22, 0, 1));
          var e3 = ease(clamp((t - 0.5) / 0.3, 0, 1));
          var e4 = ease(clamp((t - 0.82) / 0.18, 0, 1));
          show([tg, tg2, tg3, te, tl1, tl2], e1);
          show([tr1, tr2, tr3, tr4], e2);
          show([lab1, lab2], e3);
          r1.setAttribute("width", 170 * e3);
          r2.setAttribute("width", 365 * e3);
          show(v1, e3 > 0.5 ? 1 : 0);
          show(v2, e3 > 0.5 ? 1 : 0);
          show([nt, nt2], e4);
        }
      };
    });

  /* ============ scene 6 — headline ============ */
  step("On Cora and Citeseer learned attention beats the fixed GCN convolution — and on PPI it reaches 0.973 micro-F1 on unseen graphs. Table 2, mean over 100 runs.",
    "Table 2: GAT 83.0 / 72.5 / 79.0 vs GCN 81.5 / 70.3 / 79.0.",
    function (g) {
      TX(g, 60, 116, "Attention beats fixed convolution (Table 2)", { "font-size": 17, "font-weight": 700, fill: C.ink });
      var lg1 = S("rect", { x: 200, y: 138, width: 14, height: 14, rx: 3, fill: C.blue, opacity: 0 }, g);
      var lg1t = TX(g, 222, 150, "GCN (fixed avg)", { "font-size": 14, fill: C.sub, opacity: 0 });
      var lg2 = S("rect", { x: 380, y: 138, width: 14, height: 14, rx: 3, fill: C.teal, opacity: 0 }, g);
      var lg2t = TX(g, 402, 150, "GAT (learned α)", { "font-size": 14, fill: C.teal, opacity: 0 });
      var axis = S("line", { x1: 160, y1: 380, x2: 560, y2: 380, stroke: C.line, "stroke-width": 1.5, opacity: 0 }, g);
      var coraG = S("rect", { x: 200, y: 380, width: 44, height: 0, rx: 3, fill: C.blue }, g);
      var coraT = S("rect", { x: 252, y: 380, width: 44, height: 0, rx: 3, fill: C.teal }, g);
      var citG = S("rect", { x: 380, y: 380, width: 44, height: 0, rx: 3, fill: C.blue }, g);
      var citT = S("rect", { x: 432, y: 380, width: 44, height: 0, rx: 3, fill: C.teal }, g);
      var vc1 = TX(g, 222, 264, "81.5", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var vc2 = TX(g, 274, 256, "83.0", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var vt1 = TX(g, 402, 320, "70.3", { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var vt2 = TX(g, 454, 309, "72.5", { "font-size": 13, "font-weight": 700, fill: C.teal, "text-anchor": "middle", opacity: 0 });
      var gl1 = TX(g, 248, 404, "Cora", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var gl2 = TX(g, 428, 404, "Citeseer", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 });
      var gw = S("g", { opacity: 0 }, g);
      var counters = makeCounters(gw, [
        { x: 610, c: C.teal, label: "Cora GAT" },
        { x: 755, c: C.blue, label: "Citeseer GAT" },
        { x: 885, c: C.orange, label: "PPI F1" }
      ]);
      return {
        update: function (t) {
          var e1 = ease(clamp(t / 0.2, 0, 1));
          var e2 = ease(clamp((t - 0.2) / 0.25, 0, 1));
          var e3 = ease(clamp((t - 0.45) / 0.25, 0, 1));
          var e4 = ease(clamp((t - 0.75) / 0.25, 0, 1));
          show([lg1, lg1t, lg2, lg2t, axis, gl1, gl2], e1);
          coraG.setAttribute("height", 107.5 * e2); coraG.setAttribute("y", 380 - 107.5 * e2);
          coraT.setAttribute("height", 115 * e2); coraT.setAttribute("y", 380 - 115 * e2);
          citG.setAttribute("height", 51.5 * e3); citG.setAttribute("y", 380 - 51.5 * e3);
          citT.setAttribute("height", 62.5 * e3); citT.setAttribute("y", 380 - 62.5 * e3);
          show(vc1, e2 > 0.9 ? 1 : 0);
          show(vc2, e2 > 0.9 ? 1 : 0);
          show(vt1, e3 > 0.9 ? 1 : 0);
          show(vt2, e3 > 0.9 ? 1 : 0);
          gw.setAttribute("opacity", e4);
          counters.set(["83.0", "72.5", "0.973"]);
        }
      };
    });

  /* ---------- engine boilerplate ---------- */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    var root = document.createElement("div");
    root.style.cssText = "width:100%;max-width:1000px;margin:0 auto;position:relative;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    svg.style.cssText = "display:block;width:100%;height:auto;background:" + C.bg + ";border-radius:12px;";
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Graph Attention Networks: attention on graphs", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Masked self-attention over neighbours — beats GCN on citation nets, works on unseen graphs.", { "font-size": 17, fill: C.sub });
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
    var bPrev = document.createElement("button"); bPrev.textContent = "◀ Prev";
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause";
    var bNext = document.createElement("button"); bNext.textContent = "Next ▶";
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