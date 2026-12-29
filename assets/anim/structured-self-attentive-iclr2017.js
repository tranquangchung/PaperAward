/* assets/anim/structured-self-attentive-iclr2017.js - animated explainer for
   A Structured Self-Attentive Sentence Embedding
   (ICLR 2017, Lin et al.). Shared engine lineage.
 * Usage: <script src="assets/anim/structured-self-attentive-iclr2017.js"></script>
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

  /* ---------- palette (our own, on a dark card) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", purple: "#a78bfa", gray: "#3d4956"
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
      set: function (vals) { for (var i = 0; i < defs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  function arrow(g, x1, y1, x2, y2, col, dash) {
    var ln = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: col, "stroke-width": 2 }, g);
    if (dash) ln.setAttribute("stroke-dasharray", dash);
    var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
    var p = S("polygon", {
      points: x2 + "," + y2 + " " +
        (x2 - L * Math.cos(ang - 0.45)) + "," + (y2 - L * Math.sin(ang - 0.45)) + " " +
        (x2 - L * Math.cos(ang + 0.45)) + "," + (y2 - L * Math.sin(ang + 0.45)),
      fill: col
    }, g);
    return [ln, p];
  }
  function dot(g, x, y, r, col) { return S("circle", { cx: x, cy: y, r: r, fill: col }, g); }

  /* local helpers for this paper's scenes */
  function hbar(g, x, y, w, h, col) {
    return S("rect", { x: x, y: y, width: Math.max(2, w), height: h, rx: 4, fill: col }, g);
  }
  var WORDS = ["the", "food", "was", "amazing", "but", "the", "service", "was", "slow"];
  function chips(g, y, hi, hicol, x0, dx) {
    var i;
    x0 = x0 || 52; dx = dx || 96;
    for (i = 0; i < WORDS.length; i++) {
      var is = hi && hi.indexOf(i) >= 0;
      S("rect", { x: x0 + i * dx, y: y, width: 84, height: 30, rx: 6, fill: is ? (hicol || "#173a30") : "#141b23", stroke: is ? (hicol ? "#2dd4a7" : C.line) : C.line }, g);
      TX(g, x0 + i * dx + 42, y + 20, WORDS[i], { "font-size": 12, "text-anchor": "middle", fill: is ? (hicol ? "#9ff0d8" : C.ink) : C.sub });
    }
  }
  function heatrow(g, x, y, vals, col, cell) {
    var i;
    cell = cell || 22;
    for (i = 0; i < vals.length; i++) {
      S("rect", { x: x + i * cell, y: y, width: cell - 2, height: cell - 2, fill: col, opacity: 0.08 + 0.85 * vals[i] }, g);
    }
  }

  /* ================= scene 1 - the one-vector bottleneck ================= */
  step(
    "A sentence embedding is usually ONE vector: max- or mean-pooling the LSTM states crushes every meaning into the same slots. This paper keeps r vectors instead - each row of the embedding summarizes a different aspect of the sentence.",
    "Pooling = one vector for everything; the fix = r rows, one per aspect",
    function (g) {
      chips(g, 108);
      var i;
      for (i = 0; i < 9; i++) {
        S("rect", { x: 52 + i * 96 + 24, y: 168, width: 36, height: 26, rx: 4, fill: "#1c2a3d", stroke: C.line }, g);
      }
      TX(g, 480, 214, "BiLSTM states h1 ... hn", { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      TX(g, 200, 230, "pool (max / mean)", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 200, 240, 200, 268, C.sub);
      hbar(g, 120, 276, 160, 26, C.blue);
      TX(g, 200, 294, "1 vector", { "font-size": 12, "font-weight": 700, "text-anchor": "middle", fill: "#0b0f14" });
      TX(g, 200, 326, "every meaning fights", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      TX(g, 200, 342, "for the same slots", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      TX(g, 660, 230, "r attention-weighted rows", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 660, 240, 660, 262, C.sub);
      var cols = [C.teal, C.blue, C.purple];
      for (i = 0; i < 3; i++) {
        hbar(g, 560, 270 + i * 22, 200, 16, cols[i]);
      }
      TX(g, 786, 283, "row 1", { "font-size": 11, fill: C.teal });
      TX(g, 786, 305, "row 2", { "font-size": 11, fill: C.blue });
      TX(g, 786, 327, "row r", { "font-size": 11, fill: C.purple });
      TX(g, 660, 366, "M = matrix embedding, r x 2u", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 160, c: C.blue, label: "classic pooling" },
        { x: 480, c: C.teal, label: "this paper" },
        { x: 800, c: C.orange, label: "rows used (Age/Yelp)" }
      ]);
      ctr.set(["1 vector", "r rows", "30"]);
      return { update: function () {} };
    }
  );

  /* ================= scene 2 - self-attention rows ================= */
  step(
    "The weights come from the sentence itself - self-attention. The hidden-state matrix goes through one MLP (W_s1, tanh, W_s2) and a row-wise softmax produces A: r annotation vectors, each a distribution over word positions.",
    "a = softmax( w_s2 tanh( W_s1 H^T ) ), widened to r rows at once",
    function (g) {
      S("rect", { x: 56, y: 116, width: 88, height: 64, rx: 8, fill: "#1c2a3d", stroke: C.line }, g);
      TX(g, 100, 152, "H", { "font-size": 20, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      TX(g, 100, 200, "n x 2u", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      arrow(g, 150, 148, 190, 148, C.sub);
      S("rect", { x: 196, y: 122, width: 120, height: 52, rx: 8, fill: "#141b23", stroke: C.line }, g);
      TX(g, 256, 144, "W_s1, tanh", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      TX(g, 256, 162, "shared MLP", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim });
      arrow(g, 322, 148, 362, 148, C.sub);
      S("rect", { x: 368, y: 122, width: 120, height: 52, rx: 8, fill: "#141b23", stroke: C.line }, g);
      TX(g, 428, 144, "W_s2", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      TX(g, 428, 162, "r x d_a = 350", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim });
      arrow(g, 494, 148, 534, 148, C.sub);
      S("rect", { x: 540, y: 122, width: 130, height: 52, rx: 8, fill: "#141b23", stroke: C.line }, g);
      TX(g, 605, 144, "softmax", { "font-size": 12.5, "text-anchor": "middle", fill: C.sub });
      TX(g, 605, 162, "one per row", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim });
      arrow(g, 676, 148, 716, 148, C.sub);
      S("rect", { x: 722, y: 116, width: 180, height: 90, rx: 8, fill: "#12241f", stroke: C.teal }, g);
      TX(g, 812, 140, "A", { "font-size": 18, "font-weight": 800, "text-anchor": "middle", fill: C.teal });
      TX(g, 812, 160, "r x n", { "font-size": 11, "text-anchor": "middle", fill: C.sub });
      TX(g, 812, 180, "annotation matrix", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim });
      chips(g, 240);
      TX(g, 40, 300, "row 1", { "font-size": 11, fill: C.teal });
      heatrow(g, 92, 286, [0.05, 0.2, 0.1, 0.9, 0.05, 0.1, 0.2, 0.1, 0.3], C.teal);
      TX(g, 40, 326, "row 2", { "font-size": 11, fill: C.blue });
      heatrow(g, 92, 312, [0.1, 0.1, 0.1, 0.1, 0.05, 0.2, 0.7, 0.1, 0.85], C.blue);
      TX(g, 40, 352, "row r", { "font-size": 11, fill: C.purple });
      heatrow(g, 92, 338, [0.05, 0.3, 0.05, 0.2, 0.6, 0.05, 0.1, 0.05, 0.15], C.purple);
      TX(g, 480, 378, "each row is a soft pointer: it sums the hidden states of the words it weights", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 170, c: C.teal, label: "rows scored per pass" },
        { x: 480, c: C.blue, label: "attention units (SNLI)" },
        { x: 790, c: C.orange, label: "positions per row" }
      ]);
      ctr.set(["30", "150", "n"]);
      return { update: function () {} };
    }
  );

  /* ================= scene 3 - the matrix embedding ================= */
  step(
    "One multiply turns states into the embedding: M = A H. Each row of M is one attention-weighted sum - one aspect - and the size r x 2u is fixed no matter how long the sentence is. A task head reads M for the label.",
    "M = A H: fixed-size matrix output, r independent aspect summaries",
    function (g) {
      var i;
      S("rect", { x: 60, y: 130, width: 190, height: 86, rx: 8, fill: "#12241f", stroke: C.teal }, g);
      TX(g, 155, 156, "A  (r x n)", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      for (i = 0; i < 3; i++) heatrow(g, 82, 166 + i * 14, [0.9, 0.3, 0.6, 0.2, 0.8, 0.1], C.teal, 26);
      TX(g, 290, 180, "x", { "font-size": 26, "font-weight": 800, "text-anchor": "middle", fill: C.sub });
      S("rect", { x: 330, y: 130, width: 190, height: 86, rx: 8, fill: "#1c2a3d", stroke: C.line }, g);
      TX(g, 425, 156, "H  (n x 2u)", { "font-size": 14, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(g, 425, 180, "hidden states", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      TX(g, 425, 198, "short-term context", { "font-size": 10.5, "text-anchor": "middle", fill: C.dim });
      arrow(g, 540, 172, 580, 172, C.sub);
      S("rect", { x: 590, y: 118, width: 200, height: 110, rx: 8, fill: "#12241f", stroke: C.teal }, g);
      var cols = [C.teal, C.blue, C.purple];
      for (i = 0; i < 3; i++) hbar(g, 610, 132 + i * 30, 160 - i * 24, 20, cols[i]);
      TX(g, 800, 147, "row 1: aspect A", { "font-size": 11, fill: C.teal });
      TX(g, 800, 177, "row 2: aspect B", { "font-size": 11, fill: C.blue });
      TX(g, 800, 207, "row r: aspect ...", { "font-size": 11, fill: C.purple });
      TX(g, 690, 108, "M = A H", { "font-size": 16, "font-weight": 800, "text-anchor": "middle", fill: C.ink });
      arrow(g, 690, 240, 690, 272, C.sub);
      S("rect", { x: 560, y: 278, width: 260, height: 44, rx: 8, fill: "#141b23", stroke: C.line }, g);
      TX(g, 690, 305, "fully connected + softmax (task head)", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      TX(g, 200, 270, "fixed size for any length", { "font-size": 12, fill: C.dim });
      TX(g, 200, 290, "a 100-word review and a 6-word", { "font-size": 11.5, fill: C.dim });
      TX(g, 200, 306, "tweet both give r x 2u", { "font-size": 11.5, fill: C.dim });
      TX(g, 200, 340, "no pooling, no last-state bottleneck", { "font-size": 11.5, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 170, c: C.teal, label: "embedding shape" },
        { x: 480, c: C.blue, label: "one multiply" },
        { x: 790, c: C.orange, label: "trained with" }
      ]);
      ctr.set(["r x 2u", "M = A H", "task loss"]);
      return { update: function () {} };
    }
  );

  /* ================= scene 4 - the redundancy penalty ================= */
  step(
    "Left to itself, attention collapses: rows end up watching the same filler words. The penalization term P = ||A A^T - I||_F^2 punishes row overlap - off-diagonals to 0, diagonals to 1 - so each row commits to different words.",
    "P = ||A A^T - I||_F^2 : rows disjoint and peaked, or pay",
    function (g) {
      var i;
      S("rect", { x: 46, y: 112, width: 410, height: 150, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 251, 134, "without penalty", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.red });
      for (i = 0; i < 3; i++) heatrow(g, 70, 144 + i * 30, [0.2, 0.85, 0.9, 0.8, 0.2, 0.75, 0.85, 0.8, 0.3], C.red, 30);
      TX(g, 251, 254, "all 3 rows read the same words", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      S("rect", { x: 500, y: 112, width: 410, height: 150, rx: 10, fill: "#141b23", stroke: C.teal }, g);
      TX(g, 705, 134, "with penalty 1.0", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.teal });
      heatrow(g, 524, 144, [0.05, 0.15, 0.05, 0.95, 0.05, 0.1, 0.2, 0.1, 0.3], C.teal, 30);
      heatrow(g, 524, 174, [0.1, 0.1, 0.1, 0.1, 0.05, 0.2, 0.9, 0.1, 0.85], C.blue, 30);
      heatrow(g, 524, 204, [0.05, 0.3, 0.05, 0.2, 0.6, 0.05, 0.15, 0.05, 0.2], C.purple, 30);
      TX(g, 705, 254, "amazing / service+slow / other words", { "font-size": 11, "text-anchor": "middle", fill: C.dim });
      TX(g, 480, 292, "off-diagonal of A A^T = overlap between rows; the identity target also sharpens each row", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      TX(g, 130, 330, "Yelp: 64.21% with penalty vs 61.74% without", { "font-size": 12, fill: C.ink });
      TX(g, 130, 352, "Age: 80.45% with penalty vs 79.27% without (Table 3)", { "font-size": 12, fill: C.ink });
      var ctr = makeCounters(g, [
        { x: 170, c: C.red, label: "Yelp lost w/o penalty" },
        { x: 480, c: C.red, label: "Age lost w/o penalty" },
        { x: 790, c: C.teal, label: "target matrix" }
      ]);
      ctr.set(["-2.5", "-1.2", "I"]);
      return { update: function () {} };
    }
  );

  /* ================= scene 5 - accuracy vs baselines ================= */
  step(
    "On both classification tasks the matrix embedding beats matched vector baselines: Yelp sentiment 64.21% versus 62.05% for CNN+pooling, Age author profiling 80.45% versus 78.15% - more than two points on each.",
    "Table 1: +2.2 points on Yelp, +2.3 on Age over the strongest vector baseline",
    function (g) {
      var rows = [["BiLSTM + pool", 61.99, C.blue], ["CNN + pool", 62.05, C.sub], ["our model", 64.21, C.teal]];
      var rows2 = [["BiLSTM + pool", 77.4, C.blue], ["CNN + pool", 78.15, C.sub], ["our model", 80.45, C.teal]];
      var i, v;
      TX(g, 240, 122, "Yelp sentiment (5 classes)", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      for (i = 0; i < 3; i++) {
        v = rows[i][1];
        TX(g, 60, 158 + i * 40, rows[i][0], { "font-size": 11.5, fill: C.sub });
        hbar(g, 60, 166 + i * 40, (v - 58) * 34, 18, rows[i][2]);
        TX(g, 66 + (v - 58) * 34, 180 + i * 40, v.toFixed(2) + "%", { "font-size": 11.5, "font-weight": 700, fill: rows[i][2] });
      }
      TX(g, 720, 122, "Age profiling (5 classes)", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      for (i = 0; i < 3; i++) {
        v = rows2[i][1];
        TX(g, 540, 158 + i * 40, rows2[i][0], { "font-size": 11.5, fill: C.sub });
        hbar(g, 540, 166 + i * 40, (v - 74) * 34, 18, rows2[i][2]);
        TX(g, 546 + (v - 74) * 34, 180 + i * 40, v.toFixed(2) + "%", { "font-size": 11.5, "font-weight": 700, fill: rows2[i][2] });
      }
      TX(g, 480, 310, "same encoders, same pooling baselines - the matrix embedding is the only change", { "font-size": 12, "text-anchor": "middle", fill: C.sub });
      TX(g, 480, 334, "on Age the model also reads like a profiler: heat maps land on age-telling slang", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 170, c: C.teal, label: "Yelp, our model" },
        { x: 480, c: C.teal, label: "Age, our model" },
        { x: 790, c: C.orange, label: "gain over CNN" }
      ]);
      ctr.set(["64.21%", "80.45%", "+2.2 / +2.3"]);
      return { update: function () {} };
    }
  );

  /* ================= scene 6 - headline: SNLI and the r-sweep ================= */
  step(
    "On SNLI the model lands at 84.4%, within 0.2 points of the best prior encoder (NSE at 84.6%). The r-sweep is the punchline: r = 1 collapses to a plain vector and is merely competitive - every point of gain comes from having several rows.",
    "Headline: 84.4% SNLI at r = 30; with r = 1 the whole method is just a vector",
    function (g) {
      var rows = [["NSE", 84.6, C.sub], ["ours", 84.4, C.teal], ["NTI-SLSTM-LSTM", 83.4, C.blue], ["SPINN-PI", 83.2, C.dim]];
      var i, v;
      TX(g, 250, 122, "SNLI test accuracy", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      for (i = 0; i < 4; i++) {
        v = rows[i][1];
        TX(g, 60, 156 + i * 38, rows[i][0], { "font-size": 11.5, fill: C.sub });
        hbar(g, 60, 164 + i * 38, (v - 80) * 55, 17, rows[i][2]);
        TX(g, 66 + (v - 80) * 55, 177 + i * 38, v.toFixed(1) + "%", { "font-size": 11.5, "font-weight": 700, fill: rows[i][2] });
      }
      S("rect", { x: 480, y: 112, width: 430, height: 160, rx: 10, fill: "#141b23", stroke: C.line }, g);
      TX(g, 695, 138, "the r-sweep (Figure 5)", { "font-size": 13, "font-weight": 700, "text-anchor": "middle", fill: C.ink });
      TX(g, 500, 168, "r = 1: one vector, merely competitive", { "font-size": 12, fill: C.red });
      TX(g, 500, 194, "r = 5 - 30: clear, stable gains", { "font-size": 12, fill: C.teal });
      TX(g, 500, 220, "30 rows on Age/Yelp, 30 on SNLI", { "font-size": 12, fill: C.sub });
      TX(g, 500, 246, "no sensitivity within 5 - 30", { "font-size": 12, fill: C.sub });
      TX(g, 480, 336, "recipe: BiLSTM -> self-attention MLP -> r softmax rows -> M = A H -> penalty ||A A^T - I||_F^2", { "font-size": 12, "text-anchor": "middle", fill: C.ink });
      TX(g, 480, 360, "attention rows double as word-level explanations (heat maps)", { "font-size": 11.5, "text-anchor": "middle", fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 170, c: C.teal, label: "SNLI, r = 30" },
        { x: 480, c: C.red, label: "r = 1 verdict" },
        { x: 790, c: C.orange, label: "rows that work" }
      ]);
      ctr.set(["84.4%", "no gain", "5 - 30"]);
      return { update: function () {} };
    }
  );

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
    TX(svg, 40, 54, "SELF-ATTENTION ROWS: SENTENCES AS MATRICES", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "From one pooled vector to r attention rows, with a penalty that keeps them diverse", { "font-size": 16, fill: C.sub });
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
    bNext.onclick = function () { idx = (idx + scenes.length - 1) % scenes.length; t = playing ? 0 : 1; render(); };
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