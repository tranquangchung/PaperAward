/* gin-iclr2019 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/real-nvp-iclr2017.js.
 * Usage: <script src="assets/anim/gin-iclr2019.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": defs[i].fs || 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  /* sequential fade-in for every opacity-0 element of a scene */
  function makeFader(a) {
    var n = a.length, stp = 0.9 / n;
    return function (t) {
      for (var i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrowFn(a) {
    return function (x1, y1, x2, y2, color, g) {
      var ang = Math.atan2(y2 - y1, x2 - x1);
      a.push(S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", {
        d: "M " + x2 + " " + y2 + " L " + (x2 - 10 * Math.cos(ang - 0.4)) + " " + (y2 - 10 * Math.sin(ang - 0.4)) +
           " L " + (x2 - 10 * Math.cos(ang + 0.4)) + " " + (y2 - 10 * Math.sin(ang + 0.4)) + " Z",
        fill: color, opacity: 0
      }, g));
    };
  }

  /* ============ scene 1 — the problem: aggregators chosen ad hoc, no power theory ============ */
  step("Step 1 — The problem (Sections 1 and 6): by 2018, GNNs came in many flavors - GCN aggregates neighbors with mean, GraphSAGE with max-pooling, GAT with attention - each chosen ad hoc. Nobody could say which graph structures each design could even represent. Meanwhile the Weisfeiler-Lehman (WL) test, which distinguishes almost all graphs in practice, sat unused as a yardstick. Open question: map GNN designs to WL power, and build the strongest one.",
    "Ad hoc aggregators · one unused yardstick (the WL test) · no theory of power.",
    function (g) {
      var a = [];
      function card(x, head, color, lines) {
        a.push(S("rect", { x: x, y: 124, width: 264, height: 176, rx: 10, fill: "rgba(90,167,240,0.04)", stroke: color, "stroke-width": 1.2, opacity: 0 }, g));
        a.push(TX(g, x + 18, 152, head, { "font-size": 14, "font-weight": 800, fill: color, opacity: 0 }));
        for (var i = 0; i < lines.length; i++) {
          a.push(TX(g, x + 18, 182 + i * 26, lines[i], { "font-size": 13.5, fill: C.sub, opacity: 0 }));
        }
      }
      card(55, "GCN", C.blue, [
        "aggregate neighbors: MEAN",
        "strong on node tasks",
        "what structures can it",
        "represent? unknown"
      ]);
      card(348, "GraphSAGE", C.orange, [
        "aggregate: MAX-POOLING",
        "sample-based scaling",
        "ignores multiplicities -",
        "unproven, unmeasured"
      ]);
      card(641, "GAT · MPNN · ...", C.purple, [
        "attention, LSTM, more",
        "every design ad hoc",
        "no expressiveness theory",
        "for the whole family"
      ]);
      a.push(TX(g, 55, 342, "The WL test distinguishes almost every graph in practice - a natural yardstick.", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 55, 366, "Question: which GNN designs reach WL power, and which provably cannot?", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.orange, label: "aggregators in 2018" },
        { x: 480, c: C.blue, label: "the unused yardstick" },
        { x: 760, c: C.teal, label: "max-power GNN then" }
      ]);
      cnt.set(["ad hoc", "WL", "?"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 2 — the framework: multiset + WL = GNN ceiling ============ */
  step("Step 2 — The framework (Figure 1, Theorem 3, Lemma 5): the WL test recolors nodes iteratively, turning a graph into rooted subtrees. A GNN does the analogous thing: each node's embedding aggregates the multiset of its neighbors' embeddings. Theorem 3: if the aggregator, the combiner and the readout are all injective - distinct inputs stay distinct - the GNN is as powerful as the WL test. Lemma 5 then delivers the punchline: the only injective multiset functions are sums, g(X) = phi(sum of f(x)).",
    "Injective aggregation ⇒ WL-level power. The only injective choice: sum.",
    function (g) {
      var a = [], arrow = arrowFn(a);
      /* left: small graph */
      var gn = [[110, 170], [200, 150], [230, 230], [140, 250]];
      var ge = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]];
      for (var e = 0; e < ge.length; e++) {
        a.push(S("line", { x1: gn[ge[e][0]][0], y1: gn[ge[e][0]][1], x2: gn[ge[e][1]][0], y2: gn[ge[e][1]][1], stroke: C.grey, "stroke-width": 1.6, opacity: 0 }, g));
      }
      for (var i = 0; i < gn.length; i++) {
        a.push(S("circle", { cx: gn[i][0], cy: gn[i][1], r: 10, fill: i % 2 ? C.teal : C.blue, opacity: 0 }, g));
      }
      a.push(TX(g, 170, 292, "graph", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      arrow(270, 200, 345, 190, C.sub, g);
      a.push(TX(g, 308, 168, "WL iterations", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* middle: rooted subtree */
      var tn = [[480, 140], [420, 190], [540, 190], [390, 240], [450, 240], [510, 240], [570, 240]];
      var te = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
      for (var e2 = 0; e2 < te.length; e2++) {
        a.push(S("line", { x1: tn[te[e2][0]][0], y1: tn[te[e2][0]][1], x2: tn[te[e2][1]][0], y2: tn[te[e2][1]][1], stroke: C.grey, "stroke-width": 1.6, opacity: 0 }, g));
      }
      for (var j = 0; j < tn.length; j++) {
        a.push(S("circle", { cx: tn[j][0], cy: tn[j][1], r: 10, fill: j === 0 ? C.blue : C.teal, opacity: 0 }, g));
      }
      a.push(TX(g, 480, 292, "rooted subtrees", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      arrow(600, 195, 690, 195, C.sub, g);
      a.push(TX(g, 612, 168, "captures multiset", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* right: multiset box */
      a.push(S("rect", { x: 700, y: 150, width: 190, height: 90, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.3, opacity: 0 }, g));
      a.push(S("circle", { cx: 745, cy: 195, r: 11, fill: C.teal, opacity: 0 }, g));
      a.push(S("circle", { cx: 795, cy: 195, r: 11, fill: C.teal, opacity: 0 }, g));
      a.push(S("circle", { cx: 845, cy: 195, r: 11, fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 795, 292, "neighbor multiset", { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 336, "Theorem 3: f, phi and READOUT injective  ⇒  GNN as powerful as the WL test.", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 366, "Lemma 5: every injective multiset function decomposes as g(X) = phi( sum of f(x) ).", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 240, c: C.blue, label: "yardstick" },
        { x: 480, c: C.teal, label: "key property" },
        { x: 720, c: C.purple, label: "only option" }
      ]);
      cnt.set(["WL", "injective", "sum"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 3 — sum vs mean vs max: what survives the "compress" (Figure 2 + Fig. 3) ============ */
  step("Step 3 — Why mean and max lose information (Figure 2, Figure 3): given a multiset of neighbor types (here 4 blue + 2 red), sum keeps the FULL multiset; mean keeps only proportions; max keeps only which types are present - multiplicities are erased. So two different neighborhoods can collapse to the same embedding (Figure 3): mean cannot tell {g, r} from {g, g, r, r}, max cannot tell {g, r} from {g, r, r}. Consequence on real data: on REDDIT datasets with no node features, mean-GCN scores exactly chance - 50.0 ± 0.0 on REDDIT-BINARY and 20.0 ± 0.0 on REDDIT-MULTI5K - because every node looks identical after mean aggregation.",
    "sum = multiset · mean = proportions · max = set. Losing counts ⇒ losing graphs.",
    function (g) {
      var a = [];
      function dot(x, y, c) { a.push(S("circle", { cx: x, cy: y, r: 10, fill: c, opacity: 0 }, g)); }
      /* panel 1: input multiset */
      dot(105, 150, C.blue); dot(150, 150, C.blue); dot(195, 150, C.blue);
      dot(127, 195, C.red); dot(172, 195, C.red);
      dot(150, 238, C.blue);
      a.push(TX(g, 150, 288, "input: 4 blue + 2 red", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 265, 200, "→", { "font-size": 28, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* panel 2: sum keeps all */
      dot(335, 150, C.blue); dot(380, 150, C.blue); dot(425, 150, C.blue);
      dot(357, 195, C.red); dot(402, 195, C.red); dot(380, 238, C.blue);
      a.push(TX(g, 380, 288, "sum → full multiset", { "font-size": 13.5, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 495, 200, "→", { "font-size": 28, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* panel 3: mean keeps proportions */
      dot(590, 165, C.blue); dot(630, 165, C.blue); dot(610, 210, C.red);
      a.push(TX(g, 610, 288, "mean → distribution", { "font-size": 13.5, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 725, 200, "→", { "font-size": 28, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      /* panel 4: max keeps the set */
      dot(815, 165, C.blue); dot(865, 165, C.red);
      a.push(TX(g, 840, 288, "max → set", { "font-size": 13.5, fill: C.red, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 336, "Figure 3: {g, r} vs {g, g, r, r} fool mean;  {g, r} vs {g, r, r} fool max.", { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 366, "Mean-GCN on REDDIT (no features): 50.0 ± 0.0 and 20.0 ± 0.0 — exactly chance (Table 1).", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "sum keeps", fs: 32 },
        { x: 480, c: C.orange, label: "mean keeps", fs: 32 },
        { x: 720, c: C.red, label: "max keeps", fs: 32 }
      ]);
      cnt.set(["multiset", "proportions", "the set"]); /* fs32 below */
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 4 — the GIN layer: (1+ε) self + sum neighbors → MLP ============ */
  step("Step 4 — The GIN layer (Equation 4.1): h_v(k) = MLP(k)( (1 + ε(k))·h_v(k−1) + Σ over neighbors u of h_u(k−1) ). Three ingredients, each earned: SUM because it is the only injective aggregator (Lemma 5); an MLP because sum alone can't break ties - one-layer perceptrons provably fail on some multisets (Lemma 7); and (1+ε)·self so a node is never averaged away when its neighborhood looks identical to other nodes. ε is learnable (GIN-ε) or fixed to 0 (GIN-0); both stay injective.",
    "h_v = MLP( (1+ε)·h_v + Σ_{u∈N(v)} h_u )  — sum, MLP, and a self-loop.",
    function (g) {
      var a = [], arrow = arrowFn(a);
      a.push(TX(g, 70, 128, "h_v(k) = MLP(k)( (1+ε(k))·h_v(k−1)  +  Σ_{u∈N(v)} h_u(k−1) )", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 }));
      /* center node v + neighbors */
      var vN = [170, 230], nbrs = [[95, 165], [245, 165], [110, 295]];
      for (var i = 0; i < nbrs.length; i++) {
        a.push(S("line", { x1: nbrs[i][0], y1: nbrs[i][1], x2: vN[0], y2: vN[1], stroke: C.grey, "stroke-width": 1.6, opacity: 0 }, g));
      }
      for (var j = 0; j < nbrs.length; j++) {
        a.push(S("circle", { cx: nbrs[j][0], cy: nbrs[j][1], r: 11, fill: C.teal, opacity: 0 }, g));
      }
      a.push(S("circle", { cx: vN[0], cy: vN[1], r: 15, fill: C.blue, opacity: 0 }, g));
      a.push(TX(g, vN[0], vN[1] + 5, "v", { "font-size": 13, "font-weight": 800, fill: "#04121f", "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 170, 328, "N(v): neighbor multiset", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      /* arrows neighbors -> SUM */
      arrow(108, 172, 320, 195, C.teal, g);
      arrow(240, 172, 325, 210, C.teal, g);
      arrow(124, 289, 320, 235, C.teal, g);
      /* SUM box */
      a.push(S("rect", { x: 330, y: 175, width: 96, height: 64, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 378, 214, "Σ SUM", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      /* self path under the box */
      a.push(S("line", { x1: 180, y1: 243, x2: 452, y2: 258, stroke: C.blue, "stroke-width": 1.8, "stroke-dasharray": "5 5", opacity: 0 }, g));
      a.push(TX(g, 305, 278, "(1+ε)·h_v", { "font-size": 13.5, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      /* plus node */
      arrow(428, 212, 458, 224, C.teal, g);
      a.push(S("circle", { cx: 475, cy: 232, r: 15, fill: "none", stroke: C.purple, "stroke-width": 1.6, opacity: 0 }, g));
      a.push(TX(g, 475, 238, "+", { "font-size": 17, "font-weight": 800, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      /* MLP */
      arrow(492, 230, 540, 222, C.purple, g);
      a.push(S("rect", { x: 548, y: 192, width: 110, height: 62, rx: 10, fill: "rgba(90,167,240,0.05)", stroke: C.blue, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 603, 230, "MLP", { "font-size": 18, "font-weight": 800, fill: C.blue, "text-anchor": "middle", opacity: 0 }));
      arrow(662, 222, 706, 222, C.blue, g);
      a.push(S("circle", { cx: 725, cy: 222, r: 15, fill: C.teal, opacity: 0 }, g));
      a.push(TX(g, 755, 228, "h_v(k)", { "font-size": 15, "font-weight": 700, fill: C.teal, opacity: 0 }));
      /* notes */
      a.push(TX(g, 480, 360, "sum: injective (Lemma 5).  MLP needed: 1-layer nets provably fail on some multisets (Lemma 7).", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 386, "ε learned (GIN-ε) or fixed 0 (GIN-0) — both keep the layer injective.", { "font-size": 13.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 240, c: C.teal, label: "aggregator" },
        { x: 480, c: C.blue, label: "combiner" },
        { x: 720, c: C.orange, label: "ε in GIN-0" }
      ]);
      cnt.set(["sum", "MLP", "0"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 5 — graph-level readout: pool each depth, concatenate (Eq. 4.2) ============ */
  step("Step 5 — From nodes to a graph (Equation 4.2, Jumping-Knowledge style): each layer k produces node embeddings h(k). The readout pools ALL nodes of a graph at every depth (sum for biology graphs, mean for social graphs), then the graph-level embeddings of all 5 layers are concatenated into h_G. Keeping every depth means the classifier sees structure at all scales - not just the last, over-smoothed layer - and the whole model trains end to end: batch norm, Adam at lr 0.01 halved every 50 epochs, 10-fold CV with LIB-SVM.",
    "h_G = CONCAT( READOUT(h(0)), …, READOUT(h(4)) ) — every depth is read.",
    function (g) {
      var a = [], arrow = arrowFn(a);
      a.push(TX(g, 70, 128, "h_G  =  CONCAT( READOUT( h(0) ), … , READOUT( h(4) ) )", { "font-size": 16, "font-weight": 700, fill: C.ink, opacity: 0 }));
      var xs = [90, 250, 410, 570, 730];
      for (var i = 0; i < 5; i++) {
        var col = i === 0 ? C.blue : C.teal;
        a.push(S("rect", { x: xs[i], y: 165, width: 130, height: 58, rx: 9, fill: "rgba(90,167,240,0.04)", stroke: col, "stroke-width": 1.3, opacity: 0 }, g));
        a.push(TX(g, xs[i] + 65, 191, "GIN layer", { "font-size": 13, "font-weight": 700, fill: col, "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, xs[i] + 65, 211, "depth k = " + i, { "font-size": 12.5, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
        if (i < 4) arrow(xs[i] + 132, 194, xs[i + 1] - 4, 194, C.grey, g);
        arrow(xs[i] + 65, 225, xs[i] + 65, 292, C.purple, g);
      }
      a.push(TX(g, 60, 194, "h(0)", { "font-size": 13, fill: C.dim, "text-anchor": "end", opacity: 0 }));
      a.push(TX(g, 872, 194, "h(4)", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 90, y: 300, width: 770, height: 46, rx: 9, fill: "rgba(192,132,252,0.06)", stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      a.push(TX(g, 475, 329, "CONCAT over depths  →  h_G  →  classifier", { "font-size": 15, "font-weight": 700, fill: C.purple, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 480, 372, "READOUT: sum for biology graphs, mean for social graphs (Eq. 4.2).", { "font-size": 14, fill: C.sub, "text-anchor": "middle", opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 240, c: C.blue, label: "GNN layers" },
        { x: 480, c: C.purple, label: "depths concatenated", fs: 32 },
        { x: 720, c: C.teal, label: "training recipe", fs: 32 }
      ]);
      cnt.set(["5", "k=0..4", "10-fold CV"]);
      var fade = makeFader(a);
      return { update: fade };
    });

  /* ============ scene 6 — headline results (Table 1) ============ */
  step("Step 6 — The results (Table 1, Figure 4): on REDDIT-BINARY, GIN-0 reaches 92.4 ± 2.5 while mean-GCN sits at exactly chance, 50.0 ± 0.0; on REDDIT-MULTI5K, 57.5 ± 1.5 vs 20.0 ± 0.0. The gap is the theory made visible: mean aggregation cannot count, so featureless social graphs are indistinguishable; sum can. GIN-0 tops or statistically ties all nine datasets and beats the WL subtree kernel on the social ones. And Figure 4 shows GINs fitting the training sets almost perfectly - the first GNN family that can.",
    "GIN-0: 92.4 on REDDIT-BINARY vs 50.0 for mean-GCN (chance). GIN-0 outperforms or matches the less powerful variants on all 9 datasets (Table 1).",
    function (g) {
      var a = [];
      function group(y0, title, rows) {
        a.push(TX(g, 60, y0, title, { "font-size": 15, "font-weight": 800, fill: C.ink, opacity: 0 }));
        for (var i = 0; i < rows.length; i++) {
          var r = rows[i], y = y0 + 12 + i * 28, w = r.v * 4.2;
          a.push(TX(g, 272, y + 14, r.name, { "font-size": 12.5, fill: C.sub, "text-anchor": "end", opacity: 0 }));
          a.push(S("rect", { x: 282, y: y, width: w, height: 18, rx: 4, fill: r.c, opacity: 0 }, g));
          a.push(TX(g, 282 + w + 8, y + 14, r.lab, { "font-size": 12.5, fill: r.c, opacity: 0 }));
        }
      }
      group(130, "REDDIT-BINARY (2 classes)", [
        { name: "WL subtree", v: 81.0, c: C.grey, lab: "81.0 ± 3.1" },
        { name: "GCN (mean)", v: 50.0, c: C.blue, lab: "50.0 ± 0.0 = chance" },
        { name: "GIN-0 (sum)", v: 92.4, c: C.teal, lab: "92.4 ± 2.5" }
      ]);
      group(262, "REDDIT-MULTI5K (5 classes)", [
        { name: "WL subtree", v: 52.5, c: C.grey, lab: "52.5 ± 2.1" },
        { name: "GCN (mean)", v: 20.0, c: C.blue, lab: "20.0 ± 0.0 = chance" },
        { name: "GIN-0 (sum)", v: 57.5, c: C.teal, lab: "57.5 ± 1.5" }
      ]);
      a.push(TX(g, 480, 372, "GIN-0 outperforms or matches the less powerful variants on all 9 datasets, and fits the training sets (Fig. 4).", { "font-size": 14.5, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 170, c: C.teal, label: "GIN-0 RDT-B (Table 1)" },
        { x: 410, c: C.blue, label: "mean-GCN = chance" },
        { x: 650, c: C.orange, label: "datasets: GIN-0 >= weaker variants" },
        { x: 870, c: C.purple, label: "training-set fit" }
      ]);
      cnt.set(["92.4", "50.0", "9", "100%"]);
      var fade = makeFader(a);
      return { update: fade };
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
    TX(svg, 40, 54, "GIN: how powerful are graph neural networks?", { "font-size": 26, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Keyulu Xu, Weihua Hu, Jure Leskovec, Stefanie Jegelka (MIT / Stanford) · ICLR 2019", { "font-size": 17, fill: C.sub });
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