/* ICML 2015 "Show, Attend and Tell: Neural Image Caption Generation with
 * Visual Attention" (Xu, Ba, Kiros, Cho, Courville, Salakhutdinov, Zemel,
 * Bengio). First captioning model with learned attention: an LSTM writes a
 * caption word by word while a softmax over 196 conv-feature locations
 * (VGG conv4, 14x14x512, no fine-tuning, no object detector) picks where to
 * look. Soft attention = differentiable weighted average + doubly-stochastic
 * penalty; hard attention = sampled location trained with a variational
 * lower bound, REINFORCE-style gradient, EMA baseline b_k = 0.9 b_{k-1} +
 * 0.1 log p, entropy bonus, 50% sampled/expected mixing. Results (Table 1,
 * single model): Flickr8k BLEU-4 hard 21.3 / soft 19.5; Flickr30k hard 19.9
 * / soft 19.1; COCO BLEU-4 hard 25.0 (best), soft 24.3, COCO METEOR soft
 * 23.90 (best). Animated explainer for PaperAward.
 * Usage: <script src="assets/anim/show-attend-tell-icml2015.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";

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

  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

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

  function stagger(els, t) {
    var e = ease(t), kk, st = 1.15 / els.length;
    for (kk = 0; kk < els.length; kk++) els[kk].setAttribute("opacity", clamp(e * 2.2 - kk * st, 0, 1));
  }

  /* schematic n x n grid of cells; returns {cells, heat(cells,op,color)} */
  function grid(parent, x, y, n, size, gap) {
    var cells = [], r, c;
    for (r = 0; r < n; r++) for (c = 0; c < n; c++) {
      cells.push(S("rect", {
        x: x + c * (size + gap), y: y + r * (size + gap), width: size, height: size,
        fill: "#141b23", stroke: C.line, "stroke-width": 0.8
      }, parent));
    }
    return {
      cells: cells,
      heat: function (idxs, op, color) {
        for (var i = 0; i < idxs.length; i++) {
          S("rect", {
            x: cells[idxs[i]].getAttribute("x"), y: cells[idxs[i]].getAttribute("y"),
            width: size, height: size, fill: color, opacity: 0
          }, parent).setAttribute("data-op", op);
        }
      }
    };
  }
  /* simpler: create overlay rects now with opacity 0, caller animates */
  function heatRects(parent, cellsObj, idxs, color) {
    var out = [], i, cell;
    for (i = 0; i < idxs.length; i++) {
      cell = cellsObj.cells[idxs[i]];
      out.push(S("rect", {
        x: cell.getAttribute("x"), y: cell.getAttribute("y"),
        width: cell.getAttribute("width"), height: cell.getAttribute("height"),
        fill: color, opacity: 0
      }, parent));
    }
    return out;
  }

  /* horizontal bar row helper: label left, bar, value at end. returns {set(t)} */
  function barRow(parent, x, y, wMax, row, scale, col) {
    TX(parent, x, y + 4, row.lab, { "font-size": 14, fill: C.sub, "text-anchor": "end" });
    var bar = S("rect", { x: x + 12, y: y - 11, width: 0, height: 18, rx: 3, fill: col || C.blue, opacity: 0.9 }, parent);
    var val = TX(parent, x + 20, y + 4, "", { "font-size": 14, "font-weight": 700, fill: C.ink });
    return {
      set: function (t) {
        var w = row.v * scale * ease(t);
        bar.setAttribute("width", w.toFixed(1));
        val.setAttribute("x", (x + 12 + w + 8).toFixed(1));
        val.textContent = row.dis || row.v;
      }
    };
  }

  /* ============ scene 1 — the pipeline ============ */
  step("The model is a CNN plus an attentional LSTM. The image is resized so its shortest side is 256 px and center-cropped to 224x224; an ImageNet-pretrained VGG (never fine-tuned) produces the 14x14x512 activation map before the fourth max-pool, flattened to 196 annotation vectors. For each word, a small MLP f_att scores every vector against the previous hidden state, a softmax turns the scores into a gaze distribution, and the attended context feeds the LSTM cell - which emits the next word and loops back. No object detector anywhere: the words-image alignment is learned.",
    "Pipeline (Figure 1): image -> conv features -> attention -> LSTM -> one word at a time.",
    function (g) {
      var els = [];
      function box(x, y, w, h, title, lines, col) {
        els.push(S("rect", { x: x, y: y, width: w, height: h, rx: 8, fill: "#141b23", stroke: col, "stroke-width": 1.2, opacity: 0 }, g));
        els.push(TX(g, x + 12, y + 24, title, { "font-size": 15, "font-weight": 700, fill: col }));
        for (var i = 0; i < lines.length; i++) els.push(TX(g, x + 12, y + 46 + i * 17, lines[i], { "font-size": 12 }));
      }
      box(40, 130, 140, 96, "image", ["resize short side", "to 256, crop", "224 x 224"], C.sub);
      els.push.apply(els, ARW(g, 184, 178, 226, 178, C.dim));
      box(230, 130, 160, 96, "VGG (ImageNet)", ["conv4 activations,", "pretrained - and", "never fine-tuned"], C.blue);
      var gg = grid(g, 430, 138, 6, 16, 3);
      els.push(S("rect", { x: 426, y: 126, width: 128, height: 120, rx: 6, fill: "none", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 430, 264, "14x14x512 map (schematic)", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 430, 280, "-> 196 vectors a_i", { "font-size": 12, fill: C.dim }));
      els.push.apply(els, ARW(g, 394, 178, 422, 178, C.dim));
      box(580, 130, 150, 96, "attention", ["e_ti = f_att(a_i, h)", "softmax over 196", "-> gaze alpha_t"], C.orange);
      els.push.apply(els, ARW(g, 562, 178, 576, 178, C.dim));
      box(770, 130, 150, 96, "LSTM cell", ["context z_t in,", "word y_t out,", "deep output layer"], C.teal);
      els.push.apply(els, ARW(g, 734, 178, 766, 178, C.dim));
      els.push.apply(els, ARW(g, 845, 230, 655, 300, C.dim, true));
      els.push(TX(g, 700, 320, "next word loops back as input", { "font-size": 12, fill: C.dim }));
      els.push(TX(g, 40, 350, "a    black    dog    jumps    for    a    frisbee", { "font-size": 20, "font-weight": 600, fill: C.ink }));
      els.push(TX(g, 40, 378, "each word looks at its own image region - alignment learned from captions alone", { "font-size": 13, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 240, c: C.orange, label: "places to look (14x14)" },
        { x: 540, c: C.blue, label: "dims per place" },
        { x: 820, c: C.teal, label: "vocabulary size (fixed)" }
      ]);
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(["196", "512", "10,000"]);
        }
      };
    });

  /* ============ scene 2 — per-word gaze ============ */
  step("What attention learns: for every generated word the softmax distribution moves to the object the word names. The paper's Figure 3 shows 'dog' lighting up the dog, 'frisbee' the disc, 'stop' the sign - white indicates attended regions, underlines the corresponding word. This is a latent alignment: nothing tells the model where objects are; it infers the correspondence purely from which words co-occur with which images in the training captions.",
    "Figure 3: each word attends to the object it names - learned, not supervised.",
    function (g) {
      var els = [], i;
      var words = ["a", "black", "dog", "jumps", "frisbee"];
      var wT = [];
      for (i = 0; i < words.length; i++) {
        wT.push(TX(g, 60 + i * 92, 150, words[i], { "font-size": 21, "font-weight": 600, fill: i === 3 ? C.teal : C.ink, opacity: 0 }));
        if (i === 2 || i === 3) els.push(S("line", { x1: 60 + i * 92, y1: 158, x2: 60 + i * 92 + words[i].length * 11, y2: 158, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      }
      els.push.apply(els, wT);
      var g7 = grid(g, 60, 190, 7, 34, 4);
      var sets = [
        { idx: [24], col: C.dim },
        { idx: [15, 16, 22, 23], col: C.blue },
        { idx: [16, 17, 22, 23, 24, 31], col: C.teal },
        { idx: [10, 17, 24, 31, 38], col: C.orange },
        { idx: [2, 3, 9], col: C.red }
      ];
      var overlays = [], j;
      for (i = 0; i < sets.length; i++) {
        var hs = heatRects(g, g7, sets[i].idx, sets[i].col);
        overlays.push(hs);
      }
      els.push(TX(g, 340, 210, "the 14x14 attention map (schematic 7x7)", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 340, 232, "white / bright = attended region,", { "font-size": 13 }));
      els.push(TX(g, 340, 250, "underline = the word it belongs to", { "font-size": 13 }));
      els.push(S("rect", { x: 340, y: 272, width: 560, height: 110, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
      els.push(TX(g, 360, 300, "How is the alignment learned?", { "font-size": 15, "font-weight": 700, fill: C.ink }));
      els.push(TX(g, 360, 326, "No bounding boxes, no object classes. f_att is just a small", { "font-size": 13 }));
      els.push(TX(g, 360, 344, "MLP shared across all words and positions; training only", { "font-size": 13 }));
      els.push(TX(g, 360, 362, "asks: make the words in the reference caption likely.", { "font-size": 13 }));
      var cnt = makeCounters(g, [
        { x: 300, c: C.teal, label: "annotation locations scored per word" },
        { x: 680, c: C.orange, label: "learned alignment - detector-free" }
      ]);
      return {
        update: function (t) {
          var k, e = ease(t);
          for (k = 0; k < wT.length; k++) wT[k].setAttribute("opacity", clamp(e * 6 - k * 1.1, 0, 1));
          var active = Math.min(4, Math.floor(e * 5.0));
          for (k = 0; k < overlays.length; k++) {
            var op = (k === active) ? 0.9 : 0.12;
            for (var m = 0; m < overlays[k].length; m++) overlays[k][m].setAttribute("opacity", op * clamp(e * 3, 0, 1));
          }
          cnt.set(["196", "0"]);
          for (k = 0; k < els.length; k++) {
            if (els[k].getAttribute("stroke") === C.teal && els[k].nodeName === "line") {
              els[k].setAttribute("opacity", clamp(e * 6 - 2 * 1.1, 0, 1));
            }
          }
        }
      };
    });

  /* ============ scene 3 — soft vs hard ============ */
  step("The two variants differ in one function: how the context vector z is built from the gaze. Soft attention returns the weighted average of all 196 vectors - differentiable, so backprop trains the gaze itself, plus a doubly-stochastic penalty keeps every region used. Hard attention samples exactly one location - a sharper, human-like glance - but sampling has no gradient, so the gaze must be trained through a variational bound (next scene). In Figure 2 both models write the same caption; only the attention differs.",
    "Soft = weighted blur of all regions; hard = one sampled region per word.",
    function (g) {
      var els = [];
      function rowPanel(y, title, col, desc, gset) {
        els.push(S("rect", { x: 40, y: y, width: 880, height: 140, rx: 8, fill: "#141b23", stroke: C.line, opacity: 0 }, g));
        els.push(TX(g, 60, y + 28, title, { "font-size": 17, "font-weight": 700, fill: col }));
        var g5 = grid(g, 60, y + 42, 5, 17, 3);
        var hs = heatRects(g, g5, gset, col);
        els.push.apply(els, hs);
        for (var i = 0; i < desc.length; i++) els.push(TX(g, 180, y + 56 + i * 22, desc[i], { "font-size": 13.5 }));
      }
      rowPanel(110, "SOFT attention  (differentiable)", C.blue, [
        "z_t = SUM_i alpha_ti * a_i      (Eq. 13)",
        "context is one blurred picture of the whole image;",
        "gradients flow through alpha - plain backprop trains it;",
        "doubly-stochastic penalty (Eq. 14) forces all regions to be used."
      ], [6, 7, 11, 12, 16, 17, 1, 8]);
      rowPanel(270, "HARD attention  (sampled)", C.orange, [
        "s_t ~ Multinoulli(alpha_t);   z_t = a_{s_t}      (Eqs. 8-9)",
        "exactly one region per word - a discrete glance;",
        "no gradient through a sample, so training needs",
        "a variational lower bound and score-function gradients."
      ], [12]);
      var cnt = makeCounters(g, [
        { x: 300, c: C.blue, label: "soft: all 196 regions averaged" },
        { x: 680, c: C.orange, label: "hard: exactly one region sampled" }
      ]);
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(["196", "1"]);
        }
      };
    });

  /* ============ scene 4 — training the two variants ============ */
  step("Soft attention trains by plain backprop on caption cross-entropy plus the doubly-stochastic penalty: every image location's total attention must sum toward one, so the model cannot ignore most of the picture. Hard attention hides a discrete latent variable - the sampled location sequence - so the paper maximizes a variational lower bound whose gradient is REINFORCE-style: reward = sequence log-likelihood minus an exponential-moving-average baseline b_k, which cuts variance without bias. A maximum-entropy term keeps the gaze from collapsing, and with probability one half the sampled sequence is swapped for the expected weights - a bridge back to soft attention.",
    "Hard attention = variational bound + score-function gradient + variance tricks.",
    function (g) {
      var els = [];
      els.push(S("rect", { x: 40, y: 112, width: 420, height: 250, rx: 8, fill: "#141b23", stroke: C.blue, "stroke-width": 1.2, opacity: 0 }, g));
      els.push(TX(g, 60, 142, "SOFT: backprop through the weights", { "font-size": 16, "font-weight": 700, fill: C.blue }));
      els.push(TX(g, 60, 172, "L_d = -log P(y|x)", { "font-size": 14, "font-family": "ui-monospace,monospace", fill: C.ink }));
      els.push(TX(g, 60, 192, "        + lambda * SUM_i (1 - SUM_t alpha_ti)^2", { "font-size": 14, "font-family": "ui-monospace,monospace", fill: C.ink }));
      els.push(TX(g, 60, 220, "Eq. 14. The penalty is the novel part:", { "font-size": 13 }));
      els.push(TX(g, 60, 240, "column sums of the attention matrix -> 1,", { "font-size": 13 }));
      els.push(TX(g, 60, 258, "so attention spreads over all 196 regions.", { "font-size": 13 }));
      els.push(TX(g, 60, 286, "lambda_r, lambda_e cross-validated;", { "font-size": 13, fill: C.dim }));
      els.push(TX(g, 60, 304, "COCO trains in < 3 days on one Titan Black.", { "font-size": 13, fill: C.dim }));
      els.push(S("rect", { x: 490, y: 112, width: 430, height: 250, rx: 8, fill: "#141b23", stroke: C.orange, "stroke-width": 1.2, opacity: 0 }, g));
      els.push(TX(g, 510, 142, "HARD: variational bound + REINFORCE", { "font-size": 16, "font-weight": 700, fill: C.orange }));
      els.push(TX(g, 510, 172, "grad ~ (log p(y|s,a) - b_k) * grad log mu(s|a)", { "font-size": 13.5, "font-family": "ui-monospace,monospace", fill: C.ink }));
      els.push(TX(g, 510, 192, "b_k = 0.9 * b_{k-1} + 0.1 * log p(y|s_k,a)", { "font-size": 13.5, "font-family": "ui-monospace,monospace", fill: C.ink }));
      els.push(TX(g, 510, 220, "Eqs. 10-12. s (the sampled locations) is", { "font-size": 13 }));
      els.push(TX(g, 510, 238, "latent; the baseline b_k is an EMA of past", { "font-size": 13 }));
      els.push(TX(g, 510, 256, "rewards - lower variance, no bias. Plus:", { "font-size": 13 }));
      els.push(TX(g, 510, 274, "- max-entropy term: gaze cannot collapse", { "font-size": 13 }));
      els.push(TX(g, 510, 292, "- p = 0.5: replace sampled s with expected alpha", { "font-size": 13 }));
      var cnt = makeCounters(g, [
        { x: 300, c: C.orange, label: "chance a sample is swapped for expected alpha" },
        { x: 700, c: C.blue, label: "baseline EMA decay  (b_k update)" }
      ]);
      return {
        update: function (t) {
          stagger(els, t);
          cnt.set(["0.5", "0.9"]);
        }
      };
    });

  /* ============ scene 5 — Flickr8k / Flickr30k ============ */
  step("Results, Table 1 - the paper's own models are single models; the table also lists ensemble baselines (Σ), so compare rows with care. On Flickr8k hard attention reaches BLEU-4 21.3 vs 19.5 soft and 17.7 for log-bilinear features; on Flickr30k hard 19.9 and soft 19.1 beat Google NIC's 18.3. METEOR agrees: 20.30 hard on Flickr8k vs 17.31 log-bilinear.",
    "Table 1: attention beats same-features baselines on both Flickr datasets.",
    function (g) {
      var els = [], rows = [], i;
      els.push(TX(g, 200, 130, "Flickr8k - BLEU-4", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      var left = [
        { lab: "Log-Bilinear", v: 17.7, c: C.dim },
        { lab: "Soft-Attention", v: 19.5, c: C.blue },
        { lab: "Hard-Attention", v: 21.3, c: C.teal }
      ];
      for (i = 0; i < left.length; i++) rows.push(barRow(g, 200, 172 + i * 44, 300, left[i], 14, left[i].c));
      els.push(TX(g, 200, 330, "Google NIC: no BLEU-4 reported", { "font-size": 12.5, fill: C.dim }));
      els.push(TX(g, 660, 130, "Flickr30k - BLEU-4", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      var right = [
        { lab: "Log-Bilinear", v: 17.1, c: C.dim },
        { lab: "Google NIC", v: 18.3, c: C.dim },
        { lab: "Soft-Attention", v: 19.1, c: C.blue },
        { lab: "Hard-Attention", v: 19.9, c: C.teal }
      ];
      for (i = 0; i < right.length; i++) rows.push(barRow(g, 660, 166 + i * 42, 250, right[i], 12, right[i].c));
      els.push(TX(g, 60, 380, "BLEU computed without brevity penalty; Flickr30k/COCO use the Karpathy & Li splits.", { "font-size": 13, fill: C.sub }));
      var cnt = makeCounters(g, [
        { x: 280, c: C.teal, label: "Flickr8k BLEU-4, hard attention" },
        { x: 680, c: C.teal, label: "Flickr30k BLEU-4, hard attention" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var k = 0; k < rows.length; k++) rows[k].set(clamp(e * 1.6 - k * 0.06, 0, 1));
          cnt.set(["21.3", "19.9"]);
        }
      };
    });

  /* ============ scene 6 — COCO headline ============ */
  step("The headline: on MS COCO (82,783 images, five references each), hard attention posts the highest BLEU-4 in Table 1 (25.0), with Google NIC at 24.6, and soft attention has the highest METEOR (23.90). The model uses no object detector: it attends over 196 convolutional regions, learned from captions.",
    "Table 1: a single attentional model tops COCO - no ensembling, no detectors.",
    function (g) {
      var els = [], rows = [], i;
      els.push(TX(g, 480, 128, "MS COCO - BLEU-4 (Table 1)", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" }));
      var rr = [
        { lab: "BRNN", v: 20.3, c: C.dim },
        { lab: "Log-Bilinear", v: 24.3, c: C.dim },
        { lab: "Soft-Attention", v: 24.3, c: C.blue },
        { lab: "Google NIC", v: 24.6, c: C.dim },
        { lab: "Hard-Attention", v: 25.0, dis: "25.0", c: C.teal }
      ];
      for (i = 0; i < rr.length; i++) rows.push(barRow(g, 250, 172 + i * 42, 470, rr[i], 18, rr[i].c));
      els.push(S("rect", { x: 60, y: 358, width: 840, height: 34, rx: 6, fill: "#141b23", stroke: C.teal, "stroke-width": 1, opacity: 0 }, g));
      els.push(TX(g, 78, 380, "METEOR: soft attention 23.90 is the best reported on COCO - hard 23.04, prior best 20.71.", { "font-size": 14, fill: C.ink }));
      var cnt = makeCounters(g, [
        { x: 300, c: C.teal, label: "COCO BLEU-4 - hard attention" },
        { x: 700, c: C.blue, label: "COCO METEOR - soft attention" }
      ]);
      return {
        update: function (t) {
          stagger(els, t);
          var e = ease(t);
          for (var k = 0; k < rows.length; k++) rows[k].set(clamp(e * 1.6 - k * 0.06, 0, 1));
          cnt.set(["25.0", "23.90"]);
        }
      };
    });

  /* ============ mount ============ */
  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "width:100%;background:" + C.bg + ";border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", xmlns: NS }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Show, Attend and Tell", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Xu et al. (ICML 2015): an LSTM captions an image while attention picks where to look, word by word", { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.sub });

    var scenes = STEPS.map(function (st) {
      var g = S("g", { style: "display:none" }, svg);
      return { g: g, build: st.build(g) };
    });

    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;align-items:center;gap:10px;padding:10px 14px;background:#0b0e12;border-top:1px solid " + C.line + ";";
    root.appendChild(ctl);
    var btnCss = "background:#141b23;color:#eef3f8;border:1px solid " + C.line + ";border-radius:8px;padding:6px 14px;font-size:14px;cursor:pointer;";
    var prevB = document.createElement("button"); prevB.textContent = "Prev"; prevB.style.cssText = btnCss;
    var playB = document.createElement("button"); playB.textContent = "Pause"; playB.style.cssText = btnCss;
    var nextB = document.createElement("button"); nextB.textContent = "Next"; nextB.style.cssText = btnCss;
    var capTx = document.createElement("div");
    capTx.style.cssText = "flex:1;color:" + C.sub + ";font-size:14px;";
    var indTx = document.createElement("div");
    indTx.style.cssText = "color:" + C.dim + ";font-size:13px;white-space:nowrap;";
    ctl.appendChild(prevB); ctl.appendChild(playB); ctl.appendChild(nextB); ctl.appendChild(capTx); ctl.appendChild(indTx);

    var DUR = 2600, HOLD = 500;
    var qStep = parseInt((location.search.match(/[?&]step=(\d+)/) || [])[1], 10);
    var state = {
      idx: isFinite(qStep) ? clamp(qStep - 1, 0, scenes.length - 1) : 0,
      t: 1,
      playing: false,
      last: 0,
      raf: 0
    };
    var mq = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq && mq.matches && !isFinite(qStep)) { state.t = 1; state.playing = false; }
    else if (!isFinite(qStep)) state.playing = true;

    function render() {
      for (var i = 0; i < scenes.length; i++) scenes[i].g.style.display = (i === state.idx) ? "" : "none";
      scenes[state.idx].build.update(clamp(state.t, 0, 1));
      footerTx.textContent = STEPS[state.idx].footer;
      capTx.textContent = STEPS[state.idx].caption;
      indTx.textContent = "step " + (state.idx + 1) + " / " + scenes.length;
      playB.textContent = state.playing ? "Pause" : "Play";
    }

    function tick(ts) {
      if (!state.last) state.last = ts;
      var dt = ts - state.last;
      state.last = ts;
      if (state.playing) {
        state.t += dt / DUR;
        if (state.t >= 1 + HOLD / DUR) { state.t = 0; state.idx = (state.idx + 1) % scenes.length; }
      }
      render();
      state.raf = requestAnimationFrame(tick);
    }

    prevB.onclick = function () { state.idx = (state.idx - 1 + scenes.length) % scenes.length; state.t = 1; state.playing = false; render(); };
    nextB.onclick = function () { state.idx = (state.idx + 1) % scenes.length; state.t = 1; state.playing = false; render(); };
    playB.onclick = function () { state.playing = !state.playing; state.last = 0; render(); };

    state.raf = requestAnimationFrame(tick);
    render();

    el._pwaDestroy = function () {
      cancelAnimationFrame(state.raf);
      root.innerHTML = "";
      el._pwaDestroy = null;
    };
  }

  window.PaperAnim = { mount: mount };
})();