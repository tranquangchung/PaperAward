/* mm-dfn-icassp2022 — animated explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/cnn-audio-icassp2017.js.
 * Usage: <script src="assets/anim/mm-dfn-icassp2022.js"></script>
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

  /* ============ scene 1 — the task and the gap ============ */
  step("Step 1 — the task: Emotion Recognition in Conversations labels every utterance of a dialogue. IEMOCAP (dyadic) and MELD (multi-party) are the benchmarks; graph fusion captures context but re-aggregates the same information at every layer.",
    "IEMOCAP: 7,433 dyadic utterances, 6 classes. MELD: 13,708 multi-party utterances, 7 classes.",
    function (g) {
      var i, a = [];
      a.push(S("rect", { x: 55, y: 116, width: 260, height: 270, rx: 10, fill: "rgba(90,167,240,0.05)", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 75, 144, "IEMOCAP", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 75, 186, "dyadic dialogue videos,", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 75, 210, "10 speakers", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 75, 244, "151 dialogues,", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 75, 268, "7,433 utterances", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 75, 302, "6 emotion classes;", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 75, 326, "sessions 1-4 train, 5 test", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 350, y: 116, width: 260, height: 270, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 370, 144, "MELD", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 370, 186, "multi-party (Friends),", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 370, 210, "304 speakers", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 370, 244, "1,433 conversations,", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 370, 268, "13,708 utterances", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 370, 302, "7 emotion classes,", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 370, 326, "official train/val/test splits", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(S("rect", { x: 645, y: 116, width: 260, height: 270, rx: 10, fill: "rgba(244,88,122,0.04)", stroke: C.red, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 665, 144, "THE GAP IN GRAPH FUSION", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 665, 186, "MMGCN-style graphs model", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 665, 210, "intra + inter-modal context", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 665, 244, "but every layer re-aggregates", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 665, 268, "the same information", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 665, 302, "-> redundancy grows", { "font-size": 15, fill: C.red, opacity: 0 }));
      a.push(TX(g, 665, 326, "with depth; context stalls", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.blue, label: "IEMOCAP utterances" },
        { x: 480, c: C.teal, label: "MELD utterances" },
        { x: 790, c: C.orange, label: "modalities (A+V+T)" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["7,433", "13,708", "3"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 2 — the pipeline ============ */
  step("Step 2 — the pipeline (Fig. 1): raw features per utterance go through context and speaker encoders, into a 3N-node conversation graph, through K stacked gated graph-convolution layers, then a concat + softmax classifier gives one emotion per utterance.",
    "Fig. 1 pipeline: encoders -> 3N-node graph -> stacked gated graph conv -> concat -> softmax.",
    function (g) {
      var i, a = [];
      var boxes = [
        [40, "A / V / T", "raw features", C.blue],
        [192, "encoders", "context + speaker", C.blue],
        [344, "graph", "3N nodes, 2 rules", C.purple],
        [496, "GDF x K", "gates + graph conv", C.teal],
        [648, "concat", "x + o features", C.orange],
        [800, "softmax", "one emotion label", C.purple]
      ];
      for (i = 0; i < boxes.length; i++) {
        var bx = boxes[i];
        a.push(S("rect", { x: bx[0], y: 140, width: 132, height: 86, rx: 10, fill: "rgba(238,243,248,0.03)", stroke: bx[3], "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, bx[0] + 66, 178, bx[1], { "font-size": 18, "font-weight": 700, fill: bx[3], "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, bx[0] + 66, 204, bx[2], { "font-size": 12, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
        if (i < boxes.length - 1) {
          a.push(S("path", { d: "M " + (bx[0] + 138) + " 183 L " + (bx[0] + 146) + " 183 L " + (bx[0] + 146) + " 177 L " + (bx[0] + 156) + " 183 L " + (bx[0] + 146) + " 189 L " + (bx[0] + 146) + " 185 L " + (bx[0] + 138) + " 185 Z", fill: C.dim, opacity: 0 }, g));
        }
      }
      a.push(S("rect", { x: 120, y: 262, width: 720, height: 128, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 145, 292, "THE ONE IDEA", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 145, 322, "each layer's gates delete what earlier layers already said - only new context flows deeper;", { "font-size": 15, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 145, 350, "redundancy drops, complementarity between audio, vision and text rises.", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 145, 376, "K = 16 layers on IEMOCAP, 32 on MELD; features: TextCNN / OpenSmile / DenseNet.", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.blue, label: "modalities per utterance" },
        { x: 480, c: C.purple, label: "graph nodes (N utterances)" },
        { x: 790, c: C.teal, label: "GDF layers (IEMOCAP · MELD)" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["3", "3N", "16 · 32"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 3 — graph construction ============ */
  step("Step 3 — the conversation graph: three nodes per utterance (visual red, acoustic yellow, textual green). Rule 1 connects every pair of same-modality nodes; rule 2 connects the three nodes of one utterance. Edge weight = 1 - arccos(cosine similarity)/pi, so similar nodes pull harder.",
    "Rule 1: same-modality edges. Rule 2: same-utterance cross-modal edges. Weights from cosine similarity.",
    function (g) {
      var i, j, a = [];
      var cols = [150, 300, 450], rows = [170, 250, 330];
      var colors = [C.red, C.orange, C.teal];
      var rowlab = ["visual", "acoustic", "textual"];
      /* intra-modality edges (dashed grey, within a row) */
      for (i = 0; i < 3; i++) {
        a.push(S("line", { x1: cols[0], y1: rows[i], x2: cols[2], y2: rows[i], stroke: C.grey, "stroke-width": 1.4, "stroke-dasharray": "5 4", opacity: 0 }, g));
      }
      /* inter-modality edges (solid purple, within a column) */
      for (i = 0; i < 3; i++) {
        a.push(S("line", { x1: cols[i], y1: rows[0], x2: cols[i], y2: rows[2], stroke: C.purple, "stroke-width": 1.4, opacity: 0 }, g));
      }
      for (i = 0; i < 3; i++) {
        for (j = 0; j < 3; j++) {
          a.push(S("circle", { cx: cols[i], cy: rows[j], r: 13, fill: colors[j], opacity: 0 }, g));
        }
      }
      a.push(TX(g, 150, 130, "utterance 1", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 300, 130, "utterance 2", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 450, 130, "utterance 3", { "font-size": 13, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
      a.push(TX(g, 60, 175, "visual", { "font-size": 13, fill: C.red, "text-anchor": "start", opacity: 0 }));
      a.push(TX(g, 60, 255, "acoustic", { "font-size": 13, fill: C.orange, "text-anchor": "start", opacity: 0 }));
      a.push(TX(g, 60, 335, "textual", { "font-size": 13, fill: C.teal, "text-anchor": "start", opacity: 0 }));
      a.push(S("rect", { x: 560, y: 132, width: 350, height: 252, rx: 10, fill: "rgba(192,132,252,0.05)", stroke: C.purple, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 582, 162, "EDGE WEIGHTS", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 582, 196, "A_ij = 1 - arccos(sim(x_i, x_j)) / pi", { "font-size": 15, "font-weight": 700, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 582, 224, "cosine similarity mapped into [0, 1]:", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 582, 248, "similar nodes pull harder in convolution", { "font-size": 13.5, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 582, 286, "RULE 1 (dashed): same modality,", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 582, 308, "same conversation -> connected", { "font-size": 14, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 582, 336, "RULE 2 (solid): same utterance,", { "font-size": 14, fill: C.purple, opacity: 0 }));
      a.push(TX(g, 582, 358, "different modalities -> connected", { "font-size": 14, fill: C.purple, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.purple, label: "nodes for N utterances" },
        { x: 480, c: C.teal, label: "edge rules" },
        { x: 790, c: C.orange, label: "weight range" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["3N", "2", "[0, 1]"] : ["", "", ""]);
        }
      };
    });
  /* ============ scene 4 — inside a GDF layer ============ */
  step("Step 4 — one GDF layer (Eq. 4-5): gates read the previous gate state and hidden state; the forget gate deletes redundant memory, the update gate writes new context, the output gate reads into a graph convolution that mixes the previous layer with the layer-0 input (alpha) and a depth-decayed weight matrix (beta); the gated state is added back as a residual.",
    "Eq. 4-5: forget/update/output gates around a GCN with initial connection (alpha) and decaying beta.",
    function (g) {
      var i, a = [];
      var boxes = [
        [55, "g, H'", "prev gate + hidden", C.blue],
        [240, "GATES", "forget · update · output", C.teal],
        [425, "GRAPH CONV", "P-H' + a-H0, b-W", C.purple],
        [610, "+ g", "residual stream", C.orange],
        [795, "next", "layer k+1", C.blue]
      ];
      for (i = 0; i < boxes.length; i++) {
        var bx = boxes[i];
        a.push(S("rect", { x: bx[0], y: 140, width: 140, height: 80, rx: 10, fill: "rgba(238,243,248,0.03)", stroke: bx[3], "stroke-width": 1.4, opacity: 0 }, g));
        a.push(TX(g, bx[0] + 70, 174, bx[1], { "font-size": 17, "font-weight": 700, fill: bx[3], "text-anchor": "middle", opacity: 0 }));
        a.push(TX(g, bx[0] + 70, 200, bx[2], { "font-size": 11.5, fill: C.dim, "text-anchor": "middle", opacity: 0 }));
        if (i < boxes.length - 1) {
          a.push(S("path", { d: "M " + (bx[0] + 144) + " 178 L " + (bx[0] + 156) + " 178 L " + (bx[0] + 156) + " 172 L " + (bx[0] + 170) + " 178 L " + (bx[0] + 156) + " 184 L " + (bx[0] + 156) + " 180 L " + (bx[0] + 144) + " 180 Z", fill: C.dim, opacity: 0 }, g));
        }
      }
      a.push(S("rect", { x: 100, y: 252, width: 760, height: 146, rx: 10, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.2, opacity: 0 }, g));
      a.push(TX(g, 125, 282, "WHAT EACH GATE DOES", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 125, 312, "forget gate: deletes redundant context already held in memory C", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 125, 338, "update gate: writes new contextual information into C", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 125, 364, "output gate: reads selectively into the convolution; g = out-gate x tanh(C)", { "font-size": 14.5, fill: C.ink, opacity: 0 }));
      a.push(TX(g, 125, 386, "conv: alpha = 0.2 initial connection;  beta_k = log(rho/k + 1), rho = 0.5", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.teal, label: "GDF layers (IEMOCAP)" },
        { x: 480, c: C.purple, label: "initial connection alpha" },
        { x: 790, c: C.orange, label: "beta decay rho" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          cnt.set(t > 0.9 ? ["16", "0.2", "0.5"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 5 — fusion module swap (Table 3) ============ */
  step("Step 5 — swap the fusion module (Table 3, IEMOCAP w-F1): every non-graph fusion - concat, gate, tensor, memory, early/late+GCN - lands at 61-65.5; plain graph fusion reaches 67.02; gated dynamic fusion tops out at 68.18. MELD agrees: 59.46 vs 58.54.",
    "Table 3 (IEMOCAP w-F1): GDF 68.18 > GF 67.02 > every non-graph fusion module.",
    function (g) {
      var i, a = [];
      a.push(TX(g, 55, 118, "w-F1 on IEMOCAP by fusion module (Table 3)", { "font-size": 19, "font-weight": 700, fill: C.ink, opacity: 0 }));
      var rows = [
        ["concat", 63.80, C.grey], ["gate", 64.30, C.grey], ["tensor", 61.05, C.grey],
        ["memory", 65.51, C.grey], ["early", 64.19, C.grey], ["late+GCN", 65.34, C.grey],
        ["GF (graph)", 67.02, C.blue], ["GDF (gated)", 68.18, C.teal]
      ];
      var bars = [], vals = [];
      for (i = 0; i < rows.length; i++) {
        var y = 134 + i * 33;
        a.push(TX(g, 200, y + 18, rows[i][0], { "font-size": 14, fill: C.sub, "text-anchor": "end", opacity: 0 }));
        var w = (rows[i][1] - 55) / 15 * 520;
        bars.push(S("rect", { x: 210, y: y, width: 0, height: 24, rx: 4, fill: rows[i][2], opacity: 0.9 }, g));
        a.push(bars[i]);
        vals.push(TX(g, 210 + w + 10, y + 18, rows[i][1].toFixed(2), { "font-size": 15, "font-weight": 700, fill: rows[i][2], opacity: 0 }));
        a.push(vals[i]);
      }
      a.push(TX(g, 210, 410, "MELD: GDF 59.46 vs GF 58.54; dropping either edge rule hurts both GF and GDF.", { "font-size": 13, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.teal, label: "GDF w-F1" },
        { x: 480, c: C.blue, label: "GF w-F1" },
        { x: 790, c: C.orange, label: "gating gain" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n, i;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          for (i = 0; i < bars.length; i++) {
            bars[i].setAttribute("width", (rows[i][1] - 55) / 15 * 520 * ease((t - 0.12 - i * 0.04) / 0.4));
          }
          cnt.set(t > 0.9 ? ["68.18", "67.02", "+1.16"] : ["", "", ""]);
        }
      };
    });

  /* ============ scene 6 — headline: both benchmarks + ablation ============ */
  step("Step 6 — the headline (Tables 1-2): MM-DFN posts the best accuracy and w-F1 on both benchmarks - 68.21/68.18 on IEMOCAP, 62.49/59.46 on MELD - and the ablation shows the gates are the load-bearing part: removing GDF costs 4.38 w-F1, removing everything costs 13.37.",
    "Table 1: best Acc/w-F1 on both datasets. Table 2: removing GDF costs 4.38 w-F1.",
    function (g) {
      var i, a = [];
      a.push(TX(g, 55, 122, "w-F1 - best baselines vs MM-DFN (Table 1)", { "font-size": 18, "font-weight": 700, fill: C.ink, opacity: 0 }));
      var left = [
        ["IEMOCAP", "DialogueCRN", 67.21, C.grey], ["IEMOCAP", "MMGCN", 66.36, C.grey], ["IEMOCAP", "MM-DFN", 68.18, C.teal],
        ["MELD", "DialogueCRN", 58.67, C.grey], ["MELD", "MMGCN", 58.31, C.grey], ["MELD", "MM-DFN", 59.46, C.teal]
      ];
      var lbars = [], lvals = [];
      for (i = 0; i < left.length; i++) {
        var y = 138 + i * 42;
        a.push(TX(g, 235, y + 17, left[i][0] + " " + left[i][1], { "font-size": 13, fill: C.sub, "text-anchor": "end", opacity: 0 }));
        var w = (left[i][2] - 50) / 20 * 250;
        lbars.push(S("rect", { x: 245, y: y, width: 0, height: 24, rx: 4, fill: left[i][3], opacity: 0.9 }, g));
        a.push(lbars[i]);
        lvals.push(TX(g, 245 + w + 8, y + 17, left[i][2].toFixed(2), { "font-size": 14, "font-weight": 700, fill: left[i][3], opacity: 0 }));
        a.push(lvals[i]);
      }
      a.push(TX(g, 55, 402, "Acc: 68.21 IEMOCAP / 62.49 MELD (best, paired-t p<0.05)", { "font-size": 13, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 545, 122, "ablation, IEMOCAP w-F1 (Table 2)", { "font-size": 18, "font-weight": 700, fill: C.ink, opacity: 0 }));
      var right = [
        ["full model", 68.18, C.teal], ["w/o speaker", 66.89, C.blue], ["w/o GDF", 63.80, C.orange], ["all three off", 54.81, C.red]
      ];
      var rbars = [], rvals = [];
      for (i = 0; i < right.length; i++) {
        var y2 = 138 + i * 52;
        a.push(TX(g, 700, y2 + 17, right[i][0], { "font-size": 13.5, fill: C.sub, "text-anchor": "end", opacity: 0 }));
        var w2 = (right[i][1] - 50) / 20 * 170;
        rbars.push(S("rect", { x: 710, y: y2, width: 0, height: 26, rx: 4, fill: right[i][2], opacity: 0.9 }, g));
        a.push(rbars[i]);
        rvals.push(TX(g, 710 + w2 + 8, y2 + 18, right[i][1].toFixed(2), { "font-size": 14.5, "font-weight": 700, fill: right[i][2], opacity: 0 }));
        a.push(rvals[i]);
      }
      a.push(TX(g, 545, 366, "GDF is load-bearing: -4.38 w-F1 without it,", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      a.push(TX(g, 545, 388, "-13.37 with speaker and context gone too.", { "font-size": 13.5, fill: C.sub, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 185, c: C.teal, label: "IEMOCAP w-F1" },
        { x: 480, c: C.teal, label: "MELD w-F1" },
        { x: 790, c: C.red, label: "cost of removing GDF" }
      ]);
      return {
        update: function (t) {
          var n = a.length, stp = 0.9 / n, i;
          for (i = 0; i < n; i++) a[i].setAttribute("opacity", clamp((t - i * stp) / 0.1, 0, 1));
          for (i = 0; i < lbars.length; i++) {
            lbars[i].setAttribute("width", (left[i][2] - 50) / 20 * 250 * ease((t - 0.15 - i * 0.04) / 0.4));
          }
          for (i = 0; i < rbars.length; i++) {
            rbars[i].setAttribute("width", (right[i][1] - 50) / 20 * 170 * ease((t - 0.2 - i * 0.05) / 0.4));
          }
          cnt.set(t > 0.9 ? ["68.18", "59.46", "-4.38"] : ["", "", ""]);
        }
      };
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
    TX(svg, 40, 54, "Forgetting redundancy in conversation graphs", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Hu, Hou, Wei, Jiang & Mo (Ping An / UCAS) · ICASSP 2022 | gated graph conv. for audio+vision+text", { "font-size": 17, fill: C.sub });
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