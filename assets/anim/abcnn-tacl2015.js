/* ABCNN: ATTENTION-BASED CONVOLUTIONAL NEURAL NETWORKS - animation.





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


  function F(t, a, b) { return Math.min(1, Math.max(0, (t - a) / (b - a))); }
  function O(el, v) { el.setAttribute("opacity", v); }
  function box(g, x, y, w, h, col, fill) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 9, fill: fill || "#141b23",
      stroke: col, "stroke-width": 1.6 }, g);
  }
  function txt(g, x, y, s, attrs) { return TX(g, x, y, s, attrs || {}); }
  function bar(g, x, base, w, h, col) {
    return S("rect", { x: x, y: base - h, width: w, height: h, rx: 4, fill: col }, g);
  }

  /* ---------- scene 1: separate encoders never meet ---------- */
  step("Encoded separately, the two sentences never meet - yet every task lives on word-level matches between them.",
    "Figure 1: positive/negative examples for the AS, PI and TE tasks (RH = Random House).", function (g) {
    var cols = [
      ["AS  answer selection", [
        ["s0", "how much did Waterboy gross?", C.line],
        ["s1+", "the movie earned $161.5 million", C.teal],
        ["s1-", "this was Jerry Reed's final film appearance", C.red]]],
      ["PI  paraphrase ID", [
        ["s0", "she struck a deal with RH to pen a book today", C.line],
        ["s1+", "she signed a contract with RH to write a book", C.teal],
        ["s1-", "she denied today that she struck a deal with RH", C.red]]],
      ["TE  entailment", [
        ["s0", "an ice skating rink placed outdoors is full of people", C.line],
        ["s1+", "a lot of people are in an ice skating park", C.teal],
        ["s1-", "an ice skating rink placed indoors is full of people", C.red]]]
    ];
    for (var c = 0; c < 3; c++) {
      var x = 40 + c * 300;
      txt(g, x, 122, cols[c][0], { "font-size": 13, fill: C.orange, "font-weight": 700 });
      for (var r = 0; r < 3; r++) {
        var y = 134 + r * 78, row = cols[c][1][r], col = row[2];
        box(g, x, y, 280, 64, col);
        txt(g, x + 14, y + 22, row[0], { "font-size": 11.5, fill: col === C.line ? C.dim : col, "font-weight": 700 });
        var words = row[1].split(" "), line = "", ly = y + 42;
        for (var w = 0; w < words.length; w++) {
          if ((line + " " + words[w]).length > 34) {
            txt(g, x + 14, ly, line, { "font-size": 11.5, fill: C.ink });
            line = words[w]; ly += 16;
          } else { line = line ? line + " " + words[w] : words[w]; }
        }
        txt(g, x + 14, ly, line, { "font-size": 11.5, fill: C.ink });
      }
    }
    var ms = box(g, 40, 372, 880, 60, C.blue);
    txt(g, 60, 396, "Where to look is decided by the pair: \"gross\" matches \"earned\" and \"how much\" matches \"$161.5 million\" in AS;", { "font-size": 12.5, fill: C.ink });
    txt(g, 60, 416, "PI must ignore \"today\"; TE lives or dies on \"outdoors\" vs \"indoors\".", { "font-size": 12.5, fill: C.ink });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 472, "Standard models encode s0 and s1 separately and only compare at the end -", { "font-size": 12.5, fill: C.sub });
    txt(g, 60, 490, "the word-level match itself is never modeled.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 2: the siamese baseline ---------- */
  step("Baseline BCNN: two siamese CNN branches encode each sentence alone; they only meet at the final concatenation.",
    "Figure 2: BCNN - ABCNN without Attention.", function (g) {
    var branches = [[70, "sentence s0"], [680, "sentence s1"]];
    var names = ["word2vec embeddings", "1D convolutions", "max / avg pooling"];
    for (var b = 0; b < 2; b++) {
      var x = branches[b][0];
      box(g, x, 116, 210, 34, C.line);
      txt(g, x + 16, 138, branches[b][1], { "font-size": 13, fill: C.ink, "font-weight": 700 });
      arrow(g, x + 105, 150, x + 105, 168, C.dim);
      for (var i = 0; i < 3; i++) {
        var y = 168 + i * 64;
        box(g, x, y, 210, 44, i === 2 ? C.teal : C.blue);
        txt(g, x + 16, y + 27, names[i], { "font-size": 11.5, fill: C.ink });
        if (i < 2) arrow(g, x + 105, y + 44, x + 105, y + 64, C.dim);
      }
    }
    arrow(g, 175, 340, 420, 372, C.dim);
    arrow(g, 785, 340, 540, 372, C.dim);
    var cc = box(g, 370, 372, 220, 60, C.orange);
    txt(g, 480, 396, "concatenate features", { "font-size": 12.5, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 480, 416, "-> classifier -> label", { "font-size": 11.5, fill: C.sub, "text-anchor": "middle" });
    var note = box(g, 340, 180, 280, 110, C.red);
    txt(g, 360, 208, "No arrow crosses the middle:", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    txt(g, 360, 230, "sentence s1 is invisible to s0's", { "font-size": 11.5, fill: C.sub });
    txt(g, 360, 248, "filters while they run. A match", { "font-size": 11.5, fill: C.sub });
    txt(g, 360, 266, "like gross <-> earned can never", { "font-size": 11.5, fill: C.sub });
    txt(g, 360, 284, "light up both branches at once.", { "font-size": 11.5, fill: C.sub });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 480, "Each filter sees one sentence only - mutual influence enters late, at the classifier, when it is too late to steer the features.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 3: ABCNN-1, attention into the conv input ---------- */
  step("ABCNN-1: a word-level match matrix is projected into per-sentence attention and fed into the convolution as extra input.",
    "Eq (1): A[i,j] = match-score(F0[:,i], F1[:,j]) = 1/(1+||x-y||);  F0,a = W0*A^T,  F1,a = W1*A.", function (g) {
    var i, j;
    txt(g, 60, 128, "s0 words", { "font-size": 12, fill: C.dim });
    for (i = 0; i < 5; i++) {
      box(g, 60, 142 + i * 40, 100, 30, C.line);
      txt(g, 74, 162 + i * 40, "w" + i, { "font-size": 11, fill: C.sub });
    }
    txt(g, 800, 128, "s1 words", { "font-size": 12, fill: C.dim });
    for (i = 0; i < 5; i++) {
      box(g, 800, 142 + i * 40, 100, 30, C.line);
      txt(g, 814, 162 + i * 40, "v" + i, { "font-size": 11, fill: C.sub });
    }
    var gx = 390, gy = 150, cs = 28;
    txt(g, gx, 132, "A: match scores", { "font-size": 12.5, fill: C.blue, "font-weight": 700 });
    var hot = [[0, 0, 0.9], [1, 2, 0.7], [2, 1, 0.8], [3, 3, 0.95], [4, 4, 0.6], [2, 4, 0.35], [0, 3, 0.3]];
    for (i = 0; i < 5; i++) for (j = 0; j < 5; j++) {
      var v = 0.08;
      for (var h = 0; h < hot.length; h++) if (hot[h][0] === i && hot[h][1] === j) v = hot[h][2];
      S("rect", { x: gx + j * cs, y: gy + i * cs, width: cs - 2, height: cs - 2, fill: C.blue, "fill-opacity": v, stroke: C.line, "stroke-width": 1 }, g);
    }
    arrow(g, gx + 30, gy + 150, 320, 350, C.dim);
    arrow(g, gx + 120, gy + 150, 640, 350, C.dim);
    var a0 = box(g, 170, 350, 260, 46, C.teal);
    txt(g, 300, 370, "F0,a = W0 * A^T", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 300, 388, "attention over s0 units", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    var a1 = box(g, 530, 350, 260, 46, C.teal);
    txt(g, 660, 370, "F1,a = W1 * A", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 660, 388, "attention over s1 units", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    arrow(g, 300, 396, 400, 410, C.dim);
    arrow(g, 660, 396, 560, 410, C.dim);
    var cv = box(g, 330, 410, 300, 32, C.blue);
    txt(g, 480, 431, "conv input = [embeddings | attention]", { "font-size": 11.5, fill: C.ink, "text-anchor": "middle" });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 480, "The other sentence now enters the very first layer: every convolution unit is fed the words of its pair, weighted by relevance.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 4: ABCNN-2, attention-weighted pooling ---------- */
  step("ABCNN-2: the same matrix reweights average pooling - row and column sums of A become the pooling weights.",
    "a0,j = sum_i A[i,j],  a1,i = sum_j A[i,j];  Fp[:,j] = sum_k a[k] * Fc[:,k].", function (g) {
    var i, j;
    var fm = box(g, 40, 150, 280, 130, C.line);
    txt(g, 60, 178, "Attention-weighted pooling", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    txt(g, 60, 204, "col sums  a0,j = sum_i A[i,j]", { "font-size": 12, fill: C.sub });
    txt(g, 60, 224, "row sums  a1,i = sum_j A[i,j]", { "font-size": 12, fill: C.sub });
    txt(g, 60, 250, "Fp[:,j] = sum_k a[k] * Fc[:,k]", { "font-size": 12.5, fill: C.teal, "font-weight": 700 });
    var gx = 380, gy = 150, cs = 28;
    txt(g, gx, 138, "A again", { "font-size": 12.5, fill: C.blue, "font-weight": 700 });
    var hot = [[0, 0, 0.9], [1, 2, 0.7], [2, 1, 0.8], [3, 3, 0.95], [4, 4, 0.6], [2, 4, 0.35]];
    for (i = 0; i < 5; i++) for (j = 0; j < 5; j++) {
      var v = 0.08;
      for (var h = 0; h < hot.length; h++) if (hot[h][0] === i && hot[h][1] === j) v = hot[h][2];
      S("rect", { x: gx + j * cs, y: gy + i * cs, width: cs - 2, height: cs - 2, fill: C.blue, "fill-opacity": v, stroke: C.line, "stroke-width": 1 }, g);
    }
    txt(g, 640, 138, "conv units (one sentence)", { "font-size": 12, fill: C.dim });
    for (i = 0; i < 5; i++) {
      box(g, 660, 150 + i * 34, 130, 26, C.blue);
      txt(g, 674, 168 + i * 34, "Fc[:, " + i + "]", { "font-size": 11, fill: C.ink });
      arrow(g, gx + 148, gy + 14 + i * cs, 660, 163 + i * 34, C.dim);
    }
    arrow(g, 725, 320, 725, 352, C.dim);
    var pl = box(g, 590, 352, 270, 46, C.teal);
    txt(g, 725, 372, "pooled vector", { "font-size": 13, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
    txt(g, 725, 390, "weights from the alignment", { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
    var ab = box(g, 40, 320, 480, 100, C.blue);
    txt(g, 60, 348, "ABCNN-3 = ABCNN-1 + ABCNN-2 in every block", { "font-size": 13, fill: C.ink, "font-weight": 700 });
    txt(g, 60, 372, "each block applies both attentions together; train", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 390, "block by block (Adagrad + L2), then retrain a", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 408, "classifier on the learned features.", { "font-size": 11.5, fill: C.sub });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 480, "Pooling now asks the other sentence what matters: weights come from alignment, not from the sentence alone.", { "font-size": 12.5, fill: C.sub });
  });

  /* ---------- scene 5: results across three tasks ---------- */
  step("One mechanism, three wins: ABCNN-3 (both attentions) beats the no-attention BCNN on every task.",
    "Tables 3, 4 and 6: WikiQA MAP, MSRP accuracy, SICK accuracy. Teal = ABCNN-3, gray = BCNN, blue = prior best.", function (g) {
    var panels = [
      ["WikiQA - answer selection", "MAP", 0.64, 0.70, [
        ["ABCNN-3", 0.6914, C.teal, "0.691"], ["BCNN", 0.6629, C.gray, "0.663"],
        ["CNN-Cnt (prior SOTA)", 0.6520, C.blue, "0.652"]]],
      ["MSRP - paraphrase", "Acc.", 77.5, 79.5, [
        ["ABCNN-3 (+feat)", 78.9, C.teal, "78.9"], ["MPSSM-CNN (SOTA)", 78.6, C.blue, "78.6"],
        ["BCNN", 78.3, C.gray, "78.3"]]],
      ["SICK - entailment", "Acc. %", 83, 87, [
        ["ABCNN-3", 86.2, C.teal, "86.2"], ["BCNN", 85.0, C.gray, "85.0"],
        ["SemEval-14 best", 84.6, C.blue, "84.6"]]]
    ];
    for (var p = 0; p < 3; p++) {
      var x = 40 + p * 300, pn = panels[p], lo = pn[2], hi = pn[3];
      txt(g, x, 132, pn[0], { "font-size": 13, fill: C.ink, "font-weight": 700 });
      for (var r = 0; r < 3; r++) {
        var row = pn[4][r], y = 156 + r * 76;
        txt(g, x, y + 14, row[0], { "font-size": 11, fill: C.sub });
        var L = (row[1] - lo) / (hi - lo) * 210 + 30;
        bar(g, x, y + 46, L, 24, row[2]);
        txt(g, x + L + 10, y + 40, row[3], { "font-size": 12.5, fill: row[2] === C.gray ? C.ink : row[2], "font-weight": 700 });
      }
    }
    var nb = box(g, 40, 452, 880, 48, C.orange);
    txt(g, 60, 472, "SICK: ABCNN-3 without the 24 hand-crafted features still scores 84.6 -", { "font-size": 12.5, fill: C.ink });
    txt(g, 60, 490, "above every SemEval-2014 system. The network alone carries the result.", { "font-size": 12.5, fill: C.ink });
  });

  /* ---------- scene 6: the attention map sees coreference ---------- */
  step("The attention maps are not decoration: at phrase level they find semantic matches - and coreference across sentences.",
    "Figure 4: attention for one TE pair - unigrams (b1), conv1 phrases of 3 (b2), conv2 phrases of 5 (b3).", function (g) {
    var rows = [["people are walking", 0.90, 0.45, 0.15, 0.10],
      ["the building that", 0.35, 0.55, 0.70, 0.85],
      ["...on it", 0.10, 0.25, 0.15, 0.75],
      ["...it", 0.08, 0.15, 0.10, 0.95]];
    var colL = ["people", "front", "color", "building"];
    var gx = 330, gy = 176, cs = 46, i, j;
    for (j = 0; j < 4; j++) {
      txt(g, gx + j * cs + cs / 2, 166, colL[j], { "font-size": 10.5, fill: C.sub, "text-anchor": "middle" });
    }
    for (i = 0; i < 4; i++) {
      txt(g, gx - 12, gy + i * cs + 28, rows[i][0], { "font-size": 10.5, fill: C.sub, "text-anchor": "end" });
      for (j = 0; j < 4; j++) {
        var hl = (i === 3 && j === 3);
        S("rect", { x: gx + j * cs, y: gy + i * cs, width: cs - 3, height: cs - 3, fill: C.blue, "fill-opacity": 0.08 + rows[i][j + 1] * 0.85, stroke: hl ? C.orange : C.line, "stroke-width": hl ? 2.4 : 1 }, g);
      }
    }
    txt(g, 560, 390, "darker blue = stronger attention (Fig 4, b2 layer)", { "font-size": 11, fill: C.dim });
    var nb2 = box(g, 560, 176, 360, 140, C.orange);
    txt(g, 580, 204, "Coreference, detected", { "font-size": 13.5, fill: C.orange, "font-weight": 700 });
    txt(g, 580, 228, "\"it\" in s0 aligns with \"building\" in s1;", { "font-size": 12, fill: C.ink });
    txt(g, 580, 248, "\"building\" also aligns with \"the building", { "font-size": 12, fill: C.ink });
    txt(g, 580, 266, "that\" in s0 - both point at the same object.", { "font-size": 12, fill: C.ink });
    txt(g, 580, 292, "ABCNNs resolve references across sentences.", { "font-size": 12, fill: C.sub });
    var lb = box(g, 40, 360, 480, 76, C.line);
    txt(g, 60, 386, "Granularity grows with depth:", { "font-size": 12.5, fill: C.ink, "font-weight": 700 });
    txt(g, 60, 408, "b1: single words  ->  b2: 3-word phrases  ->  b3: 5-word", { "font-size": 11.5, fill: C.sub });
    txt(g, 60, 424, "phrases; attention gets smoother as phrases get longer.", { "font-size": 11.5, fill: C.sub });
    var nb = box(g, 40, 452, 880, 48, C.line);
    txt(g, 60, 480, "Attention is also the story: dark cells show which words of one sentence the other sentence looked at.", { "font-size": 12.5, fill: C.sub });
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
    TX(svg, 40, 54, "ABCNN: ATTENTION-BASED CONVOLUTIONAL NEURAL NETWORKS", { "font-size": 23, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "TACL 2015: alignment becomes CNN input and pooling weights - wins on WikiQA, MSRP and SICK", { "font-size": 16, fill: C.sub });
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