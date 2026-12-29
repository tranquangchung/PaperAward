/* Strategies for Pre-training Graph Neural Networks
 * (Hu, Liu, Gomes, Zitnik, Liang, Pande, Leskovec - ICLR 2020 spotlight).
 * Naive graph-level-only pre-training causes negative transfer (13/40 biology
 * tasks hurt). The fix: node-level self-supervision first (Context Prediction,
 * Attribute Masking), then graph-level supervised pre-training, then per-task
 * fine-tuning. GIN: chemistry avg ROC-AUC 67.0 -> 74.2, biology 64.8 -> 74.2
 * (+9.4), HIV 79.9 (best in Table 1); MUV converges 1h->74.9 vs 5min->85.3.
 * Animated explainer for the PaperAward site.
 * Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/pretrain-gnns-iclr2020.js"></script>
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

  /* arrow: line from (x1,y1) to (x2,y2) with a small head at the end */
  function ARW(parent, x1, y1, x2, y2, color, dash) {
    var op = dash ? 0.6 : 0.95;
    var at = { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, "stroke-width": 1.5, opacity: op };
    if (dash) at["stroke-dasharray"] = "4 4";
    var ln = S("line", at, parent);
    var ang = Math.atan2(y2 - y1, x2 - x1), s = 7;
    var hd = S("path", {
      d: "M" + x2 + "," + y2 +
         " L" + (x2 - s * Math.cos(ang - 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang - 0.4)).toFixed(1) +
         " L" + (x2 - s * Math.cos(ang + 0.4)).toFixed(1) + "," + (y2 - s * Math.sin(ang + 0.4)).toFixed(1) + " Z",
      fill: color, opacity: op
    }, parent);
    return [ln, hd];
  }

  function DOT(parent, x, y, r, color, ring) {
    var c = S("circle", { cx: x, cy: y, r: r, fill: color }, parent);
    if (ring) S("circle", { cx: x, cy: y, r: r + 4, fill: "none", stroke: color, "stroke-width": 1.5 }, parent);
    return c;
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* ============ scene 1 — naive graph-level pre-training backfires ============ */
  step("The naive recipe: pre-train the GNN only on graph-level supervised auxiliary tasks (up to 5000 of them), then fine-tune per task. It helps some downstream tasks - MUV +7.6, BACE +6.8 - but hurts others: HIV drops 75.3 -> 74.4, and 13 of 40 biology tasks get worse (the paper's count). Negative transfer.",
    "Graph-level-only pre-training: some tasks up, others hurt - negative transfer.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "THE NAIVE RECIPE: GRAPH-LEVEL SUPERVISION ONLY", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      /* left: a small graph corpus */
      var gx = 130, gy = 300;
      var nodes = [[0, -50], [55, -18], [55, 42], [0, 70], [-58, 40], [-58, -22], [110, -60], [-115, 10]];
      for (k = 0; k < nodes.length; k++) {
        var a = nodes[k], b = nodes[(k + 1) % nodes.length];
        S("line", { x1: gx + a[0], y1: gy + a[1], x2: gx + b[0], y2: gy + b[1], stroke: C.line, "stroke-width": 1.4 }, g);
      }
      S("line", { x1: gx + 55, y1: gy - 18, x2: gx + 110, y2: gy - 60, stroke: C.line, "stroke-width": 1.4 }, g);
      for (k = 0; k < nodes.length; k++) DOT(g, gx + nodes[k][0], gy + nodes[k][1], 6, C.blue, false);
      els.push(TX(g, gx, gy + 108, "labeled auxiliary graphs", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
      /* encoder box */
      els.push(S("rect", { x: 300, y: 268, width: 160, height: 56, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.5 }, g));
      els.push(TX(g, 380, 292, "GNN encoder", { "font-size": 15, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 380, 312, "5 layers, d = 300", { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
      ARW(g, 250, 300, 296, 298, C.blue);
      els.push(S("rect", { x: 295, y: 152, width: 170, height: 48, rx: 8, fill: "#141b23", stroke: C.line }, g));
      els.push(TX(g, 380, 172, "up to 5000 tasks", { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      els.push(TX(g, 380, 190, "ChEMBL / GO labels", { "font-size": 11, fill: C.dim, "text-anchor": "middle" }));
      var auxA = ARW(g, 380, 202, 380, 264, C.orange);
      /* right: downstream deltas */
      els.push(TX(g, 560, 150, "Downstream fine-tune (ROC-AUC change):", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      var rows = [
        ["ToxCast", "63.4 -> 64.4   +1.0", C.teal],
        ["BACE", "70.1 -> 76.9   +6.8", C.teal],
        ["HIV", "75.3 -> 74.4   -0.9", C.red],
        ["SIDER", "57.3 -> 62.1   +4.8", C.teal],
        ["Tox21", "74.0 -> 77.0   +3.0", C.teal],
        ["MUV", "71.8 -> 79.4   +7.6", C.teal]
      ];
      var rowEls = [], r;
      for (r = 0; r < rows.length; r++) {
        var y = 186 + r * 38;
        var t1 = TX(g, 560, y, rows[r][0], { "font-size": 14, "font-weight": 700, fill: C.sub });
        var t2 = TX(g, 660, y, rows[r][1], { "font-size": 14, fill: rows[r][2], "font-family": "ui-monospace,Menlo,Consolas,monospace" });
        rowEls.push([t1, t2]);
      }
      els.push(TX(g, 80, 442, "Biology: supervised-only hurts 13 of 40 tasks.", { "font-size": 15, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 80, 466, "Chemistry average only reaches 70.0 - MUV collapses.", { "font-size": 14, fill: C.sub }));
      return {
        update: function (t) {
          var ea = ease(clamp(t * 3, 0, 1));
          auxA[0].setAttribute("opacity", (0.95 * ea).toFixed(2));
          auxA[1].setAttribute("opacity", (0.95 * ea).toFixed(2));
          for (var r2 = 0; r2 < rowEls.length; r2++) {
            var e = ease(clamp(t * 2.2 - 0.25 - r2 * 0.1, 0, 1));
            rowEls[r2][0].setAttribute("opacity", e.toFixed(2));
            rowEls[r2][1].setAttribute("opacity", e.toFixed(2));
          }
        }
      };
    });

  /* ============ scene 2 — Context Prediction ============ */
  step("Context Prediction: for node v, sample a context ring of nodes between hops r1 and r2. Since r1 < K (K = GNN layers), the neighborhood and the ring share anchor nodes. Two random views of the same node are scored: sigmoid of the dot product between the main-GNN embedding and the context-GNN embedding should be ~1 for the same node and ~0 otherwise (Eq. 3.1, one negative per positive).",
    "Context Prediction: recognize the same node across two sampled local views.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "CONTEXT PREDICTION (EQ. 3.1)", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      /* graph around center */
      var cx = 250, cy = 300, R1 = 62, R2 = 122;
      var nbr = [], ring = [], i, ang;
      for (i = 0; i < 6; i++) { ang = i * Math.PI / 3 + 0.3; nbr.push([cx + R1 * Math.cos(ang), cy + R1 * Math.sin(ang)]); }
      for (i = 0; i < 10; i++) { ang = i * Math.PI / 5 + 0.15; ring.push([cx + R2 * Math.cos(ang), cy + R2 * Math.sin(ang)]); }
      var edgeEls = [];
      for (i = 0; i < 6; i++) {
        edgeEls.push(S("line", { x1: cx, y1: cy, x2: nbr[i][0], y2: nbr[i][1], stroke: C.line, "stroke-width": 1.4 }, g));
        edgeEls.push(S("line", { x1: nbr[i][0], y1: nbr[i][1], x2: ring[(i * 2) % 10][0], y2: ring[(i * 2) % 10][1], stroke: C.line, "stroke-width": 1.2, opacity: 0.7 }, g));
        edgeEls.push(S("line", { x1: nbr[(i + 1) % 6][0], y1: nbr[(i + 1) % 6][1], x2: ring[(i * 2 + 1) % 10][0], y2: ring[(i * 2 + 1) % 10][1], stroke: C.line, "stroke-width": 1.2, opacity: 0.7 }, g));
      }
      /* neighborhood highlight */
      var hood = S("circle", { cx: cx, cy: cy, r: R1 + 16, fill: C.blue, opacity: 0 }, g);
      /* ring highlight (dashed) */
      var ringC = S("circle", { cx: cx, cy: cy, r: R2, fill: "none", stroke: C.teal, "stroke-width": 1.4, "stroke-dasharray": "5 5", opacity: 0 }, g);
      var anchorIdx = [1, 4, 7];
      var ringDots = [], nbrDots = [];
      for (i = 0; i < 10; i++) {
        var isA = anchorIdx.indexOf(i) >= 0;
        ringDots.push(DOT(g, ring[i][0], ring[i][1], isA ? 7 : 5.5, isA ? C.orange : C.sub, false));
      }
      for (i = 0; i < 6; i++) nbrDots.push(DOT(g, nbr[i][0], nbr[i][1], 6.5, C.blue, false));
      var center = DOT(g, cx, cy, 9, C.red, true);
      els.push(TX(g, cx, cy + R2 + 34, "K-hop neighborhood (blue)   |   context ring r1..r2 (teal)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }));
      els.push(TX(g, cx + R2 + 12, cy - R2 + 6, "anchors", { "font-size": 13, "font-weight": 700, fill: C.orange }));
      /* right panel */
      var rx = 560;
      els.push(TX(g, rx, 160, "Two random context views of node v:", { "font-size": 14, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, rx, 186, "view A -> context GNN -> embedding c", { "font-size": 13.5, fill: C.sub, "font-family": "ui-monospace,Menlo,Consolas,monospace" }));
      els.push(TX(g, rx, 208, "view B -> context GNN -> embedding c'", { "font-size": 13.5, fill: C.sub, "font-family": "ui-monospace,Menlo,Consolas,monospace" }));
      var score1 = TX(g, rx, 246, "same node:  sigmoid(h . c) ~ 1", { "font-size": 14, "font-weight": 700, fill: C.teal });
      var score2 = TX(g, rx, 272, "diff node:  sigmoid(h . c') ~ 0", { "font-size": 14, "font-weight": 700, fill: C.red });
      var eqTx = TX(g, rx, 310, "train: NLL with 1 negative per positive", { "font-size": 13, fill: C.sub });
      els.push(TX(g, rx, 352, "The model must recognize node v through", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, rx, 372, "different local windows - so embeddings", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, rx, 392, "encode identity AND surrounding structure.", { "font-size": 13.5, fill: C.sub }));
      return {
        update: function (t) {
          var e1 = ease(clamp(t * 3, 0, 1));
          hood.setAttribute("opacity", (0.10 * e1).toFixed(3));
          var e2 = ease(clamp(t * 3 - 0.9, 0, 1));
          ringC.setAttribute("opacity", (0.8 * e2).toFixed(2));
          for (var i2 = 0; i2 < anchorIdx.length; i2++) {
            ringDots[anchorIdx[i2]].setAttribute("r", (5.5 + 3 * e2 * (0.6 + 0.4 * Math.sin(t * 12 + i2))).toFixed(1));
          }
          score1.setAttribute("opacity", ease(clamp(t * 3 - 1.6, 0, 1)).toFixed(2));
          score2.setAttribute("opacity", ease(clamp(t * 3 - 1.9, 0, 1)).toFixed(2));
          eqTx.setAttribute("opacity", ease(clamp(t * 3 - 2.2, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 3 — Attribute Masking ============ */
  step("Attribute Masking is the BERT [MASK] recipe on graphs: hide ~15% of node attributes (atom types for molecules, labels for PPI edges); a linear head must predict each masked attribute from the GNN embedding. No negative sampling needed. On biology this task plus supervised pre-training gives the biggest gain (+9.4 ROC-AUC).",
    "Attribute Masking: hide 15% of attributes, predict them from the embedding.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "ATTRIBUTE MASKING - BERT [MASK] FOR GRAPHS", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      /* toy molecule: ring of 6 + 3 substituents */
      var cx = 240, cy = 285, R = 64, i, ang;
      var atoms = [], edges = [];
      for (i = 0; i < 6; i++) { ang = i * Math.PI / 3 - Math.PI / 2; atoms.push([cx + R * Math.cos(ang), cy + R * Math.sin(ang), i % 2 ? "N" : "C"]); }
      atoms.push([cx + R + 52, cy - 34, "O"]);
      atoms.push([cx - R - 52, cy - 34, "C"]);
      atoms.push([cx, cy + R + 50, "O"]);
      var masked = [2, 7]; /* indices that get hidden */
      for (i = 0; i < 6; i++) edges.push([i, (i + 1) % 6]);
      edges.push([1, 6]); edges.push([3, 7]); edges.push([4, 8]);
      for (i = 0; i < edges.length; i++) {
        S("line", { x1: atoms[edges[i][0]][0], y1: atoms[edges[i][0]][1], x2: atoms[edges[i][1]][0], y2: atoms[edges[i][1]][1], stroke: C.line, "stroke-width": 1.6 }, g);
      }
      var dots = [], labels = [], qmarks = [];
      for (i = 0; i < atoms.length; i++) {
        var isM = masked.indexOf(i) >= 0;
        dots.push(DOT(g, atoms[i][0], atoms[i][1], 13, isM ? "#1a222c" : "#141b23", false));
        S("circle", { cx: atoms[i][0], cy: atoms[i][1], r: 13, fill: "none", stroke: isM ? C.orange : C.blue, "stroke-width": 1.5, "class": "atomring" + i }, g);
        labels.push(TX(g, atoms[i][0], atoms[i][1] + 5, atoms[i][2], { "font-size": 13, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        qmarks.push(TX(g, atoms[i][0], atoms[i][1] + 5, "?", { "font-size": 14, "font-weight": 800, fill: C.orange, "text-anchor": "middle", opacity: 0 }));
      }
      els.push(TX(g, cx, cy + R + 96, "a toy molecule (10 atoms shown)", { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }));
      /* right panel */
      var rx = 560;
      els.push(TX(g, rx, 160, "1.  mask ~15% of node attributes", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, rx, 184, "    (molecules) or edge attributes (PPI)", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, rx, 216, "2.  GNN encodes the visible structure;", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, rx, 238, "    edge embedding = sum of end nodes", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, rx, 270, "3.  linear head predicts each masked", { "font-size": 14, fill: C.ink }));
      els.push(TX(g, rx, 292, "    attribute from its embedding", { "font-size": 14, fill: C.ink }));
      var guessTx = TX(g, rx, 336, "guess N for the masked ring atom ...", { "font-size": 14, "font-weight": 700, fill: C.orange });
      var okTx = TX(g, rx, 362, "correct -> keep the signal, move on", { "font-size": 14, "font-weight": 700, fill: C.teal, opacity: 0 });
      els.push(TX(g, rx, 402, "Biology favorite: AttrMasking + supervised", { "font-size": 13.5, fill: C.sub }));
      els.push(TX(g, rx, 422, "pre-training gives the paper's best +9.4 gain.", { "font-size": 13.5, fill: C.sub }));
      return {
        update: function (t) {
          var em = ease(clamp(t * 3 - 0.4, 0, 1));
          for (var m = 0; m < masked.length; m++) {
            qmarks[masked[m]].setAttribute("opacity", em.toFixed(2));
            labels[masked[m]].setAttribute("opacity", (1 - em).toFixed(2));
          }
          okTx.setAttribute("opacity", ease(clamp(t * 3 - 2.0, 0, 1)).toFixed(2));
          guessTx.setAttribute("opacity", (1 - 0.6 * ease(clamp(t * 3 - 2.0, 0, 1))).toFixed(2));
        }
      };
    });

  /* ============ scene 4 — the winning recipe ============ */
  step("The paper's recommended pipeline: stage 1 runs node-level self-supervision (Context Prediction or Attribute Masking) on massive unlabeled corpora - 2M molecules, 395K PPI ego-networks; stage 2 continues with graph-level supervised tasks; only then fine-tune per downstream task, keeping the encoder. Order matters: node-level first erases the negative transfer.",
    "Two-stage order: self-supervised node-level tasks first, supervised graph-level second.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "THE RECOMMENDED PIPELINE - ORDER MATTERS", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      var boxes = [
        ["1. Corpora", "2M unlabeled molecules", "395K PPI ego-networks", C.blue],
        ["2. Self-supervised", "Context Prediction", "or Attribute Masking", C.teal],
        ["3. Supervised", "graph-level tasks", "ChEMBL / GO, 5000 max", C.orange],
        ["4. Fine-tune", "keep encoder, reset head", "one small task dataset", C.red]
      ];
      var bx = [], i;
      for (i = 0; i < 4; i++) {
        var x = 40 + i * 235;
        els.push(S("rect", { x: x, y: 170, width: 200, height: 108, rx: 10, fill: "#141b23", stroke: boxes[i][3], "stroke-width": 1.5 }, g));
        els.push(TX(g, x + 100, 198, boxes[i][0], { "font-size": 15, "font-weight": 800, fill: boxes[i][3], "text-anchor": "middle" }));
        els.push(TX(g, x + 100, 226, boxes[i][1], { "font-size": 12.5, fill: C.ink, "text-anchor": "middle" }));
        els.push(TX(g, x + 100, 248, boxes[i][2], { "font-size": 12, fill: C.dim, "text-anchor": "middle" }));
        if (i < 3) bx.push(ARW(g, x + 202, 224, x + 232, 224, C.sub));
      }
      /* comparison rows */
      els.push(S("rect", { x: 80, y: 322, width: 800, height: 46, rx: 8, fill: "#1a1418", stroke: C.red, "stroke-width": 1.2 }, g));
      var badTx = TX(g, 100, 350, "graph-level only:      MUV 71.8 -> 57.2, 13/40 biology tasks hurt  (-14.6 worst)", { "font-size": 14.5, "font-weight": 700, fill: C.red });
      els.push(S("rect", { x: 80, y: 380, width: 800, height: 46, rx: 8, fill: "#121c19", stroke: C.teal, "stroke-width": 1.2 }, g));
      var goodTx = TX(g, 100, 408, "node-level first: the paper says negative transfer is avoided; combined strategies beat scratch", { "font-size": 14.5, "font-weight": 700, fill: C.teal });
      els.push(TX(g, 80, 462, "Fine-tuning: full fine-tune for chemistry, linear head for biology.", { "font-size": 13.5, fill: C.sub }));
      return {
        update: function (t) {
          for (var i2 = 0; i2 < bx.length; i2++) {
            var e = ease(clamp(t * 3 - 0.3 - i2 * 0.45, 0, 1));
            bx[i2][0].setAttribute("opacity", (0.95 * e).toFixed(2));
            bx[i2][1].setAttribute("opacity", (0.95 * e).toFixed(2));
          }
          badTx.setAttribute("opacity", ease(clamp(t * 3 - 1.8, 0, 1)).toFixed(2));
          goodTx.setAttribute("opacity", ease(clamp(t * 3 - 2.2, 0, 1)).toFixed(2));
        }
      };
    });

  /* ============ scene 5 — chemistry results ============ */
  step("Results on 8 chemistry datasets (GIN, scaffold split, mean test ROC-AUC): no pre-training 67.0, graph-level supervised-only 70.0, and the combined recipe (Context Prediction + supervised) 74.2 - average over the same splits (Table 1). Per-architecture it helps 4 of 5 GNNs (Table 2); the exception is GAT, which drops 66.8 -> 60.3 on chemistry.",
    "GIN chemistry average ROC-AUC: 67.0 -> 74.2 with the full recipe.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "CHEMISTRY AVG TEST ROC-AUC (GIN) - TABLE 1", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 80, 150, "8 datasets, scaffold split, mean over 10 runs", { "font-size": 14, fill: C.sub }));
      var base = 386, x0 = 180, gap = 240, bw = 120, SCALE = 2.7;
      S("line", { x1: 100, y1: base, x2: 896, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var defs = [
        ["No pre-train", 67.0, C.sub, "scratch"],
        ["Supervised only", 70.0, C.orange, "graph-level, 5000 tasks"],
        ["Full recipe", 74.2, C.teal, "ContextPred + supervised"]
      ];
      var bars = [], vals = [], labs = [];
      for (k = 0; k < 3; k++) {
        bars.push(S("rect", { x: x0 + k * gap, y: base, width: bw, height: 0, rx: 4, fill: defs[k][2], opacity: 0.9 }, g));
        vals.push(TX(g, x0 + k * gap + bw / 2, base - 10, "", { "font-size": 22, "font-weight": 800, fill: C.ink, "text-anchor": "middle" }));
        labs.push(TX(g, x0 + k * gap + bw / 2, base + 22, defs[k][0], { "font-size": 14, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
        TX(g, x0 + k * gap + bw / 2, base + 42, defs[k][3], { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      els.push(TX(g, 80, 458, "Exception (Table 2): GAT chemistry 66.8 -> 60.3 (-6.5) - transfer is architecture-dependent.", { "font-size": 14, "font-weight": 700, fill: C.red }));
      els.push(TX(g, 80, 480, "Biology (40 tasks, Fig. 3): GIN 64.8 -> 74.2 with AttrMasking + supervised (+9.4).", { "font-size": 14, fill: C.sub }));
      return {
        update: function (t) {
          for (var k2 = 0; k2 < 3; k2++) {
            var e = ease(clamp(t * 1.5 - k2 * 0.12, 0, 1));
            var h = defs[k2][1] * SCALE * e;
            bars[k2].setAttribute("height", h.toFixed(1));
            bars[k2].setAttribute("y", (base - h).toFixed(1));
            vals[k2].setAttribute("y", (base - h - 10).toFixed(1));
            vals[k2].textContent = (defs[k2][1] * e).toFixed(1);
          }
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Headline numbers: HIV activity 79.9 ROC-AUC - state of the art, beating the prior best 77.6 (Table 1 text). On MUV, a pre-trained GNN reaches 85.3 in 5 minutes where scratch training needs 1 hour to reach 74.9 (validation, Figure 4): about 12x less time to a better score. Overall: chemistry +7.2 and biology +9.4 average ROC-AUC for GIN (Tables 1, 3).",
    "SOTA HIV 79.9; MUV converges 12x faster; up to +9.4 ROC-AUC.",
    function (g) {
      var els = [], k;
      els.push(TX(g, 80, 122, "HEADLINE RESULTS", { "font-size": 14, "font-weight": 700, fill: C.orange }));
      var cards = [
        ["NEW STATE OF THE ART", "79.9", "HIV ROC-AUC (GIN)", "prior best 76.3, Table 1"],
        ["MUV CONVERGENCE", "5 min", "pre-trained: 85.3", "scratch: 74.9 after 1 hour"],
        ["BIGGEST AVERAGE GAIN", "+9.4", "biology 40 tasks, GIN", "64.8 -> 74.2, Figure 3"]
      ];
      for (k = 0; k < 3; k++) {
        var x = 60 + k * 295;
        els.push(S("rect", { x: x, y: 150, width: 270, height: 190, rx: 12, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g));
        els.push(TX(g, x + 135, 184, cards[k][0], { "font-size": 13, "font-weight": 700, fill: C.dim, "text-anchor": "middle" }));
        els.push(TX(g, x + 135, 248, cards[k][1], { "font-size": 46, "font-weight": 800, fill: k === 2 ? C.teal : C.ink, "text-anchor": "middle" }));
        els.push(TX(g, x + 135, 282, cards[k][2], { "font-size": 14.5, "font-weight": 700, fill: C.sub, "text-anchor": "middle" }));
        els.push(TX(g, x + 135, 312, cards[k][3], { "font-size": 12.5, fill: C.dim, "text-anchor": "middle" }));
      }
      els.push(S("line", { x1: 80, y1: 380, x2: 880, y2: 380, stroke: C.line, "stroke-width": 1 }, g));
      els.push(TX(g, 80, 412, "Chemistry (8 tasks, GIN): 67.0 -> 74.2 average ROC-AUC (+7.2) with the full recipe (Table 1).", { "font-size": 15, fill: C.ink }));
      els.push(TX(g, 80, 440, "Works for 4 of 5 architectures - GCN, GIN, GraphSAGE, GAT on biology; GAT is the chemistry exception (Table 2).", { "font-size": 13.5, fill: C.sub }));
      return {
        update: function (t) {
          for (var k2 = 0; k2 < 3; k2++) {
            var e = ease(clamp(t * 2.4 - k2 * 0.18, 0, 1));
            els[k2 + 1].setAttribute("opacity", e.toFixed(2));
            els[k2 + 2].setAttribute("opacity", e.toFixed(2));
            els[k2 + 3].setAttribute("opacity", e.toFixed(2));
            els[k2 + 4].setAttribute("opacity", e.toFixed(2));
          }
        }
      };
    });

  /* ============ engine ============ */
  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.textContent = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Strategies for Pre-training GNNs", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "When does pre-training a graph neural network actually help? (Hu et al., ICLR 2020)", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      var up = st.build(g);
      if (up) g.__upd = up;
      return g;
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var bPrev = document.createElement("button"); bPrev.textContent = "Prev"; bPrev.style.cssText = btnCss;
    var bPlay = document.createElement("button"); bPlay.textContent = "Pause"; bPlay.style.cssText = btnCss;
    var bNext = document.createElement("button"); bNext.textContent = "Next"; bNext.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;line-height:1.45;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(bPrev); ctl.appendChild(bPlay); ctl.appendChild(bNext);
    ctl.appendChild(capTx); ctl.appendChild(indTx);

    var state = { idx: 0, t: 0, playing: true, raf: 0, last: 0, up: null };
    function goto(i) {
      state.idx = clamp(i, 0, STEPS.length - 1);
      state.t = 0;
      for (var k = 0; k < scenes.length; k++) scenes[k].setAttribute("display", k === state.idx ? "inline" : "none");
      var st = STEPS[state.idx];
      footerTx.textContent = st.footer;
      capTx.textContent = st.caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + STEPS.length;
      if (scenes[state.idx].__upd) state.up = scenes[state.idx].__upd;
      if (state.up) state.up.update(0);
      bPlay.textContent = state.playing ? "Pause" : "Play";
    }
    function tick(ts) {
      state.raf = requestAnimationFrame(tick);
      if (!state.playing) { state.last = ts; return; }
      var dt = state.last ? ts - state.last : 16; state.last = ts;
      state.t += dt / DUR;
      if (state.up) state.up.update(clamp(state.t, 0, 1));
      if (state.t >= 1 + HOLD / DUR) {
        if (state.idx < STEPS.length - 1) goto(state.idx + 1);
        else { state.t = 1 + HOLD / DUR; state.playing = false; bPlay.textContent = "Replay"; }
      }
    }
    function play() { if (!state.raf) state.raf = requestAnimationFrame(tick); }
    bPrev.addEventListener("click", function () { goto(state.idx - 1); });
    bNext.addEventListener("click", function () { goto(state.idx + 1); });
    bPlay.addEventListener("click", function () {
      if (bPlay.textContent === "Replay") { state.playing = true; state.t = 0; goto(0); state.playing = true; play(); return; }
      state.playing = !state.playing;
      bPlay.textContent = state.playing ? "Pause" : "Play";
    });
    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      if (root.parentNode) root.parentNode.removeChild(root);
      el._pwaDestroy = null;
    };
    var qStep = 0;
    try {
      var q = new URLSearchParams(location.search).get("step");
      if (q) qStep = parseInt(q, 10) || 0;
    } catch (e) {}
    var prm = false;
    try { prm = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    goto(qStep >= 1 && qStep <= STEPS.length ? qStep - 1 : 0);
    if (qStep >= 1 && qStep <= STEPS.length) { state.t = 1; if (state.up) state.up.update(1); }
    if (!prm && !(qStep >= 1)) { state.playing = true; play(); }
    else { state.playing = false; bPlay.textContent = "Play"; }
  }

  window.PaperAnim = { mount: mount };
})();